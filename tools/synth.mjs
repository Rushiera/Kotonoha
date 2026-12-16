// tools/synth.mjs — Kotonoha 音轨合成器：score.json → WAV（零依赖 · 确定性）
// 用法: node tools/synth.mjs --score data/score.json --out assets/score.wav
//
// score.json 契约：
//   { bpm, beatsPerBar, duration, sampleRate?, tracks: [ { voice, gain?, notes: [[t,dur,midi,vel?], ...] } ] }
//   t / dur 单位秒 · midi 0-127 · vel 0-1（缺省 1）· 同一 track 同 voice/gain
// 规定：无随机、无墙钟——同一份 score 永远产出同一份 wav（sha256 可对账）。

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

// 乐器音色 = 谐波表（[倍频, 振幅, 波形]）+ ADSR（秒）
const VOICES = {
  pad:   { attack: 0.25, decay: 0.80, sustain: 0.78, release: 0.45,
           harmonics: [[1, 1.0, 'sine'], [1.004, 0.45, 'triangle'], [2, 0.18, 'sine']] },
  pluck: { attack: 0.005, decay: 0.18, sustain: 0.28, release: 0.10,
           harmonics: [[1, 1.0, 'triangle'], [2, 0.30, 'sine'], [3, 0.10, 'sine']] },
  bass:  { attack: 0.01, decay: 0.25, sustain: 0.55, release: 0.08,
           harmonics: [[1, 1.0, 'sine'], [2, 0.35, 'triangle']] },
  bell:  { attack: 0.002, decay: 0.60, sustain: 0.15, release: 0.30,
           harmonics: [[1, 1.0, 'sine'], [2.76, 0.30, 'sine'], [5.4, 0.12, 'sine']] },
};

function oscAt(wave, phase) {
  const p = phase - Math.floor(phase);
  switch (wave) {
    case 'sine':     return Math.sin(2 * Math.PI * p);
    case 'triangle': return 1 - 4 * Math.abs(p - 0.5);
    case 'saw':      return 2 * p - 1;
    case 'square':   return p < 0.5 ? 1 : -1;
    default:         return 0;
  }
}

function midiToHz(m) {
  return 440 * 2 ** ((m - 69) / 12);
}

function renderNote(buf, sr, voiceName, gain, note) {
  const [t, dur, midi, vel = 1] = note;
  const spec = VOICES[voiceName];
  if (!spec) throw new Error(`unknown voice: ${voiceName}`);
  const f0 = midiToHz(midi);
  const tail = dur + spec.release;
  const i0 = Math.round(t * sr);
  const n = Math.round(tail * sr);
  for (let i = 0; i < n; i++) {
    const idx = i0 + i;
    if (idx < 0 || idx >= buf.length) continue;
    const tt = i / sr;
    let env;
    if (tt < spec.attack) env = tt / spec.attack;
    else if (tt < spec.attack + spec.decay) env = 1 - (1 - spec.sustain) * ((tt - spec.attack) / spec.decay);
    else env = spec.sustain;
    if (tt > dur) env *= Math.max(0, 1 - (tt - dur) / spec.release);
    let s = 0;
    for (const [mul, amp, wave] of spec.harmonics) s += amp * oscAt(wave, f0 * mul * tt);
    buf[idx] += s * env * vel * gain;
  }
}

function writeWav(path, buf, sr) {
  const n = buf.length;
  const out = Buffer.alloc(44 + n * 2);
  out.write('RIFF', 0, 'ascii');
  out.writeUInt32LE(36 + n * 2, 4);
  out.write('WAVE', 8, 'ascii');
  out.write('fmt ', 12, 'ascii');
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20);       // PCM
  out.writeUInt16LE(1, 22);       // mono
  out.writeUInt32LE(sr, 24);
  out.writeUInt32LE(sr * 2, 28);  // byte rate
  out.writeUInt16LE(2, 32);       // block align
  out.writeUInt16LE(16, 34);      // bits
  out.write('data', 36, 'ascii');
  out.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const v = Math.max(-1, Math.min(1, buf[i]));
    out.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, out);
}

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && i + 1 < process.argv.length ? process.argv[i + 1] : fallback;
}

function main() {
  const scorePath = arg('score');
  const outPath = arg('out');
  if (!scorePath || !outPath) {
    console.log('usage: node tools/synth.mjs --score <score.json> --out <out.wav>');
    process.exit(2);
  }
  const score = JSON.parse(readFileSync(scorePath, 'utf8'));
  const sr = score.sampleRate ?? 44100;
  const duration = score.duration;
  const n = Math.round(duration * sr);
  const buf = new Float64Array(n);

  for (const track of score.tracks) {
    const gain = track.gain ?? 0.5;
    for (const note of track.notes) renderNote(buf, sr, track.voice, gain, note);
  }

  // 峰值归一（保留 0.89 余量）+ 首尾 10ms/30ms 淡入淡出防爆音
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(buf[i]));
  const k = peak > 0 ? 0.89 / peak : 1;
  const fi = Math.round(0.01 * sr);
  const fo = Math.round(0.03 * sr);
  for (let i = 0; i < n; i++) {
    let g = k;
    if (i < fi) g *= i / fi;
    if (i >= n - fo) g *= (n - 1 - i) / fo;
    buf[i] *= g;
  }

  writeWav(outPath, buf, sr);
  console.log(`saved ${outPath} | ${duration}s ${sr}Hz mono 16-bit | ${n} samples | peak ${(peak * k).toFixed(3)} | voices ${score.tracks.length}`);
}

main();
