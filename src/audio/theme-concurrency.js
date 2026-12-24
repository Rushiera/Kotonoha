// src/audio/theme-concurrency.js — 「并发协议」宣传片主题曲（代码即乐谱）
// 100 BPM · 4/4（拍 0.6 s · 小节 2.4 s · 60 s = 25 小节）· Dm – Bb – F – C
// 声部：pad / bass / pluck（八分琶）· kick / hat（拍点 = 调度器 tick）
// 重摇：node tools/synth.mjs --score src/audio/theme-concurrency.js --out promos/concurrency/score.wav
import { note, chord } from '../engine/score.js';

const BPM = 100, BEATS = 4;
const BEAT = 60 / BPM, BAR = BEAT * BEATS;
const DURATION = 60;

const PROG = [
  { pad: ['D3', 'F3', 'A3', 'D4'], bass: 'D2', tones: ['D4', 'F4', 'A4', 'D5'] },     // Dm
  { pad: ['Bb2', 'D3', 'F3', 'Bb3'], bass: 'Bb1', tones: ['D4', 'F4', 'Bb4', 'D5'] }, // Bb
  { pad: ['F3', 'A3', 'C4', 'F4'], bass: 'F2', tones: ['F4', 'A4', 'C5', 'F5'] },     // F
  { pad: ['C3', 'E3', 'G3', 'C4'], bass: 'C2', tones: ['E4', 'G4', 'C5', 'E5'] },     // C
];
const ARP = [0, 2, 1, 2, 0, 3, 2, 1];

export function buildTheme(duration = DURATION) {
  const bars = Math.max(1, Math.ceil(duration / BAR));
  const pad = [], bassT = [], pluck = [], kick = [], hat = [];
  for (let i = 0; i < bars; i++) {
    const t0 = i * BAR, c = PROG[i % PROG.length];
    pad.push(...chord(c.pad, t0, BAR * 0.97, 0.85));
    bassT.push(note(c.bass, t0, BEAT * 1.1, 0.9));
    bassT.push(note(c.bass, t0 + BEAT * 2, BEAT * 0.9, 0.8));
    for (let k = 0; k < 8; k++) pluck.push(note(c.tones[ARP[k]], t0 + k * (BEAT / 2), BEAT * 0.38, k % 4 === 0 ? 0.85 : 0.6));
    for (let k = 0; k < 4; k++) kick.push([t0 + k * BEAT, 0.28, 36, k === 0 ? 0.9 : 0.6]);
    for (let k = 0; k < 8; k++) hat.push(note('C6', t0 + k * (BEAT / 2) + 0.02, 0.05, k % 2 ? 0.5 : 0.32));
  }
  return {
    title: 'kotonoha-concurrency', bpm: BPM, beatsPerBar: BEATS, duration, sampleRate: 44100, peak: 0.42,
    tracks: [
      { voice: 'pad', gain: 0.2, notes: pad },
      { voice: 'bass', gain: 0.32, notes: bassT },
      { voice: 'pluck', gain: 0.42, notes: pluck },
      { voice: 'kick', gain: 0.3, notes: kick },
      { voice: 'hat', gain: 0.05, notes: hat },
    ],
  };
}

export default buildTheme(DURATION);
