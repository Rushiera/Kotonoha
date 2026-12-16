// 文字排版 helper：字体串 + 单行文字（M2 只用单行居中）。
// v1 开放问题 §六-7：换行 / 多行 / 卡片排版后补。

export function fontOf(fonts, weight, size) {
  return `${weight} ${size}px ${fonts.sans}`;
}

/** 画一行文字；默认水平居中、alphabetic 基线。 */
export function text(ctx, str, x, y, { fonts, size = 32, weight = 400, color = '#fff', align = 'center', baseline = 'alphabetic' }) {
  ctx.font = fontOf(fonts, weight, size);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(str, x, y);
}
