// act4.js — 「Kotonoha 宣传片」v2.3 · 段 13–14：拾取 / 声（79.0–96.0 s）
import { K } from '../../engine/kit.js';
import { text } from '../../engine/type.js';
import { chrome, rawText, corners, MONO } from './util.js';

export const S13 = { id: 's13', n: 13, name: '拾取', start: 80.25, end: 90.25 };
export const S14 = { id: 's14', n: 14, name: '声', start: 90.25, end: 97.25 };

const { clamp, lerp, easeOutCubic, hash1, alpha } = K;

// ── 段 13 · 拾取（79.0–89.0 · 12 镜）──────────────────────────────
export function buildS13(env, t0 = 80.25) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;

  const field = (ctx, t, dim = 1) => {
    const cols = 18, rows = 7;
    for (let pass = 0; pass < 2; pass++) {
      ctx.save();
      ctx.fillStyle = pass
        ? alpha(p.accent, (0.10 + 0.16 * (0.5 + 0.5 * Math.sin(t * 2.1))) * dim)
        : alpha(p.ink, 0.16 * dim);
      ctx.beginPath();
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const sd = i * 7.13 + j * 3.71 + 0.4;
          const acc = (i + j * 3) % 7 === 0;
          if ((pass === 1) !== acc) continue;
          const x = 120 + i * 96 + (hash1(sd) - 0.5) * 14;
          const y = 250 + j * 86 + (hash1(sd + 2) - 0.5) * 12;
          const s = 10 + hash1(sd + 5) * 16;
          ctx.rect(x, y, s, s);
        }
      }
      ctx.fill();
      ctx.restore();
    }
  };

  const cursor = (ctx, x, y, s = 1) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = p.ink;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(0, 34); ctx.lineTo(9, 26); ctx.lineTo(15, 42); ctx.lineTo(22, 39); ctx.lineTo(16, 23); ctx.lineTo(28, 23);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  const LINES = ['每一笔，都留着出处。', '1200 条 records。', '点一下。', '点中了。', '回到那一行。', '源码里那一行。', '改一个数。', '它跟着走。', '8 个候选框架', '没一个能点。', '因为它们不会画。', '只有这里能点。'];
  const IDS = ['p13-field', 'p13-rec', 'p13-pick', 'p13-hit', 'p13-line', 'p13-code', 'p13-nudge', 'p13-move', 'p13-end', 'p13-none', 'p13-why', 'p13-here'];
  const B = [0, 0.75, 1.5, 2.5, 3.25, 4.25, 5.0, 6.0, 6.75, 7.5, 8.5, 9.25, 10.0];

  const local = B.slice(0, -1).map((a, i) => K.shot({
    id: IDS[i], start: a, end: B[i + 1],
    draw(ctx, t) {
      const gt = t0 + t;
      const lt = t - a;

      if (i === 0 || i === 1) {
        field(ctx, t, 1);
        const sy = 220 + ((t * 0.55) % 1) * 560;
        ctx.save();
        ctx.fillStyle = alpha(p.accent, 0.2);
        ctx.fillRect(80, sy, W - 160, 4);
        ctx.restore();
        for (let k = 0; k < 3; k++) {
          const ii = Math.floor(t * 2 + k) % 18;
          const jj = (ii * 3 + k * 2) % 7;
          corners(ctx, 120 + ii * 96 - 12, 250 + jj * 86 - 12, 120 + ii * 96 - 12 + 56, 250 + jj * 86 - 12 + 56, { color: alpha(p.accent, 0.8), lw: 2.5, c: 12 });
        }
        rawText(ctx, `records  ${String(1200 + Math.round(t * 30)).padStart(4, '0')}`, W - 120, 170, { fonts: fm, size: 34, weight: 600, color: alpha(p.accent, 0.9), align: 'right' });
      } else if (i === 2 || i === 3) {
        field(ctx, t, 0.4);
        K.textFade(ctx, 'Kotonoha', W / 2, 560, t, a, B[i + 1] - 0.01, { fonts: f, size: 160, weight: 700, color: p.ink, align: 'center', dIn: 0.1, dOut: 0.1 });
        if (i === 2) {
          const cp = easeOutCubic(clamp(lt / 0.6));
          cursor(ctx, lerp(1740, 1120, cp), lerp(900, 520, cp), 1.6);
        }
        if (i === 3) {
          const hit = clamp(lt / 0.35);
          K.sh.ring(ctx, 960, 500, 60 + 420 * easeOutCubic(hit), { color: alpha(p.accent, 0.85), lw: 4, a: 1 - hit });
          corners(ctx, 430, 380, 1490, 640, { color: p.accent, lw: 4, c: 34 });
          rawText(ctx, 'src/scenes/promo/act4.js:88:9 | text | Kotonoha | 1', W / 2, 740, { fonts: fm, size: 34, weight: 600, color: p.accent });
        }
      } else if (i === 4 || i === 5) {
        K.textFade(ctx, 'Kotonoha', 500, 520, t, a, B[i + 1] - 0.01, { fonts: f, size: 108, weight: 700, color: p.ink, align: 'center', dIn: 0.1, dOut: 0.1 });
        corners(ctx, 250, 400, 750, 580, { color: p.accent, lw: 3.5, c: 26 });
        const CODE = [
          '// src/scenes/promo/act4.js',
          'export function buildS13(env, t0 = 79) {',
          '  ...',
          "  K.textFade(ctx, 'Kotonoha', 500, 520, t, a, B2,",
          '    { fonts: f, size: 108, weight: 700, color: p.ink });',
          '  ...',
          '}',
        ];
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.3);
        ctx.lineWidth = 2;
        ctx.strokeRect(900, 300, 880, 500);
        ctx.restore();
        for (let k = 0; k < CODE.length; k++) {
          const ly = 370 + k * 62;
          const hot = k === 3 || k === 4;
          if (hot) {
            ctx.save();
            ctx.fillStyle = alpha(p.accent, 0.14);
            ctx.fillRect(906, ly - 42, 868, 56);
            ctx.restore();
          }
          rawText(ctx, String(38 + k).padStart(2, ' ') + '  ' + CODE[k], 926, ly, { fonts: fm, size: 30, weight: 500, color: hot ? p.accent : alpha(p.ink, 0.72), align: 'left' });
        }
        ctx.save();
        ctx.strokeStyle = alpha(p.accent, 0.8);
        ctx.lineWidth = 2;
        ctx.setLineDash([9, 8]);
        ctx.lineDashOffset = -t * 90;
        ctx.beginPath();
        ctx.moveTo(756, 490);
        ctx.lineTo(900, 490);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      } else if (i === 6 || i === 7) {
        const step = Math.floor(clamp((lt + (i === 7 ? 0.55 : 0) - 0.12) / 0.28, 0, 3));
        const dx = step * 8;
        K.textFade(ctx, 'Kotonoha', 470 + dx, 520, t, a, B[i + 1] - 0.01, { fonts: f, size: 108, weight: 700, color: p.ink, align: 'center', dIn: 0.1, dOut: 0.1 });
        corners(ctx, 220 + dx, 400, 720 + dx, 580, { color: p.accent, lw: 3.5, c: 26 });
        rawText(ctx, `dx = +${dx}`, 1340, 420, { fonts: fm, size: 92, weight: 700, color: p.accent });
        rawText(ctx, 'Alt + →', 1340, 500, { fonts: fm, size: 46, weight: 600, color: alpha(p.ink, 0.75) });
        for (let k = 0; k < 4; k++) {
          ctx.save();
          ctx.fillStyle = alpha(k <= step ? p.accent : p.ink, k <= step ? 0.85 : 0.16);
          ctx.fillRect(1130 + k * 110, 560, 70, 12);
          ctx.restore();
        }
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.18);
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 10]);
        ctx.lineDashOffset = -t * 120;
        ctx.beginPath();
        ctx.moveTo(220, 700);
        ctx.lineTo(1700, 700);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      } else if (i === 8) {
        const names = 'Remotion · HyperFrames · Motion Canvas · Revideo · moviepy · editly · manim · vapoursynth';
        rawText(ctx, names, W / 2, 760, { fonts: fm, size: 30, weight: 500, color: alpha(p.ink, 0.4) });
        K.textSlam(ctx, '8 个候选框架', W / 2, 480, t, a + 0.05, { fonts: f, size: 100, weight: 700, color: p.ink, align: 'center' });
      } else if (i === 9) {
        K.textSlam(ctx, '没一个能点。', W / 2, 560, t, a + 0.05, { fonts: f, size: 116, weight: 700, color: p.accent, align: 'center' });
      } else if (i === 10) {
        K.pack('grid', ctx, t, e_({ cfg, W, H }), { d: 0.25 });
        K.bg.grain(ctx, t, W, H, { n: 5000, a: 0.07 });
        rawText(ctx, '8 / 8', W / 2, 520, { fonts: fm, size: 200, weight: 700, color: alpha(p.ink, 0.75) });
      } else {
        K.pack('grid', ctx, t, e_({ cfg, W, H }), { d: 0.25 });
        rawText(ctx, '1', W / 2, 520, { fonts: fm, size: 260, weight: 700, color: p.accent });
      }
      K.textFlow(ctx, LINES[i], W / 2, 170, t, a + 0.02, B[i + 1] - 0.01, { fonts: f, size: 56, weight: 700, color: i === 9 ? p.accent : p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 16, dIn: 0.14, dOut: 0.1 });
      chrome(ctx, gt, cfg, W, H);
    },
  }));
  return K.shiftShots(local, t0);
}

