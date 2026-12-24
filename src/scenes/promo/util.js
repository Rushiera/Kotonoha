// promo/util.js — 「Kotonoha 宣传片」v2 共用：chrome（t 读数 + 刻度尺）· rawText · MONO。
// 与 selftalk 的 K.hud 区别：无段标（01 / 13 · 段名）· 无实心进度条 —— 只有一行读数 + 一把刻度尺。
import { K } from '../../engine/kit.js';
import { text } from '../../engine/type.js';

export const MONO = { sans: 'Consolas, "Cascadia Mono", monospace' };

// 动态数字 / 逐帧变化的文本：绕开 pick record（否则 key 被打碎 → check shortText）。
export function rawText(ctx, str, x, y, { fonts, size = 40, weight = 500, color = '#f4f1ea', align = 'center' } = {}) {
  const prev = ctx.__pick;
  ctx.__pick = false;
  ctx.save();
  ctx.font = `${weight} ${size}px ${fonts && fonts.sans ? fonts.sans : fonts}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
  ctx.restore();
  ctx.__pick = prev;
}

// chrome：上读数（t = 全局秒；Kotonoha 右上）+ 顶部细线 + 底部总长刻度尺（总长取自 config.timeline.duration）。
// 'Kotonoha' 走 text()（pick record）——pick-selftest 的标题锚点就是它。
export function chrome(ctx, gt, cfg, W, H, o = {}) {
  const p = cfg.palette;
  const a = o.a ?? 1;
  const total = Math.max(1, (cfg.timeline && cfg.timeline.duration) || 120);
  ctx.save();
  ctx.fillStyle = K.alpha(p.ink, 0.12 * a);
  ctx.fillRect(56, 98, W - 112, 1.5);
  ctx.restore();
  rawText(ctx, `t ${gt.toFixed(3)}`, 56, 76, { fonts: MONO, size: 30, weight: 600, color: K.alpha(p.ink, 0.66 * a), align: 'left' });
  text(ctx, o.name || 'Kotonoha', W - 56, 76, { fonts: cfg.fonts, size: 30, weight: 600, color: K.alpha(p.ink, 0.5 * a), align: 'right' });

  const x0 = 56, x1 = W - 56, y = H - 56;
  ctx.save();
  ctx.strokeStyle = K.alpha(p.ink, 0.2 * a);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  const ticks = Math.round(total);
  for (let i = 0; i <= ticks; i++) {
    const x = x0 + ((x1 - x0) * i) / ticks;
    const hh = i % 5 === 0 ? 13 : 5;
    ctx.moveTo(x, y); ctx.lineTo(x, y - hh);
  }
  ctx.stroke();
  ctx.fillStyle = K.alpha(p.accent, 0.9 * a);
  ctx.fillRect(x0, y - 3, (x1 - x0) * K.clamp(gt / total), 3);
  ctx.restore();
  rawText(ctx, `f${String(Math.round(gt * 30)).padStart(5, '0')}`, x1, y - 28, { fonts: MONO, size: 22, weight: 500, color: K.alpha(p.ink, 0.5 * a), align: 'right' });
}

// 四角括角（编辑器画框 / 元素选中框用）
export function corners(ctx, x0, y0, x1, y1, { color = '#ff5b2e', lw = 3, c = 22, a = 1 } = {}) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha *= a;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x0, y0 + c); ctx.lineTo(x0, y0); ctx.lineTo(x0 + c, y0);
  ctx.moveTo(x1 - c, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 + c);
  ctx.moveTo(x1, y1 - c); ctx.lineTo(x1, y1); ctx.lineTo(x1 - c, y1);
  ctx.moveTo(x0 + c, y1); ctx.lineTo(x0, y1); ctx.lineTo(x0, y1 - c);
  ctx.stroke();
  ctx.restore();
}

// 呼吸亮度（0..1）
export function breathe(t, hz = 1.2) {
  return 0.5 + 0.5 * Math.sin(t * hz * Math.PI * 2);
}

// 网格文字墙：items 逐条 text()（pick record）· 一格高亮扫过（让墙「在动」）。
// 用法：wall(ctx, names, { x0, y0, cols, cw, rh, size, ink, accent, t })
export function wall(ctx, items, o = {}) {
  const {
    x0 = 90, y0 = 250, cols = 8, cw = 215, rh = 62,
    size = 28, weight = 500, ink = '#f4f1ea', accent = '#ff5b2e',
    a = 0.82, t = 0, hiSpeed = 22, fonts = MONO, align = 'left',
  } = o;
  const n = items.length;
  const hi = n ? ((Math.floor(t * hiSpeed) % n) + n) % n : -1;
  for (let i = 0; i < n; i++) {
    const c = i % cols, r = Math.floor(i / cols);
    const x = x0 + c * cw, y = y0 + r * rh;
    if (i === hi) {
      ctx.save();
      ctx.fillStyle = K.alpha(accent, 0.2);
      ctx.fillRect(x - 8, y - size - 8, cw - 16, rh - 12);
      ctx.fillStyle = accent;
      ctx.fillRect(x - 8, y - size - 8, 4, rh - 12);
      ctx.restore();
    }
    text(ctx, items[i], x, y, { fonts, size, weight, color: i === hi ? accent : K.alpha(ink, a), align });
  }
}
