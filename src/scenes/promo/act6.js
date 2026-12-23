// act6.js — 「Kotonoha 宣传片」v2.1 · 段 14–15：人怎么用 / AI 怎么用（115–130 s）
import { K } from '../../engine/kit.js';
import { chrome, rawText, corners, MONO } from './util.js';

export const S14 = { id: 's14', n: 13, name: '人怎么用', start: 115, end: 122 };
export const S15 = { id: 's15', n: 14, name: 'AI 怎么用', start: 122, end: 130 };

const { clamp, easeOutCubic, alpha } = K;

// ── 段 14 · 人怎么用（115–122）────────────────────────────────────
export function buildS14(env, t0 = 115) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const local = [
    K.shot({
      id: 'p14-say', start: 0, end: 3.2, fadeIn: 0.25, fadeOut: 0.3,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('grid', ctx, t, e, { d: 0.5 });
        // 输入框
        const bx = 260, by = 400, bw = 1400, bh = 160;
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.34);
        ctx.lineWidth = 2.5;
        ctx.strokeRect(bx, by, bw, bh);
        ctx.restore();
        corners(ctx, bx, by, bx + bw, by + bh, { color: alpha(p.accent, 0.8), lw: 3, c: 22, a: 1 });

        const full = '做一支 Kotonoha 宣传片。';
        const nch = Math.max(0, Math.floor(t * 15));
        const shown = full.slice(0, nch);
        rawText(ctx, shown, bx + 44, by + 100, { fonts: f, size: 58, weight: 600, color: p.ink, align: 'left' });
        if (Math.floor(t * 2.4) % 2 === 0) {
          ctx.save();
          ctx.font = `600 58px ${f.sans}`;
          const tw = ctx.measureText(shown).width;
          ctx.fillStyle = alpha(p.accent, 0.9);
          ctx.fillRect(bx + 48 + tw, by + 44, 5, 68);
          ctx.restore();
        }

        K.textFlow(ctx, '说一句。', W / 2, 210, t, 0.25, 2.9, { fonts: f, size: 60, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.25 });

        const k1 = easeOutCubic(clamp((t - 1.5) / 0.45));
        if (k1 > 0) {
          const ax = W / 2, ay0 = 590, ay1 = 672;
          const yEnd = ay0 + (ay1 - ay0) * k1;
          ctx.save();
          ctx.strokeStyle = alpha(p.accent, 0.85);
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(ax, ay0); ctx.lineTo(ax, yEnd); ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(ax - 15, yEnd - 18); ctx.lineTo(ax, yEnd); ctx.lineTo(ax + 15, yEnd - 18);
          ctx.stroke();
          ctx.restore();
        }
        K.textFade(ctx, '排成 15 段 · 135 秒', W / 2, 765, t, 1.85, 3.15, { fonts: fm, size: 52, weight: 700, color: p.accent, align: 'center', dIn: 0.3 });
        K.textFade(ctx, '先排段，再写场景。', W / 2, 850, t, 2.05, 3.15, { fonts: f, size: 44, weight: 500, color: alpha(p.ink, 0.75), align: 'center', dIn: 0.3 });

        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p14-review', start: 3.2, end: 7.0, fadeIn: 0.3, fadeOut: 0.35,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('scanbar', ctx, t, e, { speed: 0.22, a: 0.1 });
        const x0 = 200, y0 = 250, w = 1520, h = 520;
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.36);
        ctx.lineWidth = 2.5;
        ctx.strokeRect(x0, y0, w, h);
        ctx.restore();
        rawText(ctx, 'preview', x0 + 22, y0 - 16, { fonts: fm, size: 28, weight: 600, color: alpha(p.ink, 0.5), align: 'left' });

        // 画面区
        const px0 = x0 + 28, py0 = y0 + 28, pw = w - 470, ph = h - 56;
        ctx.save();
        ctx.beginPath(); ctx.rect(px0, py0, pw, ph); ctx.clip();
        const ccx = px0 + pw / 2, ccy = py0 + ph / 2;
        const grow = easeOutCubic(clamp((t - 4.5) / 0.5));
        const R = 150 + 14 * Math.sin(t * 2.2) + 46 * grow;
        ctx.strokeStyle = alpha(p.accent, 0.8);
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(ccx, ccy, R, 0, Math.PI * 2); ctx.stroke();
        rawText(ctx, 'Kotonoha', ccx, ccy + 15, { fonts: f, size: 56 + 52 * grow, weight: 700, color: p.ink });
        ctx.restore();

        // 右侧检视
        const rx = x0 + w - 410;
        K.textFade(ctx, '改这里', rx, y0 + 150, t, 4.0, 6.95, { fonts: f, size: 46, weight: 700, color: p.accent, align: 'left', dIn: 0.3 });
        K.textFade(ctx, 'size 140 → 220', rx, y0 + 232, t, 4.25, 6.95, { fonts: fm, size: 40, weight: 600, color: p.ink, align: 'left', dIn: 0.3 });
        K.textFade(ctx, '预览立刻变', rx, y0 + 300, t, 4.8, 6.95, { fonts: f, size: 36, weight: 500, color: alpha(p.ink, 0.7), align: 'left', dIn: 0.3 });

        // 时间刻度 + 游标
        const tl0 = x0, tl1 = x0 + w, ty = y0 + h + 72;
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.25);
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(tl0, ty); ctx.lineTo(tl1, ty); ctx.stroke();
        for (let i = 0; i <= 15; i++) {
          const x = tl0 + ((tl1 - tl0) * i) / 15;
          ctx.beginPath(); ctx.moveTo(x, ty); ctx.lineTo(x, ty + (i % 3 ? 8 : 16)); ctx.stroke();
        }
        const cp = clamp((t - 3.2) / 3.8);
        const cx = tl0 + (tl1 - tl0) * cp;
        ctx.fillStyle = alpha(p.accent, 0.9);
        ctx.fillRect(cx - 2, ty - 22, 4, 40);
        ctx.beginPath(); ctx.moveTo(cx - 10, ty - 30); ctx.lineTo(cx + 10, ty - 30); ctx.lineTo(cx, ty - 16); ctx.closePath(); ctx.fill();
        ctx.restore();

        K.textFlow(ctx, '看一版。指哪改哪。', W / 2, 190, t, 3.5, 5.6, { fonts: f, size: 60, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.25 });
        K.textFlow(ctx, '点头，就成片。', W / 2, 955, t, 5.7, 6.9, { fonts: f, size: 58, weight: 700, color: p.accent, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.25 });

        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 15 · AI 怎么用（122–130）──────────────────────────────────
