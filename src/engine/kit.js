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

  // ── 线类：wave · pulse · crack · ladder ────────────────────────────
  /** 波形线：n 条水平正弦曲线（两端收窄）。o: {y, n, amp, hz, k, color, a} */
  wave(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const n = o.n ?? 3;
    const yb = (o.y ?? 0.5) * H;
    const amp = (o.amp ?? 46) * (0.55 + 0.55 * d);
    const a = o.a ?? 0.28;
    for (let i = 0; i < n; i++) {
      ctx.save();
      ctx.strokeStyle = alpha(o.color ?? (i % 2 ? pc.ink : pc.accent), a * (1 - i * 0.12));
      ctx.lineWidth = 2 + 1.5 * d;
      ctx.beginPath();
      for (let k = 0; k <= 120; k++) {
        const u = k / 120;
        const envl = Math.sin(u * Math.PI);
        const y = yb + (i - (n - 1) / 2) * 24 + Math.sin(u * Math.PI * (o.k ?? 3) + t * (o.hz ?? 1.1) + i * 1.1) * amp * envl;
        const x = 110 + u * (W - 220);
        if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
  },

  /** 脉冲线：心电样基线 + 周期尖峰（t 驱动相位）。o: {y, amp, beat, k, color} */
  pulse(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const y = (o.y ?? 0.5) * H;
    const amp = (o.amp ?? 90) * (0.5 + 0.5 * d);
    const x0 = o.x0 ?? 140, x1 = o.x1 ?? W - 140;
    const beat = o.beat ?? 1.6, kk = o.k ?? 3;
    ctx.save();
    ctx.strokeStyle = alpha(o.color ?? pc.accent, 0.5 + 0.25 * d);
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i <= 260; i++) {
      const u = i / 260;
      const x = x0 + u * (x1 - x0);
      const ph = ((u * kk - t / beat) % 1 + 1) % 1;
      const spike = Math.exp(-Math.pow((ph - 0.5) / 0.045, 2)) * amp
        - Math.exp(-Math.pow((ph - 0.42) / 0.03, 2)) * amp * 0.35
        + Math.exp(-Math.pow((ph - 0.58) / 0.03, 2)) * amp * 0.2;
      const y2 = y + spike;
      if (i === 0) ctx.moveTo(x, y2); else ctx.lineTo(x, y2);
    }
    ctx.stroke();
    ctx.restore();
  },

  /** 裂纹折线：从 (x,y) 出发的锯齿 + 分支。o: {x,y,ang,len,n,grow,seed,color,a,lw,branches} */
  crack(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette;
    const n = o.n ?? 24;
    const gr = clamp(o.grow ?? 1);
    const len = o.len ?? 56;
    const seed = o.seed ?? 1;
    const col = o.color ?? pc.accent;
    const branches = o.branches ?? 2;
    ctx.save();
    ctx.strokeStyle = alpha(col, o.a ?? 0.7);
    ctx.lineWidth = o.lw ?? 2.5;
    for (let b = 0; b < branches + 1; b++) {
      const sd0 = seed * 7.3 + b * 13.7;
      let x = (o.x ?? 0.5) * W + (b ? (hash1(sd0 + 1) - 0.5) * 200 : 0);
      let y = (o.y ?? 0.5) * H + (b ? (hash1(sd0 + 2) - 0.5) * 200 : 0);
      let ang = (o.ang ?? 0.35) + b * (hash1(sd0) - 0.5) * 1.2;
      const cnt = Math.round((b ? n * 0.45 : n) * gr);
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let i = 0; i < cnt; i++) {
        const sd = sd0 + i * 5.17;
        ang += (hash1(sd) - 0.5) * 1.3;
        const v = len * (0.55 + hash1(sd + 2) * 0.8);
        x += Math.cos(ang) * v;
        y += Math.sin(ang) * v;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  },

  /** 阶梯折线：n 级台阶（水平 + 竖直），随 t 轻微起伏。o: {x0,x1,y0,y1,n,color,a} */
  ladder(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const n = o.n ?? 9;
    const x0 = o.x0 ?? 180, x1 = o.x1 ?? W - 180;
    const y0 = (o.y0 ?? 0.7) * H, y1 = (o.y1 ?? 0.32) * H;
    ctx.save();
    ctx.strokeStyle = alpha(o.color ?? pc.ink, (0.32 + 0.3 * d) * (o.a ?? 1));
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    let ly = y0;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (i / n) * (x1 - x0);
      const yy = y0 + (y1 - y0) * (i / n) + Math.sin(t * 0.8 + i * 0.9) * 12 * d;
      if (i === 0) ctx.moveTo(x, yy); else { ctx.lineTo(x, ly); ctx.lineTo(x, yy); }
      ly = yy;
    }
    ctx.stroke();
    ctx.restore();
  },

  // ── 形类：hex · columns · shards · frame ──────────────────────────
  /** 六边形阵列：逐个点亮生长（单 path stroke）。o: {x,y,cols,rows,s,grow,dur,lw} */
  hex(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const s = o.s ?? 26;
    const cols = o.cols ?? 14, rows = o.rows ?? 8;
    const x0 = (o.x ?? 0.5) * W - (cols / 2) * s * 1.9;
    const y0 = (o.y ?? 0.5) * H - (rows / 2) * s * 1.7;
    const grow = clamp(o.grow ?? (t / (o.dur ?? 14)));
    ctx.save();
    ctx.lineWidth = o.lw ?? 1.5;
    for (let pass = 0; pass < 2; pass++) {
      ctx.beginPath();
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const sd = i * 5.31 + 0.7;
          const g = clamp(grow * 1.6 - hash1(sd) * 0.7);
          if (g <= 0.02) continue;
          const accent = (i % 7) === 0;
          if ((pass === 0) !== accent) continue;
          const cx = x0 + c * s * 1.9 + (r % 2) * s * 0.95;
          const cy = y0 + r * s * 1.7;
          const rr = s * (0.35 + 0.65 * g);
          for (let k = 0; k < 6; k++) {
            const a2 = (k / 6) * Math.PI * 2 + Math.PI / 6;
            const px = cx + Math.cos(a2) * rr, py = cy + Math.sin(a2) * rr * 0.92;
            if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.closePath();
        }
      }
      ctx.strokeStyle = alpha(pass === 0 ? pc.accent : pc.ink, (0.12 + 0.26 * d) * (pass === 0 ? 1 : 0.8));
      ctx.stroke();
    }
    ctx.restore();
  },

  /** 立柱群：n 根竖柱，高度随 t 波动（单 path fill）。o: {x, base, n, bw, gap, h, color} */
  columns(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const n = o.n ?? 24, bw = o.bw ?? 16, gap = o.gap ?? 14;
    const x0 = (o.x ?? 0.08) * W, base = (o.base ?? 0.8) * H;
    const maxh = (o.h ?? 260) * (0.5 + 0.6 * d);
    ctx.save();
    ctx.fillStyle = alpha(o.color ?? pc.ink, 0.22 + 0.2 * d);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const hh = maxh * (0.22 + 0.78 * Math.abs(Math.sin(t * (0.6 + hash1(i * 2.7) * 0.9) + i * 0.37)));
      ctx.rect(x0 + i * (bw + gap), base - hh, bw, hh);
    }
    ctx.fill();
    ctx.restore();
  },

  /** 碎片场：n 个旋转三角（单 path fill）。o: {n, color, a, d} */
  shards(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const n = o.n ?? 26;
    ctx.save();
    ctx.fillStyle = alpha(o.color ?? pc.accent, (0.14 + 0.22 * d) * (o.a ?? 1));
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const sd = i * 4.77 + 1.3;
      const x = hash1(sd) * W + Math.sin(t * 0.4 + i) * 16;
      const y = hash1(sd + 2) * H + Math.cos(t * 0.33 + i * 1.3) * 14;
      const s = (7 + hash1(sd + 4) * 18) * (0.55 + 0.55 * d);
      const rot = t * (0.25 + hash1(sd + 6) * 0.5) + hash1(sd + 8) * 6.28;
      for (let k = 0; k < 3; k++) {
        const a2 = rot + (k / 3) * Math.PI * 2;
        const px = x + Math.cos(a2) * s, py = y + Math.sin(a2) * s * 0.8;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }
    ctx.fill();
    ctx.restore();
  },

  /** 目标框：四个角标（呼吸）。o: {x,y,w,h,c,color,a,lw} */
  frame(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const k = 1 + 0.025 * Math.sin(t * 1.3);
    const w = (o.w ?? 300) * k, h = (o.h ?? 200) * k;
    const c = o.c ?? Math.min(30, w * 0.12);
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2;
    ctx.save();
    ctx.strokeStyle = alpha(o.color ?? pc.accent, o.a ?? 0.7);
    ctx.lineWidth = o.lw ?? 3;
    ctx.beginPath();
    ctx.moveTo(x0, y0 + c); ctx.lineTo(x0, y0); ctx.lineTo(x0 + c, y0);
    ctx.moveTo(x1 - c, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 + c);
    ctx.moveTo(x1, y1 - c); ctx.lineTo(x1, y1); ctx.lineTo(x1 - c, y1);
    ctx.moveTo(x0 + c, y1); ctx.lineTo(x0, y1); ctx.lineTo(x0, y1 - c);
    ctx.stroke();
    ctx.restore();
  },

  // ── 光/轨类：orbit · rays · ripple · scanbar · rain · veil ─────────
  /** 轨道粒子：n 粒子绕中心椭圆轨道 + 两条轨道环。o: {x,y,n,r,color,d} */
  orbit(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const n = o.n ?? 44;
    const R = (o.r ?? 230) * (0.7 + 0.3 * d);
    ctx.save();
    ctx.strokeStyle = alpha(o.ringColor ?? pc.ink, 0.10 + 0.10 * d);
    ctx.lineWidth = 1.5;
    for (const rr of [R, R * 0.62]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rr, rr * 0.6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = alpha(o.color ?? pc.accent, 0.7);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const sd = i * 6.13 + 0.9;
      const rad = (i % 3 === 0 ? R : R * 0.62) * (0.94 + hash1(sd) * 0.12);
      const dir = i % 2 ? 1 : -1;
      const ang = hash1(sd + 2) * Math.PI * 2 + t * dir * (0.3 + hash1(sd + 4) * 0.45);
      const px = cx + Math.cos(ang) * rad, py = cy + Math.sin(ang) * rad * 0.6;
      const s = 3 + hash1(sd + 6) * 4;
      ctx.rect(px - s / 2, py - s / 2, s, s);
    }
    ctx.fill();
    ctx.restore();
  },

  /** 放射光：n 条从中心射出的光楔 + 中心光晕。o: {x,y,n,len,w,color,d} */
  rays(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const n = o.n ?? 14;
    const len = (o.len ?? 640) * (0.45 + 0.55 * d);
    const w = o.w ?? 0.055;
    ctx.save();
    ctx.fillStyle = alpha(o.color ?? pc.accent, 0.09 + 0.11 * d);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + t * 0.12;
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang - w) * len, cy + Math.sin(ang - w) * len);
      ctx.lineTo(cx + Math.cos(ang + w) * len, cy + Math.sin(ang + w) * len);
    }
    ctx.fill();
    ctx.restore();
    bg.glow(ctx, cx, cy, 150, o.color ?? pc.accent, 0.12 * (0.5 + d));
  },

  /** 涟漪：多波源同心椭圆波纹（干涉）。o: {srcs, n, r, period, color} */
  ripple(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const srcs = o.srcs ?? [[0.38, 0.52], [0.62, 0.52]];
    const per = o.period ?? 3.2;
    const R = o.r ?? 440;
    const nn = o.n ?? 5;
    ctx.save();
    ctx.lineWidth = 2;
    for (let s = 0; s < srcs.length; s++) {
      const cx = srcs[s][0] * W, cy = srcs[s][1] * H;
      for (let i = 0; i < nn; i++) {
        const ph = ((t / per) + i / nn + s * 0.5) % 1;
        const r = 40 + ph * R;
        ctx.strokeStyle = alpha(o.color ?? (s ? pc.ink : pc.accent), (1 - ph) * 0.24 * (0.4 + 0.6 * d));
        ctx.beginPath();
        ctx.ellipse(cx, cy, r, r * 0.55, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  },

  /** 横向扫描条带：y 方向滑过（渐变带 + 细线）。o: {speed, phase, from, span, h, color, a} */
  scanbar(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette;
    const sp = o.speed ?? 0.16;
    const p1 = ((t * sp + (o.phase ?? 0)) % 1 + 1) % 1;
    const y = H * (o.from ?? 0.12) + p1 * H * (o.span ?? 0.76);
    const hh = o.h ?? 110;
    const col = o.color ?? pc.accent;
    const g = ctx.createLinearGradient(0, y - hh / 2, 0, y + hh / 2);
    g.addColorStop(0, alpha(col, 0));
    g.addColorStop(0.5, alpha(col, o.a ?? 0.16));
    g.addColorStop(1, alpha(col, 0));
    ctx.save();
    ctx.fillStyle = g;
    ctx.fillRect(0, y - hh / 2, W, hh);
    ctx.fillStyle = alpha(col, 0.45);
    ctx.fillRect(0, y - 1, W, 2);
    ctx.restore();
  },

  /** 数据雨：竖直下落的数据条（单 path）。o: {n, color, a, d} */
  rain(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const n = o.n ?? 60;
    ctx.save();
    ctx.fillStyle = alpha(o.color ?? pc.ink, (0.12 + 0.12 * d) * (o.a ?? 1));
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const sd = i * 8.13 + 0.4;
      const x = hash1(sd) * W;
      const len = 18 + hash1(sd + 2) * 44;
      const v = 130 + hash1(sd + 4) * 260;
      const y = ((hash1(sd + 6) * (H + len) + t * v) % (H + len)) - len;
      ctx.rect(x, y, 2.5, len);
    }
    ctx.fill();
    ctx.restore();
  },

  /** 斜向光幕（帘）：n 条斜条随 t 摆。o: {x, ang, n, gap, w, color, d} */
  veil(ctx, t, e, o = {}) {
    const { H, W, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const n = o.n ?? 7;
    ctx.save();
    ctx.translate((o.x ?? 0.5) * W, H * 0.5);
    ctx.rotate(o.ang ?? -0.32);
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * (o.gap ?? 96) + Math.sin(t * 0.5 + i) * 26;
      ctx.fillStyle = alpha(i % 2 ? pc.ink : (o.color ?? pc.accent), 0.05 + 0.09 * d);
      ctx.fillRect(x, -H, o.w ?? 26, H * 2);
    }
    ctx.restore();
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
