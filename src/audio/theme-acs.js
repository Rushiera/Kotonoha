// src/audio/theme-acs.js — 「ACS」宣传片 v6 主题曲（代码即乐谱 · 120 s · 5 幕动态）
// 96 BPM · 4/4（拍 0.625 s · 小节 2.5 s · 120 s = 48 小节）· 8 小节循环 Cm–Ab–Eb–Bb–Cm–Ab–Fm–Bb
// 幕（对画面 v6：0–27.5 假成功 / 27.5–42.5 接什么 / 42.5–82.5 一次 Run / 82.5–100 回读 / 100–120 收）
//   0–5 冷（bar 0 真静默）· 5–12.5 0004 · 12.5–20 三种假成功 · 20–27.5 它是什么 · 27.5–35 漏斗
//   35–42.5 livo 抽屉 · 42.5–50 main1（begin）· 50–57.5 main1b（span）· 57.5–70 峰（evidence 对照）
//   70–77.5 main1（两闸）· 77.5–82.5 断前（end · 回执到手）· 82.5–97.5 断（drop：回读对账 / verdict）
//   97.5–110 升（归因 → 边界）· 110–115 终（白场）· 115–120 收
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

// 48 小节按幕切（1 小节 = 2.5 s）—— v6 幕界：27.5 / 42.5 / 82.5 / 100 / 110 / 115
function secOf(i) {
  if (i < 2) return 'cold';        // 0–5        冷开（bar 0 真静默）
  if (i < 5) return 'believe';     // 5–12.5     0004 一条 Run
  if (i < 8) return 'build0';      // 12.5–20    三种假成功
  if (i < 11) return 'cost';       // 20–27.5    它是什么
  if (i < 14) return 'three';      // 27.5–35    漏斗
  if (i < 17) return 'ask';        // 35–42.5    livo 抽屉
  if (i < 20) return 'main1';      // 42.5–50    begin
  if (i < 23) return 'main1b';     // 50–57.5    spans
  if (i < 28) return 'peak';       // 57.5–70    evidence（UNVERIFIED → EFFECTIVE）
  if (i < 31) return 'main1';      // 70–77.5    两闸
  if (i < 33) return 'prebreak';   // 77.5–82.5  end（回执到手 · 抽空）
  if (i < 39) return 'break';      // 82.5–97.5  回读（对账 / verdict）
  if (i < 44) return 'rise';       // 97.5–110   归因 → 边界
  if (i < 46) return 'final';      // 110–115    白场
  return 'tail';                   // 115–120    落款
}

