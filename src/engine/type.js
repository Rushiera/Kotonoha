// 文字排版 helper：字体串 + 单行 / 多行（换行 / 居中 / 行高）。
// design-shape §六-7：canvas 面唯一的税——换行 / 居中 / 多行。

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

/**
 * 把一个字符串按 maxWidth 折成多行（CJK 逐字断，拉丁按词断；显式换行 \n 保留）。
 * 不改 ctx 状态（内部 save/restore）。
 */
export function wrapLines(ctx, str, maxWidth, { fonts, size = 32, weight = 400 }) {
  ctx.save();
  ctx.font = fontOf(fonts, weight, size);
  const lines = [];
  for (const para of String(str).split('\n')) {
    if (!para) { lines.push(''); continue; }
    // token：CJK 单字 | 拉丁词 | 空白
    const tokens = para.match(/[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]|[^\s\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]+|\s+/g) || [];
    let line = '';
    for (const tk of tokens) {
      const test = line + tk;
      if (line && ctx.measureText(test).width > maxWidth) {
        lines.push(line.trimEnd());
        line = tk.trimStart();
      } else {
        line = test;
      }
    }
    if (line) lines.push(line.trimEnd());
  }
  ctx.restore();
  return lines;
}

/**
 * 多行文字块：换行 + 居中 / 左 / 右；返回 { lines, height }。
 * 不传 maxWidth 时只按 \n 分行。
 */
export function textBlock(ctx, str, x, y, {
  fonts, size = 32, weight = 400, color = '#fff',
  align = 'center', baseline = 'alphabetic', maxWidth = 0, lineHeight = 1.35,
}) {
  const lines = maxWidth > 0
    ? wrapLines(ctx, str, maxWidth, { fonts, size, weight })
    : String(str).split('\n');
  const lh = Math.round(size * lineHeight);
  ctx.save();
  ctx.font = fontOf(fonts, weight, size);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  let yy = y;
  for (const ln of lines) {
    if (ln) ctx.fillText(ln, x, yy);
    yy += lh;
  }
  ctx.restore();
  return { lines: lines.length, height: lh * lines.length };
}
