// 小数学 / 缓动 helper —— 引擎与 scenes 共用，全部纯函数。

export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);

export const lerp = (a, b, k) => a + (b - a) * k;

/** t 在 [a, b] 秒区间内的 0..1 进度（夹紧）。 */
export const prog = (t, a, b) => clamp((t - a) / (b - a));

/** 缓出（快 → 慢）。 */
export const easeOutCubic = (k) => 1 - Math.pow(1 - clamp(k), 3);

/** 缓入缓出。 */
export const easeInOutCubic = (k) => {
  k = clamp(k);
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
};
