// act2.js — 「Kotonoha 宣传片」· 段 5：37 pack 九类（36–54 s · 9 镜快切）
import { K } from '../../engine/kit.js';
import { fgLayer, MONO } from './util.js';

export const S5 = { id: 's5', n: 5, name: '37 pack', start: 36, end: 54 };

const { alpha } = K;
const SEG_COUNT = 13;
const hudOf = (s) => ({ seg: s.n, segCount: SEG_COUNT, name: s.name, total: s.end - s.start });

export function buildS5(env, t0 = 0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const e = { W, H, cfg };
  const hud = hudOf(S5);

  const cat = (id, a, b, label, names, drawPacks, fade = {}) => K.shot({
    id, start: a, end: b, fadeIn: fade.fadeIn ?? 0.28, fadeOut: fade.fadeOut ?? 0.28,
    draw(ctx, t) {
      const d = 0.8;
      drawPacks(ctx, t);
      K.textFlow(ctx, '37 个 2D pack · 九类', 960, 104, t, a, b, { fonts: f, size: 40, weight: 500, color: alpha(p.ink, 0.55), align: 'center', inDir: 'up', outDir: 'up', dist: 14, dIn: 0.3, dOut: 0.25 });
      K.textFlow(ctx, label, 120, 400, t, a + 0.12, b - 0.05, { fonts: f, size: 116, weight: 700, color: p.ink, align: 'left', inDir: 'left', outDir: 'left', dist: 26, dIn: 0.3, dOut: 0.2 });
      K.textFlow(ctx, names, 124, 476, t, a + 0.2, b - 0.05, { fonts: f, size: 36, weight: 400, color: alpha(p.ink, 0.7), align: 'left', inDir: 'left', outDir: 'left', dist: 18, dIn: 0.3, dOut: 0.2 });
      fgLayer(K, ctx, t, W, H, d);
      K.hud(ctx, t, cfg, W, H, hud);
    },
  });

  const local = [
    cat('p5-env', 0, 2.4, '环境 · 4', 'sea · stars · grid · dust', (ctx, t) => {
      K.pack('sea', ctx, t, e, { d: 0.8 });
      K.pack('dust', ctx, t, e, { d: 0.6 });
    }),
    cat('p5-line', 2.4, 4.3, '线 · 4', 'wave · pulse · crack · ladder', (ctx, t) => {
      K.pack('wave', ctx, t, e, { y: 0.42, n: 3, amp: 54, d: 0.8 });
      K.pack('pulse', ctx, t, e, { y: 0.62, d: 0.8 });
      K.pack('ladder', ctx, t, e, { d: 0.8 });
    }),
    cat('p5-shape', 4.3, 6.2, '形 · 4', 'hex · columns · shards · frame', (ctx, t) => {
      K.pack('hex', ctx, t, e, { x: 0.5, y: 0.5, d: 0.8 });
      K.pack('shards', ctx, t, e, { d: 0.8 });
      K.pack('frame', ctx, t, e, { x: 0.5, y: 0.5 });
    }),
    cat('p5-orbit', 6.2, 8.6, '光轨 · 6', 'orbit · rays · ripple · scanbar · rain · veil', (ctx, t) => {
      K.pack('orbit', ctx, t, e, { d: 0.8 });
      K.pack('rays', ctx, t, e, { d: 0.8 });
      K.pack('ripple', ctx, t, e, { d: 0.8 });
      K.pack('rain', ctx, t, e, { d: 0.6 });
    }),
    cat('p5-beam', 8.6, 10.8, '光 / 事件 · 5', 'beam · burst · blade · sweep · rings', (ctx, t) => {
      K.pack('beam', ctx, t, e, { x: 0.35, d: 0.8 });
      K.pack('rings', ctx, t, e, { x: 0.35, y: 0.45, n: 3 });
      K.pack('blade', ctx, t, e, { at: 9.2, dur: 1.0 });
      K.pack('sweep', ctx, t, e, { at: 9.7, dur: 1.0 });
    }),
    cat('p5-particle', 10.8, 12.7, '粒子 · 3', 'swarm · sparks · bokeh', (ctx, t) => {
      K.pack('swarm', ctx, t, e, { d: 0.8 });
      K.pack('sparks', ctx, t, e, { d: 0.8 });
      K.pack('bokeh', ctx, t, e, { d: 0.8 });
    }),
    cat('p5-geom', 12.7, 15.0, '几何 · 7', 'tunnel · chevrons · spiral · arcs · crosses · eq · dotfloor', (ctx, t) => {
      K.pack('tunnel', ctx, t, e, { x: 0.5, y: 0.45 });
      K.pack('spiral', ctx, t, e, { x: 0.5, y: 0.45 });
      K.pack('chevrons', ctx, t, e, {});
      K.pack('arcs', ctx, t, e, {});
    }),
    cat('p5-light', 15.0, 16.6, '光 · 2', 'flare · spot', (ctx, t) => {
      K.pack('flare', ctx, t, e, { a: 0.45 });
      K.pack('spot', ctx, t, e, { d: 0.5, w: 240 });
    }, { fadeIn: 0.5, fadeOut: 0.4 }),
    cat('p5-tex', 16.6, 18.0, '纹理 + 事件 · 2', 'stripes · slash', (ctx, t) => {
      K.pack('stripes', ctx, t, e, {});
      K.pack('slash', ctx, t, e, { at: 17.0, dur: 0.5 });
      K.textFlow(ctx, '一行调用，铺满整屏。', 960, 1000, t, 17.0, 17.9, { fonts: f, size: 50, weight: 600, color: p.accent, align: 'center', inDir: 'up', outDir: 'up', dist: 16, dIn: 0.3, dOut: 0.2 });
    }),
  ];
  return K.shiftShots(local, t0);
}
