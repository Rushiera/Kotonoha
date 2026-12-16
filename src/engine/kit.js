// kit.js — Kotonoha 场景基建（场景只 import 这一个模块）。
// 层级约定（参考件「每张画三层」）：bg（背景）→ main（主体：文字/形状）→ fg（前景：扫描线/颗粒/暗角）→ hud。
// 帧末 post fx：draw(ctx, t) 返回 { flash, glow, chroma, glitch, dim }（由 frame-fx.js 施加）。
// 纪律：t 的纯函数；随机走 hash1（禁 Math.random / Date）；粒子走单 path（一条 pick record）。
import { clamp, lerp, prog, easeOutCubic, easeInOutCubic } from './geom.js';
import { alpha } from './palette.js';
import { text, textBlock, wrapLines } from './type.js';
import * as fxo from './fx.js';

export const hash1 = fxo.hash1;

// ── shot ────────────────────────────────────────────────
/** 镜头定义：start/end 片内秒；draw(ctx, t) 可返回可选 fx token。 */
export function shot(o) {
  const s = {
    id: o.id, start: o.start, end: o.end,
    fadeIn: o.fadeIn || 0, fadeOut: o.fadeOut || 0, fadeEase: o.fadeEase || 'smooth',
    draw: o.draw,
  };
  if (o.wipeIn) s.wipeIn = o.wipeIn;
  if (o.wipeOut) s.wipeOut = o.wipeOut;
  return s;
}

/** 把一组本地镜头平移到 t0（draw 里收到的是本地时间）。 */
export function shiftShots(list, t0) {
  if (!t0) return list;
  return list.map((s) => ({ ...s, start: s.start + t0, end: s.end + t0, draw: (ctx, t) => s.draw(ctx, t - t0) }));
}

// ── envelope ────────────────────────────────────────────
/** 淡入淡出包络：tIn → 1；tOut → 0。 */
export function env(t, tIn, tOut, dIn = 0.8, dOut = 0.8) {
  if (t <= tIn || t >= tOut) return 0;
  return Math.min(clamp((t - tIn) / dIn), clamp((tOut - t) / dOut));
}

/** 0..1 呼吸：hz 次/秒。 */
export function pulse(t, hz = 1, lo = 0, hi = 1) {
  return lo + (hi - lo) * (0.5 + 0.5 * Math.sin(t * hz * Math.PI * 2));
}

// ── text ────────────────────────────────────────────────
/** 带包络的单行文字（始终画 → record 跨帧稳定）。 */
export function textFade(ctx, str, x, y, t, tIn, tOut, o = {}) {
  const a = env(t, tIn, tOut, o.dIn ?? 0.8, o.dOut ?? 0.7);
  const prev = ctx.globalAlpha;
  ctx.globalAlpha = prev * a;
  text(ctx, str, x, y, {
    fonts: o.fonts, size: o.size ?? 48, weight: o.weight ?? 600,
    color: o.color ?? '#f4f1ea', align: o.align ?? 'center',
  });
  ctx.globalAlpha = prev;
  return a;
}

/** 逐字动画（每字上浮 + 淡入）。 */
export function kinetic(ctx, str, x, y, k, o = {}) {
  fxo.kineticText(ctx, str, x, y, k, {
    fonts: o.fonts, size: o.size ?? 100, weight: o.weight ?? 700,
    color: o.color ?? '#fff', stagger: o.stagger ?? 0.05,
    dur: o.dur ?? 0.55, rise: o.rise ?? 26, align: o.align ?? 'center',
  });
}

