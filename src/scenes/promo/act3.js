// act3.js — 「Kotonoha 宣传片」v2.3 · 段 9–12：两条路 / 字 / 转场 / 可是（53.5–79.0 s）
import { K } from '../../engine/kit.js';
import { threePack } from '../../engine/three-packs.js';
import { text } from '../../engine/type.js';
import { chrome, rawText, wall, MONO } from './util.js';

export const S9 = { id: 's9', n: 9, name: '两条路', start: 54.75, end: 59.0 };
export const S10 = { id: 's10', n: 10, name: '字', start: 59.0, end: 63.0 };
export const S11 = { id: 's11', n: 11, name: '转场', start: 63.0, end: 70.25 };
export const S12 = { id: 's12', n: 12, name: '可是', start: 70.25, end: 80.25 };

const { clamp, lerp, easeOutCubic, hash1, alpha } = K;

// ── 段 9 · 两条路（53.5–57.75 · 5 镜）────────────────────────────
export function buildS9(env, t0 = 54.75) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const tun = threePack('tunnel', { W, H, cfg });
  const sta = threePack('stars', { W, H, cfg });
  const grd = threePack('grid', { W, H, cfg });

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
    K.textFade(ctx, '2D', W / 4, 830, t, a, b, { fonts: fm, size: 56, weight: 700, color: p.accent, align: 'center', dIn: 0.12, dOut: 0.1 });
    K.textFade(ctx, '3D', (W * 3) / 4, 830, t, a, b, { fonts: fm, size: 56, weight: 700, color: p.accent, align: 'center', dIn: 0.12, dOut: 0.1 });
  };

  const LINES = ['2D。', '3D。', '一个效果，两条路。', '同名。同帧。', '2D 与 3D，同名。'];
  const IDS = ['p9-2d', 'p9-3d', 'p9-tunnel', 'p9-stars', 'p9-grid'];
  const B = [0, 0.75, 1.5, 2.25, 3.25, 4.25];

  const local = B.slice(0, -1).map((a, i) => K.shot({
    id: IDS[i], start: a, end: B[i + 1],
    draw(ctx, t) {
      const gt = t0 + t;
      if (i === 0) {
        K.pack('grid', ctx, t, e, { d: 0.8 });
        K.pack('tunnel', ctx, t, e, { x: 0.5, y: 0.5 });
        rawText(ctx, '2D', W / 2, 600, { fonts: fm, size: 260, weight: 700, color: alpha(p.accent, 0.85) });
      } else if (i === 1) {
        tun(ctx, t, { d: 0.8 });
        rawText(ctx, '3D', W / 2, 600, { fonts: fm, size: 260, weight: 700, color: alpha(p.accent, 0.85) });
      } else {
        const k = i - 2;
        if (k === 0) split(ctx, t, () => K.pack('tunnel', ctx, t, e, { x: 0.25, y: 0.5 }), () => tun(ctx, t, { d: 0.8 }));
        else if (k === 1) split(ctx, t, () => K.pack('stars', ctx, t, e, { d: 0.8 }), () => sta(ctx, t, { d: 0.8 }));
        else split(ctx, t, () => K.pack('grid', ctx, t, e, { d: 0.8 }), () => grd(ctx, t, { d: 0.8 }));
        tag(ctx, t, a + 0.02, B[i + 1] - 0.01);
      }
      K.textFlow(ctx, LINES[i], W / 2, 170, t, a + 0.02, B[i + 1] - 0.01, { fonts: f, size: 56, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 16, dIn: 0.14, dOut: 0.1 });
      chrome(ctx, gt, cfg, W, H);
    },
  }));
  return K.shiftShots(local, t0);
}

