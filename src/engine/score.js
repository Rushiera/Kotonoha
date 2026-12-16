// src/engine/score.js — 乐谱 helper：把「音名 → MIDI」与常用写法收成一行
// 与 scenes 同款：旋律即代码（src/audio/*.js）——改一个数 / 一个音，重跑 synth 即可听。
// 契约：synth 吃 { bpm, beatsPerBar, duration, sampleRate?, peak?, tracks: [{voice, gain?, notes: [[t, dur, midi, vel?]]}] }

const PITCH = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** 音名 → MIDI（'A4' → 69 · 'C#5' → 73 · 'Bb3' → 58）；数字原样返回 */
export function midi(name) {
  if (typeof name === 'number') return name;
  const m = /^([A-Ga-g])([#b]?)(-?\d)$/.exec(name);
  if (!m) throw new Error(`bad note name: ${name}`);
  const pc = PITCH[m[1].toUpperCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return 12 * (Number(m[3]) + 1) + pc;
}

/** 单个音符事件：[t, dur, midi, vel] */
export function note(name, t, dur, vel = 1) {
  return [t, dur, midi(name), vel];
}

/** 和弦：同一时刻多个音 → 音符事件数组（用 ...chord(...) 展开） */
export function chord(names, t, dur, vel = 1) {
  return names.map((n) => note(n, t, dur, vel));
}

/** 旋律：[[name, t, dur, vel?], ...] → 事件数组 */
export function seq(rows) {
  return rows.map(([name, t, dur, vel]) => note(name, t, dur, vel ?? 1));
}
