// fx.js — 确定性视觉效果 helper（全部是 t 的纯函数；hash 伪随机，无状态）。
// 用法：scenes 里调用；坐标一律 virtual（1920×1080）。
// 粒子类都画成「一条 path → 一次 fill」（一条 pick record，不刷爆注册表）。
import { clamp } from './geom.js';
import { alpha } from './palette.js';

/** 确定性伪随机：seed → [0,1)（t 的纯函数宇宙里禁 Math.random）。 */
export function hash1(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/** 光晕：径向渐变一次性 fillRect（box = 2r，不是小方块）。 */
export function glow(ctx, cx, cy, r, color, strength = 0.5) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, alpha(color, strength));
  g.addColorStop(1, alpha(color, 0));
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
}

/** 全屏暗角。 */
export function vignette(ctx, W, H, strength = 0.55) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.36, W / 2, H / 2, Math.hypot(W, H) * 0.62);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${strength})`);
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/** 水平扫描线（一条 path，缓慢滚动）。 */
export function scanlines(ctx, t, W, H, { a = 0.05, gap = 6, h = 2 } = {}) {
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${a})`;
  ctx.beginPath();
  const off = (t * 14) % gap;
  for (let y = -gap + off; y < H; y += gap) ctx.rect(0, y, W, h);
  ctx.fill();
  ctx.restore();
}

/** 数据海：竖列数据柱向上流动（ink + 少量 accent；两条 path → 两条 record）。 */
export function sea(ctx, t, W, H, { ink = '#f4f1ea', accent = '#ff5b2e', cols = 44, a = 1 } = {}) {
  const cw = W / cols;
  ctx.save();
  ctx.fillStyle = alpha(ink, 0.16 * a);
  ctx.beginPath();
  for (let i = 0; i < cols; i++) {
    const speed = 14 + hash1(i * 3.71 + 0.2) * 40;
    const n = 3 + Math.floor(hash1(i * 5.13 + 1) * 3);
    for (let j = 0; j < n; j++) {
      const sd = i * 17.31 + j * 7.77;
      const len = 8 + hash1(sd) * 26;
      const x = i * cw + cw * 0.34 + (hash1(sd + 2.2) - 0.5) * cw * 0.28;
      const span = H + 120;
      const y = span - ((hash1(sd + 5.1) * span + t * speed * (0.7 + hash1(sd + 8.3) * 0.8)) % span) - 60;
      ctx.rect(x, y, 4, len);
    }
  }
  ctx.fill();
  ctx.fillStyle = alpha(accent, 0.30 * a);
  ctx.beginPath();
  for (let i = 0; i < cols; i += 6) {
    const speed = 26 + hash1(i * 2.3 + 9) * 46;
    const sd = i * 31.7 + 3.3;
    const span = H + 120;
    const y = span - ((hash1(sd) * span + t * speed) % span) - 60;
    ctx.rect(i * cw + cw * 0.4, y, 4, 14 + hash1(sd + 4) * 22);
  }
  ctx.fill();
  ctx.restore();
}

/** 上升光尘（单 path）。 */
export function embers(ctx, t, W, H, { color = '#ff5b2e', n = 40, a = 0.4, rise = 1 } = {}) {
  ctx.save();
  ctx.fillStyle = alpha(color, a);
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const sd = i * 13.17 + 2.3;
    const v = 12 + hash1(sd + 3) * 26;
    const span = H + 80;
    const y = H - ((hash1(sd) * span + t * v * rise) % span);
    const x = hash1(sd + 7) * W + Math.sin(t * 0.6 + i * 1.7) * 24;
    const s = 2 + hash1(sd + 11) * 4;
    ctx.rect(x, y, s, s);
  }
  ctx.fill();
  ctx.restore();
}

/** 逐字动画：每字上浮 + 淡入（stagger 秒）。未到的字也画（alpha 0）→ record 跨帧稳定。 */
export function kineticText(ctx, str, x, y, k, { fonts, size = 100, weight = 700, color = '#fff', stagger = 0.05, dur = 0.55, rise = 26, align = 'center' }) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${fonts.sans}`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const baseA = ctx.globalAlpha;
  const chars = [...String(str)];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((s, w) => s + w, 0);
  let cx = align === 'center' ? x - total / 2 : x;
  for (let i = 0; i < chars.length; i++) {
    const w = widths[i];
    const p = clamp((k - i * stagger) / dur);
    const e = 1 - Math.pow(1 - p, 3);
    ctx.globalAlpha = baseA * e;
    ctx.fillText(chars[i], cx + w / 2, y + (1 - e) * rise);
    cx += w;
  }
  ctx.restore();
}

/** 圆环（扩散 / 落定环）。 */
export function ring(ctx, cx, cy, r, { color = '#ff5b2e', lw = 3, a = 1 } = {}) {
  if (r <= 0.1 || a <= 0) return;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
