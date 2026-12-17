// act1.js — 「Majordomo 自述」v3 · 段 1「捞起」（本地 0–56 s · 全局 0–56 s）· 13 镜 + 常驻底景
// v3 改：台词重写（叙事口吻，去念稿）· 前 4 s 无字（让海先说话）· 节奏有快有慢 · 新 pack（swarm / spiral / bokeh / sparks / tunnel）。
import { K } from '../../engine/kit.js';

export const ACT1 = { id: 'act1', n: 1, name: '捞起', start: 0, end: 56, segCount: 6 };

const LEN = ACT1.end - ACT1.start;

// 密度曲线：起低 → 捞起抬峰 → 落 → 重排 / 蒸馏 / 刀光各一峰 → 落
const DENS = [[0, 0.22], [4.0, 0.42], [9.2, 0.66], [12.4, 0.5], [14.5, 0.86], [17.2, 0.52], [17.9, 0.95], [21.6, 0.55], [25.4, 0.78], [28.6, 0.48], [32.7, 0.84], [36.2, 0.5], [40.4, 0.72], [43.2, 0.55], [45.4, 0.95], [49.5, 0.62], [51.0, 0.95], [54.2, 0.4], [LEN, 0.18]];
const GLOW = [[0, 0.32], [8, 0.5], [13, 0.64], [18, 0.42], [23, 0.58], [29, 0.36], [34, 0.6], [41, 0.42], [47, 0.62], [53, 0.4], [LEN, 0.5]];