function e_(o) { return { W: o.W, H: o.H, cfg: o.cfg }; }

// ── 段 14 · 声（89.0–96.0 · 8 镜）────────────────────────────────
export function buildS14(env, t0 = 90.25) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const TRACKS = [
    { name: 'pad', zh: '铺底', kind: 0 },
    { name: 'bass', zh: '低音', kind: 1 },
    { name: 'pluck', zh: '拨弦', kind: 2 },
    { name: 'bell', zh: '钟', kind: 3 },
    { name: 'hat', zh: '踩镲', kind: 4 },
  ];
  const BAR_W = 180;
  const notesOf = (kind, b) => {
    if (kind === 0) return [[4, 172]];
    if (kind === 1) return [[4, 162]];
    if (kind === 2) return [[4, 22], [49, 22], [94, 22], [139, 22]];
    if (kind === 3) return (b % 4 === 0) ? [[4, 90]] : [];
    return [[41, 8], [86, 8], [131, 8], [176, 8]];
  };

  const lane = (ctx, t, tr, ry, hi = true) => {
    const x0 = 300, x1 = 1740;
    const ph = (t * 3.3) % 1;
    const hx = x0 + ph * (x1 - x0);
    for (let pass = 0; pass < 2; pass++) {
      ctx.save();
      ctx.fillStyle = pass ? p.accent : alpha(p.ink, 0.22);
      ctx.beginPath();
      for (let b = 0; b < 8; b++) {
        for (const [dx, w] of notesOf(tr.kind, b)) {
          const bx = x0 + b * BAR_W + dx;
          const on = bx + w <= hx;
          if ((pass === 1) !== on) continue;
          const hh = tr.kind === 4 ? 10 : 26;
          ctx.rect(bx, ry + 46, w, hh);
        }
      }
      ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.fillStyle = alpha(p.accent, 0.9);
    ctx.fillRect(hx - 2, ry - 10, 4, 110);
    ctx.restore();
  };

  const local = [
    K.shot({
      id: 'p14-tracks', start: 0, end: 1.5,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('grid', ctx, t, e, { d: 0.22 });
        K.textFlow(ctx, '五个声部，五条轨。', W / 2, 150, t, 0.02, 1.48, { fonts: f, size: 52, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 16, dIn: 0.12, dOut: 0.1 });
        const x0 = 300, y0 = 230, rh = 148;
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.12);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let b = 0; b <= 8; b++) {
          const bx = x0 + b * BAR_W;
          ctx.moveTo(bx, y0);
          ctx.lineTo(bx, y0 + rh * 5 - 20);
        }
        ctx.stroke();
        ctx.restore();
        for (let i = 0; i < TRACKS.length; i++) {
          const tr = TRACKS[i];
          const ry = y0 + i * rh;
          text(ctx, tr.name, 70, ry + 60, { fonts: fm, size: 54, weight: 700, color: p.ink, align: 'left' });
          text(ctx, tr.zh, 70, ry + 100, { fonts: f, size: 28, weight: 500, color: alpha(p.ink, 0.5), align: 'left' });
          lane(ctx, t, tr, ry);
          const lv = 0.35 + 0.5 * Math.abs(Math.sin(t * (1.2 + i * 0.35) + i));
          ctx.save();
          ctx.fillStyle = alpha(p.accent, 0.55);
          ctx.fillRect(1792, ry + 64 - 30 * lv, 8, 30 * lv);
          ctx.restore();
        }
        rawText(ctx, '8 小节 · 72 BPM · 5 轨', W / 2, 985, { fonts: fm, size: 30, weight: 500, color: alpha(p.ink, 0.55) });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    ...TRACKS.map((tr, k) => K.shot({
      id: `p14-${tr.name}`, start: 1.5 + k * 0.75, end: 2.25 + k * 0.75,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('grid', ctx, t, e, { d: 0.22 });
        K.textFade(ctx, tr.name, 560, 540, t, 1.5 + k * 0.75, 2.25 + k * 0.75, { fonts: fm, size: 220, weight: 700, color: k === 0 ? p.accent : p.ink, align: 'center', dIn: 0.1, dOut: 0.1 });
        K.textFade(ctx, tr.zh, 1230, 520, t, 1.5 + k * 0.75, 2.25 + k * 0.75, { fonts: f, size: 70, weight: 600, color: alpha(p.ink, 0.8), align: 'left', dIn: 0.1, dOut: 0.1 });
        lane(ctx, t, tr, 760);
        chrome(ctx, gt, cfg, W, H);
      },
    })),
    K.shot({
      id: 'p14-mix', start: 5.25, end: 6.25,
      draw(ctx, t) {
        const gt = t0 + t;
        K.bg.grain(ctx, t, W, H, { n: 5000, a: 0.07 });
        for (let i = 0; i < TRACKS.length; i++) {
          const bx = 120 + i * 344;
          ctx.save();
          ctx.strokeStyle = alpha(p.ink, 0.25 + 0.3 * clamp((t - 5.3 - i * 0.06) / 0.2));
          ctx.lineWidth = 2;
          ctx.strokeRect(bx, 250, 300, 96);
          ctx.restore();
          K.textFade(ctx, TRACKS[i].name, bx + 150, 312, t, 5.3 + i * 0.06, 6.24, { fonts: fm, size: 44, weight: 700, color: i === 0 ? p.accent : p.ink, align: 'center', dIn: 0.12, dOut: 0.1 });
        }
        K.textFlow(ctx, '五条，混成一条。', W / 2, 470, t, 5.27, 6.24, { fonts: f, size: 58, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 16, dIn: 0.12, dOut: 0.1 });
        K.sh.bars(ctx, t, 300, 860, 56, { bw: 12, gap: 14, h: 220, color: p.accent, a: 0.6 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p14-synth', start: 6.25, end: 7.0,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('grid', ctx, t, e, { d: 0.3 });
        rawText(ctx, 'theme.js → synth.mjs → promo-score.wav', W / 2, 520, { fonts: fm, size: 48, weight: 600, color: p.accent });
        K.textFlow(ctx, '120 s · 5292000 samples', W / 2, 640, t, 6.27, 6.99, { fonts: fm, size: 40, weight: 500, color: alpha(p.ink, 0.7), align: 'center', inDir: 'up', outDir: 'up', dist: 14, dIn: 0.12, dOut: 0.1 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}
