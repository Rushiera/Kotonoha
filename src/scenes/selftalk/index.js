// selftalk/index.js — 「Majordomo 自述」v2 装配：分段加载（按段推进，未建的段不挂）。
// 现行：段 1「捞起」（0–58 s）。段 2–6 待她点头后按段追加（data/segments.json 同步）。
import { buildAct1, ACT1 } from './act1.js';

export const SEGMENTS = [ACT1];

export function buildSelftalk(env) {
  const shots = [];
  let t0 = 0;
  for (const seg of SEGMENTS) {
    if (seg.id === 'act1') shots.push(...buildAct1(env, t0));
    t0 = Math.max(t0, seg.end);
  }
  const total = shots.reduce((m, s) => Math.max(m, s.end), 0);
  return { shots, total };
}
