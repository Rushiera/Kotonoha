// act3.js — 「Kotonoha 宣传片」· 段 6–8：3D 层 / 字效 / 转场 + fx（54–82 s）
import { K } from '../../engine/kit.js';
import { threePack } from '../../engine/three-packs.js';
import { fgLayer, MONO } from './util.js';

export const S6 = { id: 's6', n: 6, name: '3D 层', start: 54, end: 64 };
export const S7 = { id: 's7', n: 7, name: '字效', start: 64, end: 72 };
export const S8 = { id: 's8', n: 8, name: '转场 fx', start: 72, end: 82 };

const { clamp, alpha } = K;
const SEG_COUNT = 13;
const hudOf = (s) => ({ seg: s.n, segCount: SEG_COUNT, name: s.name, total: s.end - s.start });

// ── 段 6 · 3D 层（54–64）────────────────────────────────────────
export function buildS6(env, t0 = 0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const hud = hudOf(S6);

  const tun = threePack('tunnel', { W, H, cfg });
  const sta = threePack('stars', { W, H, cfg });
  const grd = threePack('grid', { W, H, cfg });

  const local = [
    K.shot({
      id: 'p6-tunnel', start: 0, end: 3.6, fadeIn: 0.35, fadeOut: 0.3,
      draw(ctx, t) {
        tun(ctx, t, { d: 0.8 });
        K.textFlow(ctx, '同一个效果，两条路。', 960, 210, t, 0.4, 3.4, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 22, dIn: 0.6, dOut: 0.35 });
        K.textFlow(ctx, '3D · tunnel', 120, 1000, t, 0.5, 3.4, { fonts: MONO, size: 42, weight: 700, color: p.accent, align: 'left', inDir: 'left', outDir: 'left', dist: 16, dIn: 0.4, dOut: 0.25 });
        fgLayer(K, ctx, t, W, H, 0.5);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
    K.shot({
      id: 'p6-stars', start: 3.6, end: 7.0, fadeIn: 0.35, fadeOut: 0.3,
      draw(ctx, t) {
        sta(ctx, t, { d: 0.8 });
        K.textFlow(ctx, '2D pack，或者 three.js 3D 层。', 960, 210, t, 4.0, 6.8, { fonts: f, size: 54, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 22, dIn: 0.6, dOut: 0.35 });
        K.textFlow(ctx, '3D · stars', 120, 1000, t, 4.1, 6.8, { fonts: MONO, size: 42, weight: 700, color: p.accent, align: 'left', inDir: 'left', outDir: 'left', dist: 16, dIn: 0.4, dOut: 0.25 });
        fgLayer(K, ctx, t, W, H, 0.5);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
    K.shot({
      id: 'p6-grid', start: 7.0, end: 10.0, fadeIn: 0.35, fadeOut: 0.45,
      draw(ctx, t) {
        grd(ctx, t, { d: 0.8 });
        K.textFlow(ctx, 'tunnel · stars · grid —— 同名对照。', 960, 210, t, 7.4, 9.7, { fonts: f, size: 54, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 22, dIn: 0.6, dOut: 0.4 });
        K.textFlow(ctx, '3D · grid', 120, 1000, t, 7.5, 9.7, { fonts: MONO, size: 42, weight: 700, color: p.accent, align: 'left', inDir: 'left', outDir: 'left', dist: 16, dIn: 0.4, dOut: 0.25 });
        fgLayer(K, ctx, t, W, H, 0.5);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.05 };
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 7 · 字效（64–72）─────────────────────────────────────────
export function buildS7(env, t0 = 0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const e = { W, H, cfg };
  const hud = hudOf(S7);

  const local = [
    K.shot({
      id: 'p7-flow', start: 0, end: 2.0, fadeIn: 0.25, fadeOut: 0.25,
      draw(ctx, t) {
        K.pack('wave', ctx, t, e, { y: 0.72, n: 2, amp: 30, a: 0.16, d: 0.6 });
        K.textFlow(ctx, 'textFlow', 960, 330, t, 0.1, 1.9, { fonts: MONO, size: 80, weight: 700, color: p.accent, align: 'center', inDir: 'up', outDir: 'up', dist: 16, dIn: 0.3, dOut: 0.2 });
        K.textFlow(ctx, '一句台词，滑进来，滑出去。', 960, 520, t, 0.25, 1.9, { fonts: f, size: 62, weight: 600, color: p.ink, align: 'center', inDir: 'left', outDir: 'left', dist: 40, dIn: 0.5, dOut: 0.35 });
        K.textFade(ctx, '方向滑入 + 位移 · 0.7 s in / 0.45 s out', 960, 640, t, 0.3, 1.9, { fonts: f, size: 34, weight: 400, color: alpha(p.ink, 0.6), align: 'center', dIn: 0.3 });
        fgLayer(K, ctx, t, W, H, 0.5);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
    K.shot({
      id: 'p7-kinetic', start: 2.0, end: 4.0, fadeIn: 0.25, fadeOut: 0.25,
      draw(ctx, t) {
        K.pack('dust', ctx, t, e, { d: 0.6 });
        K.textFade(ctx, 'kinetic', 960, 330, t, 2.1, 3.9, { fonts: MONO, size: 80, weight: 700, color: p.accent, align: 'center', dIn: 0.3 });
        K.kinetic(ctx, '逐字上浮', 960, 520, t - 2.2, { fonts: f, size: 76, weight: 700, color: p.ink, stagger: 0.08, dur: 0.5, rise: 26, align: 'center' });
        K.textFade(ctx, '每字上浮 + 淡入 · stagger', 960, 640, t, 2.3, 3.9, { fonts: f, size: 34, weight: 400, color: alpha(p.ink, 0.6), align: 'center', dIn: 0.3 });
        fgLayer(K, ctx, t, W, H, 0.5);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
    K.shot({
      id: 'p7-slam', start: 4.0, end: 6.0, fadeIn: 0.25, fadeOut: 0.25,
      draw(ctx, t) {
        K.pack('rings', ctx, t, e, { x: 0.5, y: 0.48, n: 3, r0: 40, r1: 300, period: 2.4, a: 0.25 });
        K.textFade(ctx, 'textSlam', 960, 330, t, 4.05, 5.9, { fonts: MONO, size: 80, weight: 700, color: p.accent, align: 'center', dIn: 0.3 });
        K.textSlam(ctx, '砸下来。', 960, 520, t, 4.3, { fonts: f, size: 96, weight: 700, color: p.ink, align: 'center' });
        K.textFade(ctx, '1.28× → 1× · 0.3 s', 960, 640, t, 4.3, 5.9, { fonts: f, size: 34, weight: 400, color: alpha(p.ink, 0.6), align: 'center', dIn: 0.3 });
        fgLayer(K, ctx, t, W, H, 0.5);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
    K.shot({
      id: 'p7-wipe', start: 6.0, end: 8.0, fadeIn: 0.25, fadeOut: 0.3,
      draw(ctx, t) {
        K.pack('stripes', ctx, t, e, {});
        K.textFade(ctx, 'textWipe', 960, 300, t, 6.05, 7.9, { fonts: MONO, size: 80, weight: 700, color: p.accent, align: 'center', dIn: 0.3 });
        K.textWipe(ctx, '从左擦到右', 960, 500, t, 6.25, 0.5, { fonts: f, size: 80, weight: 700, color: p.ink, align: 'center', dir: 'ltr' });
        K.textWipe(ctx, '从右擦到左', 960, 620, t, 6.85, 0.5, { fonts: f, size: 60, weight: 600, color: alpha(p.ink, 0.85), align: 'center', dir: 'rtl' });
        K.textWipe(ctx, '从上往下擦', 960, 720, t, 6.95, 0.45, { fonts: f, size: 44, weight: 500, color: alpha(p.ink, 0.7), align: 'center', dir: 'ttb' });
        fgLayer(K, ctx, t, W, H, 0.5);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 8 · 转场 + fx（72–82）────────────────────────────────────
const WIPE_DIRS = ['ltr', 'rtl', 'ttb', 'btt', 'diag', 'iris'];

export function buildS8(env, t0 = 0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const e = { W, H, cfg };
  const hud = hudOf(S8);

  const bump = (t, c, half, rise) => {
    const dd = Math.abs(t - c);
    if (dd >= half) return 0;
    if (dd <= half - rise) return 1;
    return (half - dd) / rise;
  };

  const local = [
    K.shot({
      id: 'p8-wipe', start: 0, end: 5.0, fadeIn: 0.3, fadeOut: 0.3,
      draw(ctx, t) {
        const d = 0.5;
        K.textFlow(ctx, '转场六向', 960, 110, t, 0.3, 4.7, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.3 });
        const bw = 460, bh = 270;
        const pos = [[210, 220], [730, 220], [1250, 220], [210, 560], [730, 560], [1250, 560]];
        for (let i = 0; i < 6; i++) {
          const bx = pos[i][0], by = pos[i][1];
          const dir = WIPE_DIRS[i];
          const p0 = clamp((t - (0.5 + i * 0.62)) / 0.8);
          ctx.strokeStyle = alpha(p.ink, 0.22);
          ctx.lineWidth = 2;
          ctx.strokeRect(bx, by, bw, bh);
          if (p0 > 0) {
            ctx.save();
            ctx.beginPath();
            if (dir === 'ltr') ctx.rect(bx, by, bw * p0, bh);
            else if (dir === 'rtl') ctx.rect(bx + bw * (1 - p0), by, bw * p0, bh);
            else if (dir === 'ttb') ctx.rect(bx, by, bw, bh * p0);
            else if (dir === 'btt') ctx.rect(bx, by + bh * (1 - p0), bw, bh * p0);
            else if (dir === 'diag') {
              const xt = bx + bw * p0 * 1.2, xb = bx + bw * p0 * 1.2 - bh * 0.5;
              ctx.moveTo(bx, by); ctx.lineTo(xt, by); ctx.lineTo(xb, by + bh); ctx.lineTo(bx, by + bh); ctx.closePath();
            } else ctx.arc(bx + bw / 2, by + bh / 2, Math.hypot(bw, bh) / 2 * p0, 0, Math.PI * 2);
            ctx.clip();
            ctx.fillStyle = alpha(p.accent, 0.18);
            ctx.fillRect(bx, by, bw, bh);
            ctx.fillStyle = alpha(p.ink, 0.5);
            ctx.fillRect(bx + bw / 2 - 60, by + bh / 2 - 4, 120, 8);
            ctx.restore();
          }
          K.textFade(ctx, dir, bx + 14, by - 14, t, 0.3, 4.8, { fonts: MONO, size: 34, weight: 700, color: p.accent, align: 'left', dIn: 0.3 });
        }
        fgLayer(K, ctx, t, W, H, d);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
    K.shot({
      id: 'p8-fx', start: 5.0, end: 10.0, fadeIn: 0.3, fadeOut: 0.4,
      draw(ctx, t) {
        const d = 0.5;
        K.pack('grid', ctx, t, e, { d });
        K.textFade(ctx, '帧末 fx · 7 种', 960, 120, t, 5.05, 9.7, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'center', dIn: 0.3 });
        K.textFade(ctx, 'Kotonoha', 960, 560, t, 5.05, 9.8, { fonts: f, size: 120, weight: 700, color: alpha(p.ink, 0.92), align: 'center', dIn: 0.3 });

        const seq = [
          ['flash', 5.45, 0.22],
          ['glow', 6.13, 0.22],
          ['chroma', 6.81, 0.7],
          ['glitch', 7.49, 0.75],
          ['dim', 8.17, 0.5],
          ['mosaic', 8.85, 0.8],
          ['invert', 9.45, 0.55],
        ];
        for (const [name, c] of seq) {
          K.textFade(ctx, name, 960, 760, t, c - 0.4, c + 0.4, { fonts: MONO, size: 54, weight: 700, color: p.accent, align: 'center', dIn: 0.15, dOut: 0.15 });
        }
        fgLayer(K, ctx, t, W, H, d);
        K.hud(ctx, t, cfg, W, H, hud);
        const out = {};
        for (const [name, c, peak] of seq) out[name] = peak * bump(t, c, 0.42, 0.28);
        return out;
      },
    }),
  ];
  return K.shiftShots(local, t0);
}
