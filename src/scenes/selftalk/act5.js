// act5.js — 「Majordomo 自述」v2 · 段 5「留下什么」（本地 0–56 s · 全局 224–280 s）· 11 镜 + 常驻底景
// 意象：晶格生长（hex）· 沉淀四路 + 推理现场四态 → 「以结晶对抗熵增。」
import { K } from '../../engine/kit.js';

export const ACT5 = { id: 'act5', n: 5, name: '留下什么', start: 224, end: 280, segCount: 6 };

const LEN = ACT5.end - ACT5.start;

const DENS = [[0, 0.34], [4.0, 0.58], [8.0, 0.8], [12.0, 0.5], [15.4, 0.74], [19.0, 0.58], [22.4, 0.78], [26.0, 0.6], [29.6, 0.82], [33.6, 0.52], [39.8, 0.86], [46.0, 0.6], [50.0, 0.9], [LEN, 0.2]];
const GLOW = [[0, 0.42], [7, 0.6], [14, 0.5], [21, 0.62], [28, 0.46], [35, 0.6], [42, 0.56], [49, 0.64], [LEN, 0.5]];

export function buildAct5(env, t0 = 0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const e = { W, H, cfg };
  const hud = { seg: 5, segCount: 6, name: '留下什么', total: LEN };
  const { clamp, lerp, prog, easeOutCubic, easeInOutCubic, hash1, alpha } = K;

  const fg = (ctx, t, d = 0.5) => {
    K.bg.grain(ctx, t, W, H, { a: 0.02 + 0.03 * d });
    K.bg.scanlines(ctx, t, W, H);
    K.bg.vignette(ctx, W, H);
  };

  const local = [
    // ── 常驻底景（0–56 · 一段到底 · 不淡）— 六边形晶格逐个点亮
    K.shot({
      id: 'a5-amb', start: 0, end: LEN,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('stars', ctx, t, e, { d, gx: K.curve(t, GLOW) });
        K.pack('hex', ctx, t, e, { d, cols: 13, rows: 9, s: 34, x: 0.5, y: 0.52, dur: 46 });
      },
    }),

    // 5.1 第四幕 · 留下什么（0–3.6）
    K.shot({
      id: 'a5-title', start: 0, end: 3.6, fadeIn: 0.3, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('hex', ctx, t, e, { cols: 10, rows: 5, s: 26, x: 0.72, y: 0.42, grow: clamp(t / 1.6), d });
        K.textFlow(ctx, '第四幕', 200, 506, t, 0.35, 3.4, { fonts: f, size: 40, weight: 500, color: alpha(p.ink, 0.62), align: 'left', inDir: 'left', outDir: 'up', dist: 20, dIn: 0.6, dOut: 0.4 });
        K.kinetic(ctx, '留下什么', 180, 686, t - 0.9, { fonts: f, size: 150, weight: 700, color: p.ink, stagger: 0.08, dur: 0.5, rise: 30, align: 'left' });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.08 * prog(t, 0.2, 1.4) };
      },
    }),

    // 5.2 下一次是新会话（3.2–7.4）— 左字 + 阶梯折线
    K.shot({
      id: 'a5-q1', start: 3.2, end: 7.4, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('ladder', ctx, t, e, { n: 10, d });
        K.textFlow(ctx, '下一次是新会话——', 210, 560, t, 3.7, 7.1, { fonts: f, size: 62, weight: 600, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 28, dIn: 0.7, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 5.3 没有「我」的记性（7.0–11.0）— 右字 + 立柱群
    K.shot({
      id: 'a5-q2', start: 7.0, end: 11.0, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('columns', ctx, t, e, { n: 20, x: 0.42, base: 0.8, d });
        K.textFlow(ctx, '没有「我」的记性。', W - 210, 560, t, 7.5, 10.7, { fonts: f, size: 72, weight: 700, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 30, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.07 };
      },
    }),

    // 5.4 未决归文件，不归记忆（10.6–15.4）— 左字 + 六边形
    K.shot({
      id: 'a5-a1', start: 10.6, end: 15.4, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('hex', ctx, t, e, { cols: 11, rows: 5, s: 24, x: 0.68, y: 0.5, grow: 0.5, d });
        K.textFlow(ctx, '所以，未决归文件，不归记忆。', 210, 560, t, 11.1, 15.1, { fonts: f, size: 58, weight: 600, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 28, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 5.5 沉淀四路 · 一（15.0–19.0）— 右字 + 立柱群
    K.shot({
      id: 'a5-r1', start: 15.0, end: 19.0, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('columns', ctx, t, e, { n: 14, x: 0.08, base: 0.76, d });
        K.textFlow(ctx, '必要 → 核心。', W - 210, 560, t, 15.5, 18.7, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 26, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 5.6 沉淀四路 · 二（18.6–22.6）— 左字 + 阶梯
    K.shot({
      id: 'a5-r2', start: 18.6, end: 22.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('ladder', ctx, t, e, { n: 8, d });
        K.textFlow(ctx, '无价值 → 归档。', 210, 560, t, 19.1, 22.3, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 26, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 5.7 沉淀四路 · 三（22.2–26.2）— 右字 + 六边形
    K.shot({
      id: 'a5-r3', start: 22.2, end: 26.2, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('hex', ctx, t, e, { cols: 10, rows: 5, s: 24, x: 0.32, y: 0.5, grow: 0.7, d });
        K.textFlow(ctx, '素材 → 料盘。', W - 210, 560, t, 22.7, 25.9, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 26, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 5.8 沉淀四路 · 四（25.8–30.0）— 左字 + 涟漪
    K.shot({
      id: 'a5-r4', start: 25.8, end: 30.0, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('ripple', ctx, t, e, { srcs: [[0.56, 0.52], [0.74, 0.56]], d });
        K.textFlow(ctx, '有判定 → 推理现场。', 210, 560, t, 26.3, 29.7, { fonts: f, size: 56, weight: 600, color: alpha(p.accent, 0.95), align: 'left', inDir: 'left', outDir: 'left', dist: 26, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 5.9 判例只写不改（29.6–34.2）— 右字 + 目标框
    K.shot({
      id: 'a5-case', start: 29.6, end: 34.2, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('frame', ctx, t, e, { x: 0.68, y: 0.52, w: 720, h: 220, a: 0.55, d });
        K.textFlow(ctx, '判例只写不改。', W - 220, 560, t, 30.1, 33.9, { fonts: f, size: 68, weight: 700, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 30, dIn: 0.65, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.07 };
      },
    }),

    // 5.10 推理现场四态（33.8–40.2）— 左两行 + 六边形
    K.shot({
      id: 'a5-state', start: 33.8, end: 40.2, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('hex', ctx, t, e, { cols: 12, rows: 6, s: 22, x: 0.66, y: 0.52, grow: 0.9, d });
        K.textFlow(ctx, '推理现场四态：', 210, 440, t, 34.3, 39.9, { fonts: f, size: 52, weight: 600, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 24, dIn: 0.68, dOut: 0.42 });
        K.textFlow(ctx, 'rejected · empty · abandoned · conditional', 210, 540, t, 35.1, 39.9, { fonts: f, size: 46, weight: 500, color: alpha(p.ink, 0.82), align: 'left', inDir: 'left', outDir: 'left', dist: 22, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 5.11 以结晶对抗熵增（39.8–56.0）— 左巨字 + 六边形 + 放射光
    K.shot({
      id: 'a5-end', start: 39.8, end: 56.0, fadeIn: 0.4, fadeOut: 1.2,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('hex', ctx, t, e, { cols: 14, rows: 7, s: 26, x: 0.5, y: 0.52, grow: clamp((t - 39.8) / 10), d });
        K.pack('rays', ctx, t, e, { x: 0.5, y: 0.56, n: 16, len: 520, d });
        K.textFlow(ctx, '以结晶对抗熵增。', 210, 600, t, 40.4, 54.8, { fonts: f, size: 88, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 32, dIn: 0.7, dOut: 0.5 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),
  ];

  return K.shiftShots(local, t0);
}
