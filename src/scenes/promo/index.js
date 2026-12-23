// promo/index.js — 「Kotonoha 宣传片」v2.2 装配：16 段 · 120 s（段 start/end 与 data/segments.json 一致）。
import { buildS1, buildS2, buildS3, S1, S2, S3 } from './act1.js';
import { buildS4, buildS5, buildS6, S4, S5, S6 } from './act2.js';
import { buildS7, buildS8, buildS9, buildS10, S7, S8, S9, S10 } from './act3.js';
import { buildS11, buildS12, S11, S12 } from './act4.js';
import { buildS13, buildS14, buildS15, buildS16, S13, S14, S15, S16 } from './act5.js';

export const SEGMENTS = [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, S15, S16];

const BUILDERS = {
  s1: buildS1, s2: buildS2, s3: buildS3, s4: buildS4, s5: buildS5, s6: buildS6,
  s7: buildS7, s8: buildS8, s9: buildS9, s10: buildS10, s11: buildS11, s12: buildS12,
  s13: buildS13, s14: buildS14, s15: buildS15, s16: buildS16,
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
