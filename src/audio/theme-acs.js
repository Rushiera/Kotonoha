// src/audio/theme-acs.js — 「ACS」宣传片 v2 主题曲（代码即乐谱 · 120 s）
// 96 BPM · 4/4（拍 0.625 s · 小节 2.5 s · 120 s = 48 小节）· 8 小节循环 Cm–Ab–Eb–Bb–Cm–Ab–Fm–Bb
// 声部：pad / strings / choir / bowed / sub / bass / organ / marimba / dulcimer / harp / kalimba /
//       flute / lead / bell / chime / ping ｜ 鼓：kick / snare / clap / hat / shaker / rim / tom / impact / crash
// 结构：0–20 intro（弓弦 + 拇指琴 + 风铃）→ 20–40 build（弦乐 + 木琴 + 贝斯）→ 40–60 main1（风琴 + 笛 + 鼓组）
//       → 60–80 break（合唱 + 竖琴 + 弓弦）→ 80–100 rise（木琴 + tom 过渡）→ 100–120 main2（全编制 + 主旋律）
// 重摇：node tools/synth.mjs --score src/audio/theme-acs.js --out promos/acs/score.wav
import { note, chord } from '../engine/score.js';

const BPM = 96, BEATS = 4;
const BEAT = 60 / BPM, BAR = BEAT * BEATS;   // 0.625 s · 2.5 s
const DURATION = 120;

const PROG = [
  { pad: ['C3', 'Eb3', 'G3', 'C4'], bass: 'C2', tones: ['Eb4', 'G4', 'C5', 'Eb5'] },
  { pad: ['Ab2', 'C3', 'Eb3', 'Ab3'], bass: 'Ab1', tones: ['C4', 'Eb4', 'Ab4', 'C5'] },
  { pad: ['Eb3', 'G3', 'Bb3', 'Eb4'], bass: 'Eb2', tones: ['G4', 'Bb4', 'Eb5', 'G5'] },
  { pad: ['Bb2', 'D3', 'F3', 'Bb3'], bass: 'Bb1', tones: ['D4', 'F4', 'Bb4', 'D5'] },
  { pad: ['C3', 'Eb3', 'G3', 'C4'], bass: 'C2', tones: ['Eb4', 'G4', 'C5', 'Eb5'] },
  { pad: ['Ab2', 'C3', 'Eb3', 'Ab3'], bass: 'Ab1', tones: ['C4', 'Eb4', 'Ab4', 'C5'] },
  { pad: ['F2', 'Ab2', 'C3', 'F3'], bass: 'F1', tones: ['Ab3', 'C4', 'F4', 'Ab4'] },
  { pad: ['Bb2', 'D3', 'F3', 'Bb3'], bass: 'Bb1', tones: ['D4', 'F4', 'Bb4', 'D5'] },
];
const ARP4 = [0, 2, 1, 3];
const ARP8 = [0, 1, 2, 3, 2, 1, 0, 2];
const MEL = [
  ['Eb5', 'G5', 'F5', 'Eb5'],
  ['C5', 'G4', 'Ab4', 'C5'],
  ['Bb4', 'Eb5', 'D5', 'Bb4'],
  ['D5', 'F5', 'Eb5', 'D5'],
  ['Eb5', 'G5', 'C6', 'Bb5'],
  ['Ab5', 'G5', 'Eb5', 'C5'],
  ['F5', 'Ab5', 'G5', 'F5'],
  ['D5', 'F5', 'Bb5', 'D6'],
];

