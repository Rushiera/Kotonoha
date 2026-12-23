// act5.js — 「Kotonoha 宣传片」v2.3 · 段 15–23：渲染墙 / 质检 / 全量 6 墙 / 终点（96.0–120.0 s）
import { K } from '../../engine/kit.js';
import { text } from '../../engine/type.js';
import { chrome, rawText, wall, MONO } from './util.js';

export const S15 = { id: 's15', n: 15, name: '渲染墙', start: 97.25, end: 102.25 };
export const S16 = { id: 's16', n: 16, name: '质检', start: 102.25, end: 106.25 };
export const S17 = { id: 's17', n: 17, name: '全量·t', start: 106.25, end: 107.5 };
export const S18 = { id: 's18', n: 18, name: '全量·帧', start: 107.5, end: 108.75 };
export const S19 = { id: 's19', n: 19, name: '全量·API', start: 108.75, end: 110.25 };
export const S20 = { id: 's20', n: 20, name: '全量·文件', start: 110.25, end: 111.5 };
export const S21 = { id: 's21', n: 21, name: '全量·段', start: 111.5, end: 112.5 };
export const S22 = { id: 's22', n: 22, name: '全量·数', start: 112.5, end: 113.5 };
export const S23 = { id: 's23', n: 23, name: '终点', start: 113.5, end: 120.0 };

const { clamp, lerp, easeOutCubic, hash1, alpha } = K;

// ── 段 15 · 渲染墙（96.0–101.0 · 5 镜）────────────────────────────
export function buildS15(env, t0 = 97.25) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const LINES = ['23 段，同时开。', '23 段 × 4 窗口。', '92 个窗口，一起开。', '拼回一条。', '对得上。'];
  const IDS = ['p15-wall', 'p15-count', 'p15-more', 'p15-join', 'p15-check'];
  const B = [0, 2.0, 2.75, 3.5, 4.25, 5.0];

  const local = B.slice(0, -1).map((a, i) => K.shot({
    id: IDS[i], start: a, end: B[i + 1],
    draw(ctx, t) {
      const gt = t0 + t;
      if (i === 0) {
        K.bg.grain(ctx, t, W, H, { n: 16000, a: 0.07 });
        const cols = 4, rows = 4, tw = 380, th = 170, gx = 20, gy = 16;
        const x0 = 110, y0 = 240;
        for (let k = 0; k < cols * rows; k++) {
          const c = k % cols, r = Math.floor(k / cols);
          const bx = x0 + c * (tw + gx), by = y0 + r * (th + gy);
          ctx.save();
          ctx.strokeStyle = alpha(p.ink, 0.22);
          ctx.lineWidth = 1.5;
          ctx.strokeRect(bx, by, tw, th);
          ctx.beginPath();
          ctx.rect(bx + 2, by + 2, tw - 4, th - 4);
          ctx.clip();
          const mode = k % 4;
          if (mode === 0) {
            ctx.fillStyle = alpha(p.accent, 0.6);
            for (let j = 0; j < 12; j++) {
              const hh = 20 + 90 * Math.abs(Math.sin(t * (1.1 + (k % 3) * 0.3) + j * 0.5));
              ctx.fillRect(bx + 20 + j * 28, by + th - 16 - hh, 16, hh);
            }
          } else if (mode === 1) {
            ctx.strokeStyle = alpha(p.accent, 0.75);
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(bx + tw / 2, by + th / 2, 40 + 14 * Math.sin(t * 1.4 + k), 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = p.ink;
            ctx.fillRect(bx + tw / 2 + Math.cos(t + k) * 50 - 4, by + th / 2 + Math.sin(t + k) * 30 - 4, 10, 10);
          } else if (mode === 2) {
            ctx.fillStyle = alpha(p.ink, 0.6);
            ctx.beginPath();
            for (let j = 0; j < 40; j++) {
              const sd = k * 13.1 + j * 3.3;
              const px = bx + 14 + hash1(sd) * (tw - 28);
              const py = by + 12 + ((hash1(sd + 2) * (th - 24) + t * 24) % (th - 24));
              ctx.rect(px, py, 5, 5);
            }
            ctx.fill();
          } else {
            ctx.strokeStyle = alpha(p.accent, 0.6);
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (let j = 0; j <= 40; j++) {
              const u = j / 40;
              const yy = by + th / 2 + Math.sin(u * 8 + t * 2 + k) * 26;
              if (j === 0) ctx.moveTo(bx + 10, yy);
              else ctx.lineTo(bx + 10 + u * (tw - 20), yy);
            }
            ctx.stroke();
          }
          const pr = clamp((t - (0.3 + (k % 4) * 0.25)) / 1.3);
          ctx.fillStyle = alpha(p.accent, 0.8);
          ctx.fillRect(bx + tw - 90, by + th - 12, 80 * pr, 4);
          ctx.restore();
        }
        rawText(ctx, '23 段 × 4 窗口', W - 110, 196, { fonts: fm, size: 30, weight: 600, color: alpha(p.ink, 0.55), align: 'right' });
      } else if (i === 1) {
        K.pack('grid', ctx, t, e, { d: 0.3 });
        rawText(ctx, '23 × 4', W / 2, 540, { fonts: fm, size: 200, weight: 700, color: p.ink });
      } else if (i === 2) {
        K.pack('grid', ctx, t, e, { d: 0.3 });
        rawText(ctx, '92', W / 2, 540, { fonts: fm, size: 320, weight: 700, color: p.accent });
      } else if (i === 3) {
        K.pack('grid', ctx, t, e, { d: 0.3 });
        const x0 = 200, x1 = 1720, y = 520;
        for (let k = 0; k < 23; k++) {
          const bx = x0 + ((x1 - x0) * k) / 23;
          ctx.save();
          ctx.fillStyle = alpha(p.accent, 0.4 + 0.3 * Math.sin(t * 3 + k * 0.5));
          ctx.fillRect(bx + 2, y, (x1 - x0) / 23 - 4, 80);
          ctx.restore();
        }
      } else {
        K.pack('grid', ctx, t, e, { d: 0.3 });
        rawText(ctx, '10200 → 3600', W / 2, 540, { fonts: fm, size: 150, weight: 700, color: p.ink });
      }
      K.textFlow(ctx, LINES[i], W / 2, 130, t, a + 0.02, B[i + 1] - 0.01, { fonts: f, size: 52, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 16, dIn: 0.14, dOut: 0.1 });
      chrome(ctx, gt, cfg, W, H);
    },
  }));
  return K.shiftShots(local, t0);
}

