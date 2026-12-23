// act2.js — 「Kotonoha 宣传片」v2 · 段 4–5：任意 t / 词（27–56 s）
import { K } from '../../engine/kit.js';
import { chrome, rawText, MONO } from './util.js';

export const S4 = { id: 's4', n: 4, name: '任意 t', start: 27, end: 37 };
export const S5 = { id: 's5', n: 5, name: '词', start: 37, end: 56 };

const { clamp, lerp, prog, easeOutCubic, easeInOutCubic, hash1, alpha } = K;

// ── 段 4 · 任意 t（27–37）────────────────────────────────────────
export function buildS4(env, t0 = 27) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const TOT = (cfg.timeline && cfg.timeline.duration) || 120;
  const SEQ = [0.0, 112.4, 33.7, 88.1, 17.5, 65.3, 98.2, 44.0, 7.8, 129.6];

  const local = [
    K.shot({
      id: 'p4-seek', start: 0, end: 5.0, fadeIn: 0.3, fadeOut: 0.3,
      draw(ctx, t) {
        const gt = t0 + t;
        const i = Math.floor(t / 0.5) % SEQ.length;
        const tv = SEQ[i];
        // 时间轴
        const x0 = 200, x1 = 1720, y = 760;
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.3);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
        for (let k = 0; k <= 12; k++) {
          const x = x0 + ((x1 - x0) * k) / 12;
          ctx.beginPath();
          ctx.moveTo(x, y); ctx.lineTo(x, y + (k % 2 ? 10 : 18)); ctx.stroke();
          rawText(ctx, `${Math.round((k * TOT) / 12)}`, x, y + 50, { fonts: fm, size: 26, weight: 500, color: alpha(p.ink, 0.45) });
        }
        // 光标竖线
        const cx = x0 + ((x1 - x0) * tv) / TOT;
        ctx.strokeStyle = p.accent;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx, y - 30); ctx.lineTo(cx, y + 26); ctx.stroke();
        ctx.fillStyle = p.accent;
        ctx.beginPath();
        ctx.moveTo(cx - 14, y - 44); ctx.lineTo(cx + 14, y - 44); ctx.lineTo(cx, y - 22); ctx.closePath();
        ctx.fill();
        // 走过的覆盖条
        ctx.fillStyle = alpha(p.accent, 0.4);
        ctx.fillRect(x0, y - 3, cx - x0, 3);
        ctx.restore();

        rawText(ctx, `t = ${tv.toFixed(1)}`, W / 2, 470, { fonts: fm, size: 170, weight: 700, color: p.ink });
        rawText(ctx, `frame ${String(Math.round(tv * 30)).padStart(5, '0')}`, W / 2, 590, { fonts: fm, size: 46, weight: 500, color: alpha(p.ink, 0.62) });
        K.textFlow(ctx, '倒着放。跳着放。', W / 2, 180, t, 0.4, 4.6, { fonts: f, size: 58, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p4-wins', start: 5.0, end: 10.0, fadeIn: 0.3, fadeOut: 0.4,
      draw(ctx, t) {
        const gt = t0 + t;
        const tt = [12.5, 63.0, 108.7];
        const xs = [150, 690, 1230];
        for (let k = 0; k < 3; k++) {
          const bx = xs[k], bw = 480, by = 300, bh = 360;
          ctx.save();
          ctx.strokeStyle = alpha(p.ink, 0.32);
          ctx.lineWidth = 2;
          ctx.strokeRect(bx, by, bw, bh);
          ctx.beginPath(); ctx.rect(bx + 2, by + 2, bw - 4, bh - 4); ctx.clip();
          const cx = bx + bw / 2, cy = by + bh / 2;
          const tv = tt[k];
          if (k === 0) {
            // 环 + 指针（该 t 的静态帧）
            const r = 70 + 34 * Math.sin(tv * 1.3);
            ctx.strokeStyle = alpha(p.accent, 0.85);
            ctx.lineWidth = 5;
            ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = alpha(p.ink, 0.8);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(tv * 0.9) * r, cy + Math.sin(tv * 0.9) * r);
            ctx.stroke();
          } else if (k === 1) {
            // 柱
            ctx.fillStyle = alpha(p.accent, 0.7);
            for (let i = 0; i < 18; i++) {
              const hh = 20 + 160 * Math.abs(Math.sin(tv * 0.7 + i * 0.62));
              ctx.fillRect(bx + 30 + i * 24, by + bh - 40 - hh, 14, hh);
            }
          } else {
            // 点阵
            ctx.fillStyle = alpha(p.ink, 0.75);
            ctx.beginPath();
            for (let i = 0; i < 90; i++) {
              const sd = i * 3.71 + 1.3;
              const px = bx + 30 + hash1(sd) * (bw - 60);
              const py = by + 30 + (hash1(sd + 2) * (bh - 60) + (tv * 12)) % (bh - 60);
              ctx.rect(px, py, 6, 6);
            }
            ctx.fill();
          }
          // 扫描线（用本地 t —— 让这格在动）
          const sy = by + ((t * 0.55 + k * 0.3) % 1) * bh;
          ctx.fillStyle = alpha(p.accent, 0.22);
          ctx.fillRect(bx, sy, bw, 3);
          ctx.restore();
          rawText(ctx, `t = ${tv.toFixed(1)}`, bx + 16, by - 14, { fonts: fm, size: 30, weight: 600, color: p.accent, align: 'left' });
        }
        K.textFlow(ctx, '任意 seek · 任意并发', W / 2, 180, t, 5.3, 7.6, { fonts: f, size: 58, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
        K.textFlow(ctx, '同一帧，永远是同一帧。', W / 2, 840, t, 7.7, 9.7, { fonts: f, size: 58, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 5 · 词（37–56）─────────────────────────────────────────────
export function buildS5(env, t0 = 37) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const defs = [
    ['tunnel', 0.0, 2.4, (ctx, t) => { K.pack('tunnel', ctx, t, e, { x: 0.64, y: 0.5 }); }],
    ['eclipse', 2.4, 4.8, (ctx, t) => { K.pack('eclipse', ctx, t, e, { x: 0.62, y: 0.5 }); }],
    ['helix', 4.8, 7.2, (ctx, t) => { K.pack('helix', ctx, t, e, { x: 0.62, y: 0.5 }); }],
    ['lissajous', 7.2, 9.6, (ctx, t) => { K.pack('lissajous', ctx, t, e, { x: 0.62, y: 0.5 }); }],
    ['radar', 9.6, 12.0, (ctx, t) => { K.pack('radar', ctx, t, e, { x: 0.62, y: 0.5 }); }],
    ['pulsar', 12.0, 14.4, (ctx, t) => { K.pack('pulsar', ctx, t, e, { x: 0.62, y: 0.5 }); }],
    ['vortex', 14.4, 16.7, (ctx, t) => { K.pack('vortex', ctx, t, e, { x: 0.62, y: 0.5 }); }],
    ['magnet', 16.7, 19.0, (ctx, t) => { K.pack('magnet', ctx, t, e, { x: 0.62, y: 0.5 }); }],
  ];

  const local = defs.map(([word, a, b, drawPacks], i) => K.shot({
    id: `p5-${word}`, start: a, end: b, fadeIn: 0.22, fadeOut: 0.22,
    draw(ctx, t) {
      drawPacks(ctx, t);
      // 大词（左）
      K.textFade(ctx, word, 110, 600, t, a + 0.12, b - 0.06, { fonts: fm, size: 148, weight: 700, color: p.ink, align: 'left', dIn: 0.22, dOut: 0.18 });
      // 编号（原始读数）
      rawText(ctx, `${String(i + 1).padStart(2, '0')} / 08`, 104, 113, { fonts: fm, size: 28, weight: 600, color: alpha(p.ink, 0.5), align: 'left' });
      rawText(ctx, 'pack', 104, 660, { fonts: fm, size: 30, weight: 500, color: alpha(p.accent, 0.8), align: 'left' });
      if (i === defs.length - 1) {
        K.textFlow(ctx, '71 个词。八域。一行调用。', W / 2, 1000, t, a + 0.5, b - 0.1, { fonts: f, size: 50, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 16, dIn: 0.3, dOut: 0.2 });
      }
    },
  }));
  return K.shiftShots(local, t0);
}
