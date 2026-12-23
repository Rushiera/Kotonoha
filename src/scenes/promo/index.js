// promo/index.js — 「Kotonoha 宣传片」v2.1 装配：15 段 · 135 s（段 start/end 与 data/segments.json 一致）。
import { buildS1, buildS2, buildS3, S1, S2, S3 } from './act1.js';
import { buildS4, buildS5, S4, S5 } from './act2.js';
import { buildS6, buildS7, buildS8, S6, S7, S8 } from './act3.js';
import { buildS9, buildS10, S9, S10 } from './act4.js';
import { buildS11, buildS12, buildS13, S11, S12, S13 } from './act5.js';
import { buildS14, buildS15, S14, S15 } from './act6.js';

export const SEGMENTS = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S14, S15, S13];

const BUILDERS = {
  s1: buildS1, s2: buildS2, s3: buildS3, s4: buildS4, s5: buildS5,
  s6: buildS6, s7: buildS7, s8: buildS8, s9: buildS9, s10: buildS10,
  s11: buildS11, s12: buildS12, s13: buildS13, s14: buildS14, s15: buildS15,
};

export function buildPromo(env) {
  const shots = [];
  for (const seg of SEGMENTS) {
    const b = BUILDERS[seg.id];
    if (b) shots.push(...b(env, seg.start));
  }
  const total = shots.reduce((m, s) => Math.max(m, s.end), 0);
  return { shots, total };
}
