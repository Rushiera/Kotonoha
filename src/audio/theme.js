// src/audio/theme.js — Kotonoha 主题曲（自产 BGM · 代码即乐谱 · 按 config.timeline.duration 自动铺小节）
// 100 BPM · 4/4（小节 2.4 s）· 4 小节循环 Am–F–C–G · 4 声部 + 鼓组（kick / snare / hat）· peak 0.45
// duration 取自 config.json → timeline.duration（§2.1 单一来源）——片长变了重摇一次即可
// 改完重摇：node tools/synth.mjs          （默认读本文件 → assets/score.wav）
import { readFileSync } from 'node:fs';
import { note, chord } from '../engine/score.js';

const BPM = 100, BEATS = 4;
const BEAT = 60 / BPM, BAR = BEAT * BEATS;      // 0.6 s / 2.4 s

const PROG = [
  { pad: ['A3', 'C4', 'E4', 'A4'], bass: 'A2', tones: ['A4', 'C5', 'E5', 'A5'] },   // Am
  { pad: ['F3', 'A3', 'C4', 'F4'], bass: 'F2', tones: ['F4', 'A4', 'C5', 'F5'] },   // F
  { pad: ['E3', 'G3', 'C4', 'E4'], bass: 'C3', tones: ['E4', 'G4', 'C5', 'E5'] },   // C
  { pad: ['G3', 'B3', 'D4', 'G4'], bass: 'G2', tones: ['G4', 'B4', 'D5', 'G5'] },   // G
];
const MEL = [1, 2, 3, 2];       // 每拍一音（0 根 / 1 三 / 2 五 / 3 高八）

/** 按 duration（秒）铺 bars 个小节 → score 对象（synth 契约） */
export function buildTheme(duration) {
  const bars = Math.max(1, Math.ceil(duration / BAR));
  const pad = [], bass = [], pluck = [], bell = [], kick = [], snare = [], hat = [];
  for (let i = 0; i < bars; i++) {
    const t0 = i * BAR, c = PROG[i % PROG.length];
    pad.push(...chord(c.pad, t0, BAR * 0.98, 0.9));
    bass.push(note(c.bass, t0, BEAT * 1.9, 0.9), note(c.bass, t0 + BEAT * 2, BEAT * 1.9, 0.85));
    for (let k = 0; k < 4; k++) pluck.push(note(c.tones[MEL[k]], t0 + k * BEAT, BEAT * 0.6, k === 0 ? 1 : 0.85));
    for (let k = 0; k < 4; k++) hat.push(note('C6', t0 + (k + 0.5) * BEAT, 0.08, 0.6));
    kick.push(note('C2', t0, 0.24, 0.9), note('C2', t0 + BEAT * 2, 0.24, 0.8));
    snare.push(note('D3', t0 + BEAT, 0.16, 0.8), note('D3', t0 + BEAT * 3, 0.16, 0.8));
    if (i % 4 === 0) bell.push(note(c.tones[3], t0, 1.5, 0.85));
  }
  return {
    title: 'kotonoha-theme', bpm: BPM, beatsPerBar: BEATS, duration, sampleRate: 44100, peak: 0.45,
    tracks: [
      { voice: 'pad', gain: 0.20, notes: pad },
      { voice: 'bass', gain: 0.40, notes: bass },
      { voice: 'pluck', gain: 0.72, notes: pluck },
      { voice: 'bell', gain: 0.14, notes: bell },
      { voice: 'kick', gain: 0.35, notes: kick },
      { voice: 'snare', gain: 0.16, notes: snare },
      { voice: 'hat', gain: 0.10, notes: hat },
    ],
  };
}

function durationFromConfig() {
  try {
    const cfg = JSON.parse(readFileSync(new URL('../../config.json', import.meta.url), 'utf8'));
    return Number(cfg?.timeline?.duration) || 12;
  } catch { return 12; }
}

export default buildTheme(durationFromConfig());