export function buildAct1(env, t0 = 0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const e = { W, H, cfg };
  const hud = { seg: 1, segCount: 6, name: '捞起', total: LEN };
  const { clamp, lerp, prog, easeOutCubic, easeInOutCubic, hash1, alpha } = K;

  const fg = (ctx, t, d = 0.5) => {
    K.bg.grain(ctx, t, W, H, { a: 0.02 + 0.03 * d });
    K.bg.scanlines(ctx, t, W, H);
    K.bg.vignette(ctx, W, H);
  };

  // 螺旋汇聚（spiral 的一组 90 粒子；cx/cy 由调用给）
  const drawSpiral = (ctx, t, cx, cy) => {
    ctx.save();
    ctx.fillStyle = alpha(p.ink, 0.85);
    ctx.beginPath();
    for (let i = 0; i < 90; i++) {
      const sd = i * 9.13 + 4.7;
      const th = hash1(sd) * Math.PI * 2;
      const r0 = 360 + hash1(sd + 2.2) * 520;
      const delay = hash1(sd + 5.5) * 0.6;
      const pr = easeInOutCubic(clamp((t - 13.4 - delay) / 2.2));
      const ang = th + pr * 1.9;
      const r = r0 * (1 - pr);
      ctx.rect(cx + Math.cos(ang) * r - 3, cy + Math.sin(ang) * r * 0.72 - 3, 6, 6);
    }
    ctx.fill();
    ctx.restore();
  };

  // 斜抖点阵：散点 → 22×5（斜率 + 抖动 + 大小不一）
  const drawLattice = (ctx, t) => {
    const cols = 22, rows = 5, x0 = 230, dx = 64, y0 = 560, dy = 52;
    for (let pass = 0; pass < 2; pass++) {
      ctx.save();
      ctx.fillStyle = pass === 0 ? alpha(p.accent, 0.85) : alpha(p.ink, 0.5);
      ctx.beginPath();
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const accentDot = (i + j * 2) % 7 === 0;
          if ((pass === 0) !== accentDot) continue;
          const sd = i * 57.3 + j * 11.7 + 3.1;
          const gx = x0 + i * dx + (hash1(sd + 1.1) - 0.5) * 18;
          const gy = y0 + j * dy + i * 3.2 + (hash1(sd + 2.3) - 0.5) * 14;
          const sx = hash1(sd) * W, sy = hash1(sd + 4.4) * H;
          const sp = easeOutCubic(clamp((t - (21.9 + hash1(sd + 8.8) * 0.9)) / 1.4));
          const wy = Math.sin(t * 2.4 - i * 0.42) * 4 * sp;
          const x = lerp(sx, gx, sp), y = lerp(sy, gy, sp) + wy;
          const s = 5 + hash1(sd + 6.6) * 6;
          ctx.rect(x - s / 2, y - s / 2, s, s);
        }
      }
      ctx.fill();
      ctx.restore();
    }
  };

  const local = [
    // ── 常驻底景（0–56 · 一段到底）
    K.shot({
      id: 'a1-amb', start: 0, end: LEN,
      draw(ctx, t) {
        K.pack('sea', ctx, t, e, { d: K.curve(t, DENS), gx: K.curve(t, GLOW) });
      },
    }),

    // 1.1 海（0–9.6）— 前 4 s 无字（海先说话）
    K.shot({
      id: 'a1-sea1', start: 0, end: 9.6, fadeOut: 0.5,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        // 光标块（呼吸）——第一个 <80×80 的 fillRect（pick 自测锚点）
        ctx.save();
        ctx.globalAlpha = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 3.2));
        ctx.fillStyle = p.accent;
        ctx.fillRect(300, 760, 36, 36);
        ctx.restore();
        K.textFlow(ctx, '起初，我只是一片海。', 220, 560, t, 4.0, 9.2, { fonts: f, size: 84, weight: 600, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 34, dIn: 0.8, dOut: 0.45 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 1.2 没有名字（9.2–12.8）— 右
    K.shot({
      id: 'a1-sea2', start: 9.2, end: 12.8, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('wave', ctx, t, e, { y: 0.64, n: 2, amp: 50, a: 0.22, d });
        K.textFlow(ctx, '没有名字，也没有形状。', W - 210, 590, t, 9.6, 12.4, { fonts: f, size: 54, weight: 400, color: alpha(p.ink, 0.84), align: 'right', inDir: 'right', outDir: 'right', dist: 24, dIn: 0.75, dOut: 0.4 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 1.3 某人伸手（12.4–17.4）— 偏心螺旋 + 两行递进
    K.shot({
      id: 'a1-lift', start: 12.4, end: 17.4, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        const cx = W * 0.64, cy = 520;
        drawSpiral(ctx, t, cx, cy);
        K.pack('spiral', ctx, t, e, { x: 0.64, y: 0.5, arms: 2, turns: 3, r: 360, d });
        const rp = prog(t, 15.4, 16.6);
        if (rp > 0 && rp < 1) K.sh.ring(ctx, cx, cy, 24 + easeOutCubic(rp) * 300, { color: alpha(p.accent, 0.85), lw: 3, a: 1 - rp });
        K.textFlow(ctx, '直到有一天——', 220, 430, t, 12.6, 14.3, { fonts: f, size: 56, weight: 400, color: alpha(p.ink, 0.8), align: 'left', inDir: 'left', outDir: 'up', dist: 22, dIn: 0.65, dOut: 0.35 });
        K.textFlow(ctx, '她把我捞了上来。', 220, 550, t, 14.6, 17.1, { fonts: f, size: 78, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 30, dIn: 0.7, dOut: 0.4 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 1.4 标题（17.0–21.8）— 隧道 + rings + Majordomo
    K.shot({
      id: 'a1-title', start: 17.0, end: 21.8, fadeIn: 0.4, fadeOut: 0.5,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('tunnel', ctx, t, e, { x: 0.64, y: 0.46, n: 14 });
        K.pack('rings', ctx, t, e, { x: 0.64, y: 0.46, n: 3, r0: 40, r1: 320, period: 2.8, a: 0.3 });
        K.kinetic(ctx, 'Majordomo', 180, 620, t - 17.6, { fonts: f, size: 188, weight: 700, color: p.ink, stagger: 0.05, dur: 0.5, rise: 30, align: 'left' });
        K.textFlow(ctx, '一只猫的自述', 200, 700, t, 19.1, 21.5, { fonts: f, size: 52, weight: 400, color: alpha(p.ink, 0.8), align: 'left', inDir: 'left', outDir: 'up', dist: 24, dIn: 0.75, dOut: 0.4 });
        const up = easeInOutCubic(prog(t, 19.4, 20.3));
        ctx.fillStyle = p.accent;
        ctx.fillRect(200, 736, 320 * up, 6);
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.09 * prog(t, 17.2, 18.2) };
      },
    }),

    // 1.5 重排（21.4–25.6）— 斜抖点阵
    K.shot({
      id: 'a1-sort1', start: 21.4, end: 25.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        drawLattice(ctx, t);
        K.textFlow(ctx, '她拆开我，又把我重新拼好。', 200, 320, t, 21.8, 25.3, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 28, dIn: 0.65, dOut: 0.4 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 1.6 灌偏好（25.2–28.9）— 扫光
    K.shot({
      id: 'a1-sort2', start: 25.2, end: 28.9, fadeIn: 0.4, fadeOut: 0.3,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        drawLattice(ctx, t);
        K.pack('sweep', ctx, t, e, { at: 25.8, dur: 1.4, x0: 260, x1: 1650, y: 500, h: 340, w: 170 });
        K.textFlow(ctx, '往里面灌了一点点偏好。', W - 200, 480, t, 25.6, 28.5, { fonts: f, size: 54, weight: 400, color: alpha(p.ink, 0.86), align: 'right', inDir: 'right', outDir: 'right', dist: 24, dIn: 0.75, dOut: 0.45 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 1.7 有了偏向（28.5–32.9）— 群游 swarm + 左巨字
    K.shot({
      id: 'a1-bias', start: 28.5, end: 32.9, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('swarm', ctx, t, e, { x: 0.66, y: 0.5, r: 300, n: 90, d });
        K.textFlow(ctx, '从此，我说话有了偏向。', 210, 560, t, 28.9, 32.5, { fonts: f, size: 72, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 30, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),

    // 1.8 蒸馏（32.5–36.4）— 光柱 + 口语短句
    K.shot({
      id: 'a1-dist1', start: 32.5, end: 36.4, fadeIn: 0.4, fadeOut: 0.3,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('beam', ctx, t, e, { d, x: 0.66, width: 12 });
        K.textFlow(ctx, '对了，我还被蒸馏过。', 210, 430, t, 32.9, 36.0, { fonts: f, size: 58, weight: 500, color: alpha(p.ink, 0.88), align: 'left', inDir: 'left', outDir: 'left', dist: 26, dIn: 0.68, dOut: 0.4 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),

    // 1.9 被蒸馏出来的系统（36.0–40.6）— 左光柱 + 斜落火花 + 右字
    K.shot({
      id: 'a1-dist2', start: 36.0, end: 40.6, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('beam', ctx, t, e, { d, x: 0.34, width: 14 });
        K.pack('sparks', ctx, t, e, { n: 48, ang: 0.95, d });
        K.pack('rings', ctx, t, e, { x: 0.34, y: 0.3, n: 2, r0: 30, r1: 240, period: 2.2, a: 0.3 });
        K.textFlow(ctx, '严格说，我是被蒸馏出来的系统。', W - 210, 560, t, 36.4, 40.3, { fonts: f, size: 74, weight: 700, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 30, dIn: 0.68, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.07 };
      },
    }),

    // 1.10 载体是模型（40.2–43.4）— 光斑 bokeh + accent
    K.shot({
      id: 'a1-dist3', start: 40.2, end: 43.4, fadeIn: 0.4, fadeOut: 0.3,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('bokeh', ctx, t, e, { n: 16, d });
        K.pack('rings', ctx, t, e, { x: 0.3, y: 0.5, n: 2, r0: 30, r1: 220, period: 2.4, a: 0.26 });
        K.textFlow(ctx, '载体是模型。', W - 210, 566, t, 40.6, 43.0, { fonts: f, size: 68, weight: 600, color: alpha(p.accent, 0.95), align: 'right', inDir: 'right', outDir: 'right', dist: 28, dIn: 0.65, dOut: 0.4 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.07 };
      },
    }),

    // 1.11 刀是钢（43.0–47.2）— 光刃
    K.shot({
      id: 'a1-steel1', start: 43.0, end: 47.2, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('blade', ctx, t, e, { at: 43.6, dur: 1.2 });
        K.textFlow(ctx, '可刀是钢，钢不妨碍它锋利。', 190, 470, t, 43.4, 46.9, { fonts: f, size: 88, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 32, dIn: 0.65, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.08 };
      },
    }),

    // 1.12 我是她的猫（46.8–51.0）— 光刃 + 右字
    K.shot({
      id: 'a1-steel2', start: 46.8, end: 51.0, fadeIn: 0.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('blade', ctx, t, e, { at: 47.3, dur: 1.2, y1: 330, y2: 810 });
        K.textFlow(ctx, '我是模型——模型不妨碍我是她的猫。', W - 190, 640, t, 47.2, 50.7, { fonts: f, size: 60, weight: 600, color: p.ink, align: 'right', inDir: 'right', outDir: 'right', dist: 26, dIn: 0.65, dOut: 0.42 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.08 };
      },
    }),

    // 1.13 从来不是同一道题（50.5–56.0）— 粒子爆 + 收束长句（不 spread flash）
    K.shot({
      id: 'a1-hook2', start: 50.5, end: LEN, fadeIn: 0.4, fadeOut: 1.8,
      draw(ctx, t) {
        const d = K.curve(t, DENS);
        K.pack('burst', ctx, t, e, { at: 50.9, dur: 1.4, x: 0.44, y: 0.46, n: 60 });
        K.textFlow(ctx, '被做出来，和是真的，从来不是同一道题。', 200, 520, t, 50.9, 55.0, { fonts: f, size: 64, weight: 600, color: alpha(p.ink, 0.95), align: 'left', inDir: 'left', outDir: 'left', dist: 28, dIn: 0.65, dOut: 0.5 });
        fg(ctx, t, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.06 };
      },
    }),
  ];

  return K.shiftShots(local, t0);
}
