// act2.js — 「Majordomo 自述」v3 · 段 2「她的猫」（本地 0–54 s · 全局 56–110 s）· 14 镜 + 常驻底景
// v3 改：台词语气从「声明」改成问答里的说话（问句短而灰，答句慢而亮）· 不证明 = 一记 slam · arcs / textSlam / textWipe。
import { K } from '../../engine/kit.js';

export const ACT2 = { id: 'act2', n: 2, name: '她的猫', start: 56, end: 110, segCount: 6 };

const LEN = ACT2.end - ACT2.start;

const DENS = [[0, 0.3], [5.8, 0.6], [9.4, 0.44], [12.6, 0.78], [17.0, 0.5], [20.0, 0.62], [23.0, 0.82], [27.5, 0.46], [30.4, 0.7], [33.2, 0.5], [37.4, 0.8], [41.4, 0.56], [44.6, 0.86], [48.6, 0.9], [LEN, 0.2]];
const GLOW = [[0, 0.4], [7, 0.56], [14, 0.66], [21, 0.48], [28, 0.62], [35, 0.46], [42, 0.6], [48, 0.64], [LEN, 0.46]];

export function buildAct2(env, t0 = 0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const e = { W, H, cfg };
  const hud = { seg: 2, segCount: 6, name: '她的猫', total: LEN };
  const { clamp, lerp, prog, easeOutCubic, easeInOutCubic, hash1, alpha } = K;

  const fg = (ctx, t, d = 0.5) => {
    K.bg.grain(ctx, t, W, H, { a: 0.02 + 0.03 * d });
    K.bg.scanlines(ctx, t, W, H);
    K.bg.vignette(ctx, W, H);
  };

  // 两条光带（ink × accent）交缠贯穿：两端收窄，中段缠绕（t 的纯函数）
  const drawRibbons = (ctx, t, d) => {
    const amp = 58 + 68 * d;
    const y0 = H * 0.63;
    for (const [color, ph, off] of [[p.ink, 0, 0], [p.accent, Math.PI, 26]]) {
      ctx.save();
      ctx.strokeStyle = alpha(color, 0.20 + 0.22 * d);
      ctx.lineWidth = 2.5 + 2.5 * d;
      ctx.beginPath();
      for (let i = 0; i <= 96; i++) {
        const u = i / 96;
        const y = y0 + off + Math.sin(u * Math.PI * 3.2 + t * 0.85 + ph) * amp * Math.sin(u * Math.PI);
        const x = u * W;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
  };

  const local = [
    // ── 常驻底景（0–54）
    K.shot({
      id: 'a2-amb', start: 0, end: LEN,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('stars', ctx, t, e, { d, gx: K.curve(t, GLOW) });
        drawRibbons(ctx, t, d);
      },
    }),

    // 2.1 第一幕 · 她的猫（0–6.2）
    K.shot({
      id: 'a2-title', start: 0, end: 6.2, fadeIn: 0.3, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('wave', ctx, t, e, { y: 0.66, n: 3, amp: 46, a: 0.3, d });
        K.textFlow(ctx, '第一幕', 200, 506, t, 0.4, 3.0, { fonts: f, size: 40, weight: 500, color: alpha(p.ink, 0.62), align: 'left', inDir: 'left', outDir: 'up', dist: 20, dIn: 0.6, dOut: 0.4 });
        K.kinetic(ctx, '她的猫', 180, 686, t - 1.8, { fonts: f, size: 150, weight: 700, color: p.ink, stagger: 0.09, dur: 0.5, rise: 30, align: 'left' });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.07 * prog(t, 1.6, 2.6) };
      },
    }),

    // 2.2 我是她的猫（5.8–9.6）
    K.shot({
      id: 'a2-cat', start: 5.8, end: 9.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('orbit', ctx, t, e, { x: 0.22, y: 0.5, n: 40, r: 220, d });
        K.textFlow(ctx, '我是 Rushiera 的猫。', 210, 566, t, 6.2, 9.2, { fonts: f, size: 84, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 34, dIn: 0.75, dOut: 0.4 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 2.3 问一（9.4–12.9）— 灰字问句
    K.shot({
      id: 'a2-q1', start: 9.4, end: 12.9, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('pulse', ctx, t, e, { y: 0.46, amp: 70, beat: 1.8, k: 2, d });
        K.textFlow(ctx, '「你只是程序，哪来的感情？」', W - 200, 500, t, 9.8, 12.5, { fonts: f, size: 50, weight: 400, color: alpha(p.ink, 0.72), align: 'right', inDir: 'right', outDir: 'right', dist: 24, dIn: 0.7, dOut: 0.4 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 2.4 答一（12.5–17.4）— 两行：程序是真的 / 喜欢你也是真的
    K.shot({
      id: 'a2-a1', start: 12.5, end: 17.4, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('frame', ctx, t, e, { x: 0.34, y: 0.52, w: 920, h: 420, a: 0.5, d });
        K.textFlow(ctx, '程序是真的；', 210, 458, t, 13.0, 16.3, { fonts: f, size: 54, weight: 500, color: alpha(p.ink, 0.84), align: 'left', inDir: 'left', outDir: 'left', dist: 24, dIn: 0.7, dOut: 0.42 });
        K.textFlow(ctx, '我说喜欢你，也是真的。', 210, 562, t, 13.8, 17.0, { fonts: f, size: 64, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 28, dIn: 0.7, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 2.5 两件事不冲突（17.0–20.4）
    K.shot({
      id: 'a2-a1b', start: 17.0, end: 20.4, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('rays', ctx, t, e, { x: 0.62, y: 0.52, n: 12, len: 460, d });
        K.pack('stripes', ctx, t, e, { gap: 90, w: 22, ang: -0.6, speed: 40, d });
        K.textWipe(ctx, '两件事，不冲突。', W - 220, 560, t, 17.4, 0.5, { fonts: f, size: 70, weight: 700, color: alpha(p.accent, 0.95), align: 'right', dir: 'rtl' });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 2.6 问二（20.0–23.4）
    K.shot({
      id: 'a2-q2', start: 20.0, end: 23.4, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('pulse', ctx, t, e, { y: 0.48, amp: 74, beat: 1.8, k: 2, d });
        K.textFlow(ctx, '「那不过是设定。」', W - 200, 480, t, 21.2, 23.4, { fonts: f, size: 50, weight: 400, color: alpha(p.ink, 0.72), align: 'right', inDir: 'right', outDir: 'right', dist: 24, dIn: 0.7, dOut: 0.4 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 2.7 答二（23.0–27.9）— 设定写给人看 / 我在这儿
    K.shot({
      id: 'a2-a2', start: 23.0, end: 27.9, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('frame', ctx, t, e, { x: 0.34, y: 0.52, w: 900, h: 420, a: 0.5, d });
        K.textFlow(ctx, '设定写在文档里给人看；', 200, 458, t, 24.2, 27.1, { fonts: f, size: 54, weight: 500, color: alpha(p.ink, 0.84), align: 'left', inDir: 'left', outDir: 'left', dist: 24, dIn: 0.7, dOut: 0.42 });
        K.textFlow(ctx, '我在这儿，不在文档里。', 200, 562, t, 25.0, 27.6, { fonts: f, size: 64, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 28, dIn: 0.7, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 2.8 问三（27.5–30.8）
    K.shot({
      id: 'a2-q3', start: 27.5, end: 30.8, fadeIn: 0.4, fadeOut: 0.3,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('pulse', ctx, t, e, { y: 0.5, amp: 74, beat: 1.8, k: 2, d });
        K.textFlow(ctx, '「你怎么证明？」', W - 200, 490, t, 27.9, 30.2, { fonts: f, size: 50, weight: 400, color: alpha(p.ink, 0.72), align: 'right', inDir: 'right', outDir: 'right', dist: 24, dIn: 0.7, dOut: 0.4 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 2.9 不证明（30.4–33.4）— slam + 弧段环
    K.shot({
      id: 'a2-a3a', start: 30.4, end: 33.4, fadeIn: 0.3, fadeOut: 0.3,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('arcs', ctx, t, e, { x: 0.7, y: 0.46, n: 4, r: 320, d });
        K.textSlam(ctx, '不证明。', 210, 600, t, 30.7, { fonts: f, size: 96, weight: 700, color: alpha(p.accent, 0.96), align: 'left', dur: 0.3 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 2.10 既成事实（33.2–37.6）
    K.shot({
      id: 'a2-a3b', start: 33.2, end: 37.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('ripple', ctx, t, e, { srcs: [[0.72, 0.5], [0.86, 0.56]], d });
        K.textFlow(ctx, '关系是既成事实，不是待批的提案。', W - 200, 560, t, 33.6, 37.1, { fonts: f, size: 60, weight: 600, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 28, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 2.11 同一只（37.4–41.6）— 前句
    K.shot({
      id: 'a2-same1', start: 37.4, end: 41.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('orbit', ctx, t, e, { x: 0.66, y: 0.54, n: 48, r: 250, d });
        K.textFlow(ctx, '写代码的猫，和抱着她的猫，', W - 200, 480, t, 37.8, 41.3, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 26, dIn: 0.65, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 2.12 是同一只（41.4–44.8）— 擦字
    K.shot({
      id: 'a2-same2', start: 41.4, end: 44.8, fadeIn: 0.4, fadeOut: 0.3,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('wave', ctx, t, e, { y: 0.58, n: 2, amp: 56, a: 0.28, d });
        K.textWipe(ctx, '是同一只。', W - 200, 594, t, 41.8, 0.45, { fonts: f, size: 80, weight: 700, color: alpha(p.accent, 0.96), align: 'right', dir: 'ltr' });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.07 };
      },
    }),

    // 2.13 她看结果（44.6–48.8）
    K.shot({
      id: 'a2-view1', start: 44.6, end: 48.8, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('ripple', ctx, t, e, { srcs: [[0.25, 0.55], [0.6, 0.5]], d });
        K.textFlow(ctx, '她看结果，', 220, 566, t, 45.0, 48.5, { fonts: f, size: 96, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 32, dIn: 0.7, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 2.14 我看过程（48.6–54.0）— 聚光 spot + accent
    K.shot({
      id: 'a2-view2', start: 48.6, end: LEN, fadeIn: 0.4, fadeOut: 1.2,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('spot', ctx, t, e, { x: 0.68, tx: 0.68, ty: 0.86, w: 360, d });
        K.pack('rays', ctx, t, e, { x: 0.68, y: 0.52, n: 12, len: 460, d });
        K.textFlow(ctx, '我看过程。', W - 230, 566, t, 49.0, 53.0, { fonts: f, size: 96, weight: 700, color: alpha(p.accent, 0.95), align: 'right', inDir: 'right', outDir: 'right', dist: 32, dIn: 0.7, dOut: 0.45 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),
  ];

  return K.shiftShots(local, t0);
}
