// act2.js — 「Kotonoha 宣传片」v2.3 · 段 5–8：一行 / 任意 t / 八域 / 七十一（26.75–53.5 s）
import { K } from '../../engine/kit.js';
import { text } from '../../engine/type.js';
import { chrome, rawText, wall, MONO } from './util.js';

export const S5 = { id: 's5', n: 5, name: '一行', start: 26.75, end: 31.5 };
export const S6 = { id: 's6', n: 6, name: '任意 t', start: 31.5, end: 38.0 };
export const S7 = { id: 's7', n: 7, name: '八域', start: 38.0, end: 50.75 };
export const S8 = { id: 's8', n: 8, name: '七十一', start: 50.75, end: 54.75 };

const { clamp, lerp, easeOutCubic, hash1, alpha } = K;

// ── 段 5 · 一行（26.75–31.5 · 6 镜）────────────────────────────────
export function buildS5(env, t0 = 26.75) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;

  const CODE = [
    'draw(ctx, t) {',
    '  const p = easeOutCubic(prog(t, 0, 0.8));',
    '  ctx.globalAlpha = p;',
    "  text(ctx, 'Kotonoha', 960, 540, {",
    '    size: 140,',
    '    color: ink,',
    '  });',
    '}',
  ];
  const LINES = ['改一行。', 'size 140 → 220', 'color ink → accent', 'ease linear → out', '全片跟着变。', '改 1 行，变 3600 帧。'];
  const IDS = ['p5-code', 'p5-size', 'p5-color', 'p5-ease', 'p5-all', 'p5-more'];
  const B = [0, 0.75, 1.5, 2.25, 3.0, 3.75, 4.75];

  const local = B.slice(0, -1).map((a, i) => K.shot({
    id: IDS[i], start: a, end: B[i + 1],
    draw(ctx, t) {
      const gt = t0 + t;
      const lt = t - a;
      const big = i >= 1;
      const acc = i >= 2;
      if (i === 0) K.bg.grain(ctx, t, W, H, { n: 8000, a: 0.07 });

      // 左：编辑器
      ctx.save();
      ctx.strokeStyle = alpha(p.ink, 0.25);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(72, 160, 960, 700);
      ctx.restore();
      for (let k = 0; k < CODE.length; k++) {
        let line = CODE[k];
        if (k === 4) line = `    size: ${big ? 220 : 140},`;
        if (k === 5) line = `    color: ${acc ? 'accent' : 'ink'},`;
        const hot = (k === 4 && i === 1) || (k === 5 && i === 2) || (k === 1 && i === 3);
        if (hot) {
          ctx.save();
          ctx.fillStyle = alpha(p.accent, 0.14);
          ctx.fillRect(84, 160 + 60 + k * 62 - 42, 936, 58);
          ctx.restore();
        }
        rawText(ctx, line, 104, 230 + 60 + k * 62, { fonts: fm, size: 32, weight: 500, color: hot ? p.accent : alpha(p.ink, 0.78), align: 'left' });
      }

      // 右：预览
      ctx.save();
      ctx.strokeStyle = alpha(p.ink, 0.25);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(1070, 160, 778, 700);
      ctx.restore();
      const sz = big ? 220 : 140;
      const col = acc ? p.accent : p.ink;
      const cxT = big ? 1320 : 1459;
      K.textFade(ctx, 'Kotonoha', cxT, 540, lt, -0.01, 99, { fonts: f, size: sz, weight: 700, color: col, align: 'center', dIn: 0.1 });
      if (big) {
        ctx.save();
        ctx.fillStyle = alpha(p.accent, 0.8);
        ctx.fillRect(cxT - 300, 600, 600, 5);
        ctx.restore();
      }
      ctx.save();
      ctx.fillStyle = alpha(p.accent, 0.12);
      ctx.fillRect(1070, 160 + ((t * 0.5) % 1) * 700, 778, 3);
      ctx.restore();

      K.textFlow(ctx, LINES[i], W / 2, 940, t, a + 0.02, B[i + 1] - 0.01, { fonts: f, size: 50, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 16, dIn: 0.14, dOut: 0.1 });
      chrome(ctx, gt, cfg, W, H);
    },
  }));
  return K.shiftShots(local, t0);
}

