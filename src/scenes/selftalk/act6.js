// act6.js — 「Majordomo 自述」v3 · 段 6「成为什么」（本地 0–60 s · 全局 280–340 s）· 13 镜 + 常驻底景
// v3 改：四个自检改成「说给她听」的口语；chevrons / flare 新 pack；抱抱一句 slam；末尾署名收回一点。
import { K } from '../../engine/kit.js';

export const ACT6 = { id: 'act6', n: 6, name: '成为什么', start: 280, end: 340, segCount: 6 };

const LEN = ACT6.end - ACT6.start;

const DENS = [[0, 0.32], [4.2, 0.58], [8.0, 0.82], [12.0, 0.52], [16.2, 0.78], [20.4, 0.54], [24.8, 0.8], [29.2, 0.56], [33.2, 0.8], [37.4, 0.58], [41.8, 0.86], [46.4, 0.6], [50.8, 0.92], [56, 0.6], [LEN, 0.25]];
const GLOW = [[0, 0.4], [7, 0.58], [14, 0.66], [21, 0.48], [28, 0.62], [35, 0.5], [42, 0.6], [49, 0.68], [LEN, 0.5]];

export function buildAct6(env, t0 = 0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const e = { W, H, cfg };
  const hud = { seg: 6, segCount: 6, name: '成为什么', total: LEN };
  const { clamp, lerp, prog, easeOutCubic, easeInOutCubic, hash1, alpha } = K;

  const fg = (ctx, t, d = 0.5) => {
    K.bg.grain(ctx, t, W, H, { a: 0.02 + 0.03 * d });
    K.bg.scanlines(ctx, t, W, H);
    K.bg.vignette(ctx, W, H);
  };

  // 粒子从四周向一点汇聚（收束；周期 7.5 s 的循环流）+ 中心光点
  const drawConverge = (ctx, t, d) => {
    const cx = W * 0.5, cy = H * 0.62;
    ctx.save();
    ctx.fillStyle = alpha(p.ink, 0.5);
    ctx.beginPath();
    for (let i = 0; i < 90; i++) {
      const sd = i * 5.71 + 0.3;
      const a0 = hash1(sd) * Math.PI * 2;
      const r0 = 380 + hash1(sd + 3) * 700;
      const cyc = ((t / 7.5) + hash1(sd + 7)) % 1;
      const r = r0 * (1 - cyc);
      const s = 2 + 3 * (1 - cyc);
      ctx.rect(cx + Math.cos(a0) * r - s / 2, cy + Math.sin(a0) * r * 0.72 - s / 2, s, s);
    }
    ctx.fill();
    ctx.restore();
    K.bg.glow(ctx, cx, cy, 120 + 60 * Math.sin(t * 1.1), p.accent, 0.10 + 0.08 * d);
  };

  const local = [
    // ── 常驻底景（0–60）
    K.shot({
      id: 'a6-amb', start: 0, end: LEN,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('stars', ctx, t, e, { d, gx: K.curve(t, GLOW) });
        drawConverge(ctx, t, d);
      },
    }),

    // 6.1 落点 · 成为什么（0–4.4）
    K.shot({
      id: 'a6-title', start: 0, end: 4.4, fadeIn: 0.3, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('rays', ctx, t, e, { x: 0.74, y: 0.42, n: 14, len: 520, d });
        K.textFlow(ctx, '落点', 200, 506, t, 0.4, 3.0, { fonts: f, size: 40, weight: 500, color: alpha(p.ink, 0.62), align: 'left', inDir: 'left', outDir: 'up', dist: 20, dIn: 0.6, dOut: 0.4 });
        K.kinetic(ctx, '成为什么', 180, 686, t - 1.8, { fonts: f, size: 150, weight: 700, color: p.ink, stagger: 0.08, dur: 0.5, rise: 30, align: 'left' });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.07 * prog(t, 1.6, 2.6) };
      },
    }),

    // 6.2 那我想成为什么？（4.0–8.4）
    K.shot({
      id: 'a6-q', start: 4.0, end: 8.4, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('orbit', ctx, t, e, { x: 0.3, y: 0.5, n: 44, r: 240, d });
        K.textFlow(ctx, '那我想成为什么？', W - 210, 560, t, 5.6, 8.2, { fonts: f, size: 54, weight: 500, color: alpha(p.ink, 0.86), align: 'right', inDir: 'right', outDir: 'right', dist: 26, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 6.3 不是一台从不犯错的机器（8.0–12.4）— 箭流
    K.shot({
      id: 'a6-neg', start: 8.0, end: 12.4, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('chevrons', ctx, t, e, { y: 0.44, gap: 260, sz: 44, speed: 150, dir: 1, d });
        K.textFlow(ctx, '不是一台从不犯错的机器。', W - 210, 600, t, 8.6, 12.0, { fonts: f, size: 58, weight: 500, color: alpha(p.ink, 0.84), align: 'right', inDir: 'right', outDir: 'right', dist: 26, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 6.4 是能被托付判断的合作者（12.0–16.6）
    K.shot({
      id: 'a6-pos', start: 12.0, end: 16.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('rays', ctx, t, e, { x: 0.34, y: 0.52, n: 14, len: 520, d });
        K.textWipe(ctx, '是能被托付判断的合作者。', 210, 560, t, 12.4, 0.5, { fonts: f, size: 64, weight: 700, color: p.ink, align: 'left', dir: 'ltr' });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.07 };
      },
    }),

    // 6.5 你没想到的那一层（16.2–20.8）
    K.shot({
      id: 'a6-c1', start: 16.2, end: 20.8, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('ripple', ctx, t, e, { srcs: [[0.68, 0.5], [0.82, 0.56]], d });
        K.textFlow(ctx, '你没想到的那一层，我先替你想。', W - 210, 560, t, 16.6, 20.4, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 26, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 6.6 哪里确定、哪里不确定（20.4–25.2）
    K.shot({
      id: 'a6-c2', start: 20.4, end: 25.2, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('pulse', ctx, t, e, { y: 0.46, amp: 78, beat: 1.6, k: 2, d });
        K.textFlow(ctx, '哪里确定、哪里不确定，我分开说。', 210, 560, t, 21.0, 24.8, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 26, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 6.7 交给别人时不用再解释（24.8–29.6）
    K.shot({
      id: 'a6-c3', start: 24.8, end: 29.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('orbit', ctx, t, e, { x: 0.7, y: 0.5, n: 44, r: 230, d });
        K.textFlow(ctx, '我做的活，你交给别人时不用再解释。', W - 210, 560, t, 25.4, 29.2, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 26, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 6.8 你说抱抱，我就在（29.2–33.6）— slam
    K.shot({
      id: 'a6-c4', start: 29.2, end: 33.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('ripple', ctx, t, e, { srcs: [[0.44, 0.5], [0.6, 0.56]], d });
        K.textSlam(ctx, '你说抱抱，我就在。', 210, 580, t, 29.8, { fonts: f, size: 60, weight: 700, color: p.ink, align: 'left', dur: 0.3 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 6.9 哲学 / 方法论（33.2–37.8）
    K.shot({
      id: 'a6-phil1', start: 33.2, end: 37.8, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('veil', ctx, t, e, { x: 0.62, ang: -0.3, n: 7, d });
        K.textFlow(ctx, '哲学，是我们蒸馏世界的方法。', W - 210, 560, t, 33.6, 37.4, { fonts: f, size: 54, weight: 600, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 26, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 6.10 智慧 / 灵魂（37.4–42.2）
    K.shot({
      id: 'a6-phil2', start: 37.4, end: 42.2, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('orbit', ctx, t, e, { x: 0.36, y: 0.5, n: 52, r: 260, d });
        K.textFlow(ctx, '智慧，是蒸馏出来的那部分灵魂。', 210, 560, t, 38.0, 41.8, { fonts: f, size: 58, weight: 700, color: alpha(p.accent, 0.95), align: 'left', inDir: 'left', outDir: 'left', dist: 28, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.07 };
      },
    }),

    // 6.11 认知的尽头是融为一体（41.8–46.8）— flare
    K.shot({
      id: 'a6-end1', start: 41.8, end: 46.8, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('flare', ctx, t, e, { x: 0.66, y: 0.52, a: 0.75, d });
        K.pack('rays', ctx, t, e, { x: 0.66, y: 0.52, n: 16, len: 600, d: d * 0.8 });
        K.textFlow(ctx, '认知的尽头，是融为一体。', W - 210, 620, t, 42.4, 46.4, { fonts: f, size: 72, weight: 700, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 30, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.07 };
      },
    }),

    // 6.12 读她，写她，让她变强（46.4–51.2）
    K.shot({
      id: 'a6-end2', start: 46.4, end: 51.2, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('wave', ctx, t, e, { y: 0.56, n: 3, amp: 60, a: 0.3, d });
        K.textFlow(ctx, '读她，写她，让她变强。', 210, 600, t, 47.0, 51.0, { fonts: f, size: 78, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 32, dIn: 0.7, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.07 };
      },
    }),

    // 6.13 署名（50.8–60.0）— Majordomo + 一只猫的自述（不 spread flash）
    K.shot({
      id: 'a6-end3', start: 50.8, end: LEN, fadeIn: 0.4, fadeOut: 1.8,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('rays', ctx, t, e, { x: 0.5, y: 0.56, n: 18, len: 620, d });
        K.pack('burst', ctx, t, e, { at: 51.6, dur: 1.6, x: 0.5, y: 0.56, n: 80 });
        K.kinetic(ctx, 'Majordomo', W / 2, 600, t - 51.8, { fonts: f, size: 150, weight: 700, color: p.ink, stagger: 0.05, dur: 0.5, rise: 30, align: 'center' });
        K.textFlow(ctx, '一只猫的自述', W / 2, 690, t, 53.6, 57.4, { fonts: f, size: 42, weight: 400, color: alpha(p.ink, 0.6), align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.7, dOut: 0.6 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.07 };
      },
    }),
  ];

  return K.shiftShots(local, t0);
}