/** 多行块 / 居中；末行 ≤2 字时略缩字号重排（防孤字）。 */
export function block(ctx, str, cx, cy, { fonts, size = 48, weight = 600, color = '#f4f1ea', maxWidth = 0, lineHeight = 1.3 }) {
  let sz = size;
  let lines = maxWidth > 0 ? wrapLines(ctx, str, maxWidth, { fonts, size: sz, weight }) : String(str).split('\n');
  for (let i = 0; i < 4 && maxWidth > 0 && lines.length > 1; i++) {
    if ([...lines[lines.length - 1]].length > 2) break;
    sz = Math.round(sz * 0.92);
    lines = wrapLines(ctx, str, maxWidth, { fonts, size: sz, weight });
  }
  const lh = Math.round(sz * lineHeight);
  const y0 = cy - ((lines.length - 1) * lh) / 2;
  textBlock(ctx, lines.join('\n'), cx, y0, { fonts, size: sz, weight, color, align: 'center' });
  return lines.length;
}

// ── backgrounds ─────────────────────────────────────────
export const bg = {
  glow: fxo.glow,
  vignette: fxo.vignette,
  scanlines: fxo.scanlines,
  sea: fxo.sea,
  dust: fxo.embers,

  /** 星野：hash 分布 + 慢闪（单 path）。 */
  stars(ctx, t, W, H, { ink = '#f4f1ea', n = 140, a = 0.5 } = {}) {
    ctx.save();
    ctx.fillStyle = alpha(ink, a);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const sd = i * 7.91 + 1.3;
      const x = hash1(sd) * W;
      const y = hash1(sd + 2.7) * H;
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.6 + hash1(sd + 5) * 1.8) + i * 1.7));
      const s = (1.5 + hash1(sd + 9) * 2.5) * tw;
      ctx.rect(x, y, s, s);
    }
    ctx.fill();
    ctx.restore();
  },

  /** 网格：缓慢漂移的细线（单 path）。 */
  grid(ctx, t, W, H, { ink = '#f4f1ea', step = 96, a = 0.06, dx = 8, dy = 6 } = {}) {
    ctx.save();
    ctx.fillStyle = alpha(ink, a);
    ctx.beginPath();
    const ox = ((t * dx) % step + step) % step;
    const oy = ((t * dy) % step + step) % step;
    for (let x = -step + ox; x < W + step; x += step) ctx.rect(x, 0, 1.5, H);
    for (let y = -step + oy; y < H + step; y += step) ctx.rect(0, y, W, 1.5);
    ctx.fill();
    ctx.restore();
  },

  /** 颗粒：hash 噪点（每 1/12 秒换一批）。 */
  grain(ctx, t, W, H, { n = 240, a = 0.05 } = {}) {
    ctx.save();
    ctx.fillStyle = `rgba(255,255,255,${a})`;
    ctx.beginPath();
    const q = Math.floor(t * 12);
    for (let i = 0; i < n; i++) {
      const sd = i * 3.17 + q * 11.3;
      ctx.rect(hash1(sd) * W, hash1(sd + 1.7) * H, 2, 2);
    }
    ctx.fill();
    ctx.restore();
  },

  /** 垂直光柱（顶亮底灭的渐变带）。 */
  shaft(ctx, x, y0, y1, width, color = '#ff5b2e', a = 0.25) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, alpha(color, a));
    g.addColorStop(1, alpha(color, 0));
    ctx.save();
    ctx.fillStyle = g;
    ctx.fillRect(x - width / 2, y0, width, y1 - y0);
    ctx.restore();
  },
};

