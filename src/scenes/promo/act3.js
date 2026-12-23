// act3.js — 「Kotonoha 宣传片」v2.2 · 段 7–10：词 / 两条路 / 字 / 转场（43–74 s）
import { K } from '../../engine/kit.js';
import { threePack } from '../../engine/three-packs.js';
import { chrome, rawText, MONO } from './util.js';

export const S7 = { id: 's7', n: 7, name: '词', start: 43, end: 57 };
export const S8 = { id: 's8', n: 8, name: '两条路', start: 57, end: 63 };
export const S9 = { id: 's9', n: 9, name: '字', start: 63, end: 68 };
export const S10 = { id: 's10', n: 10, name: '转场', start: 68, end: 74 };

const { clamp, alpha } = K;

// ── 段 7 · 词（43–57 · 8 词 × 1.75 s）──────────────────────────────
// 一个词 = 一个 pack（本身就是一组子元素）；一镜 = 主 pack 再叠一个副 pack。
export function buildS7(env, t0 = 43) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const defs = [
    ['eclipse', 'stars', (ctx, t) => { K.pack('eclipse', ctx, t, e, { x: 0.66, y: 0.5 }); K.pack('stars', ctx, t, e, { d: 0.55 }); }],
    ['helix', 'dust', (ctx, t) => { K.pack('helix', ctx, t, e, { x: 0.66, y: 0.5 }); K.pack('dust', ctx, t, e, { d: 0.7 }); }],
    ['lissajous', 'grid', (ctx, t) => { K.pack('lissajous', ctx, t, e, { x: 0.66, y: 0.5 }); K.pack('grid', ctx, t, e, { d: 0.5 }); }],
    ['radar', 'rings', (ctx, t) => { K.pack('radar', ctx, t, e, { x: 0.66, y: 0.5 }); K.pack('rings', ctx, t, e, { x: 0.66, y: 0.5, n: 3, r0: 80, r1: 520, a: 0.25 }); }],
    ['pulsar', 'vortex', (ctx, t) => { K.pack('pulsar', ctx, t, e, { x: 0.66, y: 0.5 }); K.pack('vortex', ctx, t, e, { x: 0.66, y: 0.5 }); }],
    ['magnet', 'sparks', (ctx, t) => { K.pack('magnet', ctx, t, e, { x: 0.66, y: 0.5 }); K.pack('sparks', ctx, t, e, { d: 0.8 }); }],
    ['tunnel', 'swarm', (ctx, t) => { K.pack('tunnel', ctx, t, e, { x: 0.66, y: 0.5 }); K.pack('swarm', ctx, t, e, { x: 0.66, y: 0.5, r: 240 }); }],
    ['packet', 'columns', (ctx, t) => { K.pack('packet', ctx, t, e, { y: 0.5 }); K.pack('columns', ctx, t, e, { x: 0.08, base: 0.92, n: 24, bw: 18, gap: 16, h: 200 }); }],
  ];

  const W_T = 1.75;
  const local = defs.map(([word, sub, drawPacks], i) => K.shot({
    id: `p7-${word}`, start: i * W_T, end: (i + 1) * W_T, fadeIn: 0.22, fadeOut: 0.2, fadeEase: 'linear',
    draw(ctx, t) {
      const gt = t0 + t;
      const a = i * W_T, b = (i + 1) * W_T;
      drawPacks(ctx, t);
      K.textFade(ctx, word, 110, 600, t, a + 0.1, b - 0.06, { fonts: fm, size: 140, weight: 700, color: p.ink, align: 'left', dIn: 0.2, dOut: 0.16 });
      K.textFade(ctx, `${word} + ${sub}`, 110, 664, t, a + 0.2, b - 0.06, { fonts: fm, size: 30, weight: 500, color: alpha(p.accent, 0.85), align: 'left', dIn: 0.2, dOut: 0.16 });
      rawText(ctx, `${String(i + 1).padStart(2, '0')} / 08`, 104, 113, { fonts: fm, size: 28, weight: 600, color: alpha(p.ink, 0.5), align: 'left' });
      rawText(ctx, 'pack', 104, 724, { fonts: fm, size: 28, weight: 500, color: alpha(p.ink, 0.4), align: 'left' });
      if (i === defs.length - 1) {
        K.textFlow(ctx, '71 个词。八域。还能叠。', W / 2, 170, t, a + 0.25, b - 0.08, { fonts: f, size: 46, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 16, dIn: 0.3, dOut: 0.2 });
      }
      chrome(ctx, gt, cfg, W, H);
    },
  }));
  return K.shiftShots(local, t0);
}

