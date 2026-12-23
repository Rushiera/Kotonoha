// act3.js — 「Kotonoha 宣传片」v2 · 段 6–8：两条路 / 字 / 转场（56–82 s）
import { K } from '../../engine/kit.js';
import { threePack } from '../../engine/three-packs.js';
import { chrome, rawText, MONO } from './util.js';

export const S6 = { id: 's6', n: 6, name: '两条路', start: 56, end: 66 };
export const S7 = { id: 's7', n: 7, name: '字', start: 66, end: 74 };
export const S8 = { id: 's8', n: 8, name: '转场', start: 74, end: 82 };

const { clamp, lerp, prog, easeOutCubic, easeInOutCubic, hash1, alpha } = K;

// ── 段 6 · 两条路（56–66）────────────────────────────────────────
export function buildS6(env, t0 = 56) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const tun = threePack('tunnel', { W, H, cfg });
  const sta = threePack('stars', { W, H, cfg });
  const grd = threePack('grid', { W, H, cfg });

  // 左半 2D · 右半 3D（3D 层缩到半屏：translate + scale 0.5）
  const split = (ctx, t, draw2d, draw3d) => {
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W / 2, H); ctx.clip();
    draw2d();
    ctx.restore();
    ctx.save();
    ctx.beginPath(); ctx.rect(W / 2, 0, W / 2, H); ctx.clip();
    ctx.translate(W / 2, 0);
    ctx.scale(0.5, 0.5);
    draw3d();
    ctx.restore();
    ctx.save();
    ctx.fillStyle = alpha(p.ink, 0.45);
    ctx.fillRect(W / 2 - 1.5, 0, 3, H);
    ctx.restore();
  };

  const tag = (ctx, t, a, b) => {
    K.textFade(ctx, '2D', W / 4, 830, t, a, b, { fonts: fm, size: 56, weight: 700, color: p.accent, align: 'center', dIn: 0.3, dOut: 0.25 });
    K.textFade(ctx, '3D', (W * 3) / 4, 830, t, a, b, { fonts: fm, size: 56, weight: 700, color: p.accent, align: 'center', dIn: 0.3, dOut: 0.25 });
  };

  const local = [
    K.shot({
      id: 'p6-tunnel', start: 0, end: 3.4, fadeIn: 0.3, fadeOut: 0.3,
      draw(ctx, t) {
        const gt = t0 + t;
        split(ctx, t,
          () => K.pack('tunnel', ctx, t, e, { x: 0.25, y: 0.5 }),
          () => tun(ctx, t, { d: 0.8 }));
        tag(ctx, t, 0.2, 3.2);
        K.textFlow(ctx, '同一个效果，两条路。', W / 2, 170, t, 0.4, 3.2, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.5, dOut: 0.3 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p6-stars', start: 3.4, end: 6.7, fadeIn: 0.3, fadeOut: 0.3,
      draw(ctx, t) {
        const gt = t0 + t;
        split(ctx, t,
          () => K.pack('stars', ctx, t, e, { d: 0.8 }),
          () => sta(ctx, t, { d: 0.8 }));
        tag(ctx, t, 3.6, 6.6);
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p6-grid', start: 6.7, end: 10.0, fadeIn: 0.3, fadeOut: 0.4,
      draw(ctx, t) {
        const gt = t0 + t;
        split(ctx, t,
          () => K.pack('grid', ctx, t, e, { d: 0.8 }),
          () => grd(ctx, t, { d: 0.8 }));
        tag(ctx, t, 6.9, 9.8);
        K.textFlow(ctx, '同名 · 同帧 · 两条路。', W / 2, 170, t, 7.1, 9.8, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.5, dOut: 0.3 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 7 · 字（66–74）───────────────────────────────────────────
export function buildS7(env, t0 = 66) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const local = [
    K.shot({
      id: 'p7-slam', start: 0, end: 2.0, fadeIn: 0.2, fadeOut: 0.2,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('rings', ctx, t, e, { x: 0.5, y: 0.5, a: 0.22 });
        rawText(ctx, 'textSlam', 960, 250, { fonts: fm, size: 40, weight: 600, color: alpha(p.accent, 0.85) });
        K.textSlam(ctx, '写', 960, 620, t, 0.45, { fonts: f, size: 300, weight: 700, color: p.ink, align: 'center' });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p7-wipe', start: 2.0, end: 4.0, fadeIn: 0.2, fadeOut: 0.2,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('stripes', ctx, t, e, {});
        rawText(ctx, 'textWipe', 960, 250, { fonts: fm, size: 40, weight: 600, color: alpha(p.accent, 0.85) });
        K.textWipe(ctx, '一句一句，写出来', 960, 500, t, 2.35, 0.55, { fonts: f, size: 92, weight: 700, color: p.ink, align: 'center', dir: 'ltr' });
        K.textWipe(ctx, '再从右回来', 960, 640, t, 2.9, 0.5, { fonts: f, size: 60, weight: 600, color: alpha(p.ink, 0.75), align: 'center', dir: 'rtl' });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p7-kinetic', start: 4.0, end: 6.0, fadeIn: 0.2, fadeOut: 0.5,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('dust', ctx, t, e, { d: 0.6 });
        rawText(ctx, 'kinetic', 960, 250, { fonts: fm, size: 40, weight: 600, color: alpha(p.accent, 0.85) });
        K.kinetic(ctx, '一字 一字', 960, 560, t - 4.4, { fonts: f, size: 130, weight: 700, color: p.ink, stagger: 0.075, dur: 0.5, rise: 30, align: 'center' });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p7-flow', start: 5.5, end: 8.0, fadeIn: 0.5, fadeOut: 0.25,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('wave', ctx, t, e, { y: 0.7, n: 2, amp: 34, a: 0.2, d: 0.6 });
        rawText(ctx, 'textFlow', 960, 250, { fonts: fm, size: 40, weight: 600, color: alpha(p.accent, 0.85) });
        K.textFlow(ctx, '进来。', 960, 510, t, 6.35, 7.0, { fonts: f, size: 110, weight: 700, color: p.ink, align: 'center', inDir: 'down', outDir: 'up', dist: 40, dIn: 0.35, dOut: 0.25 });
        K.textFlow(ctx, '出去。', 960, 640, t, 7.0, 7.95, { fonts: f, size: 110, weight: 700, color: p.accent, align: 'center', inDir: 'down', outDir: 'up', dist: 40, dIn: 0.35, dOut: 0.25 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 8 · 转场（74–82）─────────────────────────────────────────
export function buildS8(env, t0 = 74) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const wipeShot = (id, a, b, word, dir) => K.shot({
    id, start: a, end: b,
    wipeIn: { dur: 0.45, dir },
    draw(ctx, t) {
      const gt = t0 + t;
      K.pack('grid', ctx, t, e, { d: 0.55 });
      rawText(ctx, dir, 960, 240, { fonts: fm, size: 44, weight: 600, color: alpha(p.accent, 0.85) });
      K.textFade(ctx, word, 960, 560, t, a + 0.05, b, { fonts: f, size: 150, weight: 700, color: p.ink, align: 'center', dIn: 0.3, dOut: 0.3 });
      chrome(ctx, gt, cfg, W, H);
    },
  });

  const seq = [
    ['flash', 0.45, 0.10],
    ['glow', 1.13, 0.10],
    ['chroma', 1.81, 0.7],
    ['glitch', 2.49, 0.75],
    ['dim', 3.17, 0.5],
    ['mosaic', 3.85, 0.8],
    ['invert', 4.45, 0.55],
  ];
  const bump = (t, c, half, rise) => {
    const dd = Math.abs(t - c);
    if (dd >= half) return 0;
    if (dd <= half - rise) return 1;
    return (half - dd) / rise;
  };

  const local = [
    wipeShot('p8-w1', 0, 1.4, '一帧', 'ltr'),
    wipeShot('p8-w2', 1.4, 2.8, '下一帧', 'iris'),
    wipeShot('p8-w3', 2.8, 4.2, '再一帧', 'diag'),
    K.shot({
      id: 'p8-fx', start: 4.2, end: 8.0, fadeIn: 0.3, fadeOut: 0.4,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('grid', ctx, t, e, { d: 0.5 });
        rawText(ctx, '帧末 fx · 7', 960, 140, { fonts: fm, size: 40, weight: 600, color: alpha(p.accent, 0.85) });
        K.textFade(ctx, 'Kotonoha', 960, 560, t, 4.2, 7.8, { fonts: f, size: 130, weight: 700, color: alpha(p.ink, 0.92), align: 'center', dIn: 0.3, dOut: 0.3 });
        for (const [name, c] of seq) {
          const bb = bump(t - 4.2, c, 0.42, 0.28);
          if (bb > 0) rawText(ctx, name, 960, 800, { fonts: fm, size: 56, weight: 700, color: alpha(p.accent, 0.35 + 0.65 * bb) });
        }
        chrome(ctx, gt, cfg, W, H);
        const out = {};
        for (const [name, c, peak] of seq) out[name] = peak * bump(t - 4.2, c, 0.42, 0.28);
        return out;
      },
    }),
  ];
  return K.shiftShots(local, t0);
}
