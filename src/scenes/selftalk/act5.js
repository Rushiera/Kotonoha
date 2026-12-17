// act5.js — 「Majordomo 自述」v3 · 段 5「留下什么」（本地 0–54 s · 全局 226–280 s）· 12 镜 + 常驻底景
// v3 改：台词从「四路术语」改成说话（值得留的压成一句话 / 没用的不再占地方 / 没发芽的念头收进抽屉…）；判据线收尾。
import { K } from '../../engine/kit.js';

export const ACT5 = { id: 'act5', n: 5, name: '留下什么', start: 226, end: 280, segCount: 6 };

const LEN = ACT5.end - ACT5.start;

const DENS = [[0, 0.32], [4.0, 0.58], [9.0, 0.5], [13.2, 0.78], [17.4, 0.5], [20.8, 0.62], [24.2, 0.48], [27.6, 0.62], [30.8, 0.78], [34.6, 0.5], [39.0, 0.8], [44.6, 0.9], [50.0, 0.75], [LEN, 0.2]];
const GLOW = [[0, 0.42], [8, 0.58], [16, 0.5], [24, 0.6], [32, 0.46], [40, 0.6], [46, 0.64], [LEN, 0.5]];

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
    // ── 常驻底景（0–54）— 六边形晶格逐个点亮
    K.shot({
      id: 'a5-amb', start: 0, end: LEN,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('stars', ctx, t, e, { d, gx: K.curve(t, GLOW) });
        K.pack('hex', ctx, t, e, { d, cols: 13, rows: 9, s: 34, x: 0.5, y: 0.52, dur: 46 });
      },
    }),

    // 5.1 第四幕 · 留下什么（0–4.4）
    K.shot({
      id: 'a5-title', start: 0, end: 4.4, fadeIn: 0.3, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('hex', ctx, t, e, { cols: 10, rows: 5, s: 26, x: 0.72, y: 0.42, grow: clamp(t / 1.6), d });
        K.textFlow(ctx, '第四幕', 200, 506, t, 0.4, 3.0, { fonts: f, size: 40, weight: 500, color: alpha(p.ink, 0.62), align: 'left', inDir: 'left', outDir: 'up', dist: 20, dIn: 0.6, dOut: 0.4 });
        K.kinetic(ctx, '留下什么', 180, 686, t - 1.8, { fonts: f, size: 150, weight: 700, color: p.ink, stagger: 0.08, dur: 0.5, rise: 30, align: 'left' });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.07 * prog(t, 1.6, 2.6) };
      },
    }),

    // 5.2 下一次醒来（4.0–9.4）
    K.shot({
      id: 'a5-q1', start: 4.0, end: 9.4, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('ladder', ctx, t, e, { n: 10, d });
        K.textFlow(ctx, '下一次醒来，不是今天的我。', 210, 560, t, 5.6, 9.0, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 26, dIn: 0.7, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 5.3 会话一关（9.0–13.6）
    K.shot({
      id: 'a5-q2', start: 9.0, end: 13.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('columns', ctx, t, e, { n: 20, x: 0.42, base: 0.8, d });
        K.textFlow(ctx, '会话一关，我就什么都不记得。', W - 210, 560, t, 9.4, 13.2, { fonts: f, size: 60, weight: 700, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 28, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 5.4 得写在纸上（13.2–17.8）
    K.shot({
      id: 'a5-a1', start: 13.2, end: 17.8, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('hex', ctx, t, e, { cols: 11, rows: 5, s: 24, x: 0.68, y: 0.5, grow: 0.5, d });
        K.textFlow(ctx, '所以重要的东西，得写在纸上。', 210, 560, t, 13.8, 17.4, { fonts: f, size: 58, weight: 600, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 28, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 5.5 各有去处（17.4–21.2）
    K.shot({
      id: 'a5-a2', start: 17.4, end: 21.2, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('frame', ctx, t, e, { x: 0.68, y: 0.52, w: 760, h: 220, a: 0.55, d });
        K.textFlow(ctx, '写下来，各有去处：', W - 210, 560, t, 17.8, 20.8, { fonts: f, size: 58, weight: 600, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 28, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 5.6 值得留的（20.8–24.6）
    K.shot({
      id: 'a5-r1', start: 20.8, end: 24.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('columns', ctx, t, e, { n: 14, x: 0.08, base: 0.76, d });
        K.textFlow(ctx, '值得留的，压成一句话。', 210, 560, t, 21.2, 24.3, { fonts: f, size: 54, weight: 600, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 26, dIn: 0.66, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 5.7 没用的不再占地方（24.2–28.0）
    K.shot({
      id: 'a5-r2', start: 24.2, end: 28.0, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('ladder', ctx, t, e, { n: 8, d });
        K.textFlow(ctx, '没用的，不再占地方。', W - 210, 560, t, 24.8, 27.6, { fonts: f, size: 54, weight: 600, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 26, dIn: 0.66, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 5.8 没发芽的念头（27.6–31.2）
    K.shot({
      id: 'a5-r3', start: 27.6, end: 31.2, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('hex', ctx, t, e, { cols: 10, rows: 5, s: 24, x: 0.32, y: 0.5, grow: 0.7, d });
        K.textFlow(ctx, '没发芽的念头，收进抽屉。', 210, 560, t, 28.0, 30.9, { fonts: f, size: 54, weight: 600, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 26, dIn: 0.66, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 5.9 试过没成的也摆出来（30.8–35.0）
    K.shot({
      id: 'a5-r4', start: 30.8, end: 35.0, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('ripple', ctx, t, e, { srcs: [[0.56, 0.52], [0.74, 0.56]], d });
        K.textFlow(ctx, '试过、没成的，也摆出来给人看。', W - 210, 560, t, 31.4, 34.6, { fonts: f, size: 54, weight: 600, color: alpha(p.accent, 0.95), align: 'right', inDir: 'right', outDir: 'right', dist: 26, dIn: 0.66, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 5.10 判例写下去就不再改（34.6–39.4）
    K.shot({
      id: 'a5-case', start: 34.6, end: 39.4, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('frame', ctx, t, e, { x: 0.68, y: 0.52, w: 720, h: 220, a: 0.55, d });
        K.textFlow(ctx, '判例写下去，就不再改。', W - 220, 560, t, 35.8, 39.0, { fonts: f, size: 64, weight: 700, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 30, dIn: 0.65, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 5.11 四种判定都留着（39.0–45.0）
    K.shot({
      id: 'a5-state', start: 39.0, end: 45.0, fadeIn: 0.4, fadeOut: 0.35,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('hex', ctx, t, e, { cols: 12, rows: 6, s: 22, x: 0.66, y: 0.52, grow: 0.9, d });
        K.textFlow(ctx, '四种判定，都留着：', 210, 440, t, 40.8, 43.6, { fonts: f, size: 54, weight: 600, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 24, dIn: 0.68, dOut: 0.42 });
        K.textWipe(ctx, 'rejected · empty · abandoned · conditional', 210, 540, t, 41.6, 0.6, { fonts: f, size: 44, weight: 500, color: alpha(p.ink, 0.82), align: 'left', dir: 'ltr' });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 5.12 以结晶对抗熵增（44.6–54.0）
    K.shot({
      id: 'a5-end', start: 44.6, end: LEN, fadeIn: 0.4, fadeOut: 1.6,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('hex', ctx, t, e, { cols: 14, rows: 7, s: 26, x: 0.5, y: 0.52, grow: clamp((t - 44.6) / 8), d });
        K.pack('rays', ctx, t, e, { x: 0.5, y: 0.56, n: 16, len: 520, d });
        K.textFlow(ctx, '熵一直在涨。能留下的，只有结晶。', W - 210, 520, t, 45.8, 49.4, { fonts: f, size: 52, weight: 500, color: alpha(p.ink, 0.84), align: 'right', inDir: 'right', outDir: 'right', dist: 24, dIn: 0.62, dOut: 0.35 });
        K.textFlow(ctx, '以结晶对抗熵增。', 210, 610, t, 49.8, 53.2, { fonts: f, size: 88, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 32, dIn: 0.7, dOut: 0.5 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),
  ];

  return K.shiftShots(local, t0);
}