// ── 段 16 · 质检（101.0–105.0 · 5 镜）────────────────────────────
const SELFTEST = [
  'records exist at t=1', 'call-site key', 'keys stable across frames', 'hit() on title center', 'override translate Δ=12',
  'overrides JSON round-trip', 'precise path: inside', 'precise path: bbox-outside miss', 'precise stroke hit', 'post inverse hit',
  'post cleared', 'UI hover outline', 'UI click → panel meta', 'UI component thumbnail', 'no page errors',
];

export function buildS16(env, t0 = 102.25) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const ROWS = [
    ['check.mjs', '0 notes'],
    ['pick-selftest', '15 / 15'],
    ['pack-demo', '34 / 34'],
    ['three-selftest', '15 / 15'],
    ['smoke', '12 / 12'],
  ];

  const tick = (ctx, x, y, s, a) => {
    ctx.save();
    ctx.strokeStyle = alpha(p.accent, a);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + s * 0.35, y + s * 0.4);
    ctx.lineTo(x + s, y - s * 0.5);
    ctx.stroke();
    ctx.restore();
  };

  const LINES = ['它会自己查自己。', '五条规则。', '十五项自测。', '34 / 34', '全绿。'];
  const IDS = ['p16-qa', 'p16-rules', 'p16-self', 'p16-pack', 'p16-all'];
  const B = [0, 1.0, 1.75, 2.5, 3.25, 4.0];

  const local = B.slice(0, -1).map((a, i) => K.shot({
    id: IDS[i], start: a, end: B[i + 1],
    draw(ctx, t) {
      const gt = t0 + t;
      const lt = t - a;
      if (i === 0) {
        K.pack('stars', ctx, t, e, { d: 0.45 });
        for (let k = 0; k < ROWS.length; k++) {
          const y = 330 + k * 135;
          const tIn = 0.08 + k * 0.16;
          const on = clamp((lt - tIn) / 0.2);
          if (on > 0) tick(ctx, 360, y - 14, 46, on);
          K.textFade(ctx, ROWS[k][0], 460, y, t, a + tIn + 0.05, B[i + 1] - 0.01, { fonts: fm, size: 48, weight: 600, color: p.ink, align: 'left', dIn: 0.12, dOut: 0.1 });
          K.textFade(ctx, ROWS[k][1], 1480, y, t, a + tIn + 0.1, B[i + 1] - 0.01, { fonts: fm, size: 48, weight: 700, color: p.accent, align: 'right', dIn: 0.12, dOut: 0.1 });
        }
      } else if (i === 1) {
        K.pack('grid', ctx, t, e, { d: 0.3 });
        const RULES = ['still · 1 s', 'jump · 0.12', 'smallText · 26 px', 'shortText · 0.5 s', 'offscreen · 0'];
        for (let k = 0; k < RULES.length; k++) {
          const y = 380 + k * 100;
          text(ctx, RULES[k], 960, y, { fonts: fm, size: 44, weight: 600, color: k === 0 ? p.accent : p.ink, align: 'center' });
        }
      } else if (i === 2) {
        K.pack('grid', ctx, t, e, { d: 0.3 });
        wall(ctx, SELFTEST, { x0: 120, y0: 310, cols: 3, cw: 600, rh: 92, size: 30, ink: p.ink, accent: p.accent, a: 0.85, t });
      } else if (i === 3) {
        K.pack('grid', ctx, t, e, { d: 0.3 });
        rawText(ctx, '34 / 34', W / 2, 540, { fonts: fm, size: 200, weight: 700, color: p.accent });
      } else {
        K.pack('grid', ctx, t, e, { d: 0.3 });
        rawText(ctx, '0 notes', W / 2, 540, { fonts: fm, size: 200, weight: 700, color: p.ink });
      }
      K.textFlow(ctx, LINES[i], W / 2, 130, t, a + 0.02, B[i + 1] - 0.01, { fonts: f, size: 52, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 16, dIn: 0.14, dOut: 0.1 });
      chrome(ctx, gt, cfg, W, H);
    },
  }));
  return K.shiftShots(local, t0);
}