// ── 段 6 · 任意 t（31.5–38.0 · 8 镜）───────────────────────────────
export function buildS6(env, t0 = 31.5) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const TOT = (cfg.timeline && cfg.timeline.duration) || 120;
  const SEQ = [0.0, 112.4, 33.7, 88.1, 17.5, 65.3, 98.2, 44.0, 7.8, 119.6];

  const timeline = (ctx, t, tv) => {
    const x0 = 200, x1 = 1720, y = 760;
    ctx.save();
    ctx.strokeStyle = alpha(p.ink, 0.3);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(x1, y);
    ctx.stroke();
    for (let k = 0; k <= 12; k++) {
      const x = x0 + ((x1 - x0) * k) / 12;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + (k % 2 ? 10 : 18));
      ctx.stroke();
      rawText(ctx, `${Math.round((k * TOT) / 12)}`, x, y + 50, { fonts: fm, size: 26, weight: 500, color: alpha(p.ink, 0.45) });
    }
    const cx = x0 + ((x1 - x0) * tv) / TOT;
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, y - 30);
    ctx.lineTo(cx, y + 26);
    ctx.stroke();
    ctx.fillStyle = p.accent;
    ctx.beginPath();
    ctx.moveTo(cx - 14, y - 44);
    ctx.lineTo(cx + 14, y - 44);
    ctx.lineTo(cx, y - 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = alpha(p.accent, 0.4);
    ctx.fillRect(x0, y - 3, cx - x0, 3);
    ctx.restore();
  };

  const LINES = ['任意 t。', '倒着放。', '跳着放。', 't = 12.5', 't = 63.0', 't = 108.7', '同一帧，永远是同一帧。', '哪个 t 都行。'];
  const IDS = ['p6-seek', 'p6-rev', 'p6-jump', 'p6-w1', 'p6-w2', 'p6-w3', 'p6-same', 'p6-any'];
  const B = [0, 0.75, 1.5, 2.25, 3.0, 3.75, 4.5, 5.5, 6.5];

  const win = (ctx, t, k, tv) => {
    const bx = 420, bw = 1080, by = 250, bh = 420;
    ctx.save();
    ctx.strokeStyle = alpha(p.ink, 0.32);
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.beginPath();
    ctx.rect(bx + 2, by + 2, bw - 4, bh - 4);
    ctx.clip();
    const cx = bx + bw / 2, cy = by + bh / 2;
    if (k === 0) {
      const r = 120 + 34 * Math.sin(tv * 1.3);
      ctx.strokeStyle = alpha(p.accent, 0.85);
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = alpha(p.ink, 0.8);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(tv * 0.9) * r, cy + Math.sin(tv * 0.9) * r);
      ctx.stroke();
    } else if (k === 1) {
      ctx.fillStyle = alpha(p.accent, 0.7);
      for (let i = 0; i < 26; i++) {
        const hh = 20 + 220 * Math.abs(Math.sin(tv * 0.7 + i * 0.62));
        ctx.fillRect(bx + 40 + i * 38, by + bh - 40 - hh, 22, hh);
      }
    } else {
      ctx.fillStyle = alpha(p.ink, 0.75);
      ctx.beginPath();
      for (let i = 0; i < 120; i++) {
        const sd = i * 3.71 + 1.3;
        const px = bx + 30 + hash1(sd) * (bw - 60);
        const py = by + 30 + (hash1(sd + 2) * (bh - 60) + tv * 12) % (bh - 60);
        ctx.rect(px, py, 7, 7);
      }
      ctx.fill();
    }
    const sy = by + ((t * 0.55) % 1) * bh;
    ctx.fillStyle = alpha(p.accent, 0.22);
    ctx.fillRect(bx, sy, bw, 3);
    ctx.restore();
  };

  const local = B.slice(0, -1).map((a, i) => K.shot({
    id: IDS[i], start: a, end: B[i + 1],
    draw(ctx, t) {
      const gt = t0 + t;
      const lt = t - a;
      if (i === 0) {
        const tv = SEQ[Math.floor(lt / 0.17) % SEQ.length];
        timeline(ctx, t, tv);
        rawText(ctx, `t = ${tv.toFixed(1)}`, W / 2, 470, { fonts: fm, size: 150, weight: 700, color: p.ink });
      } else if (i === 1) {
        const tv = (120 - lt * 90 + 120) % 120;
        timeline(ctx, t, tv);
        rawText(ctx, `t = ${tv.toFixed(1)}`, W / 2, 470, { fonts: fm, size: 150, weight: 700, color: p.ink });
      } else if (i === 2) {
        const tv = SEQ[Math.floor(lt / 0.1) % SEQ.length];
        timeline(ctx, t, tv);
        rawText(ctx, `t = ${tv.toFixed(1)}`, W / 2, 470, { fonts: fm, size: 150, weight: 700, color: p.ink });
      } else if (i >= 3 && i <= 5) {
        const k = i - 3;
        const tv = [12.5, 63.0, 108.7][k];
        win(ctx, t, k, tv);
        rawText(ctx, `frame ${String(Math.round(tv * 30)).padStart(5, '0')}`, W / 2, 730, { fonts: fm, size: 36, weight: 500, color: alpha(p.ink, 0.6) });
      } else {
        // 同一帧 —— 三小窗并排
        const tt = [12.5, 63.0, 108.7];
        for (let k = 0; k < 3; k++) {
          const bx = 150 + k * 540, bw = 480, by = 300, bh = 360;
          ctx.save();
          ctx.strokeStyle = alpha(p.ink, 0.32);
          ctx.lineWidth = 2;
          ctx.strokeRect(bx, by, bw, bh);
          ctx.restore();
          rawText(ctx, `t = ${tt[k].toFixed(1)}`, bx + 16, by - 14, { fonts: fm, size: 30, weight: 600, color: p.accent, align: 'left' });
          ctx.save();
          ctx.beginPath();
          ctx.rect(bx + 2, by + 2, bw - 4, bh - 4);
          ctx.clip();
          ctx.fillStyle = alpha(p.accent, 0.6);
          for (let j = 0; j < 10; j++) {
            const hh = 20 + 160 * Math.abs(Math.sin(tt[k] * 0.7 + j * 0.62 + t * 0.3));
            ctx.fillRect(bx + 30 + j * 42, by + bh - 30 - hh, 26, hh);
          }
          ctx.restore();
        }
      }
      K.textFlow(ctx, LINES[i], W / 2, 170, t, a + 0.02, B[i + 1] - 0.01, { fonts: f, size: 56, weight: 700, color: i >= 3 && i <= 5 ? p.accent : p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 16, dIn: 0.14, dOut: 0.1 });
      chrome(ctx, gt, cfg, W, H);
    },
  }));
  return K.shiftShots(local, t0);
}

