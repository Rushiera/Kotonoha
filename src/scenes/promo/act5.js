// act5.js — 「Kotonoha 宣传片」v2.2 · 段 13–16：声 / 渲染墙 / 质检 / 终点（99–120 s）
import { K } from '../../engine/kit.js';
import { chrome, rawText, MONO } from './util.js';

export const S13 = { id: 's13', n: 13, name: '声', start: 99, end: 106 };
export const S14 = { id: 's14', n: 14, name: '渲染墙', start: 106, end: 110 };
export const S15 = { id: 's15', n: 15, name: '质检', start: 110, end: 114 };
export const S16 = { id: 's16', n: 16, name: '终点', start: 114, end: 120 };

const { clamp, hash1, alpha } = K;

// ── 段 13 · 声（99–106）───────────────────────────────────────────
export function buildS13(env, t0 = 99) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  // 五条音轨 = theme.js 的五个声部（一个乐器一条 · 名字照 theme.js）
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

  const local = [
    K.shot({
      id: 'p13-tracks', start: 0, end: 4.0, fadeIn: 0.25, fadeOut: 0.25,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('grid', ctx, t, e, { d: 0.22 });
        K.textFlow(ctx, '五个声部，五条轨。', W / 2, 150, t, 0.25, 3.85, { fonts: f, size: 52, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.3 });

        const x0 = 300, x1 = 1740, y0 = 230, rh = 148;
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

        const ph = (t * 0.19) % 1;
        const hx = x0 + ph * (x1 - x0);

        for (let i = 0; i < TRACKS.length; i++) {
          const tr = TRACKS[i];
          const ry = y0 + i * rh;
          K.textFade(ctx, tr.name, 70, ry + 60, t, 0.25 + i * 0.16, 3.85, { fonts: fm, size: 54, weight: 700, color: p.ink, align: 'left', dIn: 0.25, dOut: 0.25 });
          K.textFade(ctx, tr.zh, 70, ry + 100, t, 0.35 + i * 0.16, 3.85, { fonts: f, size: 28, weight: 500, color: alpha(p.ink, 0.5), align: 'left', dIn: 0.25, dOut: 0.25 });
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
          // 每轨一个电平条（在响 · 呼吸）
          const lv = 0.35 + 0.5 * Math.abs(Math.sin(t * (1.2 + i * 0.35) + i));
          ctx.save();
          ctx.fillStyle = alpha(p.accent, 0.55);
          ctx.fillRect(1792, ry + 64 - 30 * lv, 8, 30 * lv);
          ctx.restore();
        }
        ctx.save();
        ctx.fillStyle = alpha(p.accent, 0.9);
        ctx.fillRect(hx - 2, y0 - 10, 4, rh * 5 + 10);
        ctx.restore();
        rawText(ctx, '8 小节 · 72 BPM · 5 轨', W / 2, 985, { fonts: fm, size: 30, weight: 500, color: alpha(p.ink, 0.55) });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p13-mix', start: 4.0, end: 7.0, fadeIn: 0.25, fadeOut: 0.3,
      draw(ctx, t) {
        const gt = t0 + t;
        for (let i = 0; i < TRACKS.length; i++) {
          const bx = 120 + i * 344;
          const on = clamp((t - (4.15 + i * 0.1)) / 0.25);
          ctx.save();
          ctx.strokeStyle = alpha(p.ink, 0.25 + 0.3 * on);
          ctx.lineWidth = 2;
          ctx.strokeRect(bx, 250, 300, 96);
          ctx.restore();
          K.textFade(ctx, TRACKS[i].name, bx + 150, 312, t, 4.15 + i * 0.1, 6.85, { fonts: fm, size: 44, weight: 700, color: i === 0 ? p.accent : p.ink, align: 'center', dIn: 0.25, dOut: 0.25 });
        }
        K.textFlow(ctx, '五条，混成一条。', W / 2, 470, t, 4.3, 6.85, { fonts: f, size: 58, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.3, dOut: 0.25 });
        K.sh.bars(ctx, t, 300, 860, 56, { bw: 12, gap: 14, h: 220, color: p.accent, a: 0.6 });
        rawText(ctx, 'theme.js → synth.mjs → promo-score.wav', W / 2, 975, { fonts: fm, size: 32, weight: 600, color: alpha(p.accent, 0.9) });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 14 · 渲染墙（106–110）──────────────────────────────────────
export function buildS14(env, t0 = 106) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const local = [
    K.shot({
      id: 'p14-wall', start: 0, end: 4.0, fadeIn: 0.25, fadeOut: 0.35,
      draw(ctx, t) {
        const gt = t0 + t;
        const cols = 4, rows = 4, tw = 380, th = 170, gx = 20, gy = 16;
        const x0 = 110, y0 = 240;
        for (let i = 0; i < cols * rows; i++) {
          const c = i % cols, r = Math.floor(i / cols);
          const bx = x0 + c * (tw + gx), by = y0 + r * (th + gy);
          ctx.save();
          ctx.strokeStyle = alpha(p.ink, 0.22);
          ctx.lineWidth = 1.5;
          ctx.strokeRect(bx, by, tw, th);
          ctx.beginPath();
          ctx.rect(bx + 2, by + 2, tw - 4, th - 4);
          ctx.clip();
          const mode = i % 4;
          if (mode === 0) {
            ctx.fillStyle = alpha(p.accent, 0.6);
            for (let k = 0; k < 12; k++) {
              const hh = 20 + 90 * Math.abs(Math.sin(t * (1.1 + (i % 3) * 0.3) + k * 0.5));
              ctx.fillRect(bx + 20 + k * 28, by + th - 16 - hh, 16, hh);
            }
          } else if (mode === 1) {
            ctx.strokeStyle = alpha(p.accent, 0.75);
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(bx + tw / 2, by + th / 2, 40 + 14 * Math.sin(t * 1.4 + i), 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = p.ink;
            ctx.fillRect(bx + tw / 2 + Math.cos(t + i) * 50 - 4, by + th / 2 + Math.sin(t + i) * 30 - 4, 10, 10);
          } else if (mode === 2) {
            ctx.fillStyle = alpha(p.ink, 0.6);
            ctx.beginPath();
            for (let k = 0; k < 40; k++) {
              const sd = i * 13.1 + k * 3.3;
              const px = bx + 14 + hash1(sd) * (tw - 28);
              const py = by + 12 + ((hash1(sd + 2) * (th - 24) + t * 24) % (th - 24));
              ctx.rect(px, py, 5, 5);
            }
            ctx.fill();
          } else {
            ctx.strokeStyle = alpha(p.accent, 0.6);
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (let k = 0; k <= 40; k++) {
              const u = k / 40;
              const yy = by + th / 2 + Math.sin(u * 8 + t * 2 + i) * 26;
              if (k === 0) ctx.moveTo(bx + 10, yy);
              else ctx.lineTo(bx + 10 + u * (tw - 20), yy);
            }
            ctx.stroke();
          }
          const pr = clamp((t - (0.3 + (i % 4) * 0.25)) / 2.6);
          ctx.fillStyle = alpha(p.accent, 0.8);
          ctx.fillRect(bx + tw - 90, by + th - 12, 80 * pr, 4);
          ctx.restore();
        }
        K.textFlow(ctx, '十六段，同时开。', W / 2, 130, t, 0.3, 3.85, { fonts: f, size: 52, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.45, dOut: 0.3 });
        rawText(ctx, '16 段 × 4 窗口', W - 110, 196, { fonts: fm, size: 30, weight: 600, color: alpha(p.ink, 0.55), align: 'right' });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 15 · 质检（110–114）───────────────────────────────────────
export function buildS15(env, t0 = 110) {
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

  const local = [
    K.shot({
      id: 'p15-qa', start: 0, end: 4.0, fadeIn: 0.25, fadeOut: 0.35,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('stars', ctx, t, e, { d: 0.45 });
        K.textFlow(ctx, '它会自己查自己。', W / 2, 150, t, 0.25, 3.85, { fonts: f, size: 56, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.3 });
        for (let i = 0; i < ROWS.length; i++) {
          const y = 330 + i * 135;
          const tIn = 0.4 + i * 0.36;
          const on = clamp((t - tIn) / 0.3);
          if (on > 0) tick(ctx, 360, y - 14, 46, on);
          K.textFade(ctx, ROWS[i][0], 460, y, t, tIn + 0.15, 3.9, { fonts: fm, size: 48, weight: 600, color: p.ink, align: 'left', dIn: 0.3 });
          K.textFade(ctx, ROWS[i][1], 1480, y, t, tIn + 0.3, 3.9, { fonts: fm, size: 48, weight: 700, color: p.accent, align: 'right', dIn: 0.3 });
        }
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 16 · 终点（114–120）───────────────────────────────────────
export function buildS16(env, t0 = 114) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const TOT = (cfg.timeline && cfg.timeline.duration) || 120;

  const local = [
    K.shot({
      id: 'p16-end', start: 0, end: 6.0, fadeIn: 0.25, fadeOut: 0.6,
      draw(ctx, t) {
        const gt = t0 + t;
        if (t < 2.2) {
          // 与 chrome 左上读数同源（gt）——不另算一个 t
          rawText(ctx, `t = ${Math.min(TOT, gt).toFixed(3)}`, W / 2, 500, { fonts: fm, size: 170, weight: 700, color: p.ink });
          rawText(ctx, '到了。', W / 2, 640, { fonts: f, size: 60, weight: 600, color: alpha(p.ink, 0.8) });
        }
        if (t >= 2.1) {
          K.textSlam(ctx, 'Kotonoha', W / 2, 500, t, 2.1, { fonts: f, size: 200, weight: 700, color: p.ink, align: 'center' });
          K.textFlow(ctx, '用代码出片。', W / 2, 610, t, 2.75, 5.55, { fonts: f, size: 58, weight: 600, color: alpha(p.ink, 0.9), align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
          K.textFlow(ctx, 'github.com/Rushiera/Kotonoha', W / 2, 760, t, 3.15, 5.55, { fonts: fm, size: 44, weight: 600, color: p.accent, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.5, dOut: 0.3 });
        }
        if (t >= 1.8) {
          ctx.save();
          ctx.fillStyle = alpha(p.accent, 0.9);
          ctx.fillRect(56, H - 56 - 3, (W - 112) * clamp((t - 1.8) / 0.6), 3);
          ctx.restore();
        }
        if (t >= 2.1) {
          ctx.save();
          ctx.strokeStyle = alpha(p.accent, 0.3);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(W / 2, 500, 470 + 32 * Math.sin(t * 2.0), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}