// ── 段 17–22 · 全量（105.0–112.25 · 6 墙）────────────────────────
const API_NAMES = [
  'shot', 'shiftShots', 'env', 'pulse', 'textFade', 'kinetic', 'block', 'hud',
  'bg.glow', 'bg.vignette', 'bg.scanlines', 'bg.sea', 'bg.dust', 'bg.stars', 'bg.grid', 'bg.grain', 'bg.shaft',
  'sh.ring', 'sh.rings', 'sh.blade', 'sh.bars',
  'hash1', 'alpha', 'clamp', 'lerp', 'prog', 'easeOutCubic', 'easeInOutCubic', 'curve',
  'pack', 'textFlow', 'textSlam', 'textWipe', 'PACK_NAMES',
  'flash', 'glow', 'chroma', 'glitch', 'dim', 'mosaic', 'invert',
  'ltr', 'rtl', 'ttb', 'btt', 'diag', 'iris',
  'threePack', 'threeLayer', 'wrapLines', 'textBlock', 'fontOf',
];

const FILE_NAMES = [
  'assets.js', 'captions.js', 'frame-fx.js', 'frame.js', 'fx.js', 'geom.js', 'kit.js', 'palette.js', 'pick.js', 'post.js', 'score.js', 'three-layer.js', 'three-packs.js', 'type.js',
  'check.mjs', 'export-par.mjs', 'export.mjs', 'lrc2captions.mjs', 'obs-summary.mjs', 'pack-demo.mjs', 'pick-selftest.mjs', 'probe-webgl.mjs', 'three-demo.mjs', 'three-selftest.mjs', 'server.mjs', 'smoke.mjs', 'synth.mjs', 'reverse.mjs', 'reverse-elements.mjs', 'reverse-truth.mjs', 'reverse-vector-shapes.mjs', 'reverse-vector.mjs',
  'promo/act1.js', 'promo/act2.js', 'promo/act3.js', 'promo/act4.js', 'promo/act5.js', 'promo/index.js', 'promo/util.js',
];

