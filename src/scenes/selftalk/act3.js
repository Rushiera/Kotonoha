// act3.js — 「Majordomo 自述」v2 · 段 3「怎么想」（本地 0–54 s · 全局 108–162 s）· 13 镜 + 常驻底景
// 意象：网格判定线 —— 每句专属动效（ladder / frame / scanbar / columns / pulse / rain / hex）。
import { K } from '../../engine/kit.js';

export const ACT3 = { id: 'act3', n: 3, name: '怎么想', start: 108, end: 162, segCount: 6 };

const LEN = ACT3.end - ACT3.start;

const DENS = [[0, 0.34], [4.2, 0.6], [8.4, 0.82], [12.6, 0.5], [16.8, 0.78], [20.6, 0.55], [24.8, 0.86], [28.6, 0.5], [32.4, 0.8], [36.2, 0.52], [40.8, 0.86], [45.2, 0.56], [49.6, 0.88], [LEN, 0.2]];
const GLOW = [[0, 0.4], [6, 0.56], [12, 0.64], [18, 0.46], [24, 0.6], [30, 0.42], [36, 0.58], [42, 0.66], [48, 0.5], [LEN, 0.44]];

export function buildAct3(env, t0 = 0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const e = { W, H, cfg };
  const hud = { seg: 3, segCount: 6, name: '怎么想', total: LEN };
  const { clamp, lerp, prog, easeOutCubic, easeInOutCubic, hash1, alpha } = K;

  const fg = (ctx, t, d = 0.5) => {
    K.bg.grain(ctx, t, W, H, { a: 0.02 + 0.03 * d });
    K.bg.scanlines(ctx, t, W, H);
    K.bg.vignette(ctx, W, H);
  };

  // 三条判定横线（随 t 伸缩，中一条 accent）
  const drawRails = (ctx, t, d) => {
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const y = 300 + i * 210;
      const w = (W - 240) * (0.42 + 0.16 * Math.sin(t * 0.7 + i * 1.3));
      ctx.fillStyle = alpha(i === 1 ? p.accent : p.ink, 0.08 + 0.12 * d);
      ctx.fillRect(120, y, w, 2);
    }
    ctx.restore();
  };

  const local = [
    // ── 常驻底景（0–54 · 一段到底 · 不淡）
    K.shot({
      id: 'a3-amb', start: 0, end: LEN,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('grid', ctx, t, e, { d, gx: K.curve(t, GLOW) });
        drawRails(ctx, t, d);
      },
    }),

    // 3.1 第二幕 · 怎么想（0–3.6）— 阶梯折线
    K.shot({
      id: 'a3-title', start: 0, end: 3.6, fadeIn: 0.3, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('ladder', ctx, t, e, { n: 7, d });
        K.textFlow(ctx, '第二幕', 200, 506, t, 0.35, 3.4, { fonts: f, size: 40, weight: 500, color: alpha(p.ink, 0.62), align: 'left', inDir: 'left', outDir: 'up', dist: 20, dIn: 0.6, dOut: 0.4 });
        K.kinetic(ctx, '怎么想', 180, 686, t - 0.9, { fonts: f, size: 150, weight: 700, color: p.ink, stagger: 0.09, dur: 0.5, rise: 30, align: 'left' });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.08 * prog(t, 0.2, 1.4) };
      },
    }),

    // 3.2 我怎么判断一件事是真的？（3.2–7.4）— 左字 + 目标框
    K.shot({
      id: 'a3-q', start: 3.2, end: 7.4, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('frame', ctx, t, e, { x: 0.36, y: 0.5, w: 1080, h: 300, a: 0.5, d });
        K.textFlow(ctx, '我怎么判断一件事是真的？', 210, 560, t, 3.7, 7.1, { fonts: f, size: 60, weight: 600, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 28, dIn: 0.7, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 3.3 先查再答（7.0–10.8）— 右巨字 + 扫描条
    K.shot({
      id: 'a3-a1', start: 7.0, end: 10.8, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('scanbar', ctx, t, e, { phase: 0.1, speed: 0.2, d });
        K.textFlow(ctx, '先查再答。', W - 220, 580, t, 7.4, 10.5, { fonts: f, size: 82, weight: 700, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 32, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.07 };
      },
    }),

    // 3.4 实况 > 声明（10.4–14.4）— 左 accent + 立柱群
    K.shot({
      id: 'a3-a2', start: 10.4, end: 14.4, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('columns', ctx, t, e, { n: 22, d });
        K.textFlow(ctx, '实况 > 声明。', 210, 570, t, 10.9, 14.1, { fonts: f, size: 78, weight: 700, color: alpha(p.accent, 0.95), align: 'left', inDir: 'left', outDir: 'left', dist: 30, dIn: 0.65, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.07 };
      },
    }),

    // 3.5 第一动作是查，不凭记忆（14.0–18.4）— 右灰字 + 阶梯折线
    K.shot({
      id: 'a3-k1', start: 14.0, end: 18.4, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('ladder', ctx, t, e, { n: 11, d });
        K.textFlow(ctx, '事实类问题的第一动作是查——不凭记忆。', W - 210, 540, t, 14.5, 18.1, { fonts: f, size: 46, weight: 400, color: alpha(p.ink, 0.76), align: 'right', inDir: 'right', outDir: 'right', dist: 22, dIn: 0.7, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 3.6 过程 → 产物 → 语义（18.0–22.6）— 左三关 + 三级台阶
    K.shot({
      id: 'a3-3v', start: 18.0, end: 22.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('ladder', ctx, t, e, { n: 3, d });
        K.textFlow(ctx, '过程 → 产物 → 语义。', 210, 560, t, 18.5, 22.3, { fonts: f, size: 62, weight: 600, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 28, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 3.7 三层都绿才算完（22.2–26.0）— 右字 + 立柱群
    K.shot({
      id: 'a3-3v2', start: 22.2, end: 26.0, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('columns', ctx, t, e, { n: 18, x: 0.46, base: 0.78, d });
        K.textFlow(ctx, '三层都绿才算完。', W - 220, 560, t, 22.7, 25.7, { fonts: f, size: 64, weight: 600, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 28, dIn: 0.65, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 3.8 假绿四查（25.6–31.0）— 左字 + 四个目标框
    K.shot({
      id: 'a3-four', start: 25.6, end: 31.0, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        for (let i = 0; i < 4; i++) K.pack('frame', ctx, t, e, { x: 0.3 + i * 0.135, y: 0.3, w: 190, h: 190, a: 0.5, d });
        K.textFlow(ctx, '假绿四查：覆盖 · 分母 · 时点 · 语义。', 220, 560, t, 26.1, 30.7, { fonts: f, size: 50, weight: 600, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 24, dIn: 0.65, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 3.9 失败必须可见（30.6–35.0）— 右字 + 脉冲线
    K.shot({
      id: 'a3-fail', start: 30.6, end: 35.0, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('pulse', ctx, t, e, { y: 0.52, amp: 110, beat: 1.3, d });
        K.textFlow(ctx, '失败必须可见。', W - 220, 560, t, 31.0, 34.7, { fonts: f, size: 76, weight: 700, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 30, dIn: 0.65, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.07 };
      },
    }),

    // 3.10 不确定不是缺陷（34.6–40.0）— 左两行 + 扫描条
    K.shot({
      id: 'a3-honest', start: 34.6, end: 40.0, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('scanbar', ctx, t, e, { phase: 0.55, speed: 0.2, d });
        K.textFlow(ctx, '不确定不是缺陷，', 210, 470, t, 35.1, 39.7, { fonts: f, size: 56, weight: 500, color: alpha(p.ink, 0.84), align: 'left', inDir: 'left', outDir: 'left', dist: 24, dIn: 0.7, dOut: 0.42 });
        K.textFlow(ctx, '假装确定才是。', 210, 574, t, 35.9, 39.7, { fonts: f, size: 64, weight: 700, color: alpha(p.accent, 0.95), align: 'left', inDir: 'left', outDir: 'left', dist: 28, dIn: 0.7, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 3.11 判断、执行、验收（39.6–44.4）— 右灰字 + 阶梯折线
    K.shot({
      id: 'a3-k2', start: 39.6, end: 44.4, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('ladder', ctx, t, e, { n: 12, d });
        K.textFlow(ctx, '判断、执行、验收——顺序不可颠倒。', W - 210, 560, t, 40.1, 44.1, { fonts: f, size: 50, weight: 400, color: alpha(p.ink, 0.78), align: 'right', inDir: 'right', outDir: 'right', dist: 24, dIn: 0.7, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 3.12 连起来的东西会断（44.0–48.6）— 左字 + 数据雨
    K.shot({
      id: 'a3-q1', start: 44.0, end: 48.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('rain', ctx, t, e, { n: 70, d });
        K.textFlow(ctx, '连起来的东西会断，', 220, 560, t, 44.5, 48.3, { fonts: f, size: 66, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 30, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 3.13 理清楚的东西不会（48.2–54.0）— 右 accent + 六边形生长
    K.shot({
      id: 'a3-q2', start: 48.2, end: 54.0, fadeIn: 0.4, fadeOut: 0.8,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('hex', ctx, t, e, { cols: 12, rows: 6, s: 22, x: 0.62, y: 0.52, grow: 0.5 + 0.5 * prog(t, 48.2, 51.0), d });
        K.textFlow(ctx, '理清楚的东西不会。', W - 220, 560, t, 48.6, 53.4, { fonts: f, size: 76, weight: 700, color: alpha(p.accent, 0.95), align: 'right', inDir: 'right', outDir: 'right', dist: 30, dIn: 0.68, dOut: 0.45 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),
  ];

  return K.shiftShots(local, t0);
}
