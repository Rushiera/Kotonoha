// src/audio/theme-acs.js — 「ACS」宣传片主题曲（代码即乐谱）
// 84 BPM · 4/4（拍 0.714 s · 小节 2.857 s · 54 s ≈ 19 小节）· Cm – Ab – Eb – Bb
// 声部：pad / bass / pluck（疏琶）· bell · hat（轻）——冷、稳、带读数感
// 重摇：node tools/synth.mjs --score src/audio/theme-acs.js --out promos/acs/score.wav
import { note, chord } from '../engine/score.js';

const BPM = 84, BEATS = 4;
const BEAT = 60 / BPM, BAR = BEAT * BEATS;
const DURATION = 54;

const PROG = [
  { pad: ['C3', 'Eb3', 'G3', 'C4'], bass: 'C2', tones: ['Eb4', 'G4', 'C5', 'Eb5'] },       // Cm
  { pad: ['Ab2', 'C3', 'Eb3', 'Ab3'], bass: 'Ab1', tones: ['C4', 'Eb4', 'Ab4', 'C5'] },    // Ab
  { pad: ['Eb3', 'G3', 'Bb3', 'Eb4'], bass: 'Eb2', tones: ['G4', 'Bb4', 'Eb5', 'G5'] },    // Eb
  { pad: ['Bb2', 'D3', 'F3', 'Bb3'], bass: 'Bb1', tones: ['D4', 'F4', 'Bb4', 'D5'] },      // Bb
];
const ARP = [1, 2, 0, 2, 3, 2, 1, 2];

export function buildTheme(duration = DURATION) {
  const bars = Math.max(1, Math.ceil(duration / BAR));
  const pad = [], bassT = [], pluck = [], bell = [], hat = [];
  for (let i = 0; i < bars; i++) {
    const t0 = i * BAR, c = PROG[i % PROG.length];
    pad.push(...chord(c.pad, t0, BAR * 0.98, 0.85));
    bassT.push(note(c.bass, t0, BEAT * 3.4, 0.8));
    for (let k = 0; k < 8; k++) {
      if (k % 2 === 1 && i % 2 === 1) continue;   // 疏一点
      pluck.push(note(c.tones[ARP[k]], t0 + k * (BEAT / 2), BEAT * 0.4, k % 4 === 0 ? 0.8 : 0.55));
    }
    if (i % 2 === 0) bell.push(note(c.tones[3], t0, BEAT * 2, 0.75));
    for (let k = 0; k < 4; k++) hat.push(note('C6', t0 + (k + 0.5) * BEAT, 0.05, 0.35));
  }
  return {
    title: 'kotonoha-acs', bpm: BPM, beatsPerBar: BEATS, duration, sampleRate: 44100, peak: 0.42,
    tracks: [
      { voice: 'pad', gain: 0.22, notes: pad },
      { voice: 'bass', gain: 0.34, notes: bassT },
      { voice: 'pluck', gain: 0.38, notes: pluck },
      { voice: 'bell', gain: 0.16, notes: bell },
      { voice: 'hat', gain: 0.05, notes: hat },
    ],
  };
}

export default buildTheme(DURATION);