// ── 段 8 · 两条路（57–63）─────────────────────────────────────────
export function buildS8(env, t0 = 57) {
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
    ctx.beginPath();
    ctx.rect(0, 0, W / 2, H);
    ctx.clip();
    draw2d();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(W / 2, 0, W / 2, H);
    ctx.clip();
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
      id: 'p8-tunnel', start: 0, end: 2.0, fadeIn: 0.25, fadeOut: 0.25,
      draw(ctx, t) {
        const gt = t0 + t;
        split(ctx, t,
          () => K.pack('tunnel', ctx, t, e, { x: 0.25, y: 0.5 }),
          () => tun(ctx, t, { d: 0.8 }));
        tag(ctx, t, 0.15, 1.9);
        K.textFlow(ctx, '一个效果，两条路。', W / 2, 170, t, 0.3, 1.85, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.45, dOut: 0.25 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p8-stars', start: 2.0, end: 4.0, fadeIn: 0.25, fadeOut: 0.25,
      draw(ctx, t) {
        const gt = t0 + t;
        split(ctx, t,
          () => K.pack('stars', ctx, t, e, { d: 0.8 }),
          () => sta(ctx, t, { d: 0.8 }));
        tag(ctx, t, 2.15, 3.9);
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p8-grid', start: 4.0, end: 6.0, fadeIn: 0.25, fadeOut: 0.35,
      draw(ctx, t) {
        const gt = t0 + t;
        split(ctx, t,
          () => K.pack('grid', ctx, t, e, { d: 0.8 }),
          () => grd(ctx, t, { d: 0.8 }));
        tag(ctx, t, 4.15, 5.9);
        K.textFlow(ctx, '同名。同帧。', W / 2, 170, t, 4.3, 5.85, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.45, dOut: 0.25 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 9 · 字（63–68 · 四种字效，无标签）──────────────────────────
export function buildS9(env, t0 = 63) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const e = { W, H, cfg };

  const local = [
    K.shot({
      id: 'p9-slam', start: 0, end: 1.25, fadeIn: 0.12, fadeOut: 0.12,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('rings', ctx, t, e, { x: 0.5, y: 0.5, a: 0.22 });
        K.textSlam(ctx, '写', 960, 620, t, 0.18, { fonts: f, size: 300, weight: 700, color: p.ink, align: 'center' });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p9-wipe', start: 1.25, end: 2.5, fadeIn: 0.12, fadeOut: 0.12,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('stripes', ctx, t, e, {});
        K.textWipe(ctx, '一句，一句，写出来', 960, 540, t, 1.4, 0.42, { fonts: f, size: 92, weight: 700, color: p.ink, align: 'center', dir: 'ltr' });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p9-kinetic', start: 2.5, end: 3.75, fadeIn: 0.12, fadeOut: 0.12,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('dust', ctx, t, e, { d: 0.6 });
        K.kinetic(ctx, '一字 一字', 960, 560, t - 2.62, { fonts: f, size: 130, weight: 700, color: p.ink, stagger: 0.075, dur: 0.5, rise: 30, align: 'center' });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p9-flow', start: 3.75, end: 5.0, fadeIn: 0.12, fadeOut: 0.12,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('wave', ctx, t, e, { y: 0.7, n: 2, amp: 34, a: 0.2, d: 0.6 });
        K.textFlow(ctx, '进来。', 960, 510, t, 3.86, 4.42, { fonts: f, size: 104, weight: 700, color: p.ink, align: 'center', inDir: 'down', outDir: 'up', dist: 40, dIn: 0.3, dOut: 0.2 });
        K.textFlow(ctx, '出去。', 960, 640, t, 4.42, 4.96, { fonts: f, size: 104, weight: 700, color: p.accent, align: 'center', inDir: 'down', outDir: 'up', dist: 40, dIn: 0.3, dOut: 0.2 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 10 · 转场（68–74）──────────────────────────────────────────
export function buildS10(env, t0 = 68) {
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
    ['flash', 0.22, 0.10],
    ['glow', 0.56, 0.10],
    ['chroma', 0.90, 0.7],
    ['glitch', 1.24, 0.75],
    ['dim', 1.58, 0.5],
    ['mosaic', 1.92, 0.8],
    ['invert', 2.22, 0.55],
  ];
  const HALF = 0.26;
  const bump = (x, c) => {
    const dd = Math.abs(x - c);
    if (dd >= HALF) return 0;
    return 1 - dd / HALF;
  };

  const local = [
    wipeShot('p10-w1', 0, 1.2, '一帧', 'ltr'),
    wipeShot('p10-w2', 1.2, 2.4, '下一帧', 'iris'),
    wipeShot('p10-w3', 2.4, 3.6, '再一帧', 'diag'),
    K.shot({
      id: 'p10-fx', start: 3.6, end: 6.0, fadeIn: 0.25, fadeOut: 0.3,
      draw(ctx, t) {
        const gt = t0 + t;
        const lt = t - 3.6;
        K.pack('grid', ctx, t, e, { d: 0.5 });
        rawText(ctx, '帧末 fx · 7', 960, 160, { fonts: fm, size: 40, weight: 600, color: alpha(p.accent, 0.85) });
        K.textFade(ctx, 'Kotonoha', 960, 560, t, 3.6, 5.85, { fonts: f, size: 130, weight: 700, color: alpha(p.ink, 0.92), align: 'center', dIn: 0.3, dOut: 0.3 });
        for (const [name, c] of seq) {
          const bb = bump(lt, c);
          if (bb > 0) rawText(ctx, name, 960, 800, { fonts: fm, size: 56, weight: 700, color: alpha(p.accent, 0.35 + 0.65 * bb) });
        }
        chrome(ctx, gt, cfg, W, H);
        const out = {};
        for (const [name, c, peak] of seq) out[name] = peak * bump(lt, c);
        return out;
      },
    }),
  ];
  return K.shiftShots(local, t0);
}