// ── shapes ──────────────────────────────────────────────
export const sh = {
  ring: fxo.ring,

  /** 同心扩散环（n 个，相位错开，周期 period 秒）。 */
  rings(ctx, cx, cy, t, { n = 3, r0 = 40, r1 = 300, period = 2.6, color = '#ff5b2e', lw = 2, a = 0.6 } = {}) {
    for (let i = 0; i < n; i++) {
      const ph = (((t / period) + i / n) % 1 + 1) % 1;
      fxo.ring(ctx, cx, cy, r0 + (r1 - r0) * ph, { color, lw, a: a * (1 - ph) });
    }
  },

  /** 斜向光刃（刀光）。 */
  blade(ctx, x, y1, y2, { color = '#f4f1ea', glow = '#ff5b2e', width = 6, a = 1, blur = 48 } = {}) {
    ctx.save();
    ctx.strokeStyle = alpha(color, a);
    ctx.lineWidth = width;
    ctx.shadowColor = glow;
    ctx.shadowBlur = blur;
    const dx = (y2 - y1) * 0.35;
    ctx.beginPath();
    ctx.moveTo(x - dx, y1);
    ctx.lineTo(x + dx, y2);
    ctx.stroke();
    ctx.restore();
  },

  /** 频谱竖条（单 path）。 */
  bars(ctx, t, x0, y, n, { bw = 8, gap = 9, h = 52, color = '#ff5b2e', a = 0.55, hz = 4.4 } = {}) {
    ctx.save();
    ctx.fillStyle = alpha(color, a);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const s = Math.sin(t * hz + i * 0.62) * Math.sin(t * 1.7 + i * 0.31);
      const hh = 8 + Math.abs(s) * h;
      ctx.rect(x0 + i * (bw + gap), y - hh, bw, hh);
    }
    ctx.fill();
    ctx.restore();
  },
};

// ── hud ─────────────────────────────────────────────────
/** 常驻 HUD：左上段标 · 底部进度 · 右下 Kotonoha 水印（最后画 → pick 最上层）。 */
export function hud(ctx, t, cfg, W, H, { seg = 1, segCount = 6, name = '', total = 58 } = {}) {
  const p = cfg.palette, f = cfg.fonts;
  ctx.save();
  ctx.globalAlpha = 0.5;
  text(ctx, `${String(seg).padStart(2, '0')} / ${String(segCount).padStart(2, '0')} · ${name}`, 96, 92, {
    fonts: f, size: 28, weight: 500, color: p.ink, align: 'left',
  });
  ctx.restore();

  ctx.fillStyle = alpha(p.ink, 0.12);
  ctx.fillRect(96, H - 72, W - 192, 2);
  ctx.fillStyle = alpha(p.accent, 0.9);
  ctx.fillRect(96, H - 72, (W - 192) * clamp(t / Math.max(1, total)), 2);

  ctx.save();
  ctx.globalAlpha = 0.42;
  text(ctx, 'Kotonoha', W - 96, H - 44, { fonts: f, size: 30, weight: 500, color: p.ink, align: 'right' });
  ctx.restore();
}

export const K = {
  shot, shiftShots, env, pulse, textFade, kinetic, block, bg, sh, hud,
  hash1, alpha, clamp, lerp, prog, easeOutCubic, easeInOutCubic,
};
export default K;


// ── 密度曲线 / 小 skill 包（意图匹配：一个名字 → 一整套画面层，怎么顺手怎么来） ──
/** 密度曲线：[[t, d], ...] 线性插值（特效密度的过渡设计）。 */
export function curve(t, keys) {
  if (!keys || !keys.length) return 1;
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
      return v0 + (v1 - v0) * clamp((t - t0) / Math.max(1e-6, t1 - t0));
    }
  }
  return keys[keys.length - 1][1];
}