// ── 段 10 · 字（57.75–61.75 · 5 镜）──────────────────────────────
export function buildS10(env, t0 = 59.0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const local = [
    K.shot({
      id: 'p10-slam', start: 0, end: 0.75,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('rings', ctx, t, e, { x: 0.5, y: 0.5, a: 0.22 });
        K.textSlam(ctx, '写', 960, 620, t, 0.06, { fonts: f, size: 300, weight: 700, color: p.ink, align: 'center' });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p10-wipe', start: 0.75, end: 1.5,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('stripes', ctx, t, e, {});
        K.bg.grain(ctx, t, W, H, { n: 3500, a: 0.07 });
        K.textWipe(ctx, '一句，一句，写出来', 960, 540, t, 0.82, 0.42, { fonts: f, size: 92, weight: 700, color: p.ink, align: 'center', dir: 'ltr' });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p10-kinetic', start: 1.5, end: 2.25,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('dust', ctx, t, e, { d: 0.6 });
        K.kinetic(ctx, '一字 一字', 960, 560, t - 1.58, { fonts: f, size: 130, weight: 700, color: p.ink, stagger: 0.07, dur: 0.4, rise: 30, align: 'center' });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p10-flow', start: 2.25, end: 3.0,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('wave', ctx, t, e, { y: 0.7, n: 2, amp: 34, a: 0.2, d: 0.6 });
        K.bg.grain(ctx, t, W, H, { n: 5000, a: 0.07 });
        K.textFlow(ctx, '进来。', 960, 510, t, 2.3, 2.62, { fonts: f, size: 104, weight: 700, color: p.ink, align: 'center', inDir: 'down', outDir: 'up', dist: 40, dIn: 0.2, dOut: 0.14 });
        K.textFlow(ctx, '出去。', 960, 640, t, 2.62, 2.98, { fonts: f, size: 104, weight: 700, color: p.accent, align: 'center', inDir: 'down', outDir: 'up', dist: 40, dIn: 0.2, dOut: 0.14 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p10-four', start: 3.0, end: 4.0,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('grid', ctx, t, e, { d: 0.4 });
        const words = ['slam', 'wipe', 'kinetic', 'flow'];
        for (let k = 0; k < 4; k++) {
          text(ctx, words[k], 300 + k * 440, 560, { fonts: fm, size: 60, weight: 700, color: k === 1 ? p.accent : p.ink, align: 'center' });
        }
        K.textFlow(ctx, '四种字效。', W / 2, 760, t, 3.02, 3.99, { fonts: f, size: 56, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 16, dIn: 0.14, dOut: 0.1 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 11 · 转场（61.75–69.0 · 6 镜）─────────────────────────────
export function buildS11(env, t0 = 63.0) {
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

  const FXWORDS = ['flash', 'glow', 'chroma', 'glitch', 'dim', 'mosaic', 'invert'];
  const WIPES = ['ltr', 'rtl', 'ttb', 'btt', 'diag', 'iris'];
  const WORDEFX = ['slam', 'wipe', 'kinetic', 'flow'];

  const local = [
    wipeShot('p11-w1', 0, 1.0, '一帧', 'ltr'),
    wipeShot('p11-w2', 1.0, 2.0, '下一帧', 'iris'),
    wipeShot('p11-w3', 2.0, 3.0, '再一帧', 'diag'),
    K.shot({
      id: 'p11-fx', start: 3.0, end: 5.0,
      draw(ctx, t) {
        const gt = t0 + t;
        const lt = t - 3.0;
        K.pack('grid', ctx, t, e, { d: 0.5 });
        rawText(ctx, '帧末 fx · 7', 960, 160, { fonts: fm, size: 40, weight: 600, color: alpha(p.accent, 0.85) });
        K.textFade(ctx, 'Kotonoha', 960, 560, t, 3.0, 4.95, { fonts: f, size: 130, weight: 700, color: alpha(p.ink, 0.92), align: 'center', dIn: 0.15, dOut: 0.15 });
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
    K.shot({
      id: 'p11-list', start: 5.0, end: 6.25,
      draw(ctx, t) {
        const gt = t0 + t;
        const items = [...FXWORDS, ...WIPES, ...WORDEFX];
        K.textFlow(ctx, '擦 6 向 · fx 7 种 · 字效 4 种', W / 2, 160, t, 5.02, 6.24, { fonts: f, size: 48, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 14, dIn: 0.12, dOut: 0.1 });
        wall(ctx, items, { x0: 260, y0: 330, cols: 4, cw: 360, rh: 76, size: 34, ink: p.ink, accent: p.accent, a: 0.82, t });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p11-sum', start: 6.25, end: 7.25,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('grid', ctx, t, e, { d: 0.4 });
        rawText(ctx, '6', 470, 560, { fonts: fm, size: 200, weight: 700, color: p.ink });
        rawText(ctx, '7', 960, 560, { fonts: fm, size: 200, weight: 700, color: p.accent });
        rawText(ctx, '4', 1450, 560, { fonts: fm, size: 200, weight: 700, color: p.ink });
        K.textFlow(ctx, '擦 · fx · 字', W / 2, 760, t, 6.27, 7.24, { fonts: f, size: 50, weight: 600, color: alpha(p.ink, 0.82), align: 'center', inDir: 'up', outDir: 'up', dist: 14, dIn: 0.12, dOut: 0.1 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 12 · 可是（69.0–79.0 · 12 镜）─────────────────────────────
export function buildS12(env, t0 = 70.25) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const LINES = ['一整片。', '3600 帧，一帧一帧画。', '改一行。', '从头再来。', '所以，', '拆开。', '一起渲。', '改哪段，只重渲哪段。', '段哈希不变，就不重渲。', '一次只重渲一段。', '120 秒，照旧。', '所以，快。'];
  const IDS = ['p12-cost', 'p12-frame', 'p12-line', 'p12-again', 'p12-so', 'p12-split', 'p12-par', 'p12-only', 'p12-hash', 'p12-one', 'p12-whole', 'p12-quick'];
  const B = [0, 0.75, 1.75, 2.5, 3.5, 4.25, 5.25, 6.0, 7.0, 7.75, 8.5, 9.25, 10.0];

  const chunks = (ctx, t, lit = 1) => {
    const n = 23, x0 = 200, x1 = 1720, gap = 6;
    const bw = (x1 - x0 - gap * (n - 1)) / n;
    for (let i = 0; i < n; i++) {
      const bx = x0 + i * (bw + gap);
      ctx.save();
      ctx.strokeStyle = alpha(p.ink, 0.22);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, 500, bw, 90);
      if (i < Math.round(n * lit)) {
        ctx.fillStyle = alpha(p.accent, 0.55 + 0.2 * Math.sin(t * 3.2 - i * 0.4));
        ctx.fillRect(bx, 500, bw, 90);
      }
      ctx.restore();
    }
  };

  const local = B.slice(0, -1).map((a, i) => K.shot({
    id: IDS[i], start: a, end: B[i + 1],
    draw(ctx, t) {
      const gt = t0 + t;
      const lt = t - a;
      if (i === 0 || i === 1) {
        K.pack('grid', ctx, t, e, { d: 0.25 });
        const k = i === 0 ? clamp(lt / 0.7) : 1;
        const n = Math.round(3600 * easeOutCubic(clamp((t - 0.0) / (i === 0 ? 0.7 : 1.75))));
        rawText(ctx, String(n).padStart(4, '0'), W / 2 - 60, 560, { fonts: fm, size: 200, weight: 700, color: alpha(p.ink, 0.9) });
        rawText(ctx, '帧', W / 2 + 280, 560, { fonts: f, size: 64, weight: 600, color: alpha(p.ink, 0.7) });
        const bx0 = 360, bx1 = 1560, by = 690;
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.2);
        ctx.lineWidth = 2;
        ctx.strokeRect(bx0, by, bx1 - bx0, 22);
        ctx.fillStyle = alpha(p.accent, 0.75);
        ctx.fillRect(bx0 + 2, by + 2, (bx1 - bx0 - 4) * (n / 3600), 18);
        ctx.restore();
      } else if (i === 2) {
        rawText(ctx, 'size: 140 → 220', W / 2, 500, { fonts: fm, size: 84, weight: 600, color: alpha(p.ink, 0.8) });
      } else if (i === 3) {
        const cyc = (lt % 1.1) / 1.1;
        const fail = cyc > 0.86;
        const pr = Math.min(1, cyc / 0.86);
        const bx0 = 300, bx1 = 1620, by = 560;
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.22);
        ctx.lineWidth = 2;
        ctx.strokeRect(bx0, by, bx1 - bx0, 34);
        ctx.fillStyle = fail ? alpha(p.accent, 0.85) : alpha(p.ink, 0.45);
        ctx.fillRect(bx0 + 2, by + 2, (bx1 - bx0 - 4) * pr, 30);
        ctx.restore();
        if (fail) {
          ctx.save();
          ctx.strokeStyle = p.accent;
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(bx1 + 26, by - 4); ctx.lineTo(bx1 + 78, by + 48);
          ctx.moveTo(bx1 + 78, by - 4); ctx.lineTo(bx1 + 26, by + 48);
          ctx.stroke();
          ctx.restore();
        }
        rawText(ctx, `${Math.round(pr * 100)}%`, W / 2, by - 26, { fonts: fm, size: 46, weight: 600, color: alpha(p.ink, 0.7) });
      } else if (i === 4) {
        K.pack('grid', ctx, t, e, { d: 0.25 });
        rawText(ctx, '所以，', W / 2, 560, { fonts: f, size: 110, weight: 600, color: alpha(p.ink, 0.85) });
      } else if (i === 5) {
        chunks(ctx, t, clamp(lt / 0.8));
      } else if (i === 6 || i === 7 || i === 8 || i === 9 || i === 10) {
        // 四窗并行（i=6/7）· 段条（i=8/9/10）
        if (i <= 7) {
          const bx0 = 190, bw = 360, gap = 40, by = 420, bh = 70;
          for (let L = 0; L < 4; L++) {
            const x = bx0 + L * (bw + gap);
            const rr = (i === 7) && L === 1 && lt > 0.35;
            const prog = rr ? clamp((lt - 0.35) / 0.45) : clamp(lt / 0.7);
            const dim = (i === 7 && lt > 0.35 && L !== 1) ? 0.35 : 1;
            ctx.save();
            ctx.strokeStyle = alpha(p.ink, 0.26 * dim);
            ctx.lineWidth = 2;
            ctx.strokeRect(x, by, bw, bh);
            ctx.fillStyle = alpha(p.accent, (rr ? 0.85 : 0.45) * dim);
            ctx.fillRect(x + 2, by + 2, (bw - 4) * prog, bh - 4);
            ctx.restore();
            rawText(ctx, `窗口 ${L + 1}`, x + 6, by - 18, { fonts: fm, size: 30, weight: 600, color: alpha(p.ink, 0.55 * dim), align: 'left' });
            if (rr) rawText(ctx, '重渲', x + bw - 6, by - 18, { fonts: f, size: 30, weight: 700, color: p.accent, align: 'right' });
          }
        } else {
          chunks(ctx, t, i === 8 ? clamp(lt / 0.4) : 1);
        }
      } else {
        K.pack('grid', ctx, t, e, { d: 0.25 });
        chunks(ctx, t, 1);
      }
      K.textFlow(ctx, LINES[i], W / 2, 170, t, a + 0.02, B[i + 1] - 0.01, { fonts: f, size: i === 3 || i === 5 ? 62 : 54, weight: 700, color: i === 3 || i === 5 || i === 11 ? p.accent : p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 16, dIn: 0.14, dOut: 0.1 });
      chrome(ctx, gt, cfg, W, H);
    },
  }));
  return K.shiftShots(local, t0);
}