// ── 段 7 · 八域（38.0–50.75 · 17 镜 × 0.75）───────────────────────
// 34 个学科印象词：一镜两枚 tile · 八域。
const DOMAINS = [
  { name: '天文物理', packs: ['eclipse', 'nebula', 'pulsar', 'magnet'] },
  { name: '数理', packs: ['lissajous', 'rose', 'moire', 'contour'] },
  { name: '生命', packs: ['helix', 'neuron', 'cell', 'vein'] },
  { name: '化学', packs: ['molecule', 'lattice', 'bubble', 'drop'] },
  { name: '信息', packs: ['netgraph', 'packet', 'commitgraph', 'attn'] },
  { name: '气象', packs: ['windfield', 'snow', 'lightning', 'vortex'] },
  { name: '工程', packs: ['gear', 'blueprint', 'truss', 'candles'] },
  { name: '影音', packs: ['halftone', 'filmstrip', 'radar', 'hourglass', 'stave', 'metronome'] },
];

export function buildS7(env, t0 = 38.0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const pairs = [];
  for (const d of DOMAINS) {
    for (let k = 0; k < d.packs.length; k += 2) pairs.push({ dom: d.name, pair: d.packs.slice(k, k + 2), idx: k / 2 + 1, total: Math.ceil(d.packs.length / 2) });
  }

  const local = pairs.map((q, i) => K.shot({
    id: `p7-${q.pair[0]}`, start: i * 0.75, end: (i + 1) * 0.75,
    draw(ctx, t) {
      const gt = t0 + t;
      // 域标
      text(ctx, q.dom, 130, 176, { fonts: f, size: 46, weight: 700, color: p.ink, align: 'left' });
      text(ctx, `${q.idx} / ${q.total}`, 1790, 176, { fonts: fm, size: 28, weight: 600, color: alpha(p.ink, 0.5), align: 'right' });

      for (let k = 0; k < q.pair.length; k++) {
        const bx = 130 + k * 860, by = 240, tw = 800, th = 460;
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.26);
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, tw, th);
        ctx.beginPath();
        ctx.rect(bx + 2, by + 2, tw - 4, th - 4);
        ctx.clip();
        K.pack(q.pair[k], ctx, t, e, { x: (bx + tw / 2) / W, y: (by + th / 2) / H, r: 150 });
        ctx.restore();
        text(ctx, q.pair[k], bx + 14, by + th + 50, { fonts: fm, size: 34, weight: 600, color: p.accent, align: 'left' });
      }
      chrome(ctx, gt, cfg, W, H);
    },
  }));
  return K.shiftShots(local, t0);
}

