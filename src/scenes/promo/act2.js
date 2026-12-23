// act2.js — 「Kotonoha 宣传片」v2.2 · 段 4–6：AI 怎么用 / 一行 / 任意 t（19–43 s）
import { K } from '../../engine/kit.js';
import { chrome, rawText, MONO } from './util.js';

export const S4 = { id: 's4', n: 4, name: 'AI 怎么用', start: 19, end: 31 };
export const S5 = { id: 's5', n: 5, name: '一行', start: 31, end: 37 };
export const S6 = { id: 's6', n: 6, name: '任意 t', start: 37, end: 43 };

const { clamp, lerp, easeOutCubic, hash1, alpha } = K;

// ── 段 4 · AI 怎么用（19–31）──────────────────────────────────────
export function buildS4(env, t0 = 19) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const local = [
    K.shot({
      id: 'p4-read', start: 0, end: 3.6, fadeIn: 0.25, fadeOut: 0.25,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('grid', ctx, t, e, { d: 0.45 });
        const docs = ['design-shape.md', 'prompt-video-template.md', 'todo.md'];
        for (let i = 0; i < docs.length; i++) {
          const x = 150, y = 360 + i * 150, w = 740, h = 104;
          const on = clamp((t - 0.15 - i * 0.25) / 0.3);
          ctx.save();
          ctx.strokeStyle = alpha(p.ink, 0.1 + 0.3 * on);
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, w, h);
          ctx.fillStyle = alpha(p.accent, 0.1 * on);
          ctx.fillRect(x, y, w * on, h);
          ctx.restore();
          rawText(ctx, docs[i], x + 26, y + 68, { fonts: fm, size: 40, weight: 600, color: alpha(p.ink, 0.1 + 0.85 * on), align: 'left' });
        }
        // 读的扫线
        const sy = 360 + ((t * 160) % 450);
        ctx.save();
        ctx.fillStyle = alpha(p.accent, 0.24);
        ctx.fillRect(150, sy, 740, 4);
        ctx.restore();

        const k = easeOutCubic(clamp((t - 1.2) / 0.4));
        if (k > 0) {
          const ax0 = 900, ax1 = 900 + 240 * k, ay = 560;
          ctx.save();
          ctx.strokeStyle = alpha(p.accent, 0.85);
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(ax0, ay);
          ctx.lineTo(ax1, ay);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(ax1 - 18, ay - 13);
          ctx.lineTo(ax1, ay);
          ctx.lineTo(ax1 - 18, ay + 13);
          ctx.stroke();
          ctx.restore();
        }
        const ax = 1180, ay = 505, aw = 560, ah = 120;
        ctx.save();
        ctx.strokeStyle = alpha(p.accent, 0.55 + 0.25 * Math.sin(t * 3));
        ctx.lineWidth = 2.5;
        ctx.strokeRect(ax, ay, aw, ah);
        ctx.restore();
        rawText(ctx, 'act1.js', ax + 26, ay + 80, { fonts: fm, size: 46, weight: 700, color: p.accent, align: 'left' });

        K.textFlow(ctx, 'AI 怎么用：先读档。', W / 2, 205, t, 0.25, 3.4, { fonts: f, size: 56, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.35, dOut: 0.2 });
        K.textFade(ctx, '形制 · 模板 · 待办', W / 2, 850, t, 0.6, 3.45, { fonts: fm, size: 44, weight: 500, color: alpha(p.ink, 0.72), align: 'center', dIn: 0.3 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p4-write', start: 3.6, end: 7.8, fadeIn: 0.25, fadeOut: 0.25,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('scanbar', ctx, t, e, { speed: 0.2, a: 0.08 });
        const x0 = 190, y0 = 280, w = 960, h = 520;
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.34);
        ctx.lineWidth = 2.5;
        ctx.strokeRect(x0, y0, w, h);
        ctx.restore();
        rawText(ctx, 'src/scenes/<film>/act1.js', x0 + 22, y0 - 16, { fonts: fm, size: 28, weight: 600, color: alpha(p.ink, 0.5), align: 'left' });

        const code = [
          'K.shot({',
          "  id: 'p1-count',",
          '  draw(ctx, t) {',
          "    K.pack('eclipse', ctx, t, e);",
          '  },',
          '})',
        ];
        const chars = Math.floor((t - 3.7) * 112);
        let used = 0;
        for (let i = 0; i < code.length; i++) {
          const line = code[i];
          const rest = Math.max(0, Math.min(line.length, chars - used));
          used += line.length + 1;
          if (rest > 0) rawText(ctx, line.slice(0, rest), x0 + 34, y0 + 84 + i * 68, { fonts: fm, size: 40, weight: 500, color: i === 3 ? p.accent : p.ink, align: 'left' });
        }

        // 右侧小预览：与代码里同一个 pack 的两个词叠加
        const px = 1230, py = 360, pw = 480, ph = 360;
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.3);
        ctx.lineWidth = 2;
        ctx.strokeRect(px, py, pw, ph);
        ctx.beginPath();
        ctx.rect(px + 2, py + 2, pw - 4, ph - 4);
        ctx.clip();
        K.pack('eclipse', ctx, t, e, { x: (px + pw / 2) / W, y: (py + ph / 2) / H, r: 120 });
        ctx.restore();
        rawText(ctx, 'preview', px + 14, py - 14, { fonts: fm, size: 26, weight: 600, color: alpha(p.ink, 0.5), align: 'left' });

        K.textFlow(ctx, '照着档，写一场。', W / 2, 205, t, 3.85, 7.65, { fonts: f, size: 56, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.35, dOut: 0.2 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p4-verify', start: 7.8, end: 12.0, fadeIn: 0.25, fadeOut: 0.3,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('scanbar', ctx, t, e, { speed: 0.2, a: 0.08 });
        const rows = [
          ['check.mjs', '0 notes'],
          ['pick-selftest', '15 / 15'],
          ['pack-demo', '34 / 34'],
          ['sheet', 'out/x.png'],
        ];
        const x0 = 300, y0 = 300, w = 1320, h = 440;
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.32);
        ctx.lineWidth = 2;
        ctx.strokeRect(x0, y0, w, h);
        ctx.restore();
        for (let i = 0; i < rows.length; i++) {
          const on = clamp((t - (7.9 + i * 0.4)) / 0.25);
          if (on <= 0) continue;
          const y = y0 + 110 + i * 92;
          rawText(ctx, rows[i][0], x0 + 46, y, { fonts: fm, size: 44, weight: 600, color: alpha(p.ink, 0.9 * on), align: 'left' });
          rawText(ctx, rows[i][1], x0 + w - 46, y, { fonts: fm, size: 44, weight: 700, color: alpha(p.accent, on), align: 'right' });
        }
        K.textFlow(ctx, '自己先验，再交回来。', W / 2, 205, t, 8.0, 11.7, { fonts: f, size: 56, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.35, dOut: 0.25 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 5 · 一行（31–37）───────────────────────────────────────────
export function buildS5(env, t0 = 31) {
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

  const local = [
    K.shot({
      id: 'p5-edit', start: 0, end: 6.0, fadeIn: 0.25, fadeOut: 0.35,
      draw(ctx, t) {
        const gt = t0 + t;
        const big = t >= 3.0;          // 改 size
        const acc = t >= 4.2;          // 改 color

        // 左：编辑器
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.25);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(72, 160, 960, 700);
        ctx.restore();
        for (let i = 0; i < CODE.length; i++) {
          let line = CODE[i];
          if (i === 4) line = `    size: ${big ? 220 : 140},`;
          if (i === 5) line = `    color: ${acc ? 'accent' : 'ink'},`;
          const hot = (i === 4 && t >= 2.75 && t < 3.9) || (i === 5 && t >= 3.95);
          if (hot) {
            ctx.save();
            ctx.fillStyle = alpha(p.accent, 0.14);
            ctx.fillRect(84, 160 + 60 + i * 62 - 42, 936, 58);
            ctx.restore();
          }
          rawText(ctx, line, 104, 230 + 60 + i * 62, { fonts: fm, size: 32, weight: 500, color: hot ? p.accent : alpha(p.ink, 0.78), align: 'left' });
        }
        // 改的那一下：光标竖条
        if (t >= 2.75 && t < 3.9) {
          ctx.save();
          ctx.fillStyle = p.accent;
          ctx.fillRect(720, 160 + 60 + 4 * 62 - 33, 14, 40);
          ctx.restore();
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
        K.textFade(ctx, 'Kotonoha', cxT, 540, t, 0.5, 99, { fonts: f, size: sz, weight: 700, color: col, align: 'center', dIn: 0.5 });
        if (big) {
          ctx.save();
          ctx.fillStyle = alpha(p.accent, 0.8);
          ctx.fillRect(cxT - 300, 600, 600, 5);
          ctx.restore();
        }
        // 预览窗扫描线 + 编辑器光标（持续动）
        ctx.save();
        ctx.fillStyle = alpha(p.accent, 0.12);
        ctx.fillRect(1070, 160 + ((t * 0.5) % 1) * 700, 778, 3);
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 6);
        ctx.fillStyle = p.accent;
        ctx.fillRect(252, 160 + 60 + 7 * 62 - 30, 14, 30);
        ctx.restore();

        K.textFlow(ctx, '改一行。', 500, 940, t, 1.0, 3.5, { fonts: f, size: 58, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.45, dOut: 0.3 });
        K.textFlow(ctx, '全片跟着变。', 1350, 940, t, 3.7, 5.75, { fonts: f, size: 58, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.45, dOut: 0.3 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 6 · 任意 t（37–43）─────────────────────────────────────────
export function buildS6(env, t0 = 37) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const TOT = (cfg.timeline && cfg.timeline.duration) || 120;
  const SEQ = [0.0, 112.4, 33.7, 88.1, 17.5, 65.3, 98.2, 44.0, 7.8, 119.6];

  const local = [
    K.shot({
      id: 'p6-seek', start: 0, end: 3.2, fadeIn: 0.25, fadeOut: 0.25,
      draw(ctx, t) {
        const gt = t0 + t;
        const i = Math.floor(t / 0.42) % SEQ.length;
        const tv = SEQ[i];
        // 时间轴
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

        rawText(ctx, `t = ${tv.toFixed(1)}`, W / 2, 470, { fonts: fm, size: 170, weight: 700, color: p.ink });
        rawText(ctx, `frame ${String(Math.round(tv * 30)).padStart(5, '0')}`, W / 2, 590, { fonts: fm, size: 46, weight: 500, color: alpha(p.ink, 0.62) });
        K.textFlow(ctx, '倒着放。跳着放。', W / 2, 180, t, 0.35, 2.95, { fonts: f, size: 58, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p6-wins', start: 3.2, end: 6.0, fadeIn: 0.25, fadeOut: 0.35,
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
          ctx.beginPath();
          ctx.rect(bx + 2, by + 2, bw - 4, bh - 4);
          ctx.clip();
          const cx = bx + bw / 2, cy = by + bh / 2;
          const tv = tt[k];
          if (k === 0) {
            const r = 70 + 34 * Math.sin(tv * 1.3);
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
            for (let i = 0; i < 18; i++) {
              const hh = 20 + 160 * Math.abs(Math.sin(tv * 0.7 + i * 0.62));
              ctx.fillRect(bx + 30 + i * 24, by + bh - 40 - hh, 14, hh);
            }
          } else {
            ctx.fillStyle = alpha(p.ink, 0.75);
            ctx.beginPath();
            for (let i = 0; i < 90; i++) {
              const sd = i * 3.71 + 1.3;
              const px = bx + 30 + hash1(sd) * (bw - 60);
              const py = by + 30 + (hash1(sd + 2) * (bh - 60) + tv * 12) % (bh - 60);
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
        K.textFlow(ctx, '哪个 t 都行。', W / 2, 180, t, 3.45, 4.65, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.45, dOut: 0.25 });
        K.textFlow(ctx, '同一帧，永远是同一帧。', W / 2, 840, t, 4.75, 5.85, { fonts: f, size: 58, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.45, dOut: 0.25 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}
