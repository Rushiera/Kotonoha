// act4.js — 「Majordomo 自述」v3 · 段 4「我会错」（本地 0–62 s · 全局 164–226 s）· 16 镜 + 常驻底景
// v3 改：台词重写成一个人的复盘口吻；五个信号做成 1.8 s 快切点（对比前后的慢句）；slash 事件 + mosaic 擦除。
import { K } from '../../engine/kit.js';

export const ACT4 = { id: 'act4', n: 4, name: '我会错', start: 164, end: 226, segCount: 6 };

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
    // ── 常驻底景（0–62）
    K.shot({
      id: 'a4-amb', start: 0, end: LEN,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('stars', ctx, t, e, { d: d * 0.8, gx: K.curve(t, GLOW) });
        drawErrWall(ctx, t, d);
      },
    }),

    // 4.1 转折 · 我会错（0–4.4）
    K.shot({
      id: 'a4-title', start: 0, end: 4.4, fadeIn: 0.3, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('crack', ctx, t, e, { x: 0.74, y: 0.32, ang: 2.4, color: ERR, grow: clamp(t / 2.4), n: 26, seed: 1 });
        K.textFlow(ctx, '转折', 200, 506, t, 0.4, 3.0, { fonts: f, size: 40, weight: 500, color: alpha(p.ink, 0.62), align: 'left', inDir: 'left', outDir: 'up', dist: 20, dIn: 0.6, dOut: 0.4 });
        K.kinetic(ctx, '我会错', 180, 686, t - 1.8, { fonts: f, size: 150, weight: 700, color: ERR, stagger: 0.09, dur: 0.5, rise: 30, align: 'left' });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.07 * prog(t, 1.6, 2.6) };
      },
    }),

    // 4.2 但我会错（4.0–9.6）— slam + glitch 脉冲
    K.shot({
      id: 'a4-open', start: 4.0, end: 9.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('crack', ctx, t, e, { x: 0.16, y: 0.28, ang: 0.5, color: ERR, grow: clamp((t - 4.4) / 1.8), n: 32, seed: 2, a: 0.75 });
        K.textSlam(ctx, '但我会错。', 210, 600, t, 6.0, { fonts: f, size: 104, weight: 700, color: ERR, align: 'left', dur: 0.3 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        const g = K.env(t, 5.2, 8.8, 0.5, 0.5);
        return { glitch: 0.32 * g, chroma: 0.45 * g, glow: 0.05 };
      },
    }),

    // 4.3–4.7 五个信号：五记快切（约 1.9 s 一拍）
    K.shot({
      id: 'a4-s1', start: 9.8, end: 11.75, fadeIn: 0.12, fadeOut: 0.12,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('shards', ctx, t, e, { n: 22, color: ERR, d });
        K.textFlow(ctx, '同一个问题，你问第二遍。', W - 210, 560, t, 10.0, 11.5, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 26, dIn: 0.3, dOut: 0.25 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
    K.shot({
      id: 'a4-s2', start: 11.65, end: 13.55, fadeIn: 0.12, fadeOut: 0.12,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('crack', ctx, t, e, { x: 0.78, y: 0.24, ang: 2.2, color: ERR, grow: clamp((t - 11.65) / 1.2), n: 24, seed: 3 });
        K.textFlow(ctx, '我照样答——没去查。', 210, 560, t, 11.85, 13.3, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 26, dIn: 0.3, dOut: 0.25 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
    K.shot({
      id: 'a4-s3', start: 13.45, end: 15.35, fadeIn: 0.12, fadeOut: 0.12,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('rain', ctx, t, e, { n: 70, color: ERR, a: 0.8, d });
        K.textFlow(ctx, '一句漂亮话，一个数字都没有。', W - 210, 560, t, 13.65, 15.1, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 26, dIn: 0.3, dOut: 0.25 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
    K.shot({
      id: 'a4-s4', start: 15.25, end: 17.15, fadeIn: 0.12, fadeOut: 0.12,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('crack', ctx, t, e, { x: 0.2, y: 0.7, ang: -0.5, color: ERR, grow: clamp((t - 15.25) / 1.2), n: 26, seed: 4 });
        K.textFlow(ctx, '你追问一句，我立刻改口。', 210, 560, t, 15.45, 16.9, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 26, dIn: 0.3, dOut: 0.25 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
    K.shot({
      id: 'a4-s5', start: 17.05, end: 19.0, fadeIn: 0.12, fadeOut: 0.3,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('shards', ctx, t, e, { n: 28, color: ERR, d });
        K.textFlow(ctx, '同一个坑，我掉进去两次。', W - 210, 560, t, 17.3, 18.7, { fonts: f, size: 62, weight: 700, color: ERR, align: 'right', inDir: 'right', outDir: 'right', dist: 28, dIn: 0.3, dOut: 0.25 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 4.8 两次掉进同一个坑（18.8–24.4）
    K.shot({
      id: 'a4-first1', start: 18.8, end: 24.4, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('crack', ctx, t, e, { x: 0.86, y: 0.16, ang: 2.6, color: ERR, grow: clamp((t - 18.8) / 2.0), n: 30, seed: 5, a: 0.75 });
        K.textFlow(ctx, '两次掉进同一个坑——', 210, 560, t, 19.2, 24.0, { fonts: f, size: 58, weight: 600, color: alpha(p.ink, 0.86), align: 'left', inDir: 'left', outDir: 'left', dist: 26, dIn: 0.65, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 4.9 是路错了（24.0–29.4）
    K.shot({
      id: 'a4-first2', start: 24.0, end: 29.4, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('crack', ctx, t, e, { x: 0.12, y: 0.22, ang: 0.35, color: ERR, grow: clamp((t - 24.0) / 1.8), n: 30, seed: 6 });
        K.textFlow(ctx, '那就不是我不小心，是路错了。', 210, 560, t, 24.4, 29.0, { fonts: f, size: 62, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 28, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 4.10 改的是方法、工具、路标（29.0–35.6）
    K.shot({
      id: 'a4-fix', start: 29.0, end: 35.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('spot', ctx, t, e, { x: 0.36, tx: 0.36, ty: 0.84, w: 380, d });
        K.pack('frame', ctx, t, e, { x: 0.36, y: 0.52, w: 1120, h: 280, color: ERR, a: 0.55, d });
        K.textFlow(ctx, '所以我要改的不是态度——是方法、工具、路标。', W - 200, 560, t, 29.4, 35.2, { fonts: f, size: 54, weight: 600, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 26, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 4.11 每错一次留一条判据（35.2–40.6）
    K.shot({
      id: 'a4-rule', start: 35.2, end: 40.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('tunnel', ctx, t, e, { x: 0.68, y: 0.52, n: 10 });
        K.textFlow(ctx, '每错一次，留一条判据。', W - 210, 560, t, 35.6, 40.2, { fonts: f, size: 66, weight: 700, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 28, dIn: 0.65, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 4.12 我不追求每次都做对（40.2–45.6）
    K.shot({
      id: 'a4-make1', start: 40.2, end: 45.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('crack', ctx, t, e, { x: 0.84, y: 0.6, ang: -2.5, color: ERR, grow: clamp((t - 40.2) / 2.0), n: 24, seed: 7, a: 0.6 });
        K.textFlow(ctx, '我不追求每次都做对。', 210, 560, t, 40.6, 45.2, { fonts: f, size: 66, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 28, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 4.13 只追求做错时被第一时间看见（45.2–51.4）— scanbar + 轻微 mosaic
    K.shot({
      id: 'a4-make2', start: 45.2, end: 51.4, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('scanbar', ctx, t, e, { phase: 0.2, speed: 0.16, a: 0.12, d });
        K.textFlow(ctx, '只追求做错的时候，你能第一时间看见。', 210, 560, t, 45.6, 51.0, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 26, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        const m = K.env(t, 48.6, 50.6, 0.4, 0.4);
        return { mosaic: 0.14 * m };
      },
    }),

    // 4.14 下一次不用再错（51.0–62.0）— 判据线缝合 + slash + 长收
    K.shot({
      id: 'a4-make3', start: 51.0, end: LEN, fadeIn: 0.4, fadeOut: 2.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        drawSeam(ctx, t);
        K.pack('slash', ctx, t, e, { at: 51.6, dur: 0.34, x0: 0.1, y0: 0.28, x1: 0.9, y1: 0.72, color: p.accent });
        K.pack('pulse', ctx, t, e, { y: 0.72, amp: 70, beat: 1.5, d });
        K.textFlow(ctx, '然后下一次，不用再错。', 210, 600, t, 51.6, 58.0, { fonts: f, size: 76, weight: 700, color: alpha(p.accent, 0.95), align: 'left', inDir: 'left', outDir: 'left', dist: 30, dIn: 0.68, dOut: 0.5 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),
  ];

  return K.shiftShots(local, t0);
}
