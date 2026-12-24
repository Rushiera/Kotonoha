// kit.js — Kotonoha 场景基建（场景只 import 这一个模块）。
// 层级约定（参考件「每张画三层」）：bg（背景）→ main（主体：文字/形状）→ fg（前景：扫描线/颗粒/暗角）→ hud。
// 帧末 post fx：draw(ctx, t) 返回 { flash, glow, chroma, glitch, dim }（由 frame-fx.js 施加）。
// 纪律：t 的纯函数；随机走 hash1（禁 Math.random / Date）；粒子走单 path（一条 pick record）。
import { clamp, lerp, prog, easeOutCubic, easeInOutCubic } from './geom.js';
import { alpha } from './palette.js';
import { text, textBlock, wrapLines, fontOf } from './type.js';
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

  // ── 粒子类：swarm · sparks · bokeh ──────────────────────────────
  /** 群游：粒子绕一个漂移的吸引点转（李萨如轨迹）。o: {x,y,n,r,color,d} */
  swarm(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const n = o.n ?? 90, R = o.r ?? 300;
    const cx0 = (o.x ?? 0.5) * W + Math.sin(t * 0.5) * R * 1.3;
    const cy0 = (o.y ?? 0.5) * H + Math.cos(t * 0.37) * R * 0.6;
    ctx.save();
    ctx.fillStyle = alpha(o.color ?? pc.accent, 0.22 + 0.34 * d);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const sd = i * 4.37 + 0.8;
      const orb = (36 + hash1(sd) * 250) * (0.5 + 0.5 * d);
      const ph = t * (0.45 + hash1(sd + 2) * 0.85) + hash1(sd + 3) * 6.28;
      const x = cx0 + Math.cos(ph) * orb + (hash1(sd + 5) - 0.5) * 60;
      const y = cy0 + Math.sin(ph * 0.8) * orb * 0.6 + (hash1(sd + 7) - 0.5) * 40;
      const s = 2 + hash1(sd + 9) * 5 * (0.4 + 0.6 * d);
      ctx.rect(x - s / 2, y - s / 2, s, s);
    }
    ctx.fill();
    ctx.restore();
  },

  /** 斜落火花：短斜线段沿一个斜角下落。o: {n, ang, len, color, d} */
  sparks(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const n = o.n ?? 48, ang = o.ang ?? 0.95, len = o.len ?? 30;
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const span = H + 260;
    ctx.save();
    ctx.strokeStyle = alpha(o.color ?? pc.ink, 0.2 + 0.3 * d);
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const sd = i * 7.77 + 1.1;
      const v = 150 + hash1(sd + 2) * 260;
      const y = (hash1(sd) * span + t * v) % span - 130;
      const x = hash1(sd + 4) * (W + 200) - 100 - (y / sn) * cs * 0.25;
      const l = len * (0.5 + hash1(sd + 6) * 0.9);
      ctx.moveTo(x, y);
      ctx.lineTo(x - cs * l, y - sn * l);
    }
    ctx.stroke();
    ctx.restore();
  },

  /** 光斑：大软圆（两色两批，低透明度漂移）。o: {n, color, d} */
  bokeh(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const n = o.n ?? 16;
    for (let pass = 0; pass < 2; pass++) {
      ctx.save();
      ctx.fillStyle = alpha(pass ? (o.color ?? pc.accent) : pc.ink, (pass ? 0.05 : 0.035) * (0.4 + 0.8 * d));
      ctx.beginPath();
      for (let i = pass; i < n; i += 2) {
        const sd = i * 9.13 + 0.7;
        const x = hash1(sd) * W + Math.sin(t * 0.2 + i) * 46;
        const y = hash1(sd + 2) * H + Math.cos(t * 0.17 + i * 1.3) * 34;
        const r = 34 + hash1(sd + 4) * 110;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.restore();
    }
  },

  // ── 几何类：tunnel · chevrons · spiral · arcs · crosses · eq · dotfloor ──
  /** 隧道：同心矩形向观者放大（透视感）。o: {x,y,n} */
  tunnel(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const n = o.n ?? 14, cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    ctx.save();
    ctx.lineWidth = 2;
    for (let i = 0; i < n; i++) {
      const ph = ((i / n) + t * 0.12) % 1;
      const s = 0.06 + ph * 1.25;
      const w = W * 1.5 * s, h = H * 1.5 * s;
      ctx.strokeStyle = alpha(i % 3 ? pc.ink : pc.accent, (1 - ph) * 0.2 * (0.4 + 0.6 * d));
      ctx.strokeRect(cx - w / 2, cy - h / 2, w, h);
    }
    ctx.restore();
  },

  /** V 形箭流：chevrons 沿横向流动。o: {y, n, sz, gap, speed, dir, color} */
  chevrons(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const gap = o.gap ?? 260, sz = o.sz ?? 44, y = (o.y ?? 0.5) * H;
    const dir = o.dir ?? 1;
    const off = ((t * (o.speed ?? 150)) % gap + gap) % gap;
    const nn = o.n ?? Math.ceil(W / gap) + 2;
    ctx.save();
    ctx.strokeStyle = alpha(o.color ?? pc.accent, 0.22 + 0.32 * d);
    ctx.lineWidth = 6;
    ctx.lineJoin = 'miter';
    for (let i = -1; i <= nn; i++) {
      const x = i * gap + (dir > 0 ? off : gap - off) + (o.x ?? 0) * W - gap;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(dir, 1);
      ctx.beginPath();
      ctx.moveTo(-sz / 2, -sz / 2);
      ctx.lineTo(sz / 2, 0);
      ctx.lineTo(-sz / 2, sz / 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  },

  /** 螺旋线：n 臂阿基米德螺旋（旋转 + 呼吸）。o: {x, y, arms, turns, r} */
  spiral(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const arms = o.arms ?? 2, turns = o.turns ?? 3.2, R = (o.r ?? 380) * (0.7 + 0.3 * d);
    ctx.save();
    ctx.strokeStyle = alpha(o.color ?? pc.ink, 0.16 + 0.22 * d);
    ctx.lineWidth = 2;
    for (let a = 0; a < arms; a++) {
      ctx.beginPath();
      const rot = t * 0.3 + (a * Math.PI * 2) / arms;
      for (let i = 0; i <= 200; i++) {
        const u = i / 200;
        const ang = rot + u * turns * Math.PI * 2;
        const rr = u * R * (0.85 + 0.15 * Math.sin(t * 0.7));
        const x = cx + Math.cos(ang) * rr, y = cy + Math.sin(ang) * rr * 0.62;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  },

  /** 弧段环：n 圈椭圆弧段（旋转）。o: {x, y, n, r} */
  arcs(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const n = o.n ?? 5, R = (o.r ?? 420) * (0.7 + 0.3 * d);
    ctx.save();
    for (let i = 0; i < n; i++) {
      const r = R * (0.22 + 0.78 * (i / Math.max(1, n - 1)));
      const st = t * (0.4 + (i % 2 ? 0.35 : -0.3)) + i * 0.7;
      ctx.strokeStyle = alpha(i % 2 ? pc.accent : pc.ink, 0.16 + 0.2 * d);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, r * 0.7, 0, st, st + 1.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, r * 0.7, 0, st + Math.PI, st + Math.PI + 1.0);
      ctx.stroke();
    }
    ctx.restore();
  },

  /** 十字阵：网格十字，波状呼吸大小。o: {cols, rows, color} */
  crosses(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cols = o.cols ?? 14, rows = o.rows ?? 8;
    const x0 = W * 0.1, y0 = H * 0.14, dx = (W * 0.8) / (cols - 1), dy = (H * 0.72) / (rows - 1);
    ctx.save();
    ctx.strokeStyle = alpha(o.color ?? pc.ink, 0.16 + 0.2 * d);
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const x = x0 + i * dx, y = y0 + j * dy;
        const sz = 3 + 9 * (0.5 + 0.5 * Math.sin(t * 1.3 - i * 0.5 - j * 0.4));
        ctx.moveTo(x - sz, y); ctx.lineTo(x + sz, y);
        ctx.moveTo(x, y - sz); ctx.lineTo(x, y + sz);
      }
    }
    ctx.stroke();
    ctx.restore();
  },

  /** 均衡器：n 根上下双排竖条（中部基线）。o: {n, x, base, bw, gap, color} */
  eq(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const n = o.n ?? 40, bw = o.bw ?? 18, gap = o.gap ?? 10;
    const x0 = (o.x ?? 0.1) * W, base = (o.base ?? 0.66) * H;
    ctx.save();
    ctx.fillStyle = alpha(o.color ?? pc.ink, 0.14 + 0.2 * d);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const h1 = (30 + 190 * Math.abs(Math.sin(t * (1.4 + hash1(i * 2.3) * 1.3) + i * 0.42))) * (0.4 + 0.6 * d);
      const h2 = h1 * 0.42 * Math.abs(Math.sin(t * 0.9 + i * 0.7));
      const x = x0 + i * (bw + gap);
      ctx.rect(x, base - h1, bw, h1);
      ctx.rect(x, base + 6, bw, h2);
    }
    ctx.fill();
    ctx.restore();
  },

  /** 透视点阵地板：横向透视，点浪向前流。o: {cols, rows, horizon, color} */
  dotfloor(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cols = o.cols ?? 18, rows = o.rows ?? 10;
    const hz = (o.horizon ?? 0.52) * H;
    ctx.save();
    ctx.fillStyle = alpha(o.color ?? pc.accent, 0.18 + 0.22 * d);
    ctx.beginPath();
    for (let j = 0; j < rows; j++) {
      const z = ((j + ((t * 0.42) % 1)) / rows);
      const y = hz + (H - hz) * Math.pow(z, 1.8);
      const spread = 0.25 + 0.9 * Math.pow(z, 1.5);
      for (let i = 0; i < cols; i++) {
        const u = (i / (cols - 1) - 0.5) * W * spread + W / 2;
        const s = (1.5 + 5.5 * z) * (0.45 + 0.55 * d);
        ctx.rect(u - s / 2, y - s / 2, s, s);
      }
    }
    ctx.fill();
    ctx.restore();
  },

  // ── 光类：flare · spot · stripes ───────────────────────────────
  /** 镜头光斑：横向 anamorphic 细条 + 中心光晕。o: {x, y, a, color} */
  flare(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const amp = (o.a ?? 0.6) * (0.5 + 0.5 * d);
    const g = ctx.createLinearGradient(cx - 560, cy, cx + 560, cy);
    g.addColorStop(0, alpha(o.color ?? pc.accent, 0));
    g.addColorStop(0.5, alpha(o.color ?? pc.accent, 0.45 * amp));
    g.addColorStop(1, alpha(o.color ?? pc.accent, 0));
    ctx.save();
    ctx.fillStyle = g;
    ctx.fillRect(cx - 560, cy - 3, 1120, 6);
    ctx.restore();
    bg.glow(ctx, cx, cy, 170 + 26 * Math.sin(t * 1.3), pc.ink, 0.22 * amp);
  },

  /** 顶光锥：从顶部落下的光锥 + 地面椭圆。o: {x, tx, ty, w} */
  spot(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W + Math.sin(t * 0.5) * 70;
    const tx = (o.tx ?? 0.5) * W, ty = (o.ty ?? 0.82) * H;
    const wTop = 90, wBot = o.w ?? 420;
    const g = ctx.createLinearGradient(0, 0, 0, ty);
    g.addColorStop(0, alpha(pc.accent, 0.16 * (0.5 + 0.8 * d)));
    g.addColorStop(1, alpha(pc.accent, 0.02));
    ctx.save();
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx - wTop, 0);
    ctx.lineTo(cx + wTop, 0);
    ctx.lineTo(tx + wBot, ty);
    ctx.lineTo(tx - wBot, ty);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = alpha(pc.accent, 0.1 * (0.5 + d));
    ctx.beginPath();
    ctx.ellipse(tx, ty, wBot, wBot * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },

  /** 斜光条（百叶/帘栅）：移动的平行斜条。o: {gap, w, ang, speed, color} */
  stripes(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const gap = o.gap ?? 90, w = o.w ?? 22, ang = o.ang ?? -0.6;
    const span = Math.hypot(W, H) + gap * 2;
    const off = ((t * (o.speed ?? 40)) % gap + gap) % gap;
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(ang);
    ctx.fillStyle = alpha(o.color ?? pc.ink, 0.045 + 0.07 * d);
    ctx.beginPath();
    for (let x = -span / 2 - gap + off; x < span / 2; x += gap) ctx.rect(x, -span / 2, w, span);
    ctx.fill();
    ctx.restore();
  },

  // ── 事件类：slash（一划）────────────────────────────────────────
  /** 快速斜划：带拖尾的一道斜线扫过（at .. at+dur）。o: {at, dur, x0,y0,x1,y1, tail, color} */
  slash(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette;
    const at = o.at ?? 0, dur = o.dur ?? 0.32;
    const p = prog(t, at, at + dur);
    if (p <= 0 || p >= 1) return;
    const x0 = (o.x0 ?? 0.15) * W, y0 = (o.y0 ?? 0.2) * H;
    const x1 = (o.x1 ?? 0.85) * W, y1 = (o.y1 ?? 0.8) * H;
    const u = easeOutCubic(p);
    const cxp = lerp(x0, x1, u), cyp = lerp(y0, y1, u);
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
    const nx = dx / L, ny = dy / L, tail = o.tail ?? 280;
    const g = ctx.createLinearGradient(cxp - nx * tail, cyp - ny * tail, cxp, cyp);
    g.addColorStop(0, alpha(o.color ?? pc.accent, 0));
    g.addColorStop(1, alpha(o.color ?? pc.accent, 0.9 * (1 - 0.4 * p)));
    ctx.save();
    ctx.strokeStyle = g;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cxp - nx * tail, cyp - ny * tail);
    ctx.lineTo(cxp, cyp);
    ctx.stroke();
    ctx.restore();
  },
  // ════════════════════════════════════════════════════════════════════
  // 学科印象类 34 个（2026-12-23 · 各领域 / 学科 / 场景的印象）
  // 天文物理：eclipse · nebula · pulsar · magnet
  // 数理：lissajous · rose · moire · contour
  // 生命：helix · neuron · cell · vein
  // 化学：molecule · lattice · bubble · drop
  // 信息：netgraph · packet · commitgraph · attn
  // 气象：windfield · snow · lightning · vortex
  // 工程：gear · blueprint · truss · candles
  // 影音：halftone · filmstrip · radar · hourglass · stave · metronome
  // 纪律同前：帧 = t 纯函数（hash1 only）；单 path；不按 d 增减 record。
  // ════════════════════════════════════════════════════════════════════

  // ── 天文物理想 ──
  /** 日食：暗盘 + 日冕丝 + 钻环光点。o: {x, y, r} */
  eclipse(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H, R = (o.r ?? 200) * (0.8 + 0.2 * d);
    bg.glow(ctx, cx, cy, R * 2.6, pc.accent, 0.18 * (0.4 + 0.6 * d));
    const n = 64;
    ctx.save();
    ctx.strokeStyle = alpha(pc.accent, 0.22 + 0.24 * d);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + t * 0.06;
      const l = R * (0.10 + 0.16 * Math.abs(Math.sin(i * 3.7 + t * 0.9)));
      ctx.moveTo(cx + Math.cos(a) * R * 1.03, cy + Math.sin(a) * R * 1.03);
      ctx.lineTo(cx + Math.cos(a) * (R * 1.03 + l), cy + Math.sin(a) * (R * 1.03 + l));
    }
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.fillStyle = pc.ground;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = alpha(pc.accent, 0.65 + 0.25 * Math.sin(t * 1.4));
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    const da = -0.72 + 0.12 * Math.sin(t * 0.5);
    bg.glow(ctx, cx + Math.cos(da) * R, cy + Math.sin(da) * R, 46, pc.ink, 0.5);
  },

  /** 星云：n 团软光雾气 + 星尘。o: {x, y, r, n} */
  nebula(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const ox = (o.x ?? 0.5) * W, oy = (o.y ?? 0.5) * H;
    const n = o.n ?? 6;
    const R0 = (o.r ?? 280) * (0.6 + 0.4 * d), k = R0 / 280;
    for (let i = 0; i < n; i++) {
      const sd = i * 7.7 + 3.1;
      const cx = ox + (hash1(sd) - 0.5) * 2 * R0 * 0.55 + Math.sin(t * 0.13 + i * 1.7) * 70 * k;
      const cy = oy + (hash1(sd + 1) - 0.5) * 2 * R0 * 0.42 + Math.cos(t * 0.11 + i) * 46 * k;
      const R = R0 * (0.5 + 0.9 * hash1(sd + 2));
      const col = i % 3 ? pc.accent : pc.ink;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
      g.addColorStop(0, alpha(col, 0.055 + 0.07 * d));
      g.addColorStop(0.55, alpha(col, 0.025 * (0.5 + d)));
      g.addColorStop(1, alpha(col, 0));
      ctx.save(); ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, R * 2, R * 2); ctx.restore();
    }
    bg.stars(ctx, t, W, H, { ink: pc.ink, a: 0.22 + 0.2 * d, n: 120 });
  },

  /** 脉冲星：双锥光束旋转 + 周期脉冲环。o: {x, y, r, speed, beat} */
  pulsar(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const L = (o.r ?? 460) * (0.6 + 0.4 * d);
    const ang = t * (o.speed ?? 0.9);
    for (let s = 0; s < 2; s++) {
      const a = ang + s * Math.PI, w = 0.075;
      const g = ctx.createLinearGradient(cx, cy, cx + Math.cos(a) * L, cy + Math.sin(a) * L);
      g.addColorStop(0, alpha(pc.accent, 0.30 * (0.5 + 0.5 * d)));
      g.addColorStop(1, alpha(pc.accent, 0));
      ctx.save(); ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a - w) * L, cy + Math.sin(a - w) * L);
      ctx.lineTo(cx + Math.cos(a + w) * L, cy + Math.sin(a + w) * L);
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    const per = o.beat ?? 1.5;
    const ph = (((t / per) % 1) + 1) % 1;
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, (1 - ph) * (0.28 + 0.25 * d));
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 26 + ph * L * 0.8, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    bg.glow(ctx, cx, cy, 110, pc.accent, 0.30 * (0.5 + 0.5 * d));
  },

  /** 偶极磁力线：n 条 r=L·sin²θ 弧 + 磁极。o: {x, y, r, n} */
  magnet(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const n = o.n ?? 7, Lmax = (o.r ?? 520) * (0.6 + 0.4 * d);
    ctx.save();
    ctx.lineWidth = 1.8;
    for (let i = 1; i <= n; i++) {
      const L = (Lmax * i) / n;
      ctx.strokeStyle = alpha(i % 2 ? pc.accent : pc.ink, 0.16 + 0.22 * d);
      ctx.beginPath();
      for (let s = 0; s < 2; s++) {
        const sg = s ? -1 : 1;
        for (let k = 0; k <= 80; k++) {
          const th = 0.20 + ((Math.PI - 0.40) * k) / 80;
          const rr = L * Math.sin(th) * Math.sin(th) * (1 + 0.03 * Math.sin(t * 0.8 + i));
          const x = cx + sg * Math.sin(th) * rr, y = cy - Math.cos(th) * rr * 0.82;
          if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    }
    ctx.fillStyle = alpha(pc.accent, 0.8);
    ctx.beginPath();
    ctx.moveTo(cx + 7, cy - 16); ctx.arc(cx, cy - 16, 7, 0, Math.PI * 2);
    ctx.moveTo(cx + 7, cy + 16); ctx.arc(cx, cy + 16, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },

  // ── 数理 ──
  /** 利萨如曲线：两正弦耦合轨迹（横纵频率比）。o: {x, y, r, a, b, speed} */
  lissajous(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const A = (o.r ?? 300) * (0.7 + 0.3 * d), B = A * 0.72;
    const a = o.a ?? 3, b = o.b ?? 2, sp = t * (o.speed ?? 0.35);
    ctx.save();
    ctx.strokeStyle = alpha(o.color ?? pc.accent, 0.26 + 0.32 * d);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let i = 0; i <= 300; i++) {
      const u = (i / 300) * Math.PI * 2;
      const x = cx + Math.sin(a * u + sp) * A;
      const y = cy + Math.sin(b * u) * B;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  },

  /** 玫瑰线：r = R·cos(kθ) 花瓣。o: {x, y, r, k, speed} */
  rose(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 330) * (0.7 + 0.3 * d), k = o.k ?? 5;
    const rot = t * (o.speed ?? 0.3);
    const breathe = 0.78 + 0.22 * Math.sin(t * 0.6);
    ctx.save();
    ctx.strokeStyle = alpha(o.color ?? pc.accent, 0.25 + 0.3 * d);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 360; i++) {
      const th = (i / 360) * Math.PI * 2;
      const r = R * Math.cos(k * th + rot) * breathe;
      const x = cx + Math.cos(th) * r, y = cy + Math.sin(th) * r * 0.78;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
    bg.glow(ctx, cx, cy, R * 0.5, pc.accent, 0.08 * (0.4 + 0.6 * d));
  },

  /** 摩尔纹：两套偏心同心圆干涉。o: {x, y, n, step, off} */
  moire(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const n = o.n ?? 16, step = o.step ?? 36;
    const off = (o.off ?? 18) * (1 + 0.35 * Math.sin(t * 0.7));
    ctx.save();
    ctx.lineWidth = 1.6;
    for (let s = 0; s < 2; s++) {
      const bx = cx + (s ? off : -off), by = cy + (s ? off * 0.6 : -off * 0.6);
      ctx.strokeStyle = alpha(s ? pc.accent : pc.ink, (0.10 + 0.13 * d) * (s ? 1 : 0.8));
      ctx.beginPath();
      for (let i = 1; i <= n; i++) {
        const r = i * step;
        ctx.moveTo(bx + r, by);
        ctx.arc(bx, by, r, 0, Math.PI * 2);
      }
      ctx.stroke();
    }
    ctx.restore();
  },

  /** 等高线：n 圈带噪声的闭合地形线 + 峰点。o: {x, y, n, r} */
  contour(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const n = o.n ?? 9, R = (o.r ?? 430) * (0.6 + 0.4 * d);
    ctx.save();
    ctx.strokeStyle = alpha(o.color ?? pc.ink, 0.16 + 0.2 * d);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 1; i <= n; i++) {
      const base = (R * i) / n;
      for (let k = 0; k <= 96; k++) {
        const th = (k / 96) * Math.PI * 2;
        const wob = 1 + 0.12 * Math.sin(3 * th + i * 0.9 + t * 0.16) + 0.06 * Math.sin(5 * th - i * 1.3 + t * 0.21);
        const x = cx + Math.cos(th) * base * wob;
        const y = cy + Math.sin(th) * base * wob * 0.74;
        if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.fillStyle = alpha(pc.accent, 0.7);
    ctx.beginPath();
    ctx.arc(cx + 12 * Math.sin(t * 0.4), cy - 8 * Math.cos(t * 0.37), 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },

  // ── 生命 ──
  /** 双螺旋：两条正弦链 + 横档。o: {x, y, r, n, span} */
  helix(ctx, t, e, o = {}) {
    const { H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * e.W, cy = (o.y ?? 0.5) * H;
    const A = (o.r ?? 130) * (0.7 + 0.3 * d);
    const span = (o.span ?? 0.66) * H, y0 = cy - span / 2;
    const k = 0.017, ph = t * (o.speed ?? 1.1);
    ctx.save();
    ctx.lineWidth = 2.6;
    for (let s = 0; s < 2; s++) {
      ctx.strokeStyle = alpha(s ? pc.ink : pc.accent, 0.34 + 0.3 * d);
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const yy = y0 + (span * i) / 80;
        const x = cx + Math.sin(k * (yy - y0) + ph + s * Math.PI) * A;
        if (i === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    const n = o.n ?? 24;
    ctx.strokeStyle = alpha(pc.accent, 0.16 + 0.2 * d);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const yy = y0 + (span * i) / n;
      const xa = cx + Math.sin(k * (yy - y0) + ph) * A;
      const xb = cx + Math.sin(k * (yy - y0) + ph + Math.PI) * A;
      ctx.moveTo(xa, yy); ctx.lineTo(xb, yy);
    }
    ctx.stroke();
    ctx.restore();
  },

  /** 神经元：胞体 + 树突 + 轴突 + 沿轴突的脉冲。o: {x, y, r} */
  neuron(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.4) * W, cy = (o.y ?? 0.5) * H;
    const R = 46 * (0.7 + 0.3 * d);
    const span = (o.r ?? 360) * (0.6 + 0.4 * d);
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.22 + 0.24 * d);
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let b = 0; b < 11; b++) {
      const a = Math.PI * (0.55 + 0.95 * (b / 10)) + (hash1(b * 3.1) - 0.5) * 0.3;
      const L1 = R + 40 + hash1(b * 2.3 + 7) * 60;
      const x1 = cx + Math.cos(a) * L1, y1 = cy + Math.sin(a) * L1;
      ctx.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      ctx.lineTo(x1, y1);
      const a2 = a + (hash1(b * 5.7) - 0.5) * 1.1;
      ctx.lineTo(x1 + Math.cos(a2) * 46, y1 + Math.sin(a2) * 46);
    }
    ctx.stroke();
    ctx.strokeStyle = alpha(pc.accent, 0.34 + 0.3 * d);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx + R, cy); ctx.lineTo(cx + R + span, cy);
    ctx.stroke();
    ctx.beginPath();
    for (let k = 0; k < 3; k++) {
      const a = -0.4 + k * 0.4;
      ctx.moveTo(cx + R + span, cy);
      ctx.lineTo(cx + R + span + Math.cos(a) * 54, cy + Math.sin(a) * 54);
    }
    ctx.stroke();
    ctx.fillStyle = alpha(pc.accent, 0.16 + 0.16 * d);
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = alpha(pc.accent, 0.75);
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    const ph = ((t * 0.45) % 1 + 1) % 1;
    ctx.save();
    ctx.fillStyle = alpha(pc.ink, 0.9 * (1 - 0.5 * ph));
    ctx.beginPath(); ctx.arc(cx + R + span * ph, cy, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  /** 细胞分裂：两球缢裂周期 + 核。o: {x, y, r} */
  cell(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 150) * (0.7 + 0.3 * d);
    const w = 0.5 + 0.5 * Math.sin(t * 0.55);
    const sep = R * (0.15 + 0.9 * w);
    ctx.save();
    ctx.lineWidth = 2.4;
    for (let s = 0; s < 2; s++) {
      const sx = cx + (s ? sep : -sep) / 2;
      const rx = R * (1 - 0.16 * w), ry = R * (1 + 0.05 * w);
      ctx.strokeStyle = alpha(s ? pc.accent : pc.ink, 0.32 + 0.3 * d);
      ctx.beginPath(); ctx.ellipse(sx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
      const nx = sx + (s ? 1 : -1) * R * 0.22 * w;
      ctx.fillStyle = alpha(pc.accent, 0.35 + 0.25 * d);
      ctx.beginPath(); ctx.arc(nx, cy, R * 0.22, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  },

  /** 叶脉：主脉 + 成对侧脉（随 t 轻摆）。o: {x, y, r, n} */
  vein(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const x0 = (o.x ?? 0.12) * W, x1 = W - x0, cy = (o.y ?? 0.5) * H;
    const n = o.n ?? 9, Lmax = (o.r ?? 170) * (0.7 + 0.3 * d);
    const sway = (i) => Math.sin(t * 0.5 + i * 0.8) * 8;
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.22 + 0.22 * d);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, cy);
    for (let i = 1; i <= 40; i++) ctx.lineTo(x0 + ((x1 - x0) * i) / 40, cy + sway(i * 0.4) * 0.3);
    ctx.stroke();
    ctx.strokeStyle = alpha(pc.accent, 0.28 + 0.26 * d);
    for (let i = 1; i <= n; i++) {
      const u = i / (n + 1);
      const xx = x0 + (x1 - x0) * u;
      const len = Lmax * (1 - 0.62 * u);
      for (let s = -1; s <= 1; s += 2) {
        ctx.beginPath();
        ctx.moveTo(xx, cy + sway(i) * 0.3);
        ctx.quadraticCurveTo(xx + len * 0.55, cy + s * len * 0.55, xx + len, cy + s * len + sway(i));
        ctx.stroke();
      }
    }
    ctx.restore();
  },

  // ── 化学 / 材料 ──
  /** 分子球棍：中心原子 + n 个外圈原子（椭圆轨道 + 键）。o: {x, y, r, n} */
  molecule(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 230) * (0.7 + 0.3 * d), n = o.n ?? 6;
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.24 + 0.22 * d);
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + t * 0.35;
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R * 0.6);
    }
    ctx.stroke();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + t * 0.35;
      const px = cx + Math.cos(a) * R, py = cy + Math.sin(a) * R * 0.6;
      const z = 0.5 + 0.5 * Math.sin(a);
      const r = 10 + 8 * z;
      ctx.fillStyle = alpha(i % 2 ? pc.accent : pc.ink, 0.25 + 0.3 * z * d);
      ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  },

  /** 晶格：3D 点阵绕 Y 慢转 + 三向棱。o: {x, y, cols, rows, layers, r} */
  lattice(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const C = o.cols ?? 5, Rw = o.rows ?? 3, Lz = o.layers ?? 3;
    const sp = (o.r ?? 160) * (0.7 + 0.3 * d);
    const a = t * 0.28, ca = Math.cos(a), sa = Math.sin(a);
    const pt = (i, j, k) => {
      const x = (i - (C - 1) / 2) * sp;
      const y = (j - (Rw - 1) / 2) * sp * 0.8;
      const z = (k - (Lz - 1) / 2) * sp;
      const X = x * ca - z * sa, Z = x * sa + z * ca;
      return [cx + X, cy + y + Z * 0.26];
    };
    const edges = [];
    for (let k = 0; k < Lz; k++) for (let j = 0; j < Rw; j++) for (let i = 0; i < C; i++) {
      if (i + 1 < C) edges.push([pt(i, j, k), pt(i + 1, j, k)]);
      if (j + 1 < Rw) edges.push([pt(i, j, k), pt(i, j + 1, k)]);
      if (k + 1 < Lz) edges.push([pt(i, j, k), pt(i, j, k + 1)]);
    }
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.14 + 0.16 * d);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (const [p, q] of edges) { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
    ctx.stroke();
    ctx.fillStyle = alpha(pc.accent, 0.35 + 0.3 * d);
    ctx.beginPath();
    for (let k = 0; k < Lz; k++) for (let j = 0; j < Rw; j++) for (let i = 0; i < C; i++) {
      const [px, py] = pt(i, j, k);
      ctx.moveTo(px + 3, py); ctx.arc(px, py, 3, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  },

  /** 反应气泡：上升小圆（摇摆 + 大小不一）。o: {x, y, r, n} */
  bubble(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 150) * (0.7 + 0.3 * d), k = R / 150;
    const n = o.n ?? 30;
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.22 + 0.2 * d);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const sd = i * 5.3 + 1.7;
      const x0 = cx + (hash1(sd) - 0.5) * 2 * R * 0.86;
      const r = Math.max(2, R * (0.02 + hash1(sd + 2) * 0.08));
      const v = (36 + hash1(sd + 4) * 80) * k;
      const span = 2 * R + 40 * k;
      const y = cy + R + 16 * k - ((hash1(sd + 6) * span + t * v) % span);
      const x = x0 + Math.sin(t * 1.4 + i * 0.9) * 12 * k;
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
    }
    ctx.stroke();
    ctx.restore();
  },

  /** 滴定：悬滴增长 → 坠落 → 落点涟漪（周期循环）。o: {x, y, r, period} */
  drop(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 150) * (0.7 + 0.3 * d), k = R / 150;
    const per = o.period ?? 2.4;
    const p = (((t / per) % 1) + 1) % 1;
    const top = cy - R * 0.78;          // 滴定管尖
    const surf = cy + R * 0.62;         // 水面线
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.4);
    ctx.lineWidth = 2 * k;
    ctx.beginPath(); ctx.moveTo(cx, cy - R * 1.2); ctx.lineTo(cx, top); ctx.stroke();
    // 滴定管 + 水面线
    ctx.strokeStyle = alpha(pc.ink, 0.2 + 0.15 * d);
    ctx.beginPath();
    ctx.moveTo(cx - 26 * k, cy - R * 1.2); ctx.lineTo(cx - 26 * k, top + 90 * k); ctx.lineTo(cx - 6 * k, top);
    ctx.moveTo(cx + 26 * k, cy - R * 1.2); ctx.lineTo(cx + 26 * k, top + 90 * k); ctx.lineTo(cx + 6 * k, top);
    ctx.moveTo(cx - 320 * k, surf); ctx.lineTo(cx + 320 * k, surf);
    ctx.stroke();
    let dr = 0, dy = top;
    if (p < 0.42) { dr = (3 + 12 * (p / 0.42)) * k; dy = top + dr; }
    else if (p < 0.58) { const u = (p - 0.42) / 0.16; dr = 12 * k; dy = top + 12 * k + (surf - top) * u * u; }
    if (dr > 0) {
      ctx.fillStyle = alpha(pc.accent, 0.75 * (0.5 + 0.5 * d));
      ctx.beginPath(); ctx.ellipse(cx, dy, dr * 0.7, dr, 0, 0, Math.PI * 2); ctx.fill();
    }
    const q = p < 0.58 ? 0 : (p - 0.58) / 0.42;
    if (q > 0) {
      const rr = (20 + q * 190) * k;
      ctx.strokeStyle = alpha(pc.accent, (1 - q) * 0.55 * (0.5 + 0.5 * d));
      ctx.lineWidth = 2 * k;
      ctx.beginPath(); ctx.ellipse(cx, surf, rr, rr * 0.26, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, surf, rr * 0.6, rr * 0.16, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  },

  // ── 信息 / 计算 ──
  /** 节点图：n 节点 + 近邻连边（缓慢漂移）。o: {x, y, r, n} */
  netgraph(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 380) * (0.7 + 0.3 * d), k = R / 380;
    const n = o.n ?? 26;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const sd = i * 6.91 + 2.3;
      pts.push([
        cx + (hash1(sd) - 0.5) * 2 * R + Math.sin(t * 0.24 + i * 1.7) * 46 * k,
        cy + (hash1(sd + 2) - 0.5) * 2 * R * 0.66 + Math.cos(t * 0.21 + i * 0.9) * 34 * k,
      ]);
    }
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.12 + 0.14 * d);
    ctx.lineWidth = Math.max(1, 1.2 * k);
    ctx.beginPath();
    const lim = 360 * k;
    for (let i = 0; i < n; i++) {
      const a = pts[i];
      for (let j = i + 1; j < n; j++) {
        const b = pts[j];
        const dx = a[0] - b[0], dy = a[1] - b[1];
        if (dx * dx + dy * dy < lim * lim) { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
      }
    }
    ctx.stroke();
    ctx.fillStyle = alpha(pc.accent, 0.6 + 0.3 * d);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const r = Math.max(1.2, (4 + 4 * hash1(i * 3.3 + 5)) * k);
      const bob = 0.75 + 0.25 * Math.sin(t * 1.6 + i * 1.1);
      ctx.moveTo(pts[i][0] + r * bob, pts[i][1]);
      ctx.arc(pts[i][0], pts[i][1], r * bob, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  },

  /** 包流：三条轨道 + 沿线流动的方块（方向相反）。o: {y, n, r} */
  packet(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const y = (o.y ?? 0.5) * H, n = o.n ?? 6;
    const x0 = 0.1 * W, x1 = 0.9 * W;
    const R = (o.r ?? 120) * (0.7 + 0.3 * d);
    ctx.save();
    ctx.lineWidth = 2;
    for (let k = 0; k < 3; k++) {
      const yk = y + (k - 1) * R;
      ctx.strokeStyle = alpha(pc.ink, 0.5 * (0.4 + 0.6 * d));
      ctx.beginPath(); ctx.moveTo(x0, yk); ctx.lineTo(x1, yk); ctx.stroke();
      const nk = k === 1;
      ctx.fillStyle = alpha(nk ? pc.accent : pc.ink, 0.75);
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const u = (((i / n) + t * (0.10 + 0.04 * k) * (nk ? 1 : -1)) % 1 + 1) % 1;
        const px = x0 + u * (x1 - x0);
        ctx.rect(px - 6, yk - 6, 12, 12);
      }
      ctx.fill();
    }
    ctx.restore();
  },

  /** 提交图：三条 lane + 流动提交点 + 分支斜线。o: {x, y, n, period} */
  commitgraph(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const x0 = (o.x ?? 0.12) * W, x1 = W - x0, cy = (o.y ?? 0.5) * H;
    const lanes = [0, -70, 70];
    const per = o.period ?? 3.2;
    const shift = ((t / per) % 1 + 1) % 1;
    const n = o.n ?? 22;
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.12 + 0.13 * d);
    ctx.lineWidth = 1.6;
    for (const ly of lanes) {
      ctx.beginPath(); ctx.moveTo(x0, cy + ly); ctx.lineTo(x1, cy + ly); ctx.stroke();
    }
    ctx.fillStyle = alpha(pc.accent, 0.55 + 0.3 * d);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const u = (((i / n) + shift) % 1 + 1) % 1;
      const lane = i % 5 === 2 ? 1 : i % 7 === 4 ? 2 : 0;
      const px = x0 + u * (x1 - x0);
      ctx.moveTo(px + 7, cy + lanes[lane]);
      ctx.arc(px, cy + lanes[lane], 7, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.strokeStyle = alpha(pc.accent, 0.3 + 0.2 * d);
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 2; i < n; i += 5) {
      const u = (((i / n) + shift) % 1 + 1) % 1;
      const px = x0 + u * (x1 - x0);
      ctx.moveTo(px, cy + lanes[1]); ctx.lineTo(px + 46, cy);
    }
    ctx.stroke();
    ctx.restore();
  },

  /** 注意力：两层节点之间的加权连线（权重随 t 呼吸）。o: {x, y, r, n} */
  attn(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 380) * (0.7 + 0.3 * d);
    const n = o.n ?? 5;
    const L = [], Rr = [];
    for (let i = 0; i < n; i++) {
      const x = cx - R * 0.75 + (i * R * 1.5) / Math.max(1, n - 1);
      L.push([x, cy - R * 0.5]);
      Rr.push([x, cy + R * 0.5]);
    }
    ctx.save();
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const w = Math.pow(0.5 + 0.5 * Math.sin(t * 0.7 + i * 1.9 + j * 0.8), 2);
        const a = L[i], b = Rr[j];
        ctx.strokeStyle = alpha(((i + j) % 2) ? pc.accent : pc.ink, 0.04 + 0.22 * w * d);
        ctx.lineWidth = 0.8 + 2.4 * w;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
    }
    ctx.fillStyle = alpha(pc.accent, 0.8);
    ctx.beginPath();
    for (const q of L.concat(Rr)) { ctx.moveTo(q[0] + 7, q[1]); ctx.arc(q[0], q[1], 7, 0, Math.PI * 2); }
    ctx.fill();
    ctx.restore();
  },

  // ── 气象 / 地球 ──
  /** 风场：n 条弯曲流线横流。o: {x, y, r, n} */
  windfield(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 300) * (0.7 + 0.3 * d), k = R / 300;
    const n = o.n ?? 26;
    const halfW = R * 1.6;
    ctx.save();
    ctx.lineWidth = Math.max(1, 1.6 * k);
    for (let i = 0; i < n; i++) {
      const sd = i * 5.17 + 0.6;
      const y0 = cy + (hash1(sd) - 0.5) * 2 * R * 0.8;
      const len = (90 + hash1(sd + 6) * 130) * k;
      const x0 = cx - halfW - len + ((hash1(sd + 2) * (2 * halfW + 2 * len) + t * (40 + hash1(sd + 4) * 60) * k) % (2 * halfW + 2 * len));
      const amp = (16 + hash1(sd + 8) * 22) * k;
      ctx.strokeStyle = alpha(i % 3 ? pc.ink : pc.accent, 0.14 + 0.2 * d);
      ctx.beginPath();
      for (let j = 0; j <= 14; j++) {
        const u = j / 14;
        const x = x0 + u * len, y = y0 + Math.sin(u * 3.2 + t * 0.9 + i) * amp;
        if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  },

  /** 落雪：漂移白点（大小不一）。o: {n} */
  snow(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const n = o.n ?? 90;
    ctx.save();
    ctx.fillStyle = alpha(pc.ink, 0.28 + 0.3 * d);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const sd = i * 3.31 + 0.9;
      const r = 1.4 + hash1(sd + 2) * 3.2;
      const v = 16 + hash1(sd + 4) * 50;
      const y = ((hash1(sd + 6) * (H + 20) + t * v) % (H + 20)) - 10;
      const x = hash1(sd) * W + Math.sin(t * (0.4 + hash1(sd + 8) * 0.6) + i) * 26;
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  },

  /** 闪电：周期触发的一条分叉闪电（亮 14% 周期，返回 flash token）。o: {at, period, seed, x} */
  lightning(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette;
    const per = o.period ?? 2.6, at = o.at ?? 0.2;
    const p = ((((t - at) / per) % 1) + 1) % 1;
    if (p > 0.14) return;
    const a = 1 - p / 0.14;
    const seed = o.seed ?? 3.7;
    const x0 = (o.x ?? 0.5) * W, y0 = H * 0.06, y1 = H * 0.86;
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.85 * a);
    ctx.lineWidth = 3.2;
    ctx.shadowColor = pc.accent; ctx.shadowBlur = 32;
    ctx.beginPath();
    let x = x0;
    ctx.moveTo(x, y0);
    const steps = 11;
    for (let i = 1; i <= steps; i++) {
      x += (hash1(seed + i * 3.1) - 0.5) * 150;
      const y = y0 + ((y1 - y0) * i) / steps;
      ctx.lineTo(x, y);
      if (i === 5 || i === 8) {
        ctx.lineTo(x + (hash1(seed + i * 7.7) - 0.3) * 120, y + 80);
        ctx.moveTo(x, y);
      }
    }
    ctx.stroke();
    ctx.restore();
    return { flash: 0.22 * a };
  },

  /** 涡旋：n 条螺旋臂向心收卷。o: {x, y, r, n} */
  vortex(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 420) * (0.65 + 0.35 * d);
    const n = o.n ?? 7;
    ctx.save();
    ctx.lineWidth = 2;
    for (let i = 0; i < n; i++) {
      ctx.strokeStyle = alpha(i % 2 ? pc.accent : pc.ink, 0.18 + 0.22 * d);
      ctx.beginPath();
      for (let k = 0; k <= 70; k++) {
        const u = k / 70;
        const th = (i / n) * Math.PI * 2 + u * 4.4 - t * 0.9;
        const rr = R * u * (0.25 + 0.75 * u);
        const x = cx + Math.cos(th) * rr, y = cy + Math.sin(th) * rr * 0.68;
        if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
    bg.glow(ctx, cx, cy, R * 0.26, pc.ink, 0.14 * (0.4 + 0.6 * d));
  },

  // ── 工程 / 机械 / 金融 ──
  /** 齿轮：两只咬合齿轮（齿形轮廓 + 转动）。o: {x, y, r} */
  gear(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.42) * W, cy = (o.y ?? 0.52) * H;
    const R = (o.r ?? 150) * (0.7 + 0.3 * d);
    const tooth = (xc, yc, rr, n, ang, col, a) => {
      ctx.strokeStyle = alpha(col, a); ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let k = 0; k <= n * 4; k++) {
        const th = ang + (k / (n * 4)) * Math.PI * 2;
        const phase = k % 4;
        const rad = phase === 1 || phase === 2 ? rr * 1.15 : rr * 0.9;
        const x = xc + Math.cos(th) * rad, y = yc + Math.sin(th) * rad;
        if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.arc(xc, yc, rr * 0.28, 0, Math.PI * 2); ctx.stroke();
    };
    ctx.save();
    const w1 = t * 0.8;
    tooth(cx, cy, R, 12, w1, pc.accent, 0.6 * (0.5 + 0.5 * d));
    tooth(cx + R * 1.95, cy + R * 0.18, R * 0.62, 8, -w1 * 1.5 + 0.2, pc.ink, 0.5 * (0.5 + 0.5 * d));
    ctx.restore();
  },

  /** 图纸：网格 + 图框 + 尺寸刻度 + 扫描线。o: {x, y, w, h} */
  blueprint(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const w = (o.w ?? 720) * (0.8 + 0.2 * d), h = (o.h ?? 420) * (0.8 + 0.2 * d);
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const x0 = cx - w / 2, y0 = cy - h / 2;
    const step = 44;
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.07 + 0.08 * d);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = x0; x <= x0 + w + 0.1; x += step) { ctx.moveTo(x, y0); ctx.lineTo(x, y0 + h); }
    for (let y = y0; y <= y0 + h + 0.1; y += step) { ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y); }
    ctx.stroke();
    ctx.strokeStyle = alpha(pc.accent, 0.55 + 0.25 * d);
    ctx.lineWidth = 2.2;
    ctx.strokeRect(x0, y0, w, h);
    const dy = y0 - 30;
    ctx.beginPath(); ctx.moveTo(x0, dy); ctx.lineTo(x0 + w, dy); ctx.stroke();
    for (let i = 0; i <= 12; i++) {
      const x = x0 + (w * i) / 12;
      ctx.beginPath(); ctx.moveTo(x, dy - 8); ctx.lineTo(x, dy + 8); ctx.stroke();
    }
    const sy = y0 + ((t * 0.22) % 1) * h;
    ctx.strokeStyle = alpha(pc.accent, 0.5);
    ctx.beginPath(); ctx.moveTo(x0, sy); ctx.lineTo(x0 + w, sy); ctx.stroke();
    ctx.restore();
  },

  /** 桁架：三角格构 + 节点亮点。o: {x, y, w, h, n} */
  truss(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const w = (o.w ?? 900) * (0.75 + 0.25 * d), h = (o.h ?? 240) * (0.75 + 0.25 * d);
    const x0 = (o.x ?? 0.5) * W - w / 2, cy = (o.y ?? 0.5) * H;
    const yb = cy + h / 2, yt = cy - h / 2;
    const n = o.n ?? 8, dx = w / n;
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.2 + 0.2 * d);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, yt); ctx.lineTo(x0 + w, yt);
    ctx.moveTo(x0, yb); ctx.lineTo(x0 + w, yb);
    for (let i = 0; i <= n; i++) {
      const x = x0 + i * dx;
      ctx.moveTo(x, yt); ctx.lineTo(x, yb);
      if (i < n) { ctx.moveTo(x, i % 2 ? yt : yb); ctx.lineTo(x + dx, i % 2 ? yb : yt); }
    }
    ctx.stroke();
    ctx.fillStyle = alpha(pc.accent, 0.5 + 0.2 * Math.sin(t * 2.1) + 0.2 * d);
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const x = x0 + i * dx;
      ctx.moveTo(x + 5, yt); ctx.arc(x, yt, 5, 0, Math.PI * 2);
      ctx.moveTo(x + 5, yb); ctx.arc(x, yb, 5, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  },

  /** K 线：烛柱 + 影线（横向滚动）。o: {x, y, w, h, n} */
  candles(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const w = (o.w ?? 760) * (0.75 + 0.25 * d), h = (o.h ?? 380) * (0.75 + 0.25 * d);
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const x0 = cx - w / 2, y0 = cy - h / 2;
    const n = o.n ?? 14, bw = 14, step = w / n;
    const scroll = (t * 0.35) % 1;
    ctx.save();
    for (let i = 0; i < n; i++) {
      const sd = i * 6.37 + 2.2;
      const up = hash1(sd) > 0.5;
      const body = h * (0.12 + 0.3 * hash1(sd + 2));
      const yy = y0 + h * (0.25 + 0.5 * hash1(sd + 4)) + Math.sin(t * 0.6 + i) * 6;
      const x = x0 + i * step + scroll * step;
      const top = yy - body / 2;
      ctx.strokeStyle = alpha(up ? pc.accent : pc.ink, 0.4 + 0.3 * d);
      ctx.fillStyle = alpha(up ? pc.accent : pc.ink, 0.18 + 0.22 * d);
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + bw / 2, top - 18); ctx.lineTo(x + bw / 2, top); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + bw / 2, top + body); ctx.lineTo(x + bw / 2, top + body + 18); ctx.stroke();
      ctx.fillRect(x, top, bw, body);
      ctx.strokeRect(x, top, bw, body);
    }
    ctx.restore();
  },

  // ── 影音 / 印刷 / 生活 ──
  /** 半调网点：错列点阵，点径随位置波荡。o: {x, y, r, cols, rows} */
  halftone(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const ox = (o.x ?? 0.5) * W, oy = (o.y ?? 0.5) * H;
    const Rx = (o.r ?? 380) * (0.7 + 0.3 * d), Ry = Rx * 0.62, k = Rx / 380;
    const cols = o.cols ?? 22, rows = o.rows ?? 13;
    const mx = ox - Rx, my = oy - Ry;
    const dx = (2 * Rx) / (cols - 1), dy = (2 * Ry) / (rows - 1);
    ctx.save();
    ctx.fillStyle = alpha(pc.ink, 0.26 + 0.26 * d);
    ctx.beginPath();
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const x = mx + i * dx + (j % 2 ? dx / 2 : 0);
        const y = my + j * dy;
        const kk = 0.5 + 0.5 * Math.sin((i - j) * 0.3 + t * 1.1);
        const r = (1.5 + 9 * kk * (0.5 + 0.5 * d)) * k;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }
    }
    ctx.fill();
    ctx.restore();
  },

  /** 胶片：上下齿孔 + 窗格滚动。o: {y, h} */
  filmstrip(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const y = (o.y ?? 0.5) * H, h = (o.h ?? 300) * (0.7 + 0.3 * d);
    const y0 = y - h / 2, y1 = y + h / 2;
    const shift = ((t * 90) % 70 + 70) % 70;
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.3 + 0.25 * d);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y0); ctx.lineTo(W, y0);
    ctx.moveTo(0, y1); ctx.lineTo(W, y1);
    ctx.stroke();
    ctx.fillStyle = alpha(pc.ink, 0.22 + 0.2 * d);
    ctx.beginPath();
    for (let x = -70 + shift; x < W + 70; x += 70) {
      ctx.rect(x, y0 - 26, 34, 16);
      ctx.rect(x, y1 + 10, 34, 16);
    }
    ctx.fill();
    ctx.strokeStyle = alpha(pc.accent, 0.26 + 0.24 * d);
    ctx.beginPath();
    for (let x = -140 + shift * 2; x < W + 140; x += 140) { ctx.moveTo(x, y0); ctx.lineTo(x, y1); }
    ctx.stroke();
    ctx.restore();
  },

  /** 雷达：同心圈 + 十字轴 + 旋转扫描扇 + 回波点。o: {x, y, r} */
  radar(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 300) * (0.65 + 0.35 * d);
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.16 + 0.16 * d);
    ctx.lineWidth = 1.6;
    for (let i = 1; i <= 4; i++) {
      ctx.beginPath(); ctx.arc(cx, cy, (R * i) / 4, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy);
    ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R);
    ctx.stroke();
    const ang = t * 1.1;
    for (let k = 0; k < 3; k++) {
      const a0 = ang - 0.06 * (k + 1), a1 = ang - 0.06 * k;
      ctx.fillStyle = alpha(pc.accent, 0.2 - k * 0.06);
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, R, a0, a1); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = alpha(pc.ink, 0.7);
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const sd = i * 8.3 + 2.1;
      const rr = R * (0.25 + 0.65 * hash1(sd));
      const aa = hash1(sd + 2) * Math.PI * 2;
      const dAng = Math.abs(((ang - aa) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
      const bl = Math.max(0, 1 - dAng / 0.9);
      const br = 3 + 4 * bl;
      ctx.moveTo(cx + Math.cos(aa) * rr + br, cy + Math.sin(aa) * rr);
      ctx.arc(cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr, br, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  },

  /** 沙漏：两腔 + 落沙 + 上下积沙。o: {x, y, r} */
  hourglass(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 150) * (0.7 + 0.3 * d), h = R * 2.2;
    const ph = ((t * 0.5) % 1 + 1) % 1;
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.34 + 0.26 * d);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - R, cy - h / 2); ctx.lineTo(cx + R, cy - h / 2);
    ctx.lineTo(cx + 12, cy); ctx.lineTo(cx + R, cy + h / 2);
    ctx.lineTo(cx - R, cy + h / 2); ctx.lineTo(cx - 12, cy);
    ctx.closePath(); ctx.stroke();
    ctx.strokeStyle = alpha(pc.accent, 0.6);
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, cy + 4); ctx.lineTo(cx, cy + h / 2 - 8); ctx.stroke();
    const top = (1 - ph) * R * 0.7, bot = ph * R * 0.7;
    ctx.fillStyle = alpha(pc.accent, 0.28 + 0.2 * d);
    ctx.beginPath();
    ctx.moveTo(cx - top, cy - h / 2 + 8); ctx.lineTo(cx + top, cy - h / 2 + 8); ctx.lineTo(cx, cy - 8); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - R + 6, cy + h / 2 - 8); ctx.lineTo(cx + R - 6, cy + h / 2 - 8); ctx.lineTo(cx, cy + h / 2 - 8 - bot); ctx.closePath(); ctx.fill();
    ctx.restore();
  },

  /** 五线谱：五线 + 流动的音符头。o: {x, y, w, n} */
  stave(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const w = (o.w ?? 980) * (0.75 + 0.25 * d);
    const x0 = (o.x ?? 0.5) * W - w / 2, cy = (o.y ?? 0.5) * H;
    const gap = 22;
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.2 + 0.2 * d);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const y = cy + (i - 2) * gap;
      ctx.moveTo(x0, y); ctx.lineTo(x0 + w, y);
    }
    ctx.stroke();
    const n = o.n ?? 10, step = w / n;
    const flow = ((t * 40) % step + step) % step;
    ctx.fillStyle = alpha(pc.accent, 0.55 + 0.3 * d);
    ctx.strokeStyle = alpha(pc.accent, 0.55 + 0.3 * d);
    ctx.lineWidth = 2;
    for (let i = -1; i < n + 1; i++) {
      const x = x0 + i * step + flow;
      if (x < x0 - 10 || x > x0 + w + 10) continue;
      const li = Math.round(hash1(i * 5.7 + 3) * 4) - 2;
      const y = cy + li * (gap / 2);
      ctx.beginPath(); ctx.ellipse(x, y, 9, 6.5, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 9, y); ctx.lineTo(x + 9, y - 34); ctx.stroke();
    }
    ctx.restore();
  },

  /** 节拍器：摆杆 + 刻度弧 + 摆锤。o: {x, y, r, hz} */
  metronome(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.55) * H;
    const R = (o.r ?? 260) * (0.7 + 0.3 * d);
    const hz = o.hz ?? 1.0;
    const sw = Math.sin(t * hz * Math.PI) * 0.52;
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.2 + 0.2 * d);
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI * 0.78, -Math.PI * 0.22); ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) {
      const a = -Math.PI * 0.78 + (i / 8) * Math.PI * 0.56;
      ctx.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      ctx.lineTo(cx + Math.cos(a) * (R - 16), cy + Math.sin(a) * (R - 16));
    }
    ctx.stroke();
    ctx.strokeStyle = alpha(pc.accent, 0.75);
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(sw) * R * 0.92, cy - Math.cos(sw) * R * 0.92);
    ctx.stroke();
    ctx.fillStyle = alpha(pc.accent, 0.75);
    ctx.beginPath();
    ctx.arc(cx + Math.sin(sw) * R * 0.54, cy - Math.cos(sw) * R * 0.54, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = alpha(pc.ink, 0.34);
    ctx.beginPath(); ctx.moveTo(cx - R * 0.32, cy + 10); ctx.lineTo(cx + R * 0.32, cy + 10); ctx.stroke();
    ctx.restore();
  },
  // ── 2026-12-24 扩展：调度 / 流程类（只追加 · 四会话共用）────────────
  /** 泳道：n 条水平泳道 + 沿道推进的点与尾迹（并行线可视化）。o: {x, y, r, lanes, speed} */
  swimlane(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 420) * (0.7 + 0.3 * d), k = R / 420;
    const n = o.lanes ?? 4, span = R * 1.7, gap = (R * 1.15) / n;
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.10 + 0.12 * d);
    ctx.lineWidth = Math.max(1, 1.5 * k);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const y = cy + (i - (n - 1) / 2) * gap;
      ctx.moveTo(cx - span / 2, y); ctx.lineTo(cx + span / 2, y);
    }
    ctx.stroke();
    const sp = o.speed ?? 0.22;
    for (let i = 0; i < n; i++) {
      const y = cy + (i - (n - 1) / 2) * gap;
      const ph = (((t * sp * (0.8 + hash1(i * 3.3 + 1) * 0.5) + i * 0.21) % 1) + 1) % 1;
      const px = cx - span / 2 + ph * span;
      ctx.fillStyle = alpha(pc.accent, 0.28);
      ctx.fillRect(px - 64 * k, y - 2 * k, 56 * k, 4 * k);
      ctx.fillStyle = alpha(pc.accent, 0.55 + 0.4 * d);
      ctx.beginPath(); ctx.arc(px, y, Math.max(2.2, 6 * k), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = alpha(pc.ink, 0.85);
      ctx.beginPath(); ctx.arc(px, y, Math.max(1.2, 2.4 * k), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  },

  /** 节拍轨：刻度尺 + 周期游标 + 扩散脉冲（调度器 tick）。o: {x, y, r, period, n} */
  tickrail(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 420) * (0.7 + 0.3 * d), k = R / 420;
    const span = R * 1.8, per = o.period ?? 30, n = o.n ?? 30;
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.16 + 0.14 * d);
    ctx.lineWidth = Math.max(1, 1.5 * k);
    ctx.beginPath();
    ctx.moveTo(cx - span / 2, cy); ctx.lineTo(cx + span / 2, cy);
    for (let i = 0; i <= n; i++) {
      const x = cx - span / 2 + (i / n) * span, hh = (i % 5 === 0 ? 16 : 8) * k;
      ctx.moveTo(x, cy - hh); ctx.lineTo(x, cy + hh);
    }
    ctx.stroke();
    const u = (((t / per) % 1) + 1) % 1;
    const px = cx - span / 2 + u * span;
    ctx.strokeStyle = alpha(pc.accent, (1 - u) * 0.55 * (0.4 + 0.6 * d));
    ctx.lineWidth = Math.max(1.2, 2.2 * k);
    ctx.beginPath(); ctx.arc(px, cy, (10 + 44 * u) * k, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = alpha(pc.accent, 0.55 + 0.35 * d);
    ctx.beginPath(); ctx.arc(px, cy, Math.max(2, 6.5 * k), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  /** 阶段环：n 个节点沿圆环，进度弧 + 当前节点脉冲（相位机）。o: {x, y, r, n, phase, period} */
  phasering(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 220) * (0.7 + 0.3 * d), k = R / 220;
    const n = o.n ?? 6;
    const u = o.phase != null ? o.phase : (((t / (o.period ?? 8)) % 1) + 1) % 1;
    const a0 = -Math.PI / 2;
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.16 + 0.14 * d);
    ctx.lineWidth = Math.max(1.2, 2 * k);
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = alpha(pc.accent, 0.55 + 0.35 * d);
    ctx.lineWidth = Math.max(1.6, 3 * k);
    ctx.beginPath(); ctx.arc(cx, cy, R, a0, a0 + Math.PI * 2 * Math.max(0.02, u)); ctx.stroke();
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / n) * Math.PI * 2;
      const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
      const on = Math.abs(i / n - u) < 0.08;
      ctx.fillStyle = alpha(on ? pc.accent : pc.ink, on ? 0.95 : 0.45 + 0.2 * d);
      ctx.beginPath(); ctx.arc(x, y, Math.max(2.4, (on ? 9 : 6) * k), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  },

  /** 面板窗：窗口框 + 标题栏 + 页签 + 内容行（模拟面板骨架 · 无文字）。o: {x, y, r, tabs} */
  panelwin(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 420) * (0.7 + 0.3 * d), k = R / 420;
    const w = R * 2.5, h = R * 1.5, x0 = cx - w / 2, y0 = cy - h / 2;
    const tabs = o.tabs ?? 4, hot = Math.floor((((t * 0.5) % tabs) + tabs) % tabs);
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.2 + 0.2 * d);
    ctx.lineWidth = Math.max(1, 2 * k);
    ctx.strokeRect(x0, y0, w, h);
    ctx.beginPath(); ctx.moveTo(x0, y0 + 46 * k); ctx.lineTo(x0 + w, y0 + 46 * k); ctx.stroke();
    for (let i = 0; i < tabs; i++) {
      const tx = x0 + (18 + i * 78) * k, tw = 60 * k;
      ctx.strokeStyle = alpha(i === hot ? pc.accent : pc.ink, i === hot ? 0.9 : 0.45);
      ctx.strokeRect(tx, y0 + 12 * k, tw, 24 * k);
    }
    for (let i = 0; i < 3; i++) {
      const yy = y0 + (74 + i * 52) * k;
      const lw = (0.4 + 0.45 * hash1(i * 2.3 + 5)) * (w - 90 * k);
      ctx.fillStyle = alpha(pc.ink, 0.16 + 0.1 * d);
      ctx.fillRect(x0 + 30 * k, yy, lw * (0.75 + 0.25 * Math.sin(t * 0.6 + i)), 10 * k);
    }
    ctx.fillStyle = alpha(pc.accent, 0.5 + 0.4 * d);
    ctx.fillRect(x0 + 30 * k, y0 + h - 34 * k, 8 * k, 16 * k);
    ctx.restore();
  },

  // ── 2026-12-24 扩展：控制面 / 协议类（只追加 · 四会话共用）────────────
  /** 矩阵：点阵随 t 起波 + 一列高亮扫过（总表 / 判形）。o: {x, y, r, cols, rows} */
  matrix(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 180) * (0.7 + 0.3 * d);
    const cols = o.cols ?? 14, rows = o.rows ?? 8;
    const cw = (R * 2) / cols, rh = (R * 1.2) / rows;
    const s = Math.max(2, Math.min(cw, rh) * 0.52);
    ctx.save();
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const sd = i * 3.7 + j * 5.1 + 1.3;
      const wv = 0.5 + 0.5 * Math.sin(t * 1.7 - (i + j * 0.6) * 0.55);
      const hot = hash1(sd) > 0.76;
      const a = (0.10 + 0.58 * wv) * (0.4 + 0.6 * d);
      ctx.fillStyle = alpha(hot ? pc.accent : pc.ink, a);
      ctx.fillRect(cx - R + i * cw + (cw - s) / 2, cy - R * 0.6 + j * rh + (rh - s) / 2, s, s);
    }
    const sc = Math.floor((((t * 1.1) % 1) + 1) % 1 * cols);
    ctx.fillStyle = alpha(pc.accent, 0.30 * (0.4 + 0.6 * d));
    ctx.fillRect(cx - R + sc * cw + cw * 0.32, cy - R * 0.6, Math.max(2, cw * 0.28), R * 1.2);
    ctx.restore();
  },

  /** 台账：三栏竖列 + 滚动行块（列轮换高亮）。o: {x, y, r, cols, rows} */
  ledger(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 180) * (0.7 + 0.3 * d);
    const cols = o.cols ?? 3, rows = o.rows ?? 8;
    const colW = (R * 2) / cols, rh = (R * 1.4) / rows;
    const hot = Math.floor((((t * 0.55) % cols) + cols) % cols);
    ctx.save();
    for (let c = 0; c < cols; c++) {
      const x0 = cx - R + c * colW;
      const hc = c === hot;
      ctx.strokeStyle = alpha(pc.ink, 0.16 + 0.12 * d);
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x0 + 0.5, cy - R * 0.7); ctx.lineTo(x0 + 0.5, cy + R * 0.7); ctx.stroke();
      for (let r = 0; r < rows; r++) {
        const sd = c * 4.1 + r * 2.3 + 0.7;
        const u = ((((r + t * 0.55) % rows) + rows) % rows) / rows;
        const y = cy - R * 0.7 + u * R * 1.4;
        const len = (0.24 + 0.66 * hash1(sd + 5)) * colW * 0.76;
        const a = (hc ? 0.68 : 0.26) * (0.5 + 0.5 * d) * (0.45 + 0.55 * hash1(sd + 9));
        ctx.fillStyle = alpha(hash1(sd + 2) > 0.74 ? pc.accent : pc.ink, a);
        ctx.fillRect(x0 + colW * 0.14, y, len, Math.max(1.6, rh * 0.3));
      }
    }
    ctx.restore();
  },

  /** 接线：左右各 3 节点 + 三三连线 + 沿线脉冲。o: {x, y, r} */
  wiring(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 190) * (0.7 + 0.3 * d);
    const L = [], Rn = [];
    for (let i = 0; i < 3; i++) {
      const y = cy - R * 0.5 + i * R * 0.5;
      L.push([cx - R * 0.85, y]);
      Rn.push([cx + R * 0.85, y]);
    }
    ctx.save();
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const a = L[i], b = Rn[j];
      const bend = (i - j) * R * 0.24;
      ctx.strokeStyle = alpha(pc.ink, (i === j ? 0.24 : 0.13) + 0.12 * d);
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]);
      ctx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + bend, b[0], b[1]);
      ctx.stroke();
      if (i === j) {
        const p = (((t * 0.45 + i * 0.27) % 1) + 1) % 1;
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + bend;
        const px = (1 - p) * (1 - p) * a[0] + 2 * (1 - p) * p * mx + p * p * b[0];
        const py = (1 - p) * (1 - p) * a[1] + 2 * (1 - p) * p * my + p * p * b[1];
        ctx.fillStyle = alpha(pc.accent, 0.85 * (0.5 + 0.5 * d));
        ctx.beginPath(); ctx.arc(px, py, Math.max(2, R * 0.034), 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.fillStyle = alpha(pc.ink, 0.55 + 0.3 * d);
    ctx.beginPath();
    for (const q of L.concat(Rn)) {
      const nr = Math.max(2.5, R * 0.055);
      ctx.moveTo(q[0] + nr, q[1]); ctx.arc(q[0], q[1], nr, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  },

  /** 时间条：多 lane span 块 + 竖直播放头扫过（Run/Span/Event）。o: {x, y, r, lanes} */
  trace(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 200) * (0.7 + 0.3 * d);
    const lanes = o.lanes ?? 5, rh = (R * 1.3) / lanes;
    const head = (((t * 0.30) % 1) + 1) % 1;
    ctx.save();
    for (let l = 0; l < lanes; l++) {
      const y = cy - R * 0.65 + l * rh;
      ctx.strokeStyle = alpha(pc.ink, 0.10 + 0.10 * d);
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cx - R, y + rh * 0.78); ctx.lineTo(cx + R, y + rh * 0.78); ctx.stroke();
      for (let s = 0; s < 3; s++) {
        const sd = l * 7.3 + s * 3.1 + 2.2;
        const u0 = hash1(sd) * 0.70;
        const len = 0.12 + hash1(sd + 2) * 0.26;
        const x0 = cx - R + 2 * R * u0, x1 = Math.min(cx + R, x0 + 2 * R * len);
        const hot = head >= u0 && head <= u0 + len;
        ctx.fillStyle = alpha(hot ? pc.accent : pc.ink, (hot ? 0.72 : 0.22 + 0.14 * hash1(sd + 7)) * (0.5 + 0.5 * d));
        ctx.fillRect(x0, y + rh * 0.2, Math.max(2, x1 - x0), Math.max(2, rh * 0.44));
      }
    }
    ctx.strokeStyle = alpha(pc.accent, 0.85 * (0.5 + 0.5 * d));
    ctx.lineWidth = Math.max(1.2, R * 0.012);
    ctx.beginPath();
    ctx.moveTo(cx - R + 2 * R * head, cy - R * 0.65);
    ctx.lineTo(cx - R + 2 * R * head, cy + R * 0.65);
    ctx.stroke();
    ctx.restore();
  },

  /** 波形：框内两条错相曲线 + 采样点（回执 vs 回读）。o: {x, y, r} */
  scope(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 200) * (0.7 + 0.3 * d);
    const x0 = cx - R, w = 2 * R, h = R;
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.18 + 0.12 * d);
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x0, cy - h / 2, w, h);
    ctx.strokeStyle = alpha(pc.ink, 0.12 + 0.1 * d);
    ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(x0 + w, cy); ctx.stroke();
    for (let k = 0; k < 2; k++) {
      ctx.strokeStyle = alpha(k ? pc.accent : pc.ink, (k ? 0.85 : 0.55) * (0.5 + 0.5 * d));
      ctx.lineWidth = Math.max(1.4, R * 0.016);
      ctx.beginPath();
      const N = 64;
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const x = x0 + u * w;
        const ph = u * Math.PI * 6 + t * (k ? 2.4 : 2.0) + k * 1.15;
        const amp = (k ? (0.5 + 0.5 * Math.sin(t * 0.8 + u * 3)) * 0.34 : 0.28) * R;
        const y = cy + Math.sin(ph) * amp;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.fillStyle = alpha(pc.accent, 0.8 * (0.4 + 0.6 * d));
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const u = ((i / 6) + (t * 0.14)) % 1;
      const x = x0 + u * w;
      const y = cy + Math.sin(u * Math.PI * 6 + t * 2.4 + 1.15) * (0.5 + 0.5 * Math.sin(t * 0.8 + u * 3)) * 0.34 * R;
      ctx.moveTo(x + 3, y); ctx.arc(x, y, 3, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  },

  /** 闭环：圆环 + n 节点 + 走弧高亮 + 中心脉冲。o: {x, y, r, n} */
  feedback(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 170) * (0.7 + 0.3 * d);
    const n = o.n ?? 4;
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.16 + 0.12 * d);
    ctx.lineWidth = Math.max(2, R * 0.05);
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    const a0 = t * 0.7;
    ctx.strokeStyle = alpha(pc.accent, 0.78 * (0.5 + 0.5 * d));
    ctx.lineWidth = Math.max(2.5, R * 0.07);
    ctx.beginPath(); ctx.arc(cx, cy, R, a0, a0 + Math.PI * 0.5); ctx.stroke();
    ctx.fillStyle = alpha(pc.ink, 0.62 + 0.28 * d);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      const px = cx + Math.cos(a) * R, py = cy + Math.sin(a) * R;
      const nr = Math.max(2.5, R * 0.075);
      ctx.moveTo(px + nr, py); ctx.arc(px, py, nr, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.fillStyle = alpha(pc.accent, 0.28 + 0.26 * (0.5 + 0.5 * Math.sin(t * 2)));
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  // ── 2026-12-24 扩展：演示 / 界面类（CLI-bridging 会话追加 · 只追加）──────────
  // 四个都是「可声明的数据」：lines / stages / cols×rows / nodes（agent 读得懂 → 可复用）
  /** 终端窗口：标题栏 + 逐字打出的行 + 块光标（打字是 t 的函数）。o: {x, y, r, w, title, lines, cps, t0, size, hl} */
  term(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const w = o.w ?? (o.r ?? 420) * 4 * (0.8 + 0.2 * d);
    const size = o.size ?? Math.max(2, Math.round(w / 42));
    const lines = o.lines ?? [
      '$ bridgecli act . --out ./out --idem demo-001',
      '{"ok":true,"artifact":"./out/artifact.json","consumptive":true}',
    ];
    const pad = Math.round(size * 0.9);
    const barH = Math.round(size * 1.7);
    const lineH = Math.round(size * 1.5);
    const h = o.h ?? barH + pad + lines.length * lineH + Math.round(pad * 0.5);
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2);
    const rad = Math.max(1, Math.min(Math.round(size * 0.5), Math.floor(w / 8), Math.floor(h / 8)));
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x0, y0, w, h, rad);
    ctx.fillStyle = alpha(pc.ink, 0.05);
    ctx.fill();
    ctx.strokeStyle = alpha(pc.ink, 0.26);
    ctx.lineWidth = Math.max(1, size * 0.05);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x0, y0 + barH); ctx.lineTo(x0 + w, y0 + barH);
    ctx.strokeStyle = alpha(pc.ink, 0.14);
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const bx = x0 + pad + i * size * 0.72, by = y0 + barH / 2;
      ctx.moveTo(bx + size * 0.15, by);
      ctx.arc(bx, by, size * 0.15, 0, Math.PI * 2);
    }
    ctx.fillStyle = alpha(pc.ink, 0.28);
    ctx.fill();
    ctx.restore();

    // 文本层：__pick 关掉（逐字长度变 → key 不稳 / shortText）
    const prevPick = ctx.__pick;
    ctx.__pick = false;
    ctx.save();
    ctx.beginPath(); ctx.rect(x0 + 2, y0 + 2, w - 4, h - 4); ctx.clip();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `${Math.max(1, Math.round(size * 0.78))}px Consolas, "Cascadia Mono", monospace`;
    if (o.title) {
      ctx.fillStyle = alpha(pc.ink, 0.5);
      ctx.fillText(String(o.title), x0 + pad + size * 2.6, y0 + barH * 0.68);
    }
    const cps = o.cps ?? 34;
    const budget0 = Math.max(0, (t - (o.t0 ?? 0)) * cps);
    const yBase = y0 + barH + pad + size * 0.85;
    let acc = 0, curX = x0 + pad, curY = yBase, typing = budget0 <= 0;
    for (let i = 0; i < lines.length; i++) {
      const s = String(lines[i]);
      const rem = budget0 - acc;
      if (rem <= 0) break;
      const y = yBase + i * lineH;
      const n = Math.min(s.length, Math.floor(rem));
      if (n > 0) {
        const hl = Array.isArray(o.hl) ? o.hl.includes(i) : o.hl === i;
        ctx.fillStyle = hl ? pc.accent : ((s[0] === '$' || s[0] === '>') ? alpha(pc.accent, 0.92) : alpha(pc.ink, 0.86));
        ctx.fillText(s.slice(0, n), x0 + pad, y);
      }
      if (n < s.length) {
        curX = x0 + pad + (n > 0 ? ctx.measureText(s.slice(0, n)).width : 0) + size * 0.1;
        curY = y; typing = true;
        break;
      }
      curX = x0 + pad + ctx.measureText(s).width + size * 0.1;
      curY = y;
      acc += s.length + 5;
      if (i === lines.length - 1) typing = true;
    }
    if (typing || Math.floor(t * 2) % 2 === 0) {
      ctx.fillStyle = alpha(pc.accent, 0.9);
      ctx.fillRect(curX, curY - size * 0.8, Math.max(1.5, size * 0.55), size * 0.98);
    }
    ctx.restore();
    ctx.__pick = prevPick;
  },

  /** 阶段链：N 个阶段盒 + 链线 + 沿链走的光点（光点经过谁，谁亮）。o: {x, y, r, w, stages, subs, active, period} */
  pipe(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const stages = o.stages ?? ['discover', 'observe', 'act', 'verify'];
    const n = stages.length;
    const totalW = o.w ?? (o.r ?? 420) * 4 * (0.8 + 0.2 * d);
    const gap = o.gap ?? totalW * 0.07;
    const bw = (totalW - gap * Math.max(0, n - 1)) / n;
    const bh = o.h ?? bw * 0.42;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const x0 = cx - totalW / 2, y0 = cy - bh / 2;
    const period = o.period ?? 2.4;
    const ph = (((t % period) + period) % period) / period;
    const idx = o.active != null ? o.active : Math.min(n - 1, Math.floor(ph * n));
    const fs = Math.max(1, Math.round(bh * 0.3));
    const rad = Math.max(1, Math.min(bh * 0.16, 14));
    // 连接线只在盒间空隙（不穿盒内文字）；走点在盒子上方的导轨上
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.25);
    ctx.lineWidth = Math.max(1, bh * 0.05);
    ctx.beginPath();
    for (let i = 0; i < n - 1; i++) {
      const xa = x0 + i * (bw + gap) + bw, xb = x0 + (i + 1) * (bw + gap);
      ctx.moveTo(xa, cy); ctx.lineTo(xb, cy);
    }
    ctx.stroke();
    const railY = y0 - Math.max(6, bh * 0.24);
    ctx.strokeStyle = alpha(pc.ink, 0.18);
    ctx.lineWidth = Math.max(1, bh * 0.035);
    ctx.beginPath(); ctx.moveTo(x0, railY); ctx.lineTo(x0 + totalW, railY); ctx.stroke();
    ctx.beginPath();
    ctx.arc(x0 + (o.active == null ? ph * totalW : idx * (bw + gap) + bw / 2), railY, Math.max(1.5, bh * 0.12), 0, Math.PI * 2);
    ctx.fillStyle = alpha(pc.accent, 0.95); ctx.fill();
    ctx.restore();
    for (let i = 0; i < n; i++) {
      const bx = x0 + i * (bw + gap);
      const on = i === idx;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(bx, y0, bw, bh, rad);
      ctx.fillStyle = alpha(pc.accent, on ? 0.16 : 0.0);
      if (on) ctx.fill();
      ctx.fillStyle = alpha(pc.ink, on ? 0 : 0.04);
      if (!on) ctx.fill();
      ctx.strokeStyle = alpha(on ? pc.accent : pc.ink, on ? 0.95 : 0.3);
      ctx.lineWidth = Math.max(1, bh * (on ? 0.055 : 0.035));
      ctx.stroke();
      ctx.restore();
    }
    const prevPick = ctx.__pick; ctx.__pick = false;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    for (let i = 0; i < n; i++) {
      const bx = x0 + i * (bw + gap) + bw / 2;
      const on = i === idx;
      ctx.font = `${fs}px Consolas, "Cascadia Mono", monospace`;
      ctx.fillStyle = alpha(on ? pc.accent : pc.ink, on ? 1 : 0.78);
      ctx.fillText(String(stages[i]), bx, cy + fs * 0.35);
      if (o.subs && o.subs[i]) {
        ctx.font = `${Math.max(1, Math.round(fs * 0.62))}px Consolas, "Cascadia Mono", monospace`;
        ctx.fillStyle = alpha(pc.ink, 0.5);
        ctx.fillText(String(o.subs[i]), bx, y0 + bh + fs * 1.6);
      }
    }
    ctx.restore();
    ctx.__pick = prevPick;
  },

  /** 对账格：cols × rows 格按 fill（0..1）逐格点亮（门禁 / 对账表）。o: {x, y, r, cols, rows, cell, fill, t0, dur, label} */
  checks(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cols = o.cols ?? 10, rows = o.rows ?? 26;
    const R = (o.r ?? 300) * (0.8 + 0.2 * d);
    const cell = o.cell ?? Math.min((2 * R) / cols, (1.6 * R) / rows);
    const gap = o.gap ?? Math.max(0.6, cell * 0.24);
    const w = cols * cell, h = rows * cell;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const x0 = cx - w / 2, y0 = cy - h / 2;
    const fill = clamp(o.fill ?? ((t - (o.t0 ?? 0)) / Math.max(1e-6, o.dur ?? 4)));
    const total = cols * rows;
    const lit = Math.floor(fill * total + 1e-6);
    const s = Math.max(0.5, cell - gap);
    ctx.save();
    ctx.beginPath();
    for (let i = lit; i < total; i++) {
      const c = i % cols, r = Math.floor(i / cols);
      ctx.rect(x0 + c * cell, y0 + r * cell, s, s);
    }
    ctx.strokeStyle = alpha(pc.ink, 0.22);
    ctx.lineWidth = Math.max(0.5, cell * 0.05);
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < lit; i++) {
      const c = i % cols, r = Math.floor(i / cols);
      ctx.rect(x0 + c * cell, y0 + r * cell, s, s);
    }
    ctx.fillStyle = alpha(pc.accent, 0.82);
    ctx.fill();
    ctx.restore();
    if (o.label) {
      const prevPick = ctx.__pick; ctx.__pick = false;
      ctx.save();
      ctx.font = `${Math.max(2, Math.round(cell * 0.62))}px Consolas, "Cascadia Mono", monospace`;
      ctx.fillStyle = alpha(pc.ink, 0.72);
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      ctx.fillText(String(o.label), cx, y0 + h + cell * 1.5);
      ctx.restore();
      ctx.__pick = prevPick;
    }
  },

  /** 节点树：缩进节点 + 肘线 + 逐条出现 + 高亮（层级 / 目录 / 清单）。o: {x, y, r, nodes:[{d,t}], size, t0, dur} */
  tree(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const nodes = o.nodes ?? [
      { d: 0, t: 'cli-bridging' },
      { d: 1, t: 'contract v2 · 31' },
      { d: 1, t: 'template · bridgecli' },
      { d: 1, t: 'products × 9' },
      { d: 1, t: 'gate · 26 × 10' },
    ];
    const n = nodes.length;
    const size = o.size ?? Math.max(3, Math.round((o.r ?? 360) * 0.105 * (0.8 + 0.2 * d)));
    const rowH = Math.round(size * 1.85);
    const ind = Math.round(size * 1.1);
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const prevPick = ctx.__pick; ctx.__pick = false;
    ctx.save();
    ctx.font = `${size}px Consolas, "Cascadia Mono", monospace`;
    let maxW = 0;
    for (const nd of nodes) maxW = Math.max(maxW, (nd.d || 0) * ind + ctx.measureText(String(nd.t)).width + size * 0.8);
    const x0 = Math.round(cx - maxW / 2), y0 = Math.round(cy - (n * rowH) / 2);
    const prog = clamp((t - (o.t0 ?? 0)) / Math.max(0.01, o.dur ?? Math.max(0.2, n * 0.42)));
    const shown = Math.max(1, Math.ceil(prog * n));
    const hi = ((Math.floor(t * 0.8) % n) + n) % n;
    ctx.strokeStyle = alpha(pc.ink, 0.28);
    ctx.lineWidth = Math.max(1, size * 0.06);
    ctx.beginPath();
    for (let i = 0; i < Math.min(n, shown); i++) {
      const dd = nodes[i].d || 0;
      if (dd <= 0) continue;
      const y = y0 + i * rowH + rowH * 0.72;
      ctx.moveTo(x0 + (dd - 1) * ind + ind * 0.35, y - rowH * 0.95);
      ctx.lineTo(x0 + (dd - 1) * ind + ind * 0.35, y);
      ctx.lineTo(x0 + dd * ind - size * 0.2, y);
    }
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    for (let i = 0; i < Math.min(n, shown); i++) {
      const nd = nodes[i], dd = nd.d || 0;
      const y = y0 + i * rowH + rowH * 0.72;
      ctx.fillStyle = i === hi ? pc.accent : alpha(pc.ink, dd === 0 ? 0.95 : 0.78);
      ctx.fillText(String(nd.t), x0 + dd * ind + size * 0.1, y);
    }
    ctx.restore();
    ctx.__pick = prevPick;
  },

  // ── 2026-12-24 扩展：数据 / 介质类（只追加 · 四会话共用）────────────────
  /** 条码：宽窄不一的竖条带 + 横向读完线。o: {x, y, r} */
  barcode(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 340) * (0.7 + 0.3 * d), k = R / 340;
    const w = R * 2, h = R * 0.56, x0 = cx - R, y0 = cy - h / 2;
    const n = 46, slot = w / n;
    const u = (((t * 0.22) % 1) + 1) % 1;
    ctx.save();
    ctx.fillStyle = alpha(pc.ink, 0.22 + 0.28 * d);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const sd = i * 5.13 + 2.2;
      const bw = slot * (0.24 + 0.6 * hash1(sd));
      const off = slot * (hash1(sd + 3) * 0.2);
      ctx.rect(x0 + i * slot + off, y0, bw, h);
    }
    ctx.fill();
    ctx.strokeStyle = alpha(pc.ink, 0.18 + 0.16 * d);
    ctx.lineWidth = Math.max(1, 1.4 * k);
    ctx.beginPath();
    ctx.moveTo(x0, y0 - 14 * k); ctx.lineTo(x0 + w, y0 - 14 * k);
    ctx.moveTo(x0, y0 + h + 14 * k); ctx.lineTo(x0 + w, y0 + h + 14 * k);
    for (let i = 0; i <= 10; i++) {
      const x = x0 + (w * i) / 10, tl = i % 5 === 0 ? 22 * k : 10 * k;
      ctx.moveTo(x, y0 - 14 * k - tl); ctx.lineTo(x, y0 - 14 * k);
      ctx.moveTo(x, y0 + h + 14 * k); ctx.lineTo(x, y0 + h + 14 * k + tl);
    }
    ctx.stroke();
    const px = x0 + u * w;
    ctx.fillStyle = alpha(pc.accent, 0.8);
    ctx.beginPath(); ctx.rect(px - Math.max(1.5, 2.2 * k), y0 - 26 * k, Math.max(3, 4.4 * k), h + 52 * k); ctx.fill();
    ctx.fillStyle = alpha(pc.accent, 0.9);
    ctx.beginPath(); ctx.arc(px, y0 - 30 * k, Math.max(2.5, 5 * k), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  /** 钢琴卷帘：n 条轨上的音符时间块 + 走带竖线（乐谱 / 时间块）。o: {x, y, r, lanes} */
  pianoroll(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 320) * (0.7 + 0.3 * d), k = R / 320;
    const lanes = o.lanes ?? 6;
    const w = R * 2, h = R * 0.92, x0 = cx - R, y0 = cy - h / 2, lh = h / lanes;
    const play = (((t * 0.14) % 1) + 1) % 1;
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.12 + 0.1 * d);
    ctx.lineWidth = Math.max(1, 1.2 * k);
    ctx.beginPath();
    for (let j = 0; j <= lanes; j++) { ctx.moveTo(x0, y0 + j * lh); ctx.lineTo(x0 + w, y0 + j * lh); }
    ctx.stroke();
    for (let pass = 0; pass < 2; pass++) {
      ctx.fillStyle = pass ? alpha(pc.accent, 0.5 + 0.35 * d) : alpha(pc.ink, 0.26 + 0.2 * d);
      ctx.beginPath();
      for (let j = 0; j < lanes; j++) {
        for (let i = 0; i < 7; i++) {
          const sd = j * 17.3 + i * 7.9 + 1.7;
          const start = hash1(sd) * 0.86;
          const len = 0.05 + hash1(sd + 2) * 0.16;
          const hit = start <= play;
          if ((pass === 1) !== hit) continue;
          const bh = lh * 0.44;
          ctx.rect(x0 + start * w, y0 + j * lh + (lh - bh) / 2, len * w, bh);
        }
      }
      ctx.fill();
    }
    ctx.fillStyle = alpha(pc.accent, 0.9);
    ctx.beginPath();
    ctx.rect(x0 + play * w - Math.max(1, 1.6 * k), y0 - 10 * k, Math.max(2, 3.2 * k), h + 20 * k);
    ctx.fill();
    ctx.restore();
  },

  /** 仪表：弧刻度 + 指针 + 进度弧（读数 / 指标）。o: {x, y, r} */
  gauge(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.54) * H;
    const R = (o.r ?? 250) * (0.7 + 0.3 * d);
    const A0 = Math.PI * 0.78, A1 = Math.PI * 2.22;
    const v = 0.5 + 0.42 * Math.sin(t * 0.9 + 0.4);
    const av = A0 + (A1 - A0) * v;
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.2 + 0.18 * d);
    ctx.lineWidth = Math.max(1.2, R * 0.014);
    ctx.beginPath(); ctx.arc(cx, cy, R, A0, A1); ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const a = A0 + ((A1 - A0) * i) / 24;
      const r1 = R - (i % 4 === 0 ? R * 0.16 : R * 0.08);
      ctx.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    }
    ctx.stroke();
    ctx.strokeStyle = alpha(pc.accent, 0.85);
    ctx.lineWidth = Math.max(2, R * 0.045);
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy, R - R * 0.24, A0, av); ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.strokeStyle = alpha(pc.ink, 0.9);
    ctx.lineWidth = Math.max(2, R * 0.028);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(av) * R * 0.12, cy + Math.sin(av) * R * 0.12);
    ctx.lineTo(cx + Math.cos(av) * R * 0.72, cy + Math.sin(av) * R * 0.72);
    ctx.stroke();
    ctx.fillStyle = alpha(pc.accent, 0.95);
    ctx.beginPath(); ctx.arc(cx, cy, Math.max(3, R * 0.07), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = alpha(pc.ink, 0.85);
    ctx.beginPath(); ctx.arc(cx, cy, Math.max(1.5, R * 0.028), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  /** 层叠：n 层等距薄板 + 逐层浮起 + 一颗穿行的点（分层）。o: {x, y, r, layers} */
  layers(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 280) * (0.7 + 0.3 * d);
    const n = o.layers ?? 4;
    const w = R * 1.5, hh = R * 0.42;
    ctx.save();
    for (let i = 0; i < n; i++) {
      const bob = Math.sin(t * 1.1 - i * 0.8) * R * 0.05;
      const y = cy + (i - (n - 1) / 2) * (R * 0.34) + bob;
      const top = i === 0;
      ctx.beginPath();
      ctx.moveTo(cx, y - hh * 0.5);
      ctx.lineTo(cx + w, y);
      ctx.lineTo(cx, y + hh * 0.5);
      ctx.lineTo(cx - w, y);
      ctx.closePath();
      ctx.fillStyle = alpha(top ? pc.accent : pc.ink, (top ? 0.2 : 0.08) * (0.5 + 0.5 * d));
      ctx.fill();
      ctx.strokeStyle = alpha(top ? pc.accent : pc.ink, (top ? 0.8 : 0.34) * (0.5 + 0.5 * d));
      ctx.lineWidth = Math.max(1, R * 0.008);
      ctx.stroke();
    }
    const ph = (((t * 0.5) % 1) + 1) % 1;
    const py = cy - (n * R * 0.34) / 2 + ph * n * R * 0.34;
    ctx.fillStyle = alpha(pc.accent, 0.95);
    ctx.beginPath();
    ctx.arc(cx + Math.sin(t * 1.7) * w * 0.5, py, Math.max(2.5, R * 0.035), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },

  /** 热力格：亮度随波的格子矩阵 + 行扫（分布 / 密度）。o: {x, y, r, cols, rows} */
  heatmap(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 230) * (0.7 + 0.3 * d);
    const cols = o.cols ?? 16, rows = o.rows ?? 9;
    const w = R * 2, h = R * 1.16, x0 = cx - R, y0 = cy - h / 2;
    const cw = w / cols, ch = h / rows, gap = Math.max(1, cw * 0.14);
    ctx.save();
    for (let lvl = 0; lvl < 4; lvl++) {
      ctx.fillStyle = lvl === 3 ? alpha(pc.accent, 0.86) : alpha(pc.ink, 0.1 + lvl * 0.12);
      ctx.beginPath();
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const v = 0.5 + 0.5 * Math.sin(t * 1.6 + i * 0.5 - j * 0.7 + hash1(i * 3.1 + j * 5.7) * 2.2);
        const l = v < 0.3 ? 0 : v < 0.55 ? 1 : v < 0.82 ? 2 : 3;
        if (l !== lvl) continue;
        ctx.rect(x0 + i * cw + gap / 2, y0 + j * ch + gap / 2, cw - gap, ch - gap);
      }
      ctx.fill();
    }
    const ry = (((t * 0.3) % 1) + 1) % 1;
    ctx.fillStyle = alpha(pc.accent, 0.85);
    ctx.beginPath();
    ctx.rect(x0 - R * 0.04, y0 + ry * h - Math.max(1, ch * 0.06), w + R * 0.08, Math.max(2, ch * 0.12));
    ctx.fill();
    ctx.restore();
  },

  // ── 2026-12-24 扩展：科技感素材（ACS 会话追加 · 只追加 · 吃 o.x/o.y/o.r）────────
  /** HUD 框：四角括线 + 上下 / 左右刻度 + 中心十字 + 沿框走的点。o: {x, y, r} */
  hudframe(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 300) * (0.7 + 0.3 * d);
    const hw = R * 0.92, hh = R * 0.58;
    const x0 = cx - hw, x1 = cx + hw, y0 = cy - hh, y1 = cy + hh;
    const L = R * 0.24;
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.26 + 0.24 * d);
    ctx.lineWidth = Math.max(1.4, R * 0.012);
    ctx.beginPath();
    ctx.moveTo(x0 + L, y0); ctx.lineTo(x0, y0); ctx.lineTo(x0, y0 + L);
    ctx.moveTo(x1 - L, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 + L);
    ctx.moveTo(x0 + L, y1); ctx.lineTo(x0, y1); ctx.lineTo(x0, y1 - L);
    ctx.moveTo(x1 - L, y1); ctx.lineTo(x1, y1); ctx.lineTo(x1, y1 - L);
    ctx.stroke();
    ctx.strokeStyle = alpha(pc.ink, 0.20 + 0.18 * d);
    ctx.lineWidth = Math.max(1, R * 0.007);
    ctx.beginPath();
    const n = 26;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (2 * hw * i) / n;
      const tl = i % 6 === 0 ? R * 0.085 : R * 0.042;
      ctx.moveTo(x, y0 - tl); ctx.lineTo(x, y0);
      ctx.moveTo(x, y1); ctx.lineTo(x, y1 + tl);
    }
    for (let i = 0; i <= 10; i++) {
      const y = y0 + (2 * hh * i) / 10;
      const tl = i % 5 === 0 ? R * 0.085 : R * 0.042;
      ctx.moveTo(x0 - tl, y); ctx.lineTo(x0, y);
      ctx.moveTo(x1, y); ctx.lineTo(x1 + tl, y);
    }
    ctx.stroke();
    const c = R * 0.14;
    ctx.strokeStyle = alpha(pc.accent, 0.5 + 0.32 * d);
    ctx.lineWidth = Math.max(1.2, R * 0.012);
    ctx.beginPath();
    ctx.moveTo(cx - c, cy); ctx.lineTo(cx + c, cy);
    ctx.moveTo(cx, cy - c); ctx.lineTo(cx, cy + c);
    ctx.stroke();
    const u = (((t * 0.22) % 1) + 1) % 1;
    ctx.fillStyle = alpha(pc.accent, 0.88 * (0.5 + 0.5 * d));
    ctx.beginPath(); ctx.arc(x0 + 2 * hw * u, y0, Math.max(2, R * 0.03), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  /** 状态灯：cols×rows 圆灯阵（多数暗 · 少数半亮 / 亮闪）。o: {x, y, r, cols, rows} */
  statusled(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 180) * (0.7 + 0.3 * d);
    const cols = o.cols ?? 10, rows = o.rows ?? 4;
    const cw = (R * 2) / cols, ch = (R * 1.1) / rows;
    const rr = Math.max(1.3, Math.min(cw, ch) * 0.27);
    ctx.save();
    for (let lv = 0; lv < 3; lv++) {
      ctx.fillStyle = alpha(lv === 2 ? pc.accent : pc.ink, (lv === 2 ? 0.82 : lv === 1 ? 0.38 : 0.12) * (0.45 + 0.55 * d));
      ctx.beginPath();
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const sd = i * 4.3 + j * 7.7 + 2.1;
        const h = hash1(sd);
        const bl = 0.5 + 0.5 * Math.sin(t * (1.1 + hash1(sd + 3) * 2.2) + hash1(sd + 5) * 6.28);
        const cur = h > 0.82 ? (bl > 0.4 ? 2 : 0) : h > 0.45 ? 1 : 0;
        if (cur !== lv) continue;
        const px = cx - R + (i + 0.5) * cw, py = cy - (rows * ch) / 2 + (j + 0.5) * ch;
        ctx.moveTo(px + rr, py);
        ctx.arc(px, py, rr, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    ctx.restore();
  },

  /** 数据流：cols 列短段下落（速度各异 · 少数 accent）。o: {x, y, r, cols} */
  datastream(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 300) * (0.7 + 0.3 * d);
    const cols = o.cols ?? 18;
    const colW = (R * 2) / cols;
    ctx.save();
    for (let pass = 0; pass < 2; pass++) {
      ctx.fillStyle = alpha(pass ? pc.accent : pc.ink, (pass ? 0.52 : 0.32) * (0.4 + 0.6 * d));
      ctx.beginPath();
      for (let c = 0; c < cols; c++) {
        const sd = c * 5.3 + 1.7;
        const sp = 0.22 + hash1(sd + 2) * 0.5;
        const off = (((t * sp + hash1(sd)) % 1) + 1) % 1;
        for (let k = 0; k < 3; k++) {
          const hot = hash1(sd + k * 1.9 + 7) > 0.8;
          if (hot !== (pass === 1)) continue;
          const u = (off + k / 3) % 1;
          const y = cy - R * 0.72 + u * R * 1.44;
          const len = R * (0.05 + hash1(sd + k * 3.1 + 5) * 0.11);
          ctx.rect(cx - R + c * colW + colW * 0.3, y, Math.max(1.4, colW * 0.34), len);
        }
      }
      ctx.fill();
    }
    ctx.restore();
  },

  /** 电路：多条直角走线 + 端点焊盘 + 沿第一段走的脉冲。o: {x, y, r} */
  circuit(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 260) * (0.7 + 0.3 * d);
    const k = R / 260;
    const n = 7;
    ctx.save();
    for (let i = 0; i < n; i++) {
      const sd = i * 6.7 + 1.3;
      const y0 = cy - R * 0.72 + (i / (n - 1)) * R * 1.44;
      const xa = cx - R * 0.92, xb = cx + R * 0.92;
      const x1 = xa + R * (0.28 + hash1(sd) * 0.26);
      const x2 = x1 + R * 0.16;
      const yb = y0 + (hash1(sd + 2) - 0.5) * R * 0.36;
      ctx.strokeStyle = alpha(pc.ink, 0.16 + 0.14 * d);
      ctx.lineWidth = Math.max(1, 2.6 * k);
      ctx.beginPath();
      ctx.moveTo(xa, y0); ctx.lineTo(x1, y0); ctx.lineTo(x2, yb); ctx.lineTo(xb, yb);
      ctx.stroke();
      ctx.fillStyle = alpha(pc.ink, 0.5 + 0.3 * d);
      ctx.beginPath();
      ctx.arc(xa, y0, Math.max(1.6, 4.5 * k), 0, Math.PI * 2);
      ctx.arc(xb, yb, Math.max(1.6, 4.5 * k), 0, Math.PI * 2);
      ctx.fill();
      const p = (((t * 0.42 + i * 0.17) % 1) + 1) % 1;
      ctx.fillStyle = alpha(pc.accent, 0.85 * (0.5 + 0.5 * d));
      ctx.beginPath(); ctx.arc(xa + (x1 - xa) * p, y0, Math.max(2, 5 * k), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  },

  /** 线框球：经纬线 + 外圈 + 两条轨道环 + 卫星点。o: {x, y, r} */
  globe(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 230) * (0.7 + 0.3 * d);
    ctx.save();
    for (let i = 1; i < 6; i++) {
      const yy = cy - R + (i / 6) * 2 * R;
      const rr = Math.sqrt(Math.max(0, 1 - Math.pow((yy - cy) / R, 2))) * R;
      ctx.strokeStyle = alpha(pc.ink, 0.10 + 0.10 * d);
      ctx.lineWidth = Math.max(1, R * 0.006);
      ctx.beginPath(); ctx.ellipse(cx, yy, rr, Math.max(1, rr * 0.16), 0, 0, Math.PI * 2); ctx.stroke();
    }
    for (let i = 0; i < 6; i++) {
      const lon = (i / 6) * Math.PI + t * 0.16;
      const rx = Math.max(1, Math.abs(Math.cos(lon)) * R);
      ctx.strokeStyle = alpha(pc.ink, 0.10 + 0.10 * d);
      ctx.lineWidth = Math.max(1, R * 0.006);
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, R, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.strokeStyle = alpha(pc.accent, 0.55 + 0.3 * d);
    ctx.lineWidth = Math.max(1.2, R * 0.014);
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 2; k++) {
      const rx = R * (1.28 + k * 0.16), ry = R * (0.34 - k * 0.1);
      const rot = -0.42 + k * 0.3;
      ctx.strokeStyle = alpha(pc.ink, 0.22 + 0.16 * d);
      ctx.lineWidth = Math.max(1, R * 0.008);
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); ctx.stroke();
      const a = t * (0.5 + k * 0.23) + k * 2;
      const px = cx + Math.cos(a) * rx * Math.cos(rot) - Math.sin(a) * ry * Math.sin(rot);
      const py = cy + Math.cos(a) * rx * Math.sin(rot) + Math.sin(a) * ry * Math.cos(rot);
      ctx.fillStyle = alpha(pc.accent, 0.9 * (0.5 + 0.5 * d));
      ctx.beginPath(); ctx.arc(px, py, Math.max(2, R * 0.026), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  },

  /** 同心环：3 圈弧仪表 + 刻度 + 中心点（多指标）。o: {x, y, r} */
  ringmeter(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 200) * (0.7 + 0.3 * d);
    ctx.save();
    for (let k = 0; k < 3; k++) {
      const rr = R * (1 - k * 0.22);
      const A0 = -Math.PI * 0.5 + k * 0.5;
      ctx.strokeStyle = alpha(pc.ink, 0.13 + 0.11 * d);
      ctx.lineWidth = Math.max(2, R * 0.05);
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
      const v = 0.3 + 0.34 * (0.5 + 0.5 * Math.sin(t * (0.7 + k * 0.23) + k * 1.4));
      ctx.strokeStyle = alpha(k === 0 ? pc.accent : pc.ink, (k === 0 ? 0.85 : 0.5) * (0.5 + 0.5 * d));
      ctx.lineWidth = Math.max(2.5, R * 0.06);
      ctx.beginPath(); ctx.arc(cx, cy, rr, A0, A0 + Math.PI * 2 * v); ctx.stroke();
      ctx.strokeStyle = alpha(pc.ink, 0.3 + 0.2 * d);
      ctx.lineWidth = Math.max(1, R * 0.01);
      ctx.beginPath();
      for (let i = 0; i < 24; i++) {
        const aa = (i / 24) * Math.PI * 2;
        ctx.moveTo(cx + Math.cos(aa) * rr * 1.08, cy + Math.sin(aa) * rr * 1.08);
        ctx.lineTo(cx + Math.cos(aa) * rr * (i % 6 === 0 ? 1.2 : 1.13), cy + Math.sin(aa) * rr * (i % 6 === 0 ? 1.2 : 1.13));
      }
      ctx.stroke();
    }
    ctx.fillStyle = alpha(pc.accent, 0.9);
    ctx.beginPath(); ctx.arc(cx, cy, Math.max(2, R * 0.05), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  /** 面板墙：cols×rows 小面板（框 + 顶栏 + 迷你条）。o: {x, y, r, cols, rows} */
  panelgrid(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 300) * (0.7 + 0.3 * d);
    const cols = o.cols ?? 3, rows = o.rows ?? 3;
    const gap = R * 0.06;
    const pw = (R * 2 - gap * (cols - 1)) / cols;
    const ph = (R * 1.2 - gap * (rows - 1)) / rows;
    ctx.save();
    ctx.fillStyle = alpha(pc.ink, 0.04 + 0.04 * d);
    ctx.beginPath();
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) ctx.rect(cx - R + i * (pw + gap), cy - R * 0.6 + j * (ph + gap), pw, ph);
    ctx.fill();
    ctx.strokeStyle = alpha(pc.ink, 0.2 + 0.16 * d);
    ctx.lineWidth = Math.max(1, R * 0.006);
    ctx.beginPath();
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) ctx.rect(cx - R + i * (pw + gap), cy - R * 0.6 + j * (ph + gap), pw, ph);
    ctx.stroke();
    ctx.fillStyle = alpha(pc.ink, 0.13 + 0.12 * d);
    ctx.beginPath();
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) ctx.rect(cx - R + i * (pw + gap), cy - R * 0.6 + j * (ph + gap), pw, Math.max(2, ph * 0.2));
    ctx.fill();
    const nb = 5;
    for (let pass = 0; pass < 2; pass++) {
      ctx.fillStyle = alpha(pass ? pc.accent : pc.ink, (pass ? 0.72 : 0.52) * (0.35 + 0.65 * d));
      ctx.beginPath();
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const sd = i * 5.7 + j * 9.1 + 1.9;
        const x0 = cx - R + i * (pw + gap), y0 = cy - R * 0.6 + j * (ph + gap);
        for (let k = 0; k < nb; k++) {
          const hot = hash1(sd + k * 3.3 + 7) > 0.72;
          if (hot !== (pass === 1)) continue;
          const hh = 0.18 + 0.6 * (0.5 + 0.5 * Math.sin(t * (1.1 + hash1(sd + k) * 1.6) + k * 0.9 + i + j));
          const bw = (pw * 0.78) / nb;
          ctx.rect(x0 + pw * 0.11 + k * bw, y0 + ph * 0.86 - hh * ph * 0.55, bw * 0.62, hh * ph * 0.55);
        }
      }
      ctx.fill();
    }
    ctx.restore();
  },

  /** 折线图：网格 + 逐点折线 + 右端动点（读数 / 趋势）。o: {x, y, r} */
  sparkline(ctx, t, e, o = {}) {
    const { W, H, cfg } = e, pc = cfg.palette, d = o.d ?? 1;
    const cx = (o.x ?? 0.5) * W, cy = (o.y ?? 0.5) * H;
    const R = (o.r ?? 260) * (0.7 + 0.3 * d);
    const w = R * 2, h = R * 1.0, x0 = cx - R, y0 = cy - h / 2;
    ctx.save();
    ctx.strokeStyle = alpha(pc.ink, 0.12 + 0.1 * d);
    ctx.lineWidth = Math.max(1, R * 0.006);
    ctx.beginPath();
    for (let i = 0; i <= 4; i++) { ctx.moveTo(x0, y0 + (h * i) / 4); ctx.lineTo(x0 + w, y0 + (h * i) / 4); }
    for (let i = 0; i <= 8; i++) { ctx.moveTo(x0 + (w * i) / 8, y0); ctx.lineTo(x0 + (w * i) / 8, y0 + h); }
    ctx.stroke();
    const N = 40;
    ctx.strokeStyle = alpha(pc.accent, 0.85 * (0.5 + 0.5 * d));
    ctx.lineWidth = Math.max(1.6, R * 0.016);
    ctx.beginPath();
    let lx = x0, ly = cy;
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const v = 0.5 + 0.32 * Math.sin(u * 12 + t * 1.4) * Math.sin(u * 3.1 + t * 0.6 + 1.2) + 0.1 * Math.sin(u * 31 + t * 2.2);
      const x = x0 + u * w, y = y0 + h * (1 - Math.max(0.05, Math.min(0.95, v)));
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      lx = x; ly = y;
    }
    ctx.stroke();
    ctx.fillStyle = alpha(pc.accent, 0.95);
    ctx.beginPath(); ctx.arc(lx, ly, Math.max(2.5, R * 0.03), 0, Math.PI * 2); ctx.fill();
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