export function buildS15(env, t0 = 122) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const local = [
    K.shot({
      id: 'p15-read', start: 0, end: 2.6, fadeIn: 0.25, fadeOut: 0.25,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('grid', ctx, t, e, { d: 0.45 });
        const docs = ['design-shape.md', 'prompt-video-template.md', 'todo.md'];
        for (let i = 0; i < docs.length; i++) {
          const x = 150, y = 380 + i * 150, w = 720, h = 104;
          const on = clamp((t - 0.15 - i * 0.28) / 0.3);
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
        const sy = 380 + ((t * 160) % 450);
        ctx.save();
        ctx.fillStyle = alpha(p.accent, 0.24);
        ctx.fillRect(150, sy, 720, 4);
        ctx.restore();

        const k = easeOutCubic(clamp((t - 1.2) / 0.4));
        if (k > 0) {
          const ax0 = 900, ax1 = 900 + 240 * k, ay = 560;
          ctx.save();
          ctx.strokeStyle = alpha(p.accent, 0.85);
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(ax0, ay); ctx.lineTo(ax1, ay); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(ax1 - 18, ay - 13); ctx.lineTo(ax1, ay); ctx.lineTo(ax1 - 18, ay + 13); ctx.stroke();
          ctx.restore();
        }
        const ax = 1180, ay = 505, aw = 560, ah = 120;
        ctx.save();
        ctx.strokeStyle = alpha(p.accent, 0.55 + 0.25 * Math.sin(t * 3));
        ctx.lineWidth = 2.5;
        ctx.strokeRect(ax, ay, aw, ah);
        ctx.restore();
        rawText(ctx, 'act1.js', ax + 26, ay + 80, { fonts: fm, size: 46, weight: 700, color: p.accent, align: 'left' });

        K.textFlow(ctx, 'AI 怎么用：先读档。', W / 2, 205, t, 0.25, 2.4, { fonts: f, size: 58, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.35, dOut: 0.2 });
        K.textFade(ctx, '形制 · 模板 · 待办', W / 2, 840, t, 0.6, 2.5, { fonts: fm, size: 44, weight: 500, color: alpha(p.ink, 0.72), align: 'center', dIn: 0.3 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p15-write', start: 2.6, end: 5.0, fadeIn: 0.25, fadeOut: 0.25,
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
        const chars = Math.floor((t - 2.6) * 120);
        let used = 0;
        for (let i = 0; i < code.length; i++) {
          const line = code[i];
          const rest = Math.max(0, Math.min(line.length, chars - used));
          used += line.length + 1;
          if (rest > 0) rawText(ctx, line.slice(0, rest), x0 + 34, y0 + 84 + i * 68, { fonts: fm, size: 40, weight: 500, color: i === 3 ? p.accent : p.ink, align: 'left' });
        }

        // 右侧小预览
        const px = 1230, py = 360, pw = 480, ph = 360;
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.3);
        ctx.lineWidth = 2;
        ctx.strokeRect(px, py, pw, ph);
        ctx.beginPath(); ctx.rect(px + 2, py + 2, pw - 4, ph - 4); ctx.clip();
        const ccx = px + pw / 2, ccy = py + ph / 2;
        ctx.strokeStyle = alpha(p.accent, 0.8);
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(ccx, ccy, 60 + 20 * Math.sin(t * 2.4), 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        rawText(ctx, 'preview', px + 14, py - 14, { fonts: fm, size: 26, weight: 600, color: alpha(p.ink, 0.5), align: 'left' });

        K.textFlow(ctx, '写一场戏。', W / 2, 205, t, 2.8, 4.9, { fonts: f, size: 60, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.35, dOut: 0.2 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p15-verify', start: 5.0, end: 8.0, fadeIn: 0.25, fadeOut: 0.35,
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
          const on = clamp((t - (5.0 + 0.35 + i * 0.42)) / 0.25);
          if (on <= 0) continue;
          const y = y0 + 110 + i * 92;
          rawText(ctx, rows[i][0], x0 + 46, y, { fonts: fm, size: 44, weight: 600, color: alpha(p.ink, 0.9 * on), align: 'left' });
          rawText(ctx, rows[i][1], x0 + w - 46, y, { fonts: fm, size: 44, weight: 700, color: alpha(p.accent, on), align: 'right' });
        }
        K.textFlow(ctx, '自己先验，再交回来。', W / 2, 205, t, 5.3, 7.8, { fonts: f, size: 60, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.35, dOut: 0.25 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}
