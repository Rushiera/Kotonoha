// src/audio/theme-cli-bridging.js — 「CLI-bridging」宣传片 v4（120 s · 108 BPM · 54 小节）
// Em – C – G – D · 声部：pad · bass · pluck · epiano · vibes · lead · glass · kick · hat · shaker · tick · crash
// 结构跟 v4 幕表走（lvlAt）：
//   0–4.4 静默（只有钟摆 tick） → 4.4–16.6 铺底 → 16.6–21 四谎快切（推进）
//   → 21–33.4 四道防线（groove）→ 33.4–50.2 一条链（满）→ 50.2–53.4 断（抽空 · 只留 pad）
//   → 53.4–58.2 回 → 58.2–70.8 对账（满）→ 70.8–75.2 门禁（满）→ 75.2–77.4 100 例（顶）
//   → 77.4–82.6 转折（抽空 · 拆自己）→ 82.6–87.8 回 → 87.8–106.7 规模（顶）→ 106.7–113.7 边界（轻）
//   → 113.7–120 落名与收
// 重摇：node tools/synth.mjs --score src/audio/theme-cli-bridging.js --out promos/cli-bridging/score.wav
import { note, chord } from '../engine/score.js';

const BPM = 108, BEATS = 4;
const BEAT = 60 / BPM, BAR = BEAT * BEATS, S16 = BEAT / 4;
const DURATION = 120;

const PROG = [
  { pad: ['E3', 'G3', 'B3', 'E4'], bass: 'E2', tones: ['E4', 'G4', 'B4', 'E5'], lead: ['B4', 'E5', 'D5', 'B4'] },   // Em
  { pad: ['C3', 'E3', 'G3', 'C4'], bass: 'C2', tones: ['E4', 'G4', 'C5', 'E5'], lead: ['G4', 'C5', 'E5', 'D5'] },   // C
  { pad: ['G3', 'B3', 'D4', 'G4'], bass: 'G2', tones: ['G4', 'B4', 'D5', 'G5'], lead: ['D5', 'G5', 'B5', 'A5'] },   // G
  { pad: ['D3', 'F#3', 'A3', 'D4'], bass: 'D2', tones: ['F#4', 'A4', 'D5', 'F#5'], lead: ['A4', 'D5', 'F#5', 'E5'] }, // D
];
const ARP = [0, 1, 2, 1, 3, 2, 1, 2, 0, 2, 1, 3, 2, 1, 2, 0];
const LEAD_PAT = [[0, 0.9], [1.0, 0.45], [2.0, 0.9], [3.0, 0.6]];

// 幕的能量档：-1 = 抽空（只留 pad）· 0 = 铺底 · 1 = 推进 · 2 = groove · 3 = 满 · 4 = 顶
function lvlAt(t) {
  if (t < 4.44) return -1;
  if (t < 16.6) return 0;
  if (t < 21.0) return 1;
  if (t < 33.4) return 2;
  if (t < 50.2) return 3;
  if (t < 53.4) return -1;
  if (t < 58.2) return 2;
  if (t < 75.2) return 3;
  if (t < 77.4) return 4;
  if (t < 82.6) return -1;
  if (t < 87.8) return 2;
  if (t < 106.7) return 4;
  if (t < 113.7) return 2;
  if (t < 118.0) return 3;
  return 0;
}

export function buildTheme(duration = DURATION) {
  const bars = Math.max(1, Math.ceil(duration / BAR));
  const pad = [], bassT = [], pluck = [], epiano = [], vibes = [], lead = [], glass = [], kick = [], hat = [], shaker = [], tick = [], crash = [];
  for (let i = 0; i < bars; i++) {
    const t0 = i * BAR, c = PROG[i % PROG.length];
    const L = lvlAt(t0 + 0.01);

    if (t0 >= 4.44) pad.push(...chord(c.pad, t0, BAR * 0.94, L < 0 ? 0.42 : L >= 3 ? 0.8 : 0.62));
    if (L >= 2) {
      epiano.push(...chord(c.pad, t0, BEAT * 1.6, 0.5));
      epiano.push(...chord(c.pad, t0 + BEAT * 2, BEAT * 1.2, 0.42));
    }
    if (L >= 3) {
      for (let k = 0; k < LEAD_PAT.length; k++) lead.push(note(c.lead[k], t0 + LEAD_PAT[k][0] * BEAT, LEAD_PAT[k][1] * BEAT, 0.7));
      if (i % 2 === 0) glass.push(note(c.tones[3], t0, BEAT * 1.2, 0.45));
    }
    if (L === 4 && i % 2 === 0) vibes.push(note(c.tones[2], t0 + BEAT * 2, BEAT * 0.9, 0.45));

    for (let k = 0; k < 16; k++) {
      const ts = t0 + k * S16;
      const lv = lvlAt(ts);
      if (lv < 0) {
        if (ts < 4.44 && k % 8 === 0) tick.push(note('C7', ts, 0.02, 0.22));   // 冷开场的钟摆
        continue;
      }
      if (lv === 0 ? (k % 4 === 0) : (k % 2 === 0 || lv >= 2)) {
        tick.push(note('C7', ts, 0.02, k % 4 === 0 ? 0.5 : 0.26));
      }
      if (lv === 0) {
        if (k % 4 === 0) pluck.push(note(c.tones[ARP[k]], ts, BEAT * 0.24, 0.45));
      } else {
        pluck.push(note(c.tones[ARP[k]], ts, BEAT * 0.22, k % 8 === 0 ? 0.75 : 0.46));
      }
      if (lv >= 1 && k % 2 === 0) bassT.push(note(c.bass, ts, BEAT * 0.42, k % 4 ? 0.6 : 0.85));
      if (lv >= 2 && k % 4 === 0) kick.push([ts, 0.26, 36, k === 0 ? 0.9 : 0.55]);
      if (lv >= 2 && k % 2 === 1) hat.push(note('C6', ts + 0.015, 0.045, k % 4 === 3 ? 0.42 : 0.3));
      if (lv >= 3) shaker.push(note('C6', ts + 0.01, 0.035, k % 4 === 2 ? 0.5 : 0.28));
    }
  }
  // 幕界：crash 标转场（幕 2 起）
  for (const ct of [16.6, 33.4, 58.2, 70.8, 75.2, 87.8, 114.5]) crash.push([ct, 0.5, 60, 0.42]);

  return {
    title: 'kotonoha-cli-bridging-v4', bpm: BPM, beatsPerBar: BEATS, duration, sampleRate: 44100, peak: 0.42,
    tracks: [
      { voice: 'pad', gain: 0.16, notes: pad },
      { voice: 'bass', gain: 0.28, notes: bassT },
      { voice: 'pluck', gain: 0.32, notes: pluck },
      { voice: 'epiano', gain: 0.22, notes: epiano },
      { voice: 'vibes', gain: 0.16, notes: vibes },
      { voice: 'lead', gain: 0.24, notes: lead },
      { voice: 'glass', gain: 0.16, notes: glass },
      { voice: 'kick', gain: 0.26, notes: kick },
      { voice: 'hat', gain: 0.05, notes: hat },
      { voice: 'shaker', gain: 0.07, notes: shaker },
      { voice: 'tick', gain: 0.10, notes: tick },
      { voice: 'crash', gain: 0.10, notes: crash },
    ],
  };
}

export default buildTheme(DURATION);