export function buildTheme(duration = DURATION) {
  const bars = Math.max(1, Math.ceil(duration / BAR));
  const pad = [], strings = [], choir = [], bowed = [], sub = [], bassT = [], organ = [];
  const marimba = [], dulcimer = [], harp = [], kalimba = [], flute = [], lead = [], bell = [], chime = [], ping = [];
  const kick = [], snare = [], clap = [], hat = [], shaker = [], rim = [], tom = [], impact = [], crash = [];

  for (let i = 0; i < bars; i++) {
    const t0 = i * BAR;
    const c = PROG[i % PROG.length];
    const mel = MEL[i % MEL.length];
    const s = secOf(i);

    if (s === 'cold') {
      if (i === 0) continue;   // 0–2.5 s：真静默 —— 冷开（只剩画面打字）
      sub.push(note(c.bass, t0, BAR * 0.95, 0.5));
      bowed.push(note(c.pad[0], t0, BAR * 0.95, 0.45));
    } else if (s === 'believe') {
      pad.push(...chord(c.pad, t0, BAR * 0.96, 0.45));
      sub.push(note(c.bass, t0, BAR * 0.95, 0.5));
      for (let k = 0; k < 4; k++) kalimba.push(note(c.tones[ARP4[k]], t0 + k * (BEAT / 2), BEAT * 0.5, k === 0 ? 0.5 : 0.38));
      if (i === 3) bell.push(note(c.tones[3], t0, BEAT * 2, 0.45));
    } else if (s === 'build0') {
      pad.push(...chord(c.pad, t0, BAR * 0.96, 0.55));
      strings.push(...chord(c.pad, t0, BAR * 0.96, 0.35));
      sub.push(note(c.bass, t0, BAR * 0.95, 0.55));
      bassT.push(note(c.bass, t0, BEAT * 1.6, 0.65), note(c.bass, t0 + BEAT * 2, BEAT * 1.3, 0.5));
      for (let k = 0; k < 8; k++) marimba.push(note(c.tones[ARP8[k]], t0 + k * (BEAT / 2), BEAT * 0.42, k % 4 === 0 ? 0.7 : 0.5));
      for (let k = 0; k < 8; k++) hat.push(note('C6', t0 + k * (BEAT / 2), 0.05, k % 2 ? 0.24 : 0.38));
      kick.push([t0, 0.18, 40, 0.52], [t0 + BEAT * 2, 0.18, 40, 0.46]);
      if (i === 6) for (let k = 0; k < 8; k++) tom.push([t0 + k * (BEAT / 4), 0.12, 50 - k * 2, 0.36 + k * 0.04]);
    } else if (s === 'hit') {
      strings.push(...chord(c.pad, t0, BAR * 0.96, 0.5));
      pad.push(...chord(c.pad, t0, BAR * 0.96, 0.8));
      sub.push(note(c.bass, t0, BAR * 0.95, 0.65));
      bassT.push(note(c.bass, t0, BEAT * 2.2, 0.75));
      choir.push(...chord(c.pad, t0, BAR * 0.98, 0.68));
      kick.push([t0, 0.2, 40, 0.7], [t0 + BEAT * 2, 0.2, 40, 0.6]);
    } else if (s === 'truth') {
      pad.push(...chord(c.pad, t0, BAR * 0.96, 0.7));
      strings.push(...chord(c.pad, t0, BAR * 0.96, 0.5));
      choir.push(...chord(c.pad, t0, BAR * 0.98, 0.55));
      sub.push(note(c.bass, t0, BAR * 0.95, 0.55));
      for (let k = 0; k < 8; k++) harp.push(note(c.tones[ARP8[k]], t0 + k * (BEAT / 2), BEAT * 0.5, k % 2 === 0 ? 0.68 : 0.5));
      bell.push(note(c.tones[3], t0, BEAT * 2, 0.55));
      if (i === 9) chime.push(note(c.tones[1], t0 + BEAT * 2, BEAT * 2, 0.5));
    } else if (s === 'ask') {
      organ.push(...chord(c.pad, t0, BEAT * 1.6, 0.5));
      sub.push(note(c.bass, t0, BAR * 0.95, 0.5));
      bowed.push(note(c.pad[0], t0, BAR * 0.95, 0.45));
      if (i === 11) {
        for (let k = 0; k < 4; k++) kalimba.push(note(c.tones[ARP4[k]], t0 + k * BEAT, BEAT * 0.9, 0.42));
      }
    } else if (s === 'cost') {
      pad.push(...chord(c.pad, t0, BAR * 0.96, 0.68));
      strings.push(...chord(c.pad, t0, BAR * 0.96, 0.38));
      sub.push(note(c.bass, t0, BAR * 0.95, 0.55));
      bassT.push(note(c.bass, t0, BEAT * 1.5, 0.75), note(c.bass, t0 + BEAT * 2, BEAT * 1.3, 0.55));
      kick.push([t0, 0.18, 40, 0.6], [t0 + BEAT * 2, 0.18, 40, 0.5]);
      for (let k = 0; k < 8; k++) hat.push(note('C6', t0 + k * (BEAT / 2), 0.05, k % 2 ? 0.26 : 0.4));
      for (let k = 0; k < 8; k++) marimba.push(note(c.tones[ARP8[k]], t0 + k * (BEAT / 2), BEAT * 0.4, k % 4 === 0 ? 0.62 : 0.45));
      if (i === 10) organ.push(...chord(c.pad, t0, BEAT * 1.6, 0.5));
    } else if (s === 'three') {
      strings.push(...chord(c.pad, t0, BAR * 0.96, 0.5));
      pad.push(...chord(c.pad, t0, BAR * 0.96, 0.62));
      organ.push(...chord(c.pad, t0, BEAT * 1.6, 0.55));
      sub.push(note(c.bass, t0, BAR * 0.95, 0.55));
      bassT.push(note(c.bass, t0, BEAT * 1.5, 0.75), note(c.bass, t0 + BEAT * 2, BEAT * 1.3, 0.6));
      for (let k = 0; k < 8; k++) marimba.push(note(c.tones[ARP8[k]], t0 + k * (BEAT / 2), BEAT * 0.4, k % 4 === 0 ? 0.72 : 0.52));
      kick.push([t0, 0.18, 40, 0.6], [t0 + BEAT * 2, 0.18, 40, 0.5]);
      for (let k = 0; k < 8; k++) hat.push(note('C6', t0 + k * (BEAT / 2), 0.04, k % 2 ? 0.26 : 0.4));
    } else if (s === 'main1' || s === 'main1b' || s === 'peak') {
      const hi = s !== 'main1';
      strings.push(...chord(c.pad, t0, BAR * 0.96, 0.5));
      organ.push(...chord(c.pad, t0, BEAT * 1.6, 0.68), ...chord(c.pad, t0 + BEAT * 2.5, BEAT * 1.1, 0.52));
      bassT.push(note(c.bass, t0, BEAT * 1.5, 0.85), note(c.bass, t0 + BEAT * 1.5, BEAT * 0.4, 0.55), note(c.bass, t0 + BEAT * 2, BEAT * 1.5, 0.75));
      for (let k = 0; k < 8; k++) dulcimer.push(note(c.tones[ARP8[k]], t0 + k * (BEAT / 2), BEAT * 0.36, k % 2 === 0 ? 0.8 : 0.56));
      kick.push([t0, 0.2, 40, 0.74], [t0 + BEAT * 2, 0.2, 40, 0.66]);
      snare.push([t0 + BEAT, 0.08, 60, 0.44], [t0 + BEAT * 3, 0.08, 60, 0.48]);
      for (let k = 0; k < 16; k++) hat.push(note('C6', t0 + k * (BEAT / 4), 0.04, k % 4 === 0 ? 0.44 : k % 2 === 0 ? 0.3 : 0.22));
      for (let k = 0; k < 4; k++) flute.push(note(mel[k], t0 + k * BEAT, BEAT * 0.9, 0.55));
      if (hi) {
        for (let k = 0; k < 4; k++) lead.push(note(mel[k], t0 + k * BEAT, BEAT * 0.92, 0.68));
        if (s === 'peak') {
          for (let k = 0; k < 4; k++) kick.push([t0 + (k * 2 + 1) * BEAT, 0.16, 40, 0.45]);
          clap.push([t0 + BEAT, 0.06, 60, 0.26], [t0 + BEAT * 3, 0.06, 60, 0.28]);
          for (let k = 0; k < 8; k++) shaker.push(note('C6', t0 + k * (BEAT / 2) + BEAT / 4, 0.04, 0.3));
          if (i % 2 === 0) ping.push(note('C6', t0, BEAT * 0.5, 0.5));
        }
      }
    } else if (s === 'prebreak') {
      strings.push(...chord(c.pad, t0, BAR * 0.96, 0.45));
      pad.push(...chord(c.pad, t0, BAR * 0.96, 0.55));
      choir.push(...chord(c.pad, t0, BAR * 0.98, 0.5));
      sub.push(note(c.bass, t0, BAR * 0.95, 0.5));
      for (let k = 0; k < 8; k++) harp.push(note(c.tones[ARP8[k]], t0 + k * (BEAT / 2), BEAT * 0.5, k % 2 === 0 ? 0.66 : 0.48));
      if (i === 32) for (let k = 0; k < 8; k++) tom.push([t0 + k * (BEAT / 4), 0.12, 48 - k * 2, 0.4 + k * 0.03]);
    } else if (s === 'break') {
      // 断：无鼓、无贝斯 —— 合唱 / 弓弦 / 竖琴 / 钟
      pad.push(...chord(c.pad, t0, BAR * 0.96, 0.55));
      choir.push(...chord(c.pad, t0, BAR * 0.98, 0.58));
      bowed.push(note(c.pad[0], t0, BAR * 0.95, 0.5));
      if (i % 2 === 0) sub.push(note(c.bass, t0, BAR * 0.96, 0.55));
      for (let k = 0; k < 8; k++) harp.push(note(c.tones[ARP8[k]], t0 + k * (BEAT / 2), BEAT * 0.5, k % 2 === 0 ? 0.7 : 0.5));
      if (i % 2 === 0) bell.push(note(c.tones[3], t0, BEAT * 2, 0.58));
      if (i % 4 === 2) chime.push(note(c.tones[1], t0 + BEAT * 2, BEAT * 2, 0.5));
    } else if (s === 'rise') {
      strings.push(...chord(c.pad, t0, BAR * 0.96, 0.5));
      organ.push(...chord(c.pad, t0, BEAT * 1.3, 0.6));
      bassT.push(note(c.bass, t0, BEAT * 2, 0.75), note(c.bass, t0 + BEAT * 2, BEAT * 1.2, 0.6));
      for (let k = 0; k < 8; k++) marimba.push(note(c.tones[ARP8[k]], t0 + k * (BEAT / 2), BEAT * 0.4, k % 4 === 0 ? 0.8 : 0.56));
      for (let k = 0; k < 4; k++) kick.push([t0 + k * BEAT, 0.18, 40, k === 0 ? 0.6 : 0.5]);
      for (let k = 0; k < 8; k++) hat.push(note('C6', t0 + k * (BEAT / 2), 0.05, k % 2 ? 0.3 : 0.45));
      if (i === 43) for (let k = 0; k < 8; k++) tom.push([t0 + k * (BEAT / 4), 0.12, 50 - k * 2, 0.45 + k * 0.04]);
    } else if (s === 'final') {
      pad.push(...chord(c.pad, t0, BAR * 0.99, 0.85));
      choir.push(...chord(c.pad, t0, BAR * 0.99, 0.6));
      strings.push(...chord(c.pad, t0, BAR * 0.99, 0.55));
      sub.push(note(c.bass, t0, BAR * 0.95, 0.6));
      bassT.push(note(c.bass, t0, BAR * 0.9, 0.7));
      if (i === 45) {
        lead.push(note(mel[0], t0, BEAT * 2, 0.6));
        bell.push(note(c.tones[3], t0, BEAT * 2, 0.5));
      }
    } else {
      // tail
      pad.push(...chord(c.pad, t0, BAR * 0.99, 0.6));
      sub.push(note(c.bass, t0, BAR * 0.95, 0.5));
      bell.push(note(c.tones[3], t0 + 0.05, BEAT * 2, 0.45));
    }
  }

  // 跨幕撞点（按画面秒对齐 v6：27.5 / 42.5 / 82.5 / 100 / 110 / 115）
  impact.push([27.5, 0.45, 36, 0.55]);
  crash.push([27.5, 0.5, 60, 0.36]);
  impact.push([42.5, 0.5, 36, 0.8]);
  crash.push([42.5, 0.5, 60, 0.5]);
  impact.push([64.9, 0.45, 33, 0.62]);
  crash.push([64.9, 0.5, 60, 0.55]);
  impact.push([82.5, 0.5, 33, 0.62]);
  crash.push([82.5, 0.5, 60, 0.48]);
  impact.push([100.0, 0.5, 33, 0.55]);
  impact.push([110.0, 0.6, 33, 0.85]);
  crash.push([110.0, 0.7, 60, 0.55]);
  crash.push([115.0, 0.4, 60, 0.45]);
  [7.6, 12.9, 14.9, 16.9, 27.9, 28.9, 29.9, 45.1, 53.2, 62.3, 64.9, 72.2, 81.1, 88.3, 92.9, 94.9, 100.3, 104.0].forEach((tt) => rim.push([tt, 0.02, 60, 0.42]));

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