const SEG_NAMES = ['t', '一句话', '人怎么用', 'AI 怎么用', '一行', '任意 t', '八域', '七十一', '两条路', '字', '转场', '可是', '拾取', '声', '渲染墙', '质检', '全量·t', '全量·帧', '全量·API', '全量·文件', '全量·段', '全量·数', '终点'];

const NUMBERS = [
  '120 秒', '3600 帧', '30 fps', '1920×1080', '23 段', '71 词', '34 印象', '37 类', '8 域', '5 轨',
  '15 / 15', '12 / 12', '34 / 34', '7 fx', '6 擦', '4 字', '3 个 3D', '2 条路', '1 个 t', '72 BPM',
  '8 小节', '5 声部', '4×4 窗', '23 × 4', '92 窗', '6 行', '2 分钟', '3600 个 t', '0 → 120', '全量',
];

export function buildS17(env, t0 = 106.25) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const items = Array.from({ length: 121 }, (_, i) => (i).toFixed(1));
  return K.shiftShots([K.shot({
    id: 'p17-twall', start: 0, end: 1.25,
    draw(ctx, t) {
      const gt = t0 + t;
      K.textFlow(ctx, '121 个 t。', W / 2, 150, t, 0.02, 1.24, { fonts: f, size: 50, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 14, dIn: 0.12, dOut: 0.1 });
      wall(ctx, items, { x0: 170, y0: 270, cols: 11, cw: 155, rh: 58, size: 30, ink: p.ink, accent: p.accent, a: 0.82, t });
      chrome(ctx, gt, cfg, W, H);
    },
  })], t0);
}

export function buildS18(env, t0 = 107.5) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const items = Array.from({ length: 120 }, (_, i) => 'f' + String(i * 30).padStart(5, '0'));
  return K.shiftShots([K.shot({
    id: 'p18-fwall', start: 0, end: 1.25,
    draw(ctx, t) {
      const gt = t0 + t;
      K.textFlow(ctx, '3600 帧，每 30 帧一格。', W / 2, 150, t, 0.02, 1.24, { fonts: f, size: 50, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 14, dIn: 0.12, dOut: 0.1 });
      wall(ctx, items, { x0: 140, y0: 280, cols: 12, cw: 135, rh: 56, size: 28, ink: p.ink, accent: p.accent, a: 0.82, t });
      chrome(ctx, gt, cfg, W, H);
    },
  })], t0);
}

export function buildS19(env, t0 = 108.75) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  return K.shiftShots([K.shot({
    id: 'p19-apiwall', start: 0, end: 1.5,
    draw(ctx, t) {
      const gt = t0 + t;
      K.textFlow(ctx, '52 个出口。', W / 2, 150, t, 0.02, 1.49, { fonts: f, size: 50, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 14, dIn: 0.12, dOut: 0.1 });
      wall(ctx, API_NAMES, { x0: 90, y0: 290, cols: 6, cw: 300, rh: 62, size: 30, ink: p.ink, accent: p.accent, a: 0.82, t });
      chrome(ctx, gt, cfg, W, H);
    },
  })], t0);
}

export function buildS20(env, t0 = 110.25) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  return K.shiftShots([K.shot({
    id: 'p20-filewall', start: 0, end: 1.25,
    draw(ctx, t) {
      const gt = t0 + t;
      K.textFlow(ctx, '39 个文件。', W / 2, 150, t, 0.02, 1.24, { fonts: f, size: 50, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 14, dIn: 0.12, dOut: 0.1 });
      wall(ctx, FILE_NAMES, { x0: 100, y0: 240, cols: 3, cw: 600, rh: 52, size: 28, ink: p.ink, accent: p.accent, a: 0.82, t });
      chrome(ctx, gt, cfg, W, H);
    },
  })], t0);
}

