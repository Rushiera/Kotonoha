// act4.js — 「Majordomo 自述」v2 · 段 4「我会错」（本地 0–62 s · 全局 162–224 s）· 14 镜 + 常驻底景
// 转折段：红色 glitch / 错误墙 / 裂纹（crack） / 碎片（shards） / 目标框 / 扫描条 / 脉冲线 → 判据线缝合。
import { K } from '../../engine/kit.js';

export const ACT4 = { id: 'act4', n: 4, name: '我会错', start: 162, end: 224, segCount: 6 };

const LEN = ACT4.end - ACT4.start;
const ERR = '#ff3b3b';

const DENS = [[0, 0.34], [4.0, 0.62], [8.0, 0.8], [12.6, 0.5], [16.6, 0.8], [20.6, 0.5], [24.6, 0.86], [29.0, 0.52], [33.0, 0.78], [37.6, 0.5], [42.0, 0.84], [47.6, 0.6], [52.0, 0.86], [57.4, 0.6], [LEN, 0.2]];
const GLOW = [[0, 0.42], [7, 0.58], [14, 0.66], [21, 0.44], [28, 0.6], [35, 0.42], [42, 0.58], [49, 0.62], [56, 0.5], [LEN, 0.46]];

export function buildAct4(env, t0 = 0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const e = { W, H, cfg };
  const hud = { seg: 4, segCount: 6, name: '我会错', total: LEN };
  const { clamp, lerp, prog, easeOutCubic, easeInOutCubic, hash1, alpha } = K;

  const fg = (ctx, t, d = 0.5) => {
    K.bg.grain(ctx, t, W, H, { a: 0.02 + 0.03 * d });
    K.bg.scanlines(ctx, t, W, H);
    K.bg.vignette(ctx, W, H);
  };

  // 错误墙：每 1/3 秒换一批红色故障条（确定性 hash；薄，不造成大跳）
  const drawErrWall = (ctx, t, d) => {
    const q = Math.floor(t * 3);
    ctx.save();
    for (let i = 0; i < 9; i++) {
      const sd = i * 9.7 + q * 3.3;
      const w = 90 + hash1(sd) * 260;
      const h = 6 + hash1(sd + 2) * 18;
      const x = hash1(sd + 4) * (W - w);
      const y = 180 + hash1(sd + 6) * (H - 360);
      ctx.fillStyle = alpha(ERR, (0.05 + 0.16 * hash1(sd + 8)) * (0.4 + d));
      ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
  };

  // 判据线：裂纹被缝上，一条发光的线（55.4 → 58.6 生长）
  const drawSeam = (ctx, t) => {
    const p2 = easeInOutCubic(clamp((t - 55.4) / 3.2));
    if (p2 <= 0) return;
    ctx.save();
    ctx.fillStyle = alpha(ERR, 0.35 * (1 - 0.5 * p2));
    ctx.fillRect(260, 770, (W - 520) * p2, 4);
    ctx.fillStyle = alpha(p.accent, 0.85);
    ctx.fillRect(260, 772, (W - 520) * p2, 2);
    ctx.restore();
  };

  const local = [
    // ── 常驻底景（0–62 · 一段到底 · 不淡）
    K.shot({
      id: 'a4-amb', start: 0, end: LEN,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('stars', ctx, t, e, { d: d * 0.8, gx: K.curve(t, GLOW) });
        drawErrWall(ctx, t, d);
      },
    }),

    // 4.1 转折 · 我会错（0–3.8）— 裂纹
    K.shot({
      id: 'a4-title', start: 0, end: 3.8, fadeIn: 0.3, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('crack', ctx, t, e, { x: 0.74, y: 0.32, ang: 2.4, color: ERR, grow: clamp(t / 2.4), n: 26, seed: 1 });
        K.textFlow(ctx, '转折', 200, 506, t, 0.35, 3.6, { fonts: f, size: 40, weight: 500, color: alpha(p.ink, 0.62), align: 'left', inDir: 'left', outDir: 'up', dist: 20, dIn: 0.6, dOut: 0.4 });
        K.kinetic(ctx, '我会错', 180, 686, t - 0.9, { fonts: f, size: 150, weight: 700, color: ERR, stagger: 0.09, dur: 0.5, rise: 30, align: 'left' });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.08 * prog(t, 0.2, 1.4) };
      },
    }),

    // 4.2 但我会错（3.4–7.6）— 左巨字红 + 裂纹 + glitch 脉冲
    K.shot({
      id: 'a4-open', start: 3.4, end: 7.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('crack', ctx, t, e, { x: 0.16, y: 0.28, ang: 0.5, color: ERR, grow: clamp((t - 3.4) / 1.8), n: 32, seed: 2, a: 0.75 });
        K.textFlow(ctx, '但我会错。', 210, 600, t, 3.9, 7.3, { fonts: f, size: 104, weight: 700, color: ERR, align: 'left', inDir: 'left', outDir: 'left', dist: 36, dIn: 0.7, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        const g = K.env(t, 4.2, 6.6, 0.5, 0.5);
        return { glitch: 0.35 * g, chroma: 0.5 * g, glow: 0.05 };
      },
    }),

    // 4.3 五个信号之一（7.2–11.0）— 右字 + 碎片
    K.shot({
      id: 'a4-s1', start: 7.2, end: 11.0, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('shards', ctx, t, e, { n: 22, color: ERR, d });
        K.textFlow(ctx, '同一问题被问第二遍。', W - 210, 560, t, 7.7, 10.7, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 26, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 4.4 信号二（10.6–14.4）— 左字 + 裂纹
    K.shot({
      id: 'a4-s2', start: 10.6, end: 14.4, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('crack', ctx, t, e, { x: 0.78, y: 0.24, ang: 2.2, color: ERR, grow: clamp((t - 10.6) / 1.6), n: 24, seed: 3 });
        K.textFlow(ctx, '结论依赖记忆。', 210, 560, t, 11.1, 14.1, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 26, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 4.5 信号三（14.0–17.8）— 右字 + 数据雨
    K.shot({
      id: 'a4-s3', start: 14.0, end: 17.8, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('rain', ctx, t, e, { n: 70, color: ERR, a: 0.8, d });
        K.textFlow(ctx, '输出里没有数字。', W - 210, 560, t, 14.5, 17.5, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 26, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 4.6 信号四（17.4–21.2）— 左字 + 裂纹
    K.shot({
      id: 'a4-s4', start: 17.4, end: 21.2, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('crack', ctx, t, e, { x: 0.2, y: 0.7, ang: -0.5, color: ERR, grow: clamp((t - 17.4) / 1.6), n: 26, seed: 4 });
        K.textFlow(ctx, '读者追问同一处。', 210, 560, t, 17.9, 20.9, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 26, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 4.7 信号五（20.8–24.6）— 右红字 + 碎片
    K.shot({
      id: 'a4-s5', start: 20.8, end: 24.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('shards', ctx, t, e, { n: 28, color: ERR, d });
        K.textFlow(ctx, '连续两次同类失败。', W - 210, 560, t, 21.3, 24.3, { fonts: f, size: 62, weight: 700, color: ERR, align: 'right', inDir: 'right', outDir: 'right', dist: 28, dIn: 0.65, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 4.8 是结构缺陷，不是态度问题（24.2–30.0）— 左两行 + 裂纹 + glitch
    K.shot({
      id: 'a4-struct', start: 24.2, end: 30.0, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('crack', ctx, t, e, { x: 0.86, y: 0.16, ang: 2.6, color: ERR, grow: clamp((t - 24.2) / 2.0), n: 34, seed: 5, a: 0.75 });
        K.textFlow(ctx, '连续两次同类失败，', 210, 460, t, 24.7, 29.7, { fonts: f, size: 52, weight: 600, color: alpha(p.ink, 0.84), align: 'left', inDir: 'left', outDir: 'left', dist: 24, dIn: 0.65, dOut: 0.42 });
        K.textFlow(ctx, '是结构缺陷，不是态度问题。', 210, 566, t, 25.5, 29.7, { fonts: f, size: 54, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 26, dIn: 0.65, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        const g = K.env(t, 25.0, 26.8, 0.4, 0.5);
        return { glitch: 0.28 * g, chroma: 0.4 * g };
      },
    }),

    // 4.9 第一反应不是…（29.6–34.4）— 右字 + 碎片
    K.shot({
      id: 'a4-first1', start: 29.6, end: 34.4, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('shards', ctx, t, e, { n: 20, color: ERR, d });
        K.textFlow(ctx, '第一反应不是「我再仔细一点」——', W - 210, 560, t, 30.1, 34.1, { fonts: f, size: 52, weight: 600, color: alpha(p.ink, 0.86), align: 'right', inDir: 'right', outDir: 'right', dist: 24, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 4.10 是我的方法、工具、规则有问题（34.0–39.2）— 左字 + 裂纹
    K.shot({
      id: 'a4-first2', start: 34.0, end: 39.2, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('crack', ctx, t, e, { x: 0.12, y: 0.22, ang: 0.35, color: ERR, grow: clamp((t - 34.0) / 1.8), n: 30, seed: 6 });
        K.textFlow(ctx, '是我的方法、工具、规则有问题。', 210, 560, t, 34.5, 38.9, { fonts: f, size: 60, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 28, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 4.11 每条错留下一条判据（38.8–44.0）— 右字 + 目标框
    K.shot({
      id: 'a4-rule', start: 38.8, end: 44.0, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('frame', ctx, t, e, { x: 0.66, y: 0.52, w: 820, h: 240, color: ERR, a: 0.6, d });
        K.textFlow(ctx, '每条错，留下一条判据。', W - 210, 560, t, 39.3, 43.7, { fonts: f, size: 62, weight: 700, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 28, dIn: 0.65, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 4.12 我不追求每次都做对（43.6–48.6）— 左字 + 裂纹
    K.shot({
      id: 'a4-make1', start: 43.6, end: 48.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('crack', ctx, t, e, { x: 0.84, y: 0.6, ang: -2.5, color: ERR, grow: clamp((t - 43.6) / 2.0), n: 24, seed: 7, a: 0.6 });
        K.textFlow(ctx, '我不追求每次都做对。', 210, 560, t, 44.1, 48.3, { fonts: f, size: 66, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 28, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 4.13 我追求每次做错都能被自己发现（48.2–53.8）— 右字 + 扫描条
    K.shot({
      id: 'a4-make2', start: 48.2, end: 53.8, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('scanbar', ctx, t, e, { phase: 0.2, speed: 0.16, a: 0.12, d });
        K.textFlow(ctx, '我追求每次做错都能被自己发现——', W - 210, 560, t, 48.7, 53.4, { fonts: f, size: 52, weight: 600, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 24, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 4.14 然后下一次不用再错（53.4–62.0）— 左字 + 脉冲线 + 判据线缝合
    K.shot({
      id: 'a4-make3', start: 53.4, end: 62.0, fadeIn: 0.4, fadeOut: 1.2,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        drawSeam(ctx, t);
        K.pack('pulse', ctx, t, e, { y: 0.72, amp: 70, beat: 1.5, d });
        K.textFlow(ctx, '然后下一次不用再错。', 210, 600, t, 53.8, 60.6, { fonts: f, size: 72, weight: 700, color: alpha(p.accent, 0.95), align: 'left', inDir: 'left', outDir: 'left', dist: 30, dIn: 0.68, dOut: 0.5 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),
  ];

  return K.shiftShots(local, t0);
}
