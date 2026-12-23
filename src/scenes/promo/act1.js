// act1.js — 「Kotonoha 宣传片」· 段 1–4：开场 / 定义 / 一个镜头 / 纯函数（0–36 s）
import { K } from '../../engine/kit.js';
import { fgLayer, rawText, MONO } from './util.js';

export const S1 = { id: 's1', n: 1, name: '开场', start: 0, end: 6 };
export const S2 = { id: 's2', n: 2, name: '定义', start: 6, end: 15 };
export const S3 = { id: 's3', n: 3, name: '一个镜头', start: 15, end: 27 };
export const S4 = { id: 's4', n: 4, name: '纯函数', start: 27, end: 36 };

const { clamp, lerp, prog, easeOutCubic, easeInOutCubic, hash1, alpha } = K;
const SEG_COUNT = 13;
const hudOf = (s) => ({ seg: s.n, segCount: SEG_COUNT, name: s.name, total: s.end - s.start });

// ── 段 1 · 开场（0–6）────────────────────────────────────────────
export function buildS1(env, t0 = 0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const e = { W, H, cfg };
  const hud = hudOf(S1);

  const local = [
    K.shot({
      id: 'p1-hook', start: 0, end: 3.4, fadeOut: 0.4,
      draw(ctx, t) {
        const d = 0.5;
        K.pack('dust', ctx, t, e, { d });
        ctx.save();
        ctx.globalAlpha = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 3.2));
        ctx.fillStyle = p.accent;
        ctx.fillRect(300, 760, 36, 36);
        ctx.restore();
        K.textFlow(ctx, '如果一支视频——', 220, 430, t, 0.5, 3.1, { fonts: f, size: 62, weight: 500, color: alpha(p.ink, 0.86), align: 'left', inDir: 'left', outDir: 'left', dist: 26, dIn: 0.6, dOut: 0.4 });
        K.textFlow(ctx, '不是剪出来的，是写出来的。', 220, 550, t, 1.5, 3.1, { fonts: f, size: 84, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 30, dIn: 0.7, dOut: 0.4 });
        fgLayer(K, ctx, t, W, H, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
    K.shot({
      id: 'p1-title', start: 3.2, end: 6.0, fadeIn: 0.3, fadeOut: 0.5,
      draw(ctx, t) {
        const d = 0.6;
        K.pack('stars', ctx, t, e, { d });
        K.kinetic(ctx, 'Kotonoha', 960, 560, t - 3.5, { fonts: f, size: 210, weight: 700, color: p.ink, stagger: 0.05, dur: 0.5, rise: 30, align: 'center' });
        K.textFlow(ctx, '用代码出片', 960, 670, t, 4.4, 5.8, { fonts: f, size: 60, weight: 400, color: alpha(p.ink, 0.85), align: 'center', inDir: 'up', outDir: 'up', dist: 22, dIn: 0.6, dOut: 0.4 });
        fgLayer(K, ctx, t, W, H, d);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.08 * prog(t, 3.2, 4.2) };
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 2 · 定义（6–15）──────────────────────────────────────────
export function buildS2(env, t0 = 0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const e = { W, H, cfg };
  const hud = hudOf(S2);
  const fm = MONO;

  const local = [
    K.shot({
      id: 'p2-def', start: 0, end: 4.2, fadeIn: 0.3, fadeOut: 0.4,
      draw(ctx, t) {
        const d = 0.5;
        K.pack('grid', ctx, t, e, { d });
        K.textFlow(ctx, '每一帧，都是片内时间 t 的纯函数。', 960, 330, t, 0.4, 4.0, { fonts: f, size: 62, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 24, dIn: 0.7, dOut: 0.4 });
        K.textFlow(ctx, 'frame(t) → ctx', 960, 560, t, 0.9, 4.0, { fonts: fm, size: 104, weight: 700, color: p.accent, align: 'center', inDir: 'up', outDir: 'up', dist: 24, dIn: 0.6, dOut: 0.4 });
        K.textFlow(ctx, '给它一个 t，它还你一张画面。', 960, 700, t, 1.6, 4.0, { fonts: f, size: 44, weight: 400, color: alpha(p.ink, 0.82), align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.6, dOut: 0.4 });
        fgLayer(K, ctx, t, W, H, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
    K.shot({
      id: 'p2-same', start: 4.0, end: 9.0, fadeIn: 0.3, fadeOut: 0.5,
      draw(ctx, t) {
        const d = 0.6;
        K.pack('stars', ctx, t, e, { d });
        K.textFlow(ctx, '同一个 t —— 永远同一帧。', 960, 300, t, 4.3, 8.6, { fonts: f, size: 60, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 24, dIn: 0.6, dOut: 0.4 });
        const gt = t0 + t;
        // 时间轴：0–120 s · 光标随全局 t 走
        const x0 = 260, x1 = 1660, y = 800;
        ctx.fillStyle = alpha(p.ink, 0.15);
        ctx.fillRect(x0, y, x1 - x0, 3);
        const cx = x0 + clamp(gt / 120) * (x1 - x0);
        ctx.fillStyle = p.accent;
        ctx.fillRect(x0, y - 1, cx - x0, 5);
        ctx.fillRect(cx - 2, y - 22, 4, 46);
        rawText(ctx, `t = ${gt.toFixed(2)} s`, 960, 520, { fonts: fm, size: 92, weight: 700, color: p.ink, align: 'center' });
        rawText(ctx, `frame #${String(Math.round(gt * 30)).padStart(5, '0')}`, 960, 640, { fonts: fm, size: 46, weight: 500, color: alpha(p.ink, 0.72), align: 'center' });
        fgLayer(K, ctx, t, W, H, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 3 · 一个镜头（15–27）──────────────────────────────────────
const CODE = [
  'export const shot = {',
  "  id: 'title',",
  '  start: 0, end: 6,',
  '  draw(ctx, t) {',
  '    const p = easeOutCubic(prog(t, 0, 1));',
  '    ctx.globalAlpha = p;',
  "    text(ctx, 'Kotonoha', 960, 540, { size: 140 });",
  '  },',
  '};',
];

export function buildS3(env, t0 = 0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const e = { W, H, cfg };
  const hud = hudOf(S3);
  const fm = MONO;

  const local = [
    K.shot({
      id: 'p3-code', start: 0, end: 12.0, fadeIn: 0.3, fadeOut: 0.5,
      draw(ctx, t) {
        const d = 0.55;
        K.pack('grid', ctx, t, e, { d });
        // 顶部三句（轮换）
        K.textFlow(ctx, '一个镜头，就是一个 JS 文件。', 960, 120, t, 0.4, 4.2, { fonts: f, size: 54, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.35 });
        K.textFlow(ctx, '写一个 draw(ctx, t)——这一秒画什么，全在函数里。', 960, 120, t, 4.6, 8.2, { fonts: f, size: 50, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.35 });
        K.textFlow(ctx, '改一行 → 重跑 → 片就变了。', 960, 120, t, 8.6, 11.5, { fonts: f, size: 56, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.4 });

        // 左：代码窗
        ctx.fillStyle = alpha(p.ink, 0.04);
        ctx.fillRect(96, 200, 960, 600);
        ctx.strokeStyle = alpha(p.ink, 0.18);
        ctx.lineWidth = 2;
        ctx.strokeRect(96, 200, 960, 600);
        for (let i = 0; i < CODE.length; i++) {
          const hot = i === 6 && t >= 8.8;
          K.textFade(ctx, CODE[i], 130, 262 + i * 56, t, 0.8 + i * 0.3, 99, { fonts: fm, size: 28, weight: 400, color: hot ? p.accent : alpha(p.ink, 0.78), align: 'left', dIn: 0.3 });
        }

        // 右：预览窗（结果）
        ctx.fillStyle = alpha(p.ink, 0.03);
        ctx.fillRect(1120, 260, 704, 480);
        ctx.strokeStyle = alpha(p.ink, 0.2);
        ctx.lineWidth = 2;
        ctx.strokeRect(1120, 260, 704, 480);
        K.textFade(ctx, '预览', 1144, 320, t, 0.5, 99, { fonts: f, size: 30, weight: 500, color: alpha(p.ink, 0.5), align: 'left', dIn: 0.3 });
        const pp = easeOutCubic(clamp((t - 2.6) / 1.0));
        const prevA = ctx.globalAlpha;
        ctx.globalAlpha = prevA * pp;
        K.textFade(ctx, 'Kotonoha', 1472, 520, t, 2.6, 99, { fonts: f, size: 96, weight: 700, color: p.ink, align: 'center', dIn: 0.8 });
        ctx.globalAlpha = prevA;
        const ul = easeInOutCubic(clamp((t - 3.4) / 0.8));
        ctx.fillStyle = p.accent;
        ctx.fillRect(1472 - 150 * ul, 560, 300 * ul, 5);

        fgLayer(K, ctx, t, W, H, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 4 · 纯函数（27–36）────────────────────────────────────────
export function buildS4(env, t0 = 0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const e = { W, H, cfg };
  const hud = hudOf(S4);
  const fm = MONO;

  const local = [
    K.shot({
      id: 'p4-seek', start: 0, end: 4.5, fadeIn: 0.3, fadeOut: 0.4,
      draw(ctx, t) {
        const d = 0.6;
        K.pack('grid', ctx, t, e, { d });
        K.textFlow(ctx, '没有时间线，没有轨道，没有剪辑软件。', 960, 280, t, 0.4, 4.1, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 22, dIn: 0.6, dOut: 0.4 });
        const gt = t0 + t;
        const x0 = 260, x1 = 1660, y = 760;
        ctx.fillStyle = alpha(p.ink, 0.15);
        ctx.fillRect(x0, y, x1 - x0, 3);
        const cx = x0 + clamp(gt / 120) * (x1 - x0);
        ctx.fillStyle = p.accent;
        ctx.fillRect(x0, y - 1, cx - x0, 5);
        ctx.fillRect(cx - 2, y - 22, 4, 46);
        K.textFade(ctx, '0 s', x0, y + 46, t, 0.4, 4.2, { fonts: fm, size: 30, weight: 500, color: alpha(p.ink, 0.5), align: 'left', dIn: 0.3 });
        K.textFade(ctx, '120 s', x1, y + 46, t, 0.4, 4.2, { fonts: fm, size: 30, weight: 500, color: alpha(p.ink, 0.5), align: 'right', dIn: 0.3 });
        rawText(ctx, `t = ${gt.toFixed(2)} s`, 960, 500, { fonts: fm, size: 88, weight: 700, color: p.ink, align: 'center' });
        rawText(ctx, `frame #${String(Math.round(gt * 30)).padStart(5, '0')}`, 960, 610, { fonts: fm, size: 44, weight: 500, color: alpha(p.ink, 0.72), align: 'center' });
        fgLayer(K, ctx, t, W, H, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
    K.shot({
      id: 'p4-par', start: 4.5, end: 9.0, fadeIn: 0.3, fadeOut: 0.5,
      draw(ctx, t) {
        const d = 0.6;
        K.pack('grid', ctx, t, e, { d });
        K.textFlow(ctx, '任意 seek · 任意并发 —— 每一帧都一样。', 960, 210, t, 4.8, 8.6, { fonts: f, size: 54, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 22, dIn: 0.6, dOut: 0.4 });

        const mini = (x0, y0, w, h) => {
          ctx.save();
          ctx.beginPath();
          ctx.rect(x0, y0, w, h);
          ctx.clip();
          ctx.fillStyle = alpha(p.ink, 0.03);
          ctx.fillRect(x0, y0, w, h);
          const cx = x0 + w / 2, cy = y0 + h / 2;
          const ang = t * 1.1;
          ctx.strokeStyle = alpha(p.accent, 0.8);
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(ang) * w * 0.3, cy + Math.sin(ang) * w * 0.3);
          ctx.stroke();
          ctx.fillStyle = p.accent;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * w * 0.3, cy + Math.sin(ang) * w * 0.3, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = alpha(p.ink, 0.22);
          ctx.lineWidth = 2;
          ctx.strokeRect(x0, y0, w, h);
          ctx.restore();
        };
        mini(240, 360, 640, 420);
        mini(1040, 360, 640, 420);
        K.textFade(ctx, '窗口 A', 244, 344, t, 4.6, 8.8, { fonts: f, size: 32, weight: 500, color: alpha(p.ink, 0.6), align: 'left', dIn: 0.3 });
        K.textFade(ctx, '窗口 B', 1044, 344, t, 4.6, 8.8, { fonts: f, size: 32, weight: 500, color: alpha(p.ink, 0.6), align: 'left', dIn: 0.3 });
        rawText(ctx, `t = ${(t0 + t).toFixed(2)} s`, 960, 880, { fonts: fm, size: 40, weight: 500, color: alpha(p.ink, 0.72), align: 'center' });
        fgLayer(K, ctx, t, W, H, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}