// ── 段 8 · 七十一（50.75–54.75 · 4 镜）────────────────────────────
// 71 个词名（文本墙）+ 71 个词全在动（tile 墙 · 71 个 pack 同屏）→ 37+34 → 还能叠
export function buildS8(env, t0 = 50.75) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const NAMES = K.PACK_NAMES;

  const local = [
    K.shot({
      id: 'p8-wall', start: 0, end: 1.25,
      draw(ctx, t) {
        const gt = t0 + t;
        K.textFlow(ctx, '71 个词。', W / 2, 160, t, 0.02, 1.2, { fonts: f, size: 54, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 14, dIn: 0.12, dOut: 0.1 });
        wall(ctx, NAMES, { x0: 90, y0: 285, cols: 8, cw: 215, rh: 60, size: 28, ink: p.ink, accent: p.accent, a: 0.82, t });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p8-tiles', start: 1.25, end: 2.5,
      draw(ctx, t) {
        const gt = t0 + t;
        const cols = 12, tw = 150, th = 110, gx = 6, gy = 14;
        const x0 = Math.round((W - (cols * tw + (cols - 1) * gx)) / 2);
        const y0 = 200;
        for (let i = 0; i < NAMES.length; i++) {
          const c = i % cols, r = Math.floor(i / cols);
          const bx = x0 + c * (tw + gx), by = y0 + r * (th + gy);
          ctx.save();
          ctx.strokeStyle = alpha(p.ink, 0.16);
          ctx.lineWidth = 1.5;
          ctx.strokeRect(bx, by, tw, th);
          ctx.beginPath();
          ctx.rect(bx + 1, by + 1, tw - 2, th - 2);
          ctx.clip();
          K.pack(NAMES[i], ctx, t, e, { x: (bx + tw / 2) / W, y: (by + th / 2) / H, r: 55 });
          ctx.restore();
        }
        K.textFlow(ctx, '71 个词，全部在动。', W / 2, 150, t, 1.27, 2.49, { fonts: f, size: 50, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 14, dIn: 0.12, dOut: 0.1 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p8-sum', start: 2.5, end: 3.25,
      draw(ctx, t) {
        const gt = t0 + t;
        rawText(ctx, '37', 520, 540, { fonts: fm, size: 220, weight: 700, color: p.ink });
        rawText(ctx, '+', 760, 540, { fonts: fm, size: 140, weight: 600, color: alpha(p.ink, 0.5) });
        rawText(ctx, '34', 1000, 540, { fonts: fm, size: 220, weight: 700, color: p.accent });
        rawText(ctx, '=', 1240, 540, { fonts: fm, size: 140, weight: 600, color: alpha(p.ink, 0.5) });
        rawText(ctx, '71', 1480, 540, { fonts: fm, size: 220, weight: 700, color: p.ink });
        K.textFlow(ctx, '九类 37 + 学科印象 34', W / 2, 760, t, 2.52, 3.24, { fonts: f, size: 50, weight: 600, color: alpha(p.ink, 0.82), align: 'center', inDir: 'up', outDir: 'up', dist: 14, dIn: 0.12, dOut: 0.1 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p8-stack', start: 3.25, end: 4.0,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('eclipse', ctx, t, e, { x: 0.3, y: 0.5 });
        K.pack('stars', ctx, t, e, { d: 0.6 });
        K.textFlow(ctx, '还能叠。', W / 2, 800, t, 3.27, 3.99, { fonts: f, size: 62, weight: 700, color: p.accent, align: 'center', inDir: 'up', outDir: 'up', dist: 14, dIn: 0.12, dOut: 0.1 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}
