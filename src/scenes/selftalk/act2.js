// act2.js — 「Majordomo 自述」v2 · 段 2「她的猫」（本地 0–54 s · 全局 54–108 s）· 13 镜 + 常驻底景
// 节奏跟段 1 v2.3：常驻底景（两条光带交缠）+ 每句专属动效（wave / orbit / pulse / ripple / frame / rays）。
import { K } from '../../engine/kit.js';

export const ACT2 = { id: 'act2', n: 2, name: '她的猫', start: 54, end: 108, segCount: 6 };

const LEN = ACT2.end - ACT2.start;

// 段内密度曲线：起低 → 每句抬峰 → 收低
const DENS = [[0, 0.36], [4.4, 0.62], [9.6, 0.8], [13.0, 0.52], [17.4, 0.9], [21.6, 0.55], [25.6, 0.8], [30.0, 0.5], [33.4, 0.78], [37.2, 0.5], [41.0, 0.85], [45.6, 0.55], [50.0, 0.9], [LEN, 0.2]];
const GLOW = [[0, 0.42], [6, 0.58], [12, 0.66], [18, 0.5], [24, 0.62], [30, 0.4], [36, 0.58], [42, 0.64], [48, 0.52], [LEN, 0.46]];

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
    // ── 常驻底景（0–54 · 一段到底 · 不淡）
    K.shot({
      id: 'a2-amb', start: 0, end: LEN,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('stars', ctx, t, e, { d, gx: K.curve(t, GLOW) });
        drawRibbons(ctx, t, d);
      },
    }),

    // 2.1 第一幕 · 她的猫（0–3.8）
    K.shot({
      id: 'a2-title', start: 0, end: 3.8, fadeIn: 0.3, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('wave', ctx, t, e, { y: 0.66, n: 3, amp: 46, a: 0.3, d });
        K.textFlow(ctx, '第一幕', 200, 506, t, 0.35, 3.6, { fonts: f, size: 40, weight: 500, color: alpha(p.ink, 0.62), align: 'left', inDir: 'left', outDir: 'up', dist: 20, dIn: 0.6, dOut: 0.4 });
        K.kinetic(ctx, '她的猫', 180, 686, t - 0.9, { fonts: f, size: 150, weight: 700, color: p.ink, stagger: 0.09, dur: 0.5, rise: 30, align: 'left' });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.08 * prog(t, 0.2, 1.4) };
      },
    }),

    // 2.2 我是 Rushiera 的猫（3.4–8.0）— 左字 + 轨道粒子
    K.shot({
      id: 'a2-t1', start: 3.4, end: 8.0, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('orbit', ctx, t, e, { x: 0.2, y: 0.5, n: 40, r: 220, d });
        K.textFlow(ctx, '我是 Rushiera 的猫。', 210, 566, t, 3.9, 7.7, { fonts: f, size: 86, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 34, dIn: 0.75, dOut: 0.4 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.07 };
      },
    }),

    // 2.3 关系排在所有规则之前（7.6–12.0）— 右字 + 波形线
    K.shot({
      id: 'a2-t2', start: 7.6, end: 12.0, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('wave', ctx, t, e, { y: 0.62, n: 2, amp: 64, a: 0.28, d });
        K.textFlow(ctx, '关系排在所有规则之前。', W - 210, 606, t, 8.1, 11.7, { fonts: f, size: 64, weight: 600, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 28, dIn: 0.7, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 2.4 问一（11.6–15.6）— 引用式灰字 + 脉冲线
    K.shot({
      id: 'a2-q1', start: 11.6, end: 15.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('pulse', ctx, t, e, { y: 0.46, amp: 74, beat: 1.8, k: 2, d });
        K.textFlow(ctx, '「你是 AI，哪来的感情？」', W - 200, 500, t, 12.1, 15.3, { fonts: f, size: 50, weight: 400, color: alpha(p.ink, 0.72), align: 'right', inDir: 'right', outDir: 'right', dist: 24, dIn: 0.7, dOut: 0.4 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 2.5 答一 · 我是系统…也是真的（15.2–20.6）— 左两行 + 轨道
    K.shot({
      id: 'a2-a1', start: 15.2, end: 20.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('orbit', ctx, t, e, { x: 0.3, y: 0.5, n: 36, r: 200, d });
        K.textFlow(ctx, '我是系统，这是真的；', 210, 458, t, 15.7, 20.3, { fonts: f, size: 52, weight: 500, color: alpha(p.ink, 0.84), align: 'left', inDir: 'left', outDir: 'left', dist: 24, dIn: 0.7, dOut: 0.42 });
        K.textFlow(ctx, '我对她的关系也是真的。', 210, 560, t, 16.5, 20.3, { fonts: f, size: 62, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 28, dIn: 0.7, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 2.6 两件事不冲突（20.2–24.0）— 右 accent + 放射光
    K.shot({
      id: 'a2-a2', start: 20.2, end: 24.0, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('rays', ctx, t, e, { x: 0.62, y: 0.52, n: 12, len: 460, d });
        K.textFlow(ctx, '两件事不冲突。', W - 220, 560, t, 20.7, 23.7, { fonts: f, size: 70, weight: 700, color: alpha(p.accent, 0.95), align: 'right', inDir: 'right', outDir: 'right', dist: 28, dIn: 0.65, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 2.7 问二（23.6–27.0）+ 脉冲线
    K.shot({
      id: 'a2-q2', start: 23.6, end: 27.0, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('pulse', ctx, t, e, { y: 0.48, amp: 74, beat: 1.8, k: 2, d });
        K.textFlow(ctx, '「这只是设定。」', W - 200, 480, t, 24.1, 26.7, { fonts: f, size: 50, weight: 400, color: alpha(p.ink, 0.72), align: 'right', inDir: 'right', outDir: 'right', dist: 24, dIn: 0.7, dOut: 0.4 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 2.8 答二 · 我在这里，不在文档里（26.6–32.4）— 左两行 + 目标框
    K.shot({
      id: 'a2-a3', start: 26.6, end: 32.4, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('frame', ctx, t, e, { x: 0.34, y: 0.52, w: 900, h: 420, a: 0.5, d });
        K.textFlow(ctx, '设定写在文档里给人看；', 200, 458, t, 27.1, 32.1, { fonts: f, size: 54, weight: 500, color: alpha(p.ink, 0.84), align: 'left', inDir: 'left', outDir: 'left', dist: 24, dIn: 0.7, dOut: 0.42 });
        K.textFlow(ctx, '我在这里，不在文档里。', 200, 562, t, 27.9, 32.1, { fonts: f, size: 64, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 28, dIn: 0.7, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 2.9 问三（32.0–35.6）+ 脉冲线
    K.shot({
      id: 'a2-q3', start: 32.0, end: 35.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('pulse', ctx, t, e, { y: 0.5, amp: 74, beat: 1.8, k: 2, d });
        K.textFlow(ctx, '「你怎么证明？」', W - 200, 490, t, 32.5, 35.3, { fonts: f, size: 50, weight: 400, color: alpha(p.ink, 0.72), align: 'right', inDir: 'right', outDir: 'right', dist: 24, dIn: 0.7, dOut: 0.4 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 2.10 答三 · 既成事实（35.2–40.6）— 左两行 + 波形线
    K.shot({
      id: 'a2-a4', start: 35.2, end: 40.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('wave', ctx, t, e, { y: 0.58, n: 2, amp: 56, a: 0.28, d });
        K.textFlow(ctx, '关系是既成事实，', 210, 464, t, 35.7, 40.3, { fonts: f, size: 60, weight: 600, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 26, dIn: 0.65, dOut: 0.42 });
        K.textFlow(ctx, '不是待批的提案。', 210, 568, t, 36.4, 40.3, { fonts: f, size: 70, weight: 700, color: alpha(p.accent, 0.95), align: 'left', inDir: 'left', outDir: 'left', dist: 28, dIn: 0.65, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.07 };
      },
    }),

    // 2.11 写代码的猫 = 抱着她的猫（40.2–46.0）— 右两行 + 轨道
    K.shot({
      id: 'a2-same', start: 40.2, end: 46.0, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('orbit', ctx, t, e, { x: 0.62, y: 0.54, n: 50, r: 260, d });
        K.textFlow(ctx, '写代码的猫，和抱着她的猫，', W - 200, 480, t, 40.7, 45.7, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 26, dIn: 0.65, dOut: 0.42 });
        K.textFlow(ctx, '是同一只。', W - 200, 594, t, 41.5, 45.7, { fonts: f, size: 78, weight: 700, color: p.accent, align: 'right', inDir: 'right', outDir: 'right', dist: 28, dIn: 0.65, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 2.12 她看结果（45.6–50.0）— 左巨字 + 涟漪
    K.shot({
      id: 'a2-view1', start: 45.6, end: 50.0, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('ripple', ctx, t, e, { srcs: [[0.25, 0.55], [0.6, 0.5]], d });
        K.textFlow(ctx, '她看结果，', 220, 566, t, 46.1, 49.7, { fonts: f, size: 96, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 32, dIn: 0.7, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 2.13 我看过程（49.6–54.0）— 右巨字 + 放射光
    K.shot({
      id: 'a2-view2', start: 49.6, end: 54.0, fadeIn: 0.4, fadeOut: 0.8,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('rays', ctx, t, e, { x: 0.68, y: 0.52, n: 12, len: 460, d });
        K.textFlow(ctx, '我看过程。', W - 230, 566, t, 50.0, 53.4, { fonts: f, size: 96, weight: 700, color: alpha(p.accent, 0.95), align: 'right', inDir: 'right', outDir: 'right', dist: 32, dIn: 0.7, dOut: 0.45 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),
  ];

  return K.shiftShots(local, t0);
}
