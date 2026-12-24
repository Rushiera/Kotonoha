// captions.js — 可选字幕模块（design-shape §2.3 / §六-3）。
// 数据形制：assets/data/captions.json = [{ "start": 0.0, "end": 1.5, "text": "..." }, ...]（片内秒）。
// 由手写 / 转写 / lrc 转（tools/lrc2captions.mjs）产生；引擎不在运行时生成。
import { wrapLines, fontOf } from './type.js';

export function activeCaption(captions, t) {
  if (!Array.isArray(captions)) return null;
  for (const c of captions) {
    if (t >= c.start && t < c.end) return c;
  }
  return null;
}

/** 读 assets/data/captions.json（数组或 { captions: [...] } 都收）。 */
export async function loadCaptions(url = './assets/data/captions.json') {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`captions: ${res.status} ${url}`);
  const data = await res.json();
  return Array.isArray(data) ? data : (Array.isArray(data?.captions) ? data.captions : []);
}

/**
 * 当前时刻的字幕：底部居中、可折行（maxWidth，缺省 W*0.8）。
 * 返回命中的 caption 项（没有 → null）。
 */
export function drawCaption(ctx, captions, t, {
  fonts, W, H, size = 42, weight = 500, color = '#fff',
  bottom = 96, lineHeight = 1.3, maxWidth = 0,
} = {}) {
  const c = activeCaption(captions, t);
  if (!c || !c.text) return null;
  const mw = maxWidth || Math.round(W * 0.8);
  const lines = wrapLines(ctx, c.text, mw, { fonts, size, weight });
  const lh = Math.round(size * lineHeight);
  const y0 = H - bottom - (lines.length - 1) * lh;
  ctx.save();
  ctx.font = fontOf(fonts, weight, size);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  let yy = y0;
  for (const ln of lines) {
    if (ln) ctx.fillText(ln, W / 2, yy);
    yy += lh;
  }
  ctx.restore();
  return c;
}
