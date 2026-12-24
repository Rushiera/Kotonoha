// src/audio/theme.js — Kotonoha 主题曲（「Majordomo 自述」版 · 代码即乐谱）
// 72 BPM · 4/4（小节 3.333 s）· 8 小节循环：Am F C G | Am F Dm E · peak 0.42
// 声部：pad / bass / pluck / bell / hat（轻）· 默认 duration 120（config.json timeline.duration）
// 改完重摇：node tools/synth.mjs --out assets/promo-score.wav（--score 缺省读本文件）
// 浏览器也直接 import 本模块（无 node:fs 依赖）：preview「音画轨道」用 buildTheme(duration) 取每乐器音符。
import { note, chord } from '../engine/score.js';

const BPM = 72, BEATS = 4;
const BEAT = 60 / BPM, BAR = BEAT * BEATS;      // 0.8333 s / 3.3333 s
const DURATION = 120;

const PROG = [
  { pad: ['A3', 'C4', 'E4', 'A4'], bass: 'A2', tones: ['A4', 'C5', 'E5', 'A5'] },   // Am
  { pad: ['F3', 'A3', 'C4', 'F4'], bass: 'F2', tones: ['F4', 'A4', 'C5', 'F5'] },   // F
  { pad: ['C3', 'E3', 'G3', 'C4'], bass: 'C3', tones: ['E4', 'G4', 'C5', 'E5'] },   // C
  { pad: ['G3', 'B3', 'D4', 'G4'], bass: 'G2', tones: ['G4', 'B4', 'D5', 'G5'] },   // G
  { pad: ['A3', 'C4', 'E4', 'A4'], bass: 'A2', tones: ['A4', 'C5', 'E5', 'A5'] },   // Am
  { pad: ['F3', 'A3', 'C4', 'F4'], bass: 'F2', tones: ['F4', 'A4', 'C5', 'F5'] },   // F
  { pad: ['D3', 'F3', 'A3', 'D4'], bass: 'D2', tones: ['F4', 'A4', 'D5', 'F5'] },   // Dm
  { pad: ['E3', 'G#3', 'B3', 'E4'], bass: 'E2', tones: ['E4', 'G#4', 'B4', 'E5'] }, // E
];
const MEL = [1, 2, 3, 2];       // 每拍一音（0 根 / 1 三 / 2 五 / 3 高八）

/** 按 duration（秒）铺 bars 个小节 → score 对象（synth 契约） */
export function buildTheme(duration = DURATION) {
  const bars = Math.max(1, Math.ceil(duration / BAR));
  const pad = [], bass = [], pluck = [], bell = [], hat = [];
  for (let i = 0; i < bars; i++) {
    const t0 = i * BAR, c = PROG[i % PROG.length];
    pad.push(...chord(c.pad, t0, BAR * 0.98, 0.85));
    bass.push(note(c.bass, t0, BEAT * 3.6, 0.7));
    for (let k = 0; k < 4; k++) pluck.push(note(c.tones[MEL[k]], t0 + k * BEAT, BEAT * 0.5, k === 0 ? 0.9 : 0.7));
    for (let k = 0; k < 4; k++) hat.push(note('C6', t0 + (k + 1) * BEAT - 0.1, 0.06, 0.45));
    if (i % 4 === 0) bell.push(note(c.tones[3], t0, BEAT * 2, 0.8));
  }
  return {
    title: 'kotonoha-selftalk', bpm: BPM, beatsPerBar: BEATS, duration, sampleRate: 44100, peak: 0.42,
    tracks: [
      { voice: 'pad', gain: 0.22, notes: pad },
      { voice: 'bass', gain: 0.34, notes: bass },
      { voice: 'pluck', gain: 0.5, notes: pluck },
      { voice: 'bell', gain: 0.12, notes: bell },
      { voice: 'hat', gain: 0.06, notes: hat },
    ],
  };
}

export default buildTheme(DURATION);
