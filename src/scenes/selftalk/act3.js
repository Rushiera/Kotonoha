// act3.js — 「Majordomo 自述」v3 · 段 3「怎么想」（本地 0–54 s · 全局 110–164 s）· 15 镜 + 常驻底景
// v3 改：台词改口语（你问我…先别信我——去查）· 假绿四查做成 4 记快切（0.9 s 一拍）· 新 pack dotfloor / eq / crosses。
import { K } from '../../engine/kit.js';

export const ACT3 = { id: 'act3', n: 3, name: '怎么想', start: 110, end: 164, segCount: 6 };

const LEN = ACT3.end - ACT3.start;

const DENS = [[0, 0.3], [4.4, 0.58], [7.7, 0.5], [10.6, 0.78], [14.0, 0.46], [18.2, 0.7], [22.2, 0.5], [25.8, 0.65], [26.75, 0.8], [29.6, 0.55], [34.0, 0.72], [38.8, 0.55], [43.2, 0.86], [48.0, 0.6], [LEN, 0.2]];
const GLOW = [[0, 0.4], [6, 0.56], [12, 0.64], [18, 0.46], [24, 0.6], [30, 0.44], [36, 0.58], [42, 0.64], [48, 0.5], [LEN, 0.44]];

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
    // ── 常驻底景（0–54）
    K.shot({
      id: 'a3-amb', start: 0, end: LEN,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('grid', ctx, t, e, { d, gx: K.curve(t, GLOW) });
        drawRails(ctx, t, d);
      },
    }),

    // 3.1 第二幕 · 怎么想（0–4.8）
    K.shot({
      id: 'a3-title', start: 0, end: 4.8, fadeIn: 0.3, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('ladder', ctx, t, e, { n: 7, d });
        K.textFlow(ctx, '第二幕', 200, 506, t, 0.4, 3.0, { fonts: f, size: 40, weight: 500, color: alpha(p.ink, 0.62), align: 'left', inDir: 'left', outDir: 'up', dist: 20, dIn: 0.6, dOut: 0.4 });
        K.kinetic(ctx, '怎么想', 180, 686, t - 1.8, { fonts: f, size: 150, weight: 700, color: p.ink, stagger: 0.09, dur: 0.5, rise: 30, align: 'left' });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.07 * prog(t, 1.6, 2.6) };
      },
    }),

    // 3.2 你问我怎么分辨（4.4–7.9）
    K.shot({
      id: 'a3-q', start: 4.4, end: 7.9, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('frame', ctx, t, e, { x: 0.36, y: 0.5, w: 1120, h: 300, a: 0.5, d });
        K.textFlow(ctx, '你问我，怎么分辨一件事是不是真的。', W - 210, 560, t, 4.6, 7.5, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 26, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 3.3 先别信我（7.7–10.9）
    K.shot({
      id: 'a3-a1', start: 7.7, end: 10.9, fadeIn: 0.4, fadeOut: 0.35,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('scanbar', ctx, t, e, { phase: 0.1, speed: 0.2, d });
        K.textFlow(ctx, '先别信我——去查。', 210, 580, t, 7.9, 10.5, { fonts: f, size: 76, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 30, dIn: 0.65, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 3.4 我信现场（10.6–14.3）
    K.shot({
      id: 'a3-a2', start: 10.6, end: 14.3, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('columns', ctx, t, e, { n: 22, d });
        K.textFlow(ctx, '我信现场，不信声明。', W - 210, 570, t, 10.8, 13.9, { fonts: f, size: 78, weight: 700, color: alpha(p.accent, 0.95), align: 'right', inDir: 'right', outDir: 'right', dist: 30, dIn: 0.65, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.07 };
      },
    }),

    // 3.5 跑成了才算（14.0–18.5）— 透视点阵
    K.shot({
      id: 'a3-a3', start: 14.0, end: 18.5, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('dotfloor', ctx, t, e, { cols: 18, rows: 10, d });
        K.textFlow(ctx, '跑过一遍不算数，跑成了才算。', 210, 520, t, 14.4, 18.0, { fonts: f, size: 60, weight: 600, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 26, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 3.6 三层都亮才交卷（18.2–22.6）— 双排均衡器
    K.shot({
      id: 'a3-a4', start: 18.2, end: 22.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('eq', ctx, t, e, { n: 40, d });
        K.textFlow(ctx, '过程 · 产物 · 语义——三层都亮才交卷。', W - 200, 350, t, 18.6, 22.0, { fonts: f, size: 50, weight: 600, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 24, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 3.7 可骗自己的地方有四处（22.2–25.9）— 十字阵
    K.shot({
      id: 'a3-four0', start: 22.2, end: 25.9, fadeIn: 0.4, fadeOut: 0.35,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('crosses', ctx, t, e, { cols: 14, rows: 8, d });
        K.textFlow(ctx, '可骗自己的地方，有四处：', 210, 560, t, 22.4, 25.4, { fonts: f, size: 58, weight: 600, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 26, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 3.8–3.11 假绿四查：四记快切（0.9 s 一拍，硬切 + 短 fade）
    K.shot({
      id: 'a3-c1', start: 25.8, end: 26.85, fadeIn: 0.12, fadeOut: 0.12,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('scanbar', ctx, t, e, { phase: 0.4, speed: 0.5, d });
        K.textSlam(ctx, '覆盖', W / 2, 610, t, 25.88, { fonts: f, size: 100, weight: 700, color: p.ink, align: 'center', dur: 0.26 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
    K.shot({
      id: 'a3-c2', start: 26.7, end: 27.85, fadeIn: 0.12, fadeOut: 0.12,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('columns', ctx, t, e, { n: 20, x: 0.36, base: 0.74, d });
        K.textSlam(ctx, '分母', W / 2, 610, t, 26.78, { fonts: f, size: 100, weight: 700, color: p.ink, align: 'center', dur: 0.26 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
    K.shot({
      id: 'a3-c3', start: 27.7, end: 28.8, fadeIn: 0.12, fadeOut: 0.12,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('ripple', ctx, t, e, { srcs: [[0.5, 0.5]], d });
        K.textSlam(ctx, '时点', W / 2, 610, t, 27.78, { fonts: f, size: 100, weight: 700, color: p.ink, align: 'center', dur: 0.26 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
    K.shot({
      id: 'a3-c4', start: 28.65, end: 29.7, fadeIn: 0.12, fadeOut: 0.2,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('frame', ctx, t, e, { x: 0.5, y: 0.5, w: 620, h: 280, a: 0.6, d });
        K.textSlam(ctx, '语义', W / 2, 610, t, 28.73, { fonts: f, size: 100, weight: 700, color: alpha(p.accent, 0.95), align: 'center', dur: 0.26 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 3.12 错了要出声（29.6–34.4）
    K.shot({
      id: 'a3-loud', start: 29.6, end: 34.4, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('crack', ctx, t, e, { x: 0.16, y: 0.3, ang: 0.6, grow: clamp((t - 29.6) / 1.8), n: 26, seed: 3, d });
        K.textFlow(ctx, '错了要出声。静悄悄的失败最贵。', W - 210, 560, t, 30.0, 34.0, { fonts: f, size: 58, weight: 600, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 26, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 3.13 不确定不丢脸（34.0–39.2）
    K.shot({
      id: 'a3-honest', start: 34.0, end: 39.2, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('scanbar', ctx, t, e, { phase: 0.55, speed: 0.2, d });
        K.textFlow(ctx, '不确定不丢脸；装作确定才丢脸。', 210, 560, t, 34.4, 38.8, { fonts: f, size: 60, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 28, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 3.14 连起来的东西会断（38.8–43.6）
    K.shot({
      id: 'a3-q1', start: 38.8, end: 43.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('rain', ctx, t, e, { n: 70, d });
        K.textFlow(ctx, '连起来的东西会断；', W - 220, 560, t, 39.2, 43.2, { fonts: f, size: 66, weight: 700, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 30, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 3.15 理清楚的东西不会（43.2–54.0）— 六边形 + 放射光 + 长收束
    K.shot({
      id: 'a3-q2', start: 43.2, end: LEN, fadeIn: 0.4, fadeOut: 2.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('hex', ctx, t, e, { cols: 12, rows: 6, s: 22, x: 0.62, y: 0.52, grow: 0.5 + 0.5 * prog(t, 43.2, 46.0), d });
        K.pack('rays', ctx, t, e, { x: 0.62, y: 0.52, n: 12, len: 460, d: d * 0.8 });
        K.textFlow(ctx, '理清楚的东西不会。', 210, 560, t, 43.6, 48.6, { fonts: f, size: 80, weight: 700, color: alpha(p.accent, 0.95), align: 'left', inDir: 'left', outDir: 'left', dist: 30, dIn: 0.68, dOut: 0.45 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),
  ];

  return K.shiftShots(local, t0);
}