const PACKS = {
  /** 海洋：光晕 + 数据海 + 尘（+ 高密度时星野）。o.gx 光晕横向位置 0..1。 */
  sea(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    bg.glow(ctx, (o.gx ?? 0.5) * W, H * 0.9, 780, pc.accent, 0.10 * (0.4 + d));
    bg.sea(ctx, t, W, H, { ink: pc.ink, accent: pc.accent, a: o.a ?? (0.3 + 0.7 * d) });
    bg.dust(ctx, t, W, H, { color: pc.accent, a: 0.22 * Math.max(0, d - 0.3), n: Math.round(26 * Math.max(0.25, d)) });
    bg.stars(ctx, t, W, H, { ink: pc.ink, a: 0.5 * Math.max(0, d - 0.55), n: Math.round(120 * Math.max(0.2, d)) });
  },

  /** 星野 */
  stars(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    bg.glow(ctx, (o.gx ?? 0.5) * W, H * 0.5, 760, pc.accent, 0.07 * (0.5 + d));
    bg.stars(ctx, t, W, H, { ink: pc.ink, a: 0.25 + 0.3 * d });
    bg.dust(ctx, t, W, H, { color: pc.accent, a: 0.24 * Math.max(0, d - 0.3) });
  },

  /** 网格 */
  grid(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    bg.glow(ctx, (o.gx ?? 0.5) * W, 500, 700, pc.accent, 0.06 * (0.5 + d));
    bg.grid(ctx, t, W, H, { ink: pc.ink, a: 0.03 + 0.05 * d });
    bg.sea(ctx, t, W, H, { ink: pc.ink, accent: pc.accent, a: 0.2 + 0.3 * d });
  },

  /** 浮尘 */
  dust(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    bg.glow(ctx, (o.gx ?? 0.5) * W, H * 0.6, 720, pc.accent, 0.08 * (0.4 + d));
    bg.dust(ctx, t, W, H, { color: pc.accent, a: 0.2 * (0.5 + d) });
  },

  /** 光柱 + 上升粒子。o.x 横向位置 0..1。 */
  beam(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const x = (o.x ?? 0.5) * W;
    bg.glow(ctx, x, 320, 760, pc.accent, 0.10 * (0.4 + d));
    bg.shaft(ctx, x, 120, H, o.width ?? 12, pc.accent, 0.35 * d);
    ctx.save();
    ctx.fillStyle = alpha(pc.accent, 0.8);
    ctx.beginPath();
    const n = Math.round(46 * Math.max(0.35, d));
    for (let i = 0; i < n; i++) {
      const sd = i * 7.31 + 1.9;
      const v = 60 + hash1(sd + 2) * 150;
      const span = H - 100;
      const y = H - 90 - ((hash1(sd) * span + t * v) % span);
      const xx = x + (hash1(sd + 5) - 0.5) * (60 + ((y - 120) / (H - 120)) * 240);
      const s = 3 + hash1(sd + 7) * 5;
      ctx.rect(xx - s / 2, y, s, s * 2);
    }
    ctx.fill();
    ctx.restore();
  },

  /** 事件：粒子爆 + 扩散环 + flash（at 触发秒；x/y 屏幕比例 0..1）。返回 fx token。 */
  burst(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette;
    const at = o.at ?? 0, dur = o.dur ?? 0.9;
    const p = (t - at) / dur;
    if (p < 0 || p > 1) return;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const ee = easeOutCubic(clamp(p));
    ctx.save();
    ctx.fillStyle = alpha(o.color ?? pc.ink, 0.9 * (1 - 0.5 * p));
    ctx.beginPath();
    const n = o.n ?? 70;
    for (let i = 0; i < n; i++) {
      const sd = i * 5.71 + (o.seed ?? 0) * 13.3;
      const a = hash1(sd) * Math.PI * 2;
      const r0 = (o.r0 ?? 30) + hash1(sd + 3) * 60;
      const r1 = (o.r1 ?? 320) + hash1(sd + 7) * 420;
      const rr = lerp(r0, r1, ee);
      const s = 3 + hash1(sd + 11) * 4;
      ctx.rect(cx + Math.cos(a) * rr - s / 2, cy + Math.sin(a) * rr * 0.72 - s / 2, s, s);
    }
    ctx.fill();
    ctx.restore();
    fxo.ring(ctx, cx, cy, 24 + ee * 300, { color: alpha(pc.accent, 0.85), lw: 3, a: 1 - p });
    return { flash: 0.16 * (1 - p) };
  },

  /** 事件：斜向光刃扫过（at .. at+dur）。 */
  blade(ctx, t, e, o = {}) {
    const { W, cfg } = e, pc = cfg.palette;
    const at = o.at ?? 0, dur = o.dur ?? 1.2;
    const gp = prog(t, at, at + dur);
    if (gp <= 0 || gp >= 1) return;
    const x = lerp(o.x0 ?? 240, o.x1 ?? W - 240, easeInOutCubic(gp));
    sh.blade(ctx, x, o.y1 ?? 300, o.y2 ?? 780, { color: o.color ?? pc.ink, glow: pc.accent, width: o.width ?? 6, a: 0.9 * (1 - 0.4 * gp), blur: 48 });
  },

  /** 事件：竖向扫光带（at .. at+dur，x0→x1）。 */
  sweep(ctx, t, e, o = {}) {
    const { W, cfg } = e, pc = cfg.palette;
    const at = o.at ?? 0, dur = o.dur ?? 1.4;
    const sw = prog(t, at, at + dur);
    if (sw <= 0 || sw >= 1) return;
    const x = lerp(o.x0 ?? 240, o.x1 ?? W - 240, easeInOutCubic(sw));
    const w = o.w ?? 160;
    const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, alpha(pc.accent, 0));
    g.addColorStop(0.5, alpha(pc.accent, o.a ?? 0.16));
    g.addColorStop(1, alpha(pc.accent, 0));
    ctx.save(); ctx.fillStyle = g; ctx.fillRect(x - w / 2, o.y ?? 480, w, o.h ?? 380); ctx.restore();
  },

  /** 同心扩散环（持续）。 */
  rings(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette;
    sh.rings(ctx, (o.x ?? 0.5) * W, (o.y ?? 0.5) * H, t, {
      n: o.n ?? 3, r0: o.r0 ?? 60, r1: o.r1 ?? 380,
      period: o.period ?? 2.8, color: o.color ?? pc.accent, lw: o.lw ?? 2, a: o.a ?? 0.35,
    });
  },
};