/** 大字砸落：从 1.28× 缩到 1×（easeOutCubic），带快速淡入；t < t0 不画。文字稳定（键不漂）。 */
export function textSlam(ctx, str, x, y, t, t0, o = {}) {
  if (t < t0) return 0;
  const dur = o.dur ?? 0.3;
  const p = clamp((t - t0) / dur);
  const e = easeOutCubic(p);
  const s = lerp(1.28, 1, e);
  const prev = ctx.globalAlpha;
  ctx.globalAlpha = prev * Math.min(1, p * 2.2 + 0.15) * (o.a ?? 1);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.translate(-x, -y);
  text(ctx, str, x, y, {
    fonts: o.fonts, size: o.size ?? 96, weight: o.weight ?? 700,
    color: o.color ?? '#f4f1ea', align: o.align ?? 'left',
  });
  ctx.restore();
  ctx.globalAlpha = prev;
  return p;
}

/** 擦字：clip 从左 / 右 / 上推进显示整句（文字稳定；clip 不改 record）。dir: ltr | rtl | ttb */
export function textWipe(ctx, str, x, y, t, tIn, dur = 0.45, o = {}) {
  if (t < tIn) return 0;
  const p = clamp((t - tIn) / dur);
  const size = o.size ?? 56;
  const weight = o.weight ?? 600;
  const align = o.align ?? 'left';
  ctx.save();
  ctx.font = fontOf(o.fonts, weight, size);
  const tw = ctx.measureText(str).width;
  let x0 = x;
  if (align === 'center') x0 = x - tw / 2;
  else if (align === 'right') x0 = x - tw;
  const top = y - size * 1.15, hh = size * 1.7;
  const dir = o.dir ?? 'ltr';
  ctx.beginPath();
  if (dir === 'rtl') ctx.rect(x0 + tw * (1 - p), top, tw * p, hh);
  else if (dir === 'ttb') ctx.rect(x0, top, tw, hh * p);
  else ctx.rect(x0, top, tw * p, hh);
  ctx.clip();
  text(ctx, str, x, y, { fonts: o.fonts, size, weight, color: o.color ?? '#f4f1ea', align });
  ctx.restore();
  return p;
}
Object.assign(K, { textFlow, textSlam, textWipe });
