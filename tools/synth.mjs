// tools/synth.mjs — Kotonoha 音轨合成器：乐谱（代码）→ WAV（零依赖 · 确定性）
// 用法: node tools/synth.mjs              （默认 src/audio/theme.js → assets/score.wav）
//       node tools/synth.mjs --score src/audio/theme.js --out assets/score.wav
//
// 乐谱契约（src/audio/*.js 默认导出，或 --score 给 .json）：
//   { bpm, beatsPerBar, duration, sampleRate?, peak?, tracks: [ { voice, gain?, notes: [[t,dur,midi,vel?], ...] } ] }
//   t / dur 单位秒 · midi 0-127 · vel 0-1（缺省 1）· peak = 峰值归一目标（缺省 0.45，BGM 轻）
// 规定：无随机、无墙钟——同一份乐谱永远产出同一份 wav（sha256 可对账）。

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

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
  // 鼓组（mode → renderDrum；midi 只当音高参考：kick 低音基频 / snare 腔音；hat 全噪声）
  kick:  { mode: 'kick',  attack: 0.002, tau: 0.09, drop: 2.5, dropTau: 0.035 },
  snare: { mode: 'snare', attack: 0.001, tau: 0.10 },
  hat:   { mode: 'hat',   attack: 0.001, tau: 0.03 },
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
  const i0 = Math.round(t * sr);
  const n = Math.round((dur + spec.release) * sr);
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

/** 鼓组渲染（mode=kick|snare|hat）——确定性：噪声来自固定种子 LCG，不用 Math.random */
function renderDrum(buf, sr, voiceName, gain, note) {
  const [t, dur, midi, vel = 1] = note;
  const spec = VOICES[voiceName];
  const i0 = Math.round(t * sr);
  const n = Math.round(dur * sr);
  let phase = 0, seed = ((Math.imul(midi | 0, 2654435761) ^ Math.round(t * 1000)) >>> 0) || 1;
  for (let i = 0; i < n; i++) {
    const idx = i0 + i;
    if (idx < 0 || idx >= buf.length) continue;
    const tt = i / sr;
    const env = Math.exp(-tt / spec.tau) * (tt < spec.attack ? tt / spec.attack : 1);
    let s;
    if (spec.mode === 'kick') {
      phase += (midiToHz(midi) * (1 + spec.drop * Math.exp(-tt / spec.dropTau))) / sr;
      s = Math.sin(2 * Math.PI * phase);
    } else if (spec.mode === 'snare') {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      phase += midiToHz(midi) / sr;
      s = 0.65 * (seed / 2147483648 - 1) + 0.35 * Math.sin(2 * Math.PI * phase);
    } else {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      s = seed / 2147483648 - 1;
    }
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

async function loadScore(p) {
  if (p.toLowerCase().endsWith('.json')) return JSON.parse(readFileSync(p, 'utf8'));
  const mod = await import(pathToFileURL(resolve(p)).href);
  const s = mod.default ?? mod.score;
  if (!s) throw new Error(`score module has no default export: ${p}`);
  return s;
}

async function main() {
  const scorePath = arg('score', 'src/audio/theme.js');
  const outPath = arg('out', 'assets/score.wav');
  const score = await loadScore(scorePath);
  const sr = score.sampleRate ?? 44100;
  const duration = score.duration;
  const n = Math.round(duration * sr);
  const buf = new Float64Array(n);

  for (const track of score.tracks) {
    const gain = track.gain ?? 0.5;
    const drum = !!VOICES[track.voice]?.mode;
    for (const note of track.notes) (drum ? renderDrum : renderNote)(buf, sr, track.voice, gain, note);
  }

  // 峰值归一（目标 = score.peak，缺省 0.45 —— 普通视频 BGM 不吵）+ 首尾 10ms/30ms 淡入淡出防爆音
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(buf[i]));
  const target = score.peak ?? 0.45;
  const k = peak > 0 ? target / peak : 1;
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

main().catch((e) => { console.error(e); process.exit(1); });
