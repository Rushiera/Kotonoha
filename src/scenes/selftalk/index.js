// selftalk/index.js — 「Majordomo 自述」v2 装配：分段加载（六段全建 · 0–340 s）。
import { buildAct1, ACT1 } from './act1.js';
import { buildAct2, ACT2 } from './act2.js';
import { buildAct3, ACT3 } from './act3.js';
import { buildAct4, ACT4 } from './act4.js';
import { buildAct5, ACT5 } from './act5.js';
import { buildAct6, ACT6 } from './act6.js';

export const SEGMENTS = [ACT1, ACT2, ACT3, ACT4, ACT5, ACT6];

const BUILDERS = { act1: buildAct1, act2: buildAct2, act3: buildAct3, act4: buildAct4, act5: buildAct5, act6: buildAct6 };

export function buildSelftalk(env) {
  const shots = [];
  let t0 = 0;
  for (const seg of SEGMENTS) {
    const b = BUILDERS[seg.id];
    if (b) shots.push(...b(env, t0));
    t0 = Math.max(t0, seg.end);
  }
  const total = shots.reduce((m, s) => Math.max(m, s.end), 0);
  return { shots, total };
}
