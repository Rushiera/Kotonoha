// shared.js — 项目宣传片共用件（并发协议 / ACS / CLI-bridging 三支 promo 共用）。
// 只做「镜头序列装配 + 小部件」；文字 / 内容 / 编排写在各 promo 的 scene 文件里。
// 纪律：帧 = t 的纯函数（禁 Date / Math.random）；chrome 的 name 走参数（不写死 Kotonoha）。
import { K } from '../engine/kit.js';
import { text } from '../engine/type.js';
import { chrome as baseChrome, rawText, corners, wall, MONO } from './promo/util.js';

export { K, text, rawText, corners, wall, MONO };

/**
 * 一段镜头：items = [{ id, dt, draw(ctx, lt, gt), chrome?: false|obj, grain?: false|obj }] → shots（绝对时间）。
 * draw 收到 lt = 本镜内秒（0 → dt）· gt = 全片秒。
 * chrome / grain 默认自动挂：chrome 给逐镜连续读数；grain 保证 still 规则恒过。
 */
export function makeSeg(env, t0, prefix, name, items) {
  let acc = 0;
  return items.map((it, i) => {
    const s = acc;
    const e = (acc += it.dt);
    return K.shot({
      id: `${prefix}-${it.id || i + 1}`,
      start: t0 + s, end: t0 + e,
      draw(ctx, t) {
        const lt = t - (t0 + s);
        it.draw(ctx, lt, t);
        if (it.chrome !== false) {
          baseChrome(ctx, t, env.cfg, env.W, env.H, { name, ...(typeof it.chrome === 'object' ? it.chrome : null) });
        }
        if (it.grain !== false) {
          motion(ctx, t, env.W, env.H);
        }
      },
    });
  });
}

/** 低熵动：一条自上而下的柔光扫描带（≈0 码率成本）——给静镜过 still 规则（changed share ≥ threshold）。 */
export function motion(ctx, t, W, H, a = 0.14) {
  const prev = ctx.__pick;
  ctx.__pick = false;
  ctx.save();
  const period = 6;
  const ph = (((t % period) + period) % period) / period;
  const y = 110 + ph * (H - 220);
  const g = ctx.createLinearGradient(0, y - 26, 0, y + 26);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, `rgba(255,255,255,${a})`);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, y - 26, W, 52);
  ctx.restore();
  ctx.__pick = prev;
}

/** hero 句：整镜可见（textFlow 包络；record 从镜首到镜尾都在 → 不触发 shortText）。 */
export function hero(ctx, env, str, lt, dur, o = {}) {
  const { W, H, cfg } = env;
  const p = cfg.palette;
  K.textFlow(ctx, str, o.x ?? W / 2, o.y ?? H / 2, lt, 0.01, dur - 0.01, {
    fonts: cfg.fonts, size: o.size ?? 76, weight: o.weight ?? 700,
    color: o.color ?? p.ink, align: o.align ?? 'center',
    inDir: o.inDir ?? 'up', outDir: o.outDir ?? 'up',
    dist: o.dist ?? 16, dIn: 0.16, dOut: 0.08,
  });
}

/** 简化 text()（pick record 由 text() 产生；字号请 ≥26 —— 小字走 rawText）。 */
export function T(ctx, env, str, x, y, o = {}) {
  text(ctx, str, x, y, {
    fonts: env.cfg.fonts,
    size: o.size ?? 40,
    weight: o.weight ?? 600,
    color: o.color ?? env.cfg.palette.ink,
    align: o.align ?? 'center',
    baseline: o.baseline ?? 'alphabetic',
  });
}

/** 矩形（描边 / 填充；不产生文字 record）。 */
export function rect(ctx, x, y, w, h, { stroke, fill, lw = 2 } = {}) {
  ctx.save();
  if (fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.strokeRect(x, y, w, h); }
  ctx.restore();
}

/** 实心圆点。 */
export function dot(ctx, x, y, r, color, a = 1) {
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** 光标箭头（拾取感）。 */
export function cursor(ctx, x, y, s = 1, color = '#fff') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(0, 34); ctx.lineTo(9, 26); ctx.lineTo(15, 42);
  ctx.lineTo(22, 39); ctx.lineTo(16, 23); ctx.lineTo(28, 23);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** 猫脸 glyph（并发协议的主角——「数猫」）。s 为半径尺度。 */
export function cat(ctx, x, y, s, color, a = 1) {
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.09);
  ctx.beginPath();
  ctx.arc(x, y, s, 0, Math.PI * 2);
  ctx.stroke();
  // ears
  ctx.beginPath();
  ctx.moveTo(x - s * 0.78, y - s * 0.42); ctx.lineTo(x - s * 0.92, y - s * 1.12); ctx.lineTo(x - s * 0.28, y - s * 0.82);
  ctx.moveTo(x + s * 0.78, y - s * 0.42); ctx.lineTo(x + s * 0.92, y - s * 1.12); ctx.lineTo(x + s * 0.28, y - s * 0.82);
  ctx.stroke();
  // eyes
  ctx.beginPath();
  ctx.arc(x - s * 0.34, y - s * 0.08, Math.max(2, s * 0.11), 0, Math.PI * 2);
  ctx.arc(x + s * 0.34, y - s * 0.08, Math.max(2, s * 0.11), 0, Math.PI * 2);
  ctx.fill();
  // whiskers
  ctx.beginPath();
  for (const sg of [-1, 1]) {
    ctx.moveTo(x + sg * s * 0.42, y + s * 0.3); ctx.lineTo(x + sg * s * 1.05, y + s * 0.18);
    ctx.moveTo(x + sg * s * 0.42, y + s * 0.42); ctx.lineTo(x + sg * s * 1.0, y + s * 0.52);
  }
  ctx.stroke();
  ctx.restore();
}

/** 小标签框（顶左 tiny label，全大写风格）——用 text() 画（≥26px 字号由调用方给）。 */
export function tag(ctx, env, str, x, y, o = {}) {
  const p = env.cfg.palette;
  text(ctx, str, x, y, {
    fonts: env.cfg.fonts, size: o.size ?? 28, weight: o.weight ?? 600,
    color: o.color ?? K.alpha(p.ink, 0.55), align: o.align ?? 'left',
  });
}