export function buildTheme(duration = DURATION) {
  const bars = Math.max(1, Math.ceil(duration / BAR));
  const pad = [], strings = [], choir = [], bowed = [], sub = [], bassT = [], organ = [];
  const marimba = [], dulcimer = [], harp = [], kalimba = [], flute = [], lead = [], bell = [], chime = [], ping = [];
  const kick = [], snare = [], clap = [], hat = [], shaker = [], rim = [], tom = [], impact = [], crash = [];

  for (let i = 0; i < bars; i++) {
    const t0 = i * BAR;
    const c = PROG[i % PROG.length];
    const mel = MEL[i % MEL.length];
    const sec = i < 8 ? 'intro' : i < 16 ? 'build' : i < 24 ? 'main1' : i < 32 ? 'break' : i < 40 ? 'rise' : 'main2';

    pad.push(...chord(c.pad, t0, BAR * 0.96, sec === 'intro' || sec === 'break' ? 0.78 : 0.88));

    if (sec === 'intro') {
      bowed.push(note(c.pad[0], t0, BAR * 0.9, 0.5));
      if (i % 2 === 0) sub.push(note(c.bass, t0, BAR * 0.9, 0.55));
      for (let k = 0; k < 4; k++) kalimba.push(note(c.tones[ARP4[k]], t0 + k * (BEAT / 2), BEAT * 0.45, k === 0 ? 0.8 : 0.55));
      if (i % 4 === 0) chime.push(note(c.tones[3], t0, BEAT * 2, 0.6));
    } else if (sec === 'build') {
      strings.push(...chord(c.pad, t0, BAR * 0.96, 0.5));
      bassT.push(note(c.bass, t0, BEAT * 2.2, 0.8), note(c.bass, t0 + BEAT * 2, BEAT * 1.2, 0.6));
      for (let k = 0; k < 8; k++) marimba.push(note(c.tones[ARP8[k]], t0 + k * (BEAT / 2), BEAT * 0.42, k % 4 === 0 ? 0.85 : 0.6));
      for (let k = 0; k < 8; k++) hat.push(note('C6', t0 + k * (BEAT / 2), 0.05, k % 2 ? 0.28 : 0.42));
      rim.push([t0 + BEAT, 0.02, 60, 0.45], [t0 + BEAT * 3, 0.02, 60, 0.45]);
      kick.push([t0, 0.18, 40, 0.5], [t0 + BEAT * 2, 0.18, 40, 0.45]);
      if (i >= 12) for (let k = 0; k < 4; k++) flute.push(note(mel[k], t0 + k * BEAT, BEAT * 0.9, 0.55));
    } else if (sec === 'main1') {
      strings.push(...chord(c.pad, t0, BAR * 0.96, 0.5));
      organ.push(...chord(c.pad, t0, BEAT * 1.6, 0.7), ...chord(c.pad, t0 + BEAT * 2.5, BEAT * 1.1, 0.55));
      bassT.push(note(c.bass, t0, BEAT * 1.5, 0.85), note(c.bass, t0 + BEAT * 1.5, BEAT * 0.4, 0.55), note(c.bass, t0 + BEAT * 2, BEAT * 1.5, 0.75));
      for (let k = 0; k < 8; k++) dulcimer.push(note(c.tones[ARP8[k]], t0 + k * (BEAT / 2), BEAT * 0.36, k % 2 === 0 ? 0.8 : 0.55));
      kick.push([t0, 0.2, 40, 0.72], [t0 + BEAT * 2, 0.2, 40, 0.66]);
      snare.push([t0 + BEAT, 0.08, 60, 0.42], [t0 + BEAT * 3, 0.08, 60, 0.48]);
      for (let k = 0; k < 16; k++) hat.push(note('C6', t0 + k * (BEAT / 4), 0.04, k % 4 === 0 ? 0.42 : k % 2 === 0 ? 0.3 : 0.22));
      for (let k = 0; k < 4; k++) flute.push(note(mel[k], t0 + k * BEAT, BEAT * 0.9, 0.62));
    } else if (sec === 'break') {
      choir.push(...chord(c.pad, t0, BAR * 0.98, 0.55));
      bowed.push(note(c.pad[0], t0, BAR * 0.95, 0.5));
      if (i % 2 === 0) sub.push(note(c.bass, t0, BAR * 0.96, 0.6));
      for (let k = 0; k < 8; k++) harp.push(note(c.tones[ARP8[k]], t0 + k * (BEAT / 2), BEAT * 0.5, k % 2 === 0 ? 0.72 : 0.5));
      if (i % 2 === 0) bell.push(note(c.tones[3], t0, BEAT * 2, 0.62));
      if (i % 4 === 2) chime.push(note(c.tones[1], t0 + BEAT * 2, BEAT * 2, 0.5));
    } else if (sec === 'rise') {
      strings.push(...chord(c.pad, t0, BAR * 0.96, 0.5));
      organ.push(...chord(c.pad, t0, BEAT * 1.2, 0.6));
      bassT.push(note(c.bass, t0, BEAT * 2, 0.8), note(c.bass, t0 + BEAT * 2, BEAT * 1.2, 0.62));
      for (let k = 0; k < 8; k++) marimba.push(note(c.tones[ARP8[k]], t0 + k * (BEAT / 2), BEAT * 0.4, k % 4 === 0 ? 0.82 : 0.58));
      for (let k = 0; k < 4; k++) kick.push([t0 + k * BEAT, 0.18, 40, k === 0 ? 0.62 : 0.5]);
      for (let k = 0; k < 8; k++) hat.push(note('C6', t0 + k * (BEAT / 2), 0.05, k % 2 ? 0.3 : 0.45));
      if (i >= 36) for (let k = 0; k < 4; k++) flute.push(note(mel[k], t0 + k * BEAT, BEAT * 0.9, 0.58));
      if (i === 39) for (let k = 0; k < 8; k++) tom.push([t0 + k * (BEAT / 4), 0.12, 50 - k * 2, 0.45 + k * 0.03]);
    } else {
      strings.push(...chord(c.pad, t0, BAR * 0.96, 0.5));
      organ.push(...chord(c.pad, t0, BEAT * 1.4, 0.72), ...chord(c.pad, t0 + BEAT * 2, BEAT * 1.4, 0.6));
      bassT.push(note(c.bass, t0, BEAT * 1.5, 0.88), note(c.bass, t0 + BEAT * 1.5, BEAT * 0.45, 0.55), note(c.bass, t0 + BEAT * 2, BEAT * 1.5, 0.78));
      for (let k = 0; k < 8; k++) dulcimer.push(note(c.tones[ARP8[k]], t0 + k * (BEAT / 2), BEAT * 0.36, k % 2 === 0 ? 0.82 : 0.56));
      for (let k = 0; k < 4; k++) kick.push([t0 + k * BEAT, 0.2, 38, k % 2 === 0 ? 0.78 : 0.62]);
      snare.push([t0 + BEAT, 0.08, 60, 0.55], [t0 + BEAT * 3, 0.08, 60, 0.6]);
      clap.push([t0 + BEAT, 0.06, 60, 0.28], [t0 + BEAT * 3, 0.06, 60, 0.3]);
      for (let k = 0; k < 16; k++) hat.push(note('C6', t0 + k * (BEAT / 4), 0.04, k % 4 === 0 ? 0.45 : k % 2 === 0 ? 0.3 : 0.2));
      for (let k = 0; k < 8; k++) shaker.push(note('C6', t0 + k * (BEAT / 2) + BEAT / 4, 0.04, 0.32));
      for (let k = 0; k < 4; k++) {
        lead.push(note(mel[k], t0 + k * BEAT, BEAT * 0.92, 0.72));
        flute.push(note(mel[k], t0 + k * BEAT, BEAT * 0.9, 0.4));
      }
      if (i % 2 === 0) ping.push(note('C6', t0, BEAT * 0.5, 0.5));
      if (i === 40) impact.push([t0, 0.5, 36, 0.85]);
      if (i === 40 || i === 44) crash.push([t0, 0.5, 60, 0.55]);
      if (i === 47) impact.push([t0, 0.6, 33, 0.8]);
    }
  }
  return {
    title: 'kotonoha-acs', bpm: BPM, beatsPerBar: BEATS, duration, sampleRate: 44100, peak: 0.42,
    tracks: [
      { voice: 'pad', gain: 0.20, notes: pad },
      { voice: 'strings', gain: 0.13, notes: strings },
      { voice: 'choir', gain: 0.16, notes: choir },
      { voice: 'bowed', gain: 0.10, notes: bowed },
      { voice: 'sub', gain: 0.26, notes: sub },
      { voice: 'bass', gain: 0.30, notes: bassT },
      { voice: 'organ', gain: 0.13, notes: organ },
      { voice: 'marimba', gain: 0.22, notes: marimba },
      { voice: 'dulcimer', gain: 0.20, notes: dulcimer },
      { voice: 'harp', gain: 0.18, notes: harp },
      { voice: 'kalimba', gain: 0.22, notes: kalimba },
      { voice: 'flute', gain: 0.16, notes: flute },
      { voice: 'lead', gain: 0.20, notes: lead },
      { voice: 'bell', gain: 0.14, notes: bell },
      { voice: 'chime', gain: 0.14, notes: chime },
      { voice: 'ping', gain: 0.10, notes: ping },
      { voice: 'kick', gain: 0.24, notes: kick },
      { voice: 'snare', gain: 0.12, notes: snare },
      { voice: 'clap', gain: 0.12, notes: clap },
      { voice: 'hat', gain: 0.05, notes: hat },
      { voice: 'shaker', gain: 0.04, notes: shaker },
      { voice: 'rim', gain: 0.07, notes: rim },
      { voice: 'tom', gain: 0.15, notes: tom },
      { voice: 'impact', gain: 0.28, notes: impact },
      { voice: 'crash', gain: 0.10, notes: crash },
    ],
  };
}

export default buildTheme(DURATION);