export function buildS21(env, t0 = 111.5) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const items = SEG_NAMES.map((n, i) => `${String(i + 1).padStart(2, '0')}  ${n}`);
  return K.shiftShots([K.shot({
    id: 'p21-segwall', start: 0, end: 1.0,
    draw(ctx, t) {
      const gt = t0 + t;
      K.textFlow(ctx, '23 段。', W / 2, 150, t, 0.02, 0.99, { fonts: f, size: 50, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 14, dIn: 0.12, dOut: 0.1 });
      wall(ctx, items, { x0: 200, y0: 300, cols: 4, cw: 400, rh: 78, size: 34, ink: p.ink, accent: p.accent, a: 0.85, t });
      chrome(ctx, gt, cfg, W, H);
    },
  })], t0);
}

export function buildS22(env, t0 = 112.5) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  return K.shiftShots([K.shot({
    id: 'p22-numwall', start: 0, end: 1.0,
    draw(ctx, t) {
      const gt = t0 + t;
      K.textFlow(ctx, '全片数字。', W / 2, 150, t, 0.02, 0.99, { fonts: f, size: 50, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 14, dIn: 0.12, dOut: 0.1 });
      wall(ctx, NUMBERS, { x0: 140, y0: 330, cols: 6, cw: 300, rh: 100, size: 42, ink: p.ink, accent: p.accent, a: 0.85, t });
      chrome(ctx, gt, cfg, W, H);
    },
  })], t0);
}

// ── 段 23 · 终点（113.5–120.0 · 5 镜）────────────────────────────
export function buildS23(env, t0 = 113.5) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const TOT = (cfg.timeline && cfg.timeline.duration) || 120;

  const local = [
    K.shot({
      id: 'p23-t', start: 0, end: 1.25,
      draw(ctx, t) {
        const gt = t0 + t;
        rawText(ctx, `t = ${Math.min(TOT, gt).toFixed(3)}`, W / 2, 500, { fonts: fm, size: 170, weight: 700, color: p.ink });
        K.textFlow(ctx, '到了。', W / 2, 640, t, 0.05, 1.24, { fonts: f, size: 60, weight: 600, color: alpha(p.ink, 0.8), align: 'center', inDir: 'up', outDir: 'up', dist: 16, dIn: 0.12, dOut: 0.1 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p23-name', start: 1.25, end: 3.25,
      draw(ctx, t) {
        const gt = t0 + t;
        K.textSlam(ctx, 'Kotonoha', W / 2, 500, t, 1.3, { fonts: f, size: 200, weight: 700, color: p.ink, align: 'center' });
        ctx.save();
        ctx.strokeStyle = alpha(p.accent, 0.3);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(W / 2, 500, 470 + 32 * Math.sin(t * 2.0), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p23-line', start: 3.25, end: 4.25,
      draw(ctx, t) {
        const gt = t0 + t;
        K.textFlow(ctx, '用代码出片。', W / 2, 520, t, 3.27, 4.24, { fonts: f, size: 110, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.15, dOut: 0.1 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p23-link', start: 4.25, end: 5.25,
      draw(ctx, t) {
        const gt = t0 + t;
        K.textFlow(ctx, 'github.com/Rushiera/Kotonoha', W / 2, 540, t, 4.27, 5.24, { fonts: fm, size: 66, weight: 600, color: p.accent, align: 'center', inDir: 'up', outDir: 'up', dist: 16, dIn: 0.15, dOut: 0.1 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p23-out', start: 5.25, end: 6.5, fadeOut: 0.5, fadeEase: 'linear',
      draw(ctx, t) {
        const gt = t0 + t;
        K.textFade(ctx, 'Kotonoha', W / 2, 500, t, 5.25, 6.5, { fonts: f, size: 200, weight: 700, color: p.ink, align: 'center', dIn: 0.1, dOut: 0.4 });
        K.textFade(ctx, '用代码出片。', W / 2, 610, t, 5.25, 6.5, { fonts: f, size: 58, weight: 600, color: alpha(p.ink, 0.9), align: 'center', dIn: 0.1, dOut: 0.4 });
        K.textFade(ctx, 'github.com/Rushiera/Kotonoha', W / 2, 760, t, 5.25, 6.5, { fonts: fm, size: 44, weight: 600, color: p.accent, align: 'center', dIn: 0.1, dOut: 0.4 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}
