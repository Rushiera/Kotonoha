// promo/util.js — 「Kotonoha 宣传片」共用：fg 层 · rawText（动态数字不走 pick）· MONO 字体。
// rawText：动态文本（每帧变）走 pick 会把 text 键打碎 → check 的 shortText 会报；所以绕开 record。
export function fgLayer(K, ctx, t, W, H, d = 0.5) {
  K.bg.grain(ctx, t, W, H, { a: 0.02 + 0.03 * d });
  K.bg.scanlines(ctx, t, W, H);
  K.bg.vignette(ctx, W, H);
}

export function rawText(ctx, str, x, y, { fonts, size = 40, weight = 500, color = '#f4f1ea', align = 'center' } = {}) {
  const prev = ctx.__pick;
  ctx.__pick = false;
  ctx.save();
  ctx.font = `${weight} ${size}px ${fonts.sans}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
  ctx.restore();
  ctx.__pick = prev;
}

export const MONO = { sans: 'Consolas, "Cascadia Mono", monospace' };
