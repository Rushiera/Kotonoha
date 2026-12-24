// promo/index.js — 「Kotonoha 宣传片」v2.3 装配：23 段 · 120 s（段 start/end 与 assets/data/segments.json 一致）。
import { buildS1, buildS2, buildS3, buildS4, S1, S2, S3, S4 } from './act1.js';
import { buildS5, buildS6, buildS7, buildS8, S5, S6, S7, S8 } from './act2.js';
import { buildS9, buildS10, buildS11, buildS12, S9, S10, S11, S12 } from './act3.js';
import { buildS13, buildS14, S13, S14 } from './act4.js';
import { buildS15, buildS16, buildS17, buildS18, buildS19, buildS20, buildS21, buildS22, buildS23, S15, S16, S17, S18, S19, S20, S21, S22, S23 } from './act5.js';

export const SEGMENTS = [
  S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12,
  S13, S14, S15, S16, S17, S18, S19, S20, S21, S22, S23,
];

const BUILDERS = {
  s1: buildS1, s2: buildS2, s3: buildS3, s4: buildS4,
  s5: buildS5, s6: buildS6, s7: buildS7, s8: buildS8,
  s9: buildS9, s10: buildS10, s11: buildS11, s12: buildS12,
  s13: buildS13, s14: buildS14,
  s15: buildS15, s16: buildS16, s17: buildS17, s18: buildS18, s19: buildS19,
  s20: buildS20, s21: buildS21, s22: buildS22, s23: buildS23,
};

// ── v2.3 转场 ────────────────────────────────────────────────
// 默认硬切（快剪 0.75 s/镜）——不再逐镜 fade（逐镜 fade 出黑 = 看着一直在眨眼）。
// 叠化（crossfade）只在「换画面」的切点上：前一镜尾延 X 秒 fadeOut + 后一镜 fadeIn X。
// （X 取 0.6：step 0.25/0.2/0.1 都有 ≥3 个采样落在重叠里 → 原 key 的短命副本不会被判 shortText）
// v2.54：候选点按规则过滤 —— 只有「后镜长度 − X ≥ MIN_FULL」的切点才叠化。
//   0.75 s 短镜做后镜时 fadeIn 0.6 会把全 alpha 吃剩 0.15 s（叠化三连中间镜）→ 不叠化，硬切。
const SOFT_CAND = [4.75, 12, 18, 24, 38, 53.25, 54, 69.25, 72, 80.25, 106.25];
const SOFT_X = 0.6;
const MIN_FULL = 0.4;   // 后镜全 alpha 至少留 0.4 s

function soften(shots) {
  const soft = SOFT_CAND.filter((p) => {
    const inc = shots.find((s) => Math.abs(s.start - p) < 1e-6);
    return !!inc && (inc.end - inc.start) - SOFT_X >= MIN_FULL - 1e-9;
  });
  const near = (v) => soft.some((x) => Math.abs(x - v) < 1e-6);
  for (const s of shots) {
    if (near(s.end)) { s.end += SOFT_X; s.fadeOut = SOFT_X; s.fadeEase = 'linear'; }
    if (near(s.start)) { s.fadeIn = SOFT_X; s.fadeEase = 'linear'; }
  }
  return shots;
}

export function buildPromo(env) {
  const shots = [];
  for (const seg of SEGMENTS) {
    const b = BUILDERS[seg.id];
    if (b) shots.push(...b(env, seg.start));
  }
  soften(shots);
  const total = shots.reduce((m, s) => Math.max(m, s.end), 0);
  return { shots, total };
}
