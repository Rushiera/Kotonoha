// tools/synth.mjs — Kotonoha 音轨合成器：乐谱（代码）→ WAV（零依赖 · 确定性）
// 用法: node tools/synth.mjs              （默认 src/audio/theme.js → assets/score.wav）
//       node tools/synth.mjs --score src/audio/theme.js --out assets/score.wav
//
// 乐谱契约（src/audio/*.js 默认导出，或 --score 给 .json）：
//   { bpm, beatsPerBar, duration, sampleRate?, peak?, tracks: [ { voice, gain?, notes: [[t,dur,midi,vel?], ...] } ] }
//   t / dur 单位秒 · midi 0-127 · vel 0-1（缺省 1）· peak = 峰值归一目标（缺省 0.45，BGM 轻）
// 规定：无随机、无墙钟——同一份乐谱永远产出同一份 wav（sha256 可对账）。
// 音色（VOICES）：pad · pluck · bass · bell · organ · strings · lead · sub · marimba · glass · flute · brass · choir · harp · synth · epiano · vibes · pluckbass · block ｜ 鼓：kick · snare · tom · clap · crash · rim · hat · tick · shaker · cowbell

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

  // ── 2026-12-24 扩展（四会话共用 · 只追加）──────────────────────────
  // 音高类（renderNote：harmonics 谐波表 + ADSR）
  organ:   { attack: 0.02, decay: 0.35, sustain: 0.85, release: 0.22,
             harmonics: [[1, 1.0, 'sine'], [2, 0.55, 'sine'], [3, 0.32, 'sine'], [4, 0.16, 'sine'], [6, 0.08, 'sine']] },
  strings: { attack: 0.32, decay: 1.10, sustain: 0.88, release: 0.55,
             harmonics: [[1, 1.0, 'saw'], [1.006, 0.55, 'saw'], [2, 0.28, 'triangle']] },
  lead:    { attack: 0.012, decay: 0.30, sustain: 0.55, release: 0.16,
             harmonics: [[1, 1.0, 'square'], [2, 0.24, 'saw'], [3, 0.10, 'triangle']] },
  sub:     { attack: 0.02, decay: 0.50, sustain: 0.80, release: 0.20,
             harmonics: [[1, 1.0, 'sine'], [2, 0.10, 'sine']] },
  marimba: { attack: 0.002, decay: 0.22, sustain: 0.05, release: 0.16,
             harmonics: [[1, 1.0, 'sine'], [4, 0.30, 'sine'], [10, 0.08, 'sine']] },
  // 鼓组扩展（mode → renderDrum）
  tom:   { mode: 'tom',   attack: 0.002, tau: 0.14, drop: 1.1, dropTau: 0.06 },
  clap:  { mode: 'clap',  attack: 0.001, tau: 0.075 },
  crash: { mode: 'crash', attack: 0.001, tau: 0.30 },
  rim:   { mode: 'rim',   attack: 0.0005, tau: 0.012 },

  // ── 2026-12-24 扩展 · 第二组（CLI-bridging 会话追加 · 只追加）────────────
  glass: { attack: 0.002, decay: 0.45, sustain: 0.12, release: 0.42,
           harmonics: [[1, 1.0, 'sine'], [2.0, 0.24, 'sine'], [3.01, 0.16, 'sine'], [4.7, 0.07, 'sine']] },
  // 噪声类（renderDrum 的 else 分支：噪声 × 指数衰减；用 tau 调质感）
  tick:   { mode: 'tick',   attack: 0.0005, tau: 0.008 },
  shaker: { mode: 'shaker', attack: 0.001, tau: 0.045 },

  // ── 2026-12-24 扩展 · 第三组（并发协议会话追加 · 只追加）──────────────
  // 音色类型：笛 / 铜管 / 人声 / 竖琴 / 合成主奏 / 牛铃
  flute: { attack: 0.06, decay: 0.40, sustain: 0.82, release: 0.30,
           harmonics: [[1, 1.0, 'sine'], [2, 0.16, 'sine'], [3, 0.05, 'sine']] },
  brass: { attack: 0.05, decay: 0.30, sustain: 0.80, release: 0.22,
           harmonics: [[1, 1.0, 'saw'], [2, 0.45, 'square'], [3, 0.22, 'saw'], [4, 0.10, 'sine']] },
  choir: { attack: 0.25, decay: 0.80, sustain: 0.90, release: 0.50,
           harmonics: [[1, 1.0, 'triangle'], [1.008, 0.5, 'sine'], [2, 0.25, 'sine'], [3, 0.10, 'sine']] },
  harp:  { attack: 0.002, decay: 0.50, sustain: 0.10, release: 0.40,
           harmonics: [[1, 1.0, 'triangle'], [2, 0.40, 'sine'], [4, 0.12, 'sine']] },
  synth: { attack: 0.01, decay: 0.25, sustain: 0.60, release: 0.18,
           harmonics: [[1, 1.0, 'saw'], [2, 0.30, 'square'], [3, 0.12, 'triangle']] },
  cowbell: { mode: 'cowbell', attack: 0.001, tau: 0.10 },

  // ── 2026-12-24 扩展 · 第三组（CLI-bridging 会话追加 · 只追加）────────────
  // 音色类型：电钢琴（键）· 颤音琴（音条）· 拨弦低音（低音拨弦）· 木块（打击音高）
  epiano:    { attack: 0.003, decay: 0.55, sustain: 0.22, release: 0.22,
               harmonics: [[1, 1.0, 'sine'], [2, 0.32, 'sine'], [3, 0.10, 'sine'], [5, 0.04, 'sine']] },
  vibes:     { attack: 0.002, decay: 0.75, sustain: 0.08, release: 0.40,
               harmonics: [[1, 1.0, 'sine'], [4, 0.18, 'sine'], [10, 0.04, 'sine']] },
  pluckbass: { attack: 0.003, decay: 0.14, sustain: 0.25, release: 0.08,
               harmonics: [[1, 1.0, 'triangle'], [2, 0.45, 'sine'], [3, 0.12, 'sine']] },
  block:     { attack: 0.001, decay: 0.06, sustain: 0.0, release: 0.05,
               harmonics: [[1, 1.0, 'sine'], [2.7, 0.30, 'sine'], [5.1, 0.10, 'sine']] },

  // ── 2026-12-24 扩展 · 第四组（Kotonoha 主片会话追加 · 只追加）──────────
  // 音色类型：簧管（簧片）· 特雷门（慢拉宽频）· 大太鼓（低沉长余振）
  reed:     { attack: 0.03, decay: 0.20, sustain: 0.86, release: 0.16,
              harmonics: [[1, 1.0, 'square'], [2, 0.30, 'saw'], [3, 0.34, 'triangle'], [5, 0.12, 'sine']] },
  theremin: { attack: 0.30, decay: 0.60, sustain: 0.88, release: 0.45,
              harmonics: [[1, 1.0, 'sine'], [1.011, 0.42, 'sine'], [2, 0.08, 'sine']] },
  taiko:    { mode: 'kick', attack: 0.002, tau: 0.34, drop: 3.2, dropTau: 0.045 },

  // ── 2026-12-24 扩展 · 第五组（ACS 会话追加 · 只追加）──────────────
  // 音色类型：拇指琴 · 击弦 · 风铃 · 提示音 · 弓弦长音 · 低频冲击
  kalimba:  { attack: 0.002, decay: 0.35, sustain: 0.05, release: 0.20,
              harmonics: [[1, 1.0, 'sine'], [2, 0.28, 'sine'], [5, 0.12, 'sine'], [8, 0.04, 'sine']] },
  dulcimer: { attack: 0.002, decay: 0.50, sustain: 0.12, release: 0.30,
              harmonics: [[1, 1.0, 'triangle'], [2, 0.36, 'sine'], [3, 0.18, 'sine'], [4.2, 0.08, 'sine']] },
  chime:    { attack: 0.001, decay: 0.70, sustain: 0.03, release: 0.60,
              harmonics: [[1, 1.0, 'sine'], [2.4, 0.30, 'sine'], [4.9, 0.14, 'sine'], [7.3, 0.06, 'sine']] },
  ping:     { attack: 0.001, decay: 0.09, sustain: 0.02, release: 0.05,
              harmonics: [[1, 1.0, 'sine'], [2.01, 0.28, 'sine'], [4, 0.10, 'sine']] },
  bowed:    { attack: 0.60, decay: 1.40, sustain: 0.90, release: 0.80,
              harmonics: [[1, 1.0, 'saw'], [1.003, 0.42, 'saw'], [2, 0.20, 'triangle']] },
  impact:   { mode: 'kick', attack: 0.002, tau: 0.20, drop: 1.6, dropTau: 0.05 },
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
    if (spec.mode === 'kick' || spec.mode === 'tom') {
      phase += (midiToHz(midi) * (1 + spec.drop * Math.exp(-tt / spec.dropTau))) / sr;
      s = Math.sin(2 * Math.PI * phase);
    } else if (spec.mode === 'snare') {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      phase += midiToHz(midi) / sr;
      s = 0.65 * (seed / 2147483648 - 1) + 0.35 * Math.sin(2 * Math.PI * phase);
    } else if (spec.mode === 'clap') {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const burst = tt < 0.011 ? 1 : tt < 0.022 ? 0.45 : tt < 0.033 ? 0.8 : 1;
      s = (seed / 2147483648 - 1) * burst;
    } else if (spec.mode === 'cowbell') {
      const p1 = tt * 587, p2 = tt * 845;
      s = (((p1 - Math.floor(p1)) < 0.5 ? 1 : -1) + ((p2 - Math.floor(p2)) < 0.5 ? 1 : -1)) * 0.35;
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
