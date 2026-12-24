// src/audio/theme-cli-bridging.js — 「CLI-bridging」宣传片主题曲（代码即乐谱）
// 108 BPM · 4/4（拍 0.556 s · 小节 2.222 s · 54 s ≈ 25 小节）· Em – C – G – D
// 声部：pad / bass（八分推进）· pluck（十六分琶）· kick / hat —— 机关感
// 重摇：node tools/synth.mjs --score src/audio/theme-cli-bridging.js --out promos/cli-bridging/score.wav
import { note, chord } from '../engine/score.js';

const BPM = 108, BEATS = 4;
const BEAT = 60 / BPM, BAR = BEAT * BEATS;
const DURATION = 54;

const PROG = [
  { pad: ['E3', 'G3', 'B3', 'E4'], bass: 'E2', tones: ['E4', 'G4', 'B4', 'E5'] },        // Em
  { pad: ['C3', 'E3', 'G3', 'C4'], bass: 'C2', tones: ['E4', 'G4', 'C5', 'E5'] },        // C
  { pad: ['G3', 'B3', 'D4', 'G4'], bass: 'G2', tones: ['G4', 'B4', 'D5', 'G5'] },        // G
  { pad: ['D3', 'F#3', 'A3', 'D4'], bass: 'D2', tones: ['F#4', 'A4', 'D5', 'F#5'] },     // D
];
const ARP = [0, 1, 2, 1, 3, 2, 1, 2, 0, 2, 1, 3, 2, 1, 2, 0];

export function buildTheme(duration = DURATION) {
  const bars = Math.max(1, Math.ceil(duration / BAR));
  const pad = [], bassT = [], pluck = [], kick = [], hat = [];
  for (let i = 0; i < bars; i++) {
    const t0 = i * BAR, c = PROG[i % PROG.length];
    pad.push(...chord(c.pad, t0, BAR * 0.96, 0.8));
    for (let k = 0; k < 8; k++) bassT.push(note(c.bass, t0 + k * (BEAT / 2), BEAT * 0.42, k % 2 ? 0.6 : 0.85));
    for (let k = 0; k < 16; k++) pluck.push(note(c.tones[ARP[k]], t0 + k * (BEAT / 4), BEAT * 0.22, k % 8 === 0 ? 0.8 : 0.5));
    for (let k = 0; k < 4; k++) kick.push([t0 + k * BEAT, 0.26, 36, k === 0 ? 0.9 : 0.55]);
    for (let k = 0; k < 8; k++) hat.push(note('C6', t0 + k * (BEAT / 2) + 0.015, 0.045, k % 2 ? 0.45 : 0.3));
  }
  return {
    title: 'kotonoha-cli-bridging', bpm: BPM, beatsPerBar: BEATS, duration, sampleRate: 44100, peak: 0.42,
    tracks: [
      { voice: 'pad', gain: 0.18, notes: pad },
      { voice: 'bass', gain: 0.3, notes: bassT },
      { voice: 'pluck', gain: 0.4, notes: pluck },
      { voice: 'kick', gain: 0.28, notes: kick },
      { voice: 'hat', gain: 0.05, notes: hat },
    ],
  };
}

export default buildTheme(DURATION);