/** 小 skill 包入口：pack('sea', ctx, t, {W,H,cfg}, {d, gx}) → 可选 fx token。 */
export function pack(name, ctx, t, e, o = {}) {
  const fn = PACKS[name];
  if (!fn) throw new Error(`[kit] unknown pack "${name}"`);
  return fn(ctx, t, e, o);
}
export const PACK_NAMES = Object.keys(PACKS);
Object.assign(K, { pack, curve, PACK_NAMES });


// ── 台词转场：方向滑入/滑出（同向接力） ────────────────────────────────
const EN_VEC = { up: [0, 1], down: [0, -1], left: [1, 0], right: [-1, 0] };   // 起点相对偏移
const EX_VEC = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };   // 离开方向

/** 台词进出：按方向滑入 + 淡入 / 滑出 + 淡出（带位移，不是纯透明度）。 */
export function textFlow(ctx, str, x, y, t, tIn, tOut, o = {}) {
  const dIn = o.dIn ?? 0.7, dOut = o.dOut ?? 0.45;
  const dist = o.dist ?? 26;
  const pin = easeOutCubic(clamp((t - tIn) / dIn));
  const pout = easeOutCubic(clamp((tOut - t) / dOut));
  const a = t <= tIn || t >= tOut ? 0 : Math.min(pin, pout);
  const en = EN_VEC[o.inDir ?? 'up'] || EN_VEC.up;
  const ex = EX_VEC[o.outDir ?? 'up'] || EX_VEC.up;
  const dx = en[0] * (1 - pin) * dist + ex[0] * (1 - pout) * dist;
  const dy = en[1] * (1 - pin) * dist + ex[1] * (1 - pout) * dist;

  const prev = ctx.globalAlpha;
  ctx.globalAlpha = prev * a;
  text(ctx, str, x + dx, y + dy, {
    fonts: o.fonts, size: o.size ?? 48, weight: o.weight ?? 600,
    color: o.color ?? '#f4f1ea', align: o.align ?? 'center',
  });
  ctx.globalAlpha = prev;
  return a;
}
Object.assign(K, { textFlow });
