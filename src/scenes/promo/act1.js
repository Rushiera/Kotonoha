// act1.js — 「Kotonoha 宣传片」v2.2 · 段 1–3：t / 一句话 / 人怎么用（0–19 s）
// 幕一 起：一个数（t）出生 → 一句话承诺 → 先讲怎么用（人 / 下一段 AI）。
import { K } from '../../engine/kit.js';
import { chrome, rawText, corners, MONO } from './util.js';

export const S1 = { id: 's1', n: 1, name: 't', start: 0, end: 6 };
export const S2 = { id: 's2', n: 2, name: '一句话', start: 6, end: 12 };
export const S3 = { id: 's3', n: 3, name: '人怎么用', start: 12, end: 19 };

const { clamp, lerp, easeOutCubic, hash1, alpha } = K;

// ── 段 1 · t（0–6）─────────────────────────────────────────────────
export function buildS1(env, t0 = 0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;

  const local = [
    K.shot({
      id: 'p1-count', start: 0, end: 3.4,
      draw(ctx, t) {
        const gt = t0 + t;
        rawText(ctx, 't', W / 2, 830, { fonts: fm, size: 700, weight: 700, color: alpha(p.ink, 0.05) });
        rawText(ctx, 't =', W / 2 - 300, 430, { fonts: fm, size: 64, weight: 600, color: alpha(p.ink, 0.55), align: 'right' });
        rawText(ctx, gt.toFixed(3), W / 2 + 40, 500, { fonts: fm, size: 230, weight: 700, color: p.ink });
        rawText(ctx, `frame ${String(Math.round(gt * 30)).padStart(5, '0')}`, W / 2, 620, { fonts: fm, size: 42, weight: 500, color: alpha(p.ink, 0.6) });
        // 光标块（呼吸）—— pick-selftest 的小 fillRect 锚点
        ctx.save();
        ctx.globalAlpha = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(gt * 3.2));
        ctx.fillStyle = p.accent;
        ctx.fillRect(W / 2 + 370, 478, 36, 36);
        ctx.restore();
        K.textFlow(ctx, '一个数。从 0 开始。', W / 2, 850, t, 0.5, 3.3, { fonts: f, size: 54, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p1-name', start: 3.4, end: 6.0, fadeIn: 0.25, fadeOut: 0.3,
      draw(ctx, t) {
        const gt = t0 + t;
        const lt = t - 3.4;
        // 粒子向中心汇聚
        ctx.save();
        ctx.fillStyle = alpha(p.accent, 0.75);
        ctx.beginPath();
        for (let i = 0; i < 70; i++) {
          const sd = i * 4.91 + 0.7;
          const ang = hash1(sd) * Math.PI * 2 + t * 0.25;
          const r0 = 340 + hash1(sd + 2) * 560;
          const pr = easeOutCubic(clamp((lt - hash1(sd + 5) * 0.5) / 1.1));
          const r = lerp(r0, 16, pr) + Math.sin(t * 1.7 + i * 0.3) * 9 * pr;
          ctx.rect(W / 2 + Math.cos(ang) * r - 3, 510 + Math.sin(ang) * r * 0.62 - 3, 6, 6);
        }
        ctx.fill();
        ctx.restore();
        // 呼吸环
        ctx.save();
        ctx.strokeStyle = alpha(p.accent, 0.4);
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(W / 2, 510, 250 + 36 * Math.sin(t * 2.1), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        K.textSlam(ctx, '它叫 t。', W / 2, 500, t, 3.58, { fonts: f, size: 112, weight: 700, color: p.ink, align: 'center' });
        K.textFlow(ctx, '每一帧，都是它的一个值。', W / 2, 700, t, 4.35, 5.75, { fonts: f, size: 50, weight: 600, color: alpha(p.ink, 0.92), align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.45, dOut: 0.25 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 2 · 一句话（6–12）──────────────────────────────────────────
export function buildS2(env, t0 = 6) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const local = [
    K.shot({
      id: 'p2-one', start: 0, end: 3.0, fadeIn: 0.25, fadeOut: 0.25,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('grid', ctx, t, e, { d: 0.5 });
        // 左：大 t
        rawText(ctx, 't', 430, 650, { fonts: fm, size: 360, weight: 700, color: alpha(p.accent, 0.9) });
        // 右：一帧窗（环）
        const bx = 1120, by = 300, bw = 620, bh = 420;
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.3);
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, bw, bh);
        ctx.restore();
        const on = easeOutCubic(clamp((t - 0.5) / 0.5));
        if (on > 0) {
          ctx.save();
          ctx.globalAlpha = on;
          ctx.strokeStyle = alpha(p.accent, 0.9);
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(bx + bw / 2, by + bh / 2, 70 + 14 * Math.sin(t * 2.4), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        // 流动虚线：t → 帧窗
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.25);
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 10]);
        ctx.lineDashOffset = -t * 60;
        ctx.beginPath();
        ctx.moveTo(640, 510);
        ctx.lineTo(bx, 510);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        K.textFlow(ctx, '给它一个 t。', W / 2, 170, t, 0.2, 1.5, { fonts: f, size: 60, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.25 });
        K.textFlow(ctx, '它画一帧。', W / 2, 170, t, 1.6, 2.95, { fonts: f, size: 60, weight: 700, color: p.accent, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.25 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p2-film', start: 3.0, end: 6.0, fadeIn: 0.25, fadeOut: 0.35,
      draw(ctx, t) {
        const gt = t0 + t;
        const lt = t - 3.0;
        K.pack('stars', ctx, t, e, { d: 0.45 });
        // 16 格小帧条：播放头走过 → 一格一格亮
        const n = 16, cw = 86, ch = 120, gap = 14;
        const x0 = (W - (n * cw + (n - 1) * gap)) / 2, y0 = 430;
        const hx = x0 + clamp((lt - 0.15) / 2.55) * (n * (cw + gap) - gap);
        for (let i = 0; i < n; i++) {
          const bx = x0 + i * (cw + gap);
          const lit = hx >= bx + cw;
          ctx.save();
          ctx.strokeStyle = alpha(p.ink, 0.18 + (lit ? 0.34 : 0));
          ctx.lineWidth = 1.5;
          ctx.strokeRect(bx, y0, cw, ch);
          if (lit) {
            const mode = i % 4;
            if (mode === 0) {
              ctx.fillStyle = alpha(p.accent, 0.55);
              const hh = 24 + 56 * Math.abs(Math.sin(t * 3 + i));
              ctx.fillRect(bx + 24, y0 + ch - 18 - hh, cw - 48, hh);
            } else if (mode === 1) {
              ctx.strokeStyle = alpha(p.accent, 0.85);
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.arc(bx + cw / 2, y0 + ch / 2, 12 + 12 * Math.abs(Math.sin(t * 2.6 + i)), 0, Math.PI * 2);
              ctx.stroke();
            } else if (mode === 2) {
              ctx.fillStyle = alpha(p.accent, 0.55);
              ctx.fillRect(bx + 16, y0 + 34, cw - 32, 10);
              ctx.fillRect(bx + 16, y0 + 56, cw - 32, 10);
              ctx.fillRect(bx + 16, y0 + 78, cw - 32, 10);
            } else {
              ctx.fillStyle = alpha(p.accent, 0.6);
              ctx.beginPath();
              ctx.arc(bx + cw / 2, y0 + ch / 2, 14 + 6 * Math.sin(t * 3 + i), 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();
        }
        // 播放头
        ctx.save();
        ctx.fillStyle = alpha(p.accent, 0.9);
        ctx.fillRect(hx - 2, y0 - 18, 4, ch + 36);
        ctx.restore();
        K.textFlow(ctx, '给它一串 t。', W / 2, 170, t, 3.2, 4.55, { fonts: f, size: 60, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.25 });
        K.textFlow(ctx, '它还你一整片。', W / 2, 170, t, 4.65, 5.9, { fonts: f, size: 60, weight: 700, color: p.accent, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.25 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 3 · 人怎么用（12–19）───────────────────────────────────────
export function buildS3(env, t0 = 12) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const local = [
    K.shot({
      id: 'p3-say', start: 0, end: 3.0, fadeIn: 0.25, fadeOut: 0.25,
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

        const full = '做一支宣传片。';
        const nch = Math.max(0, Math.min(full.length, Math.floor(t * 5.4)));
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

        K.textFlow(ctx, '说一句。', W / 2, 210, t, 0.25, 2.85, { fonts: f, size: 60, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.25 });

        const k1 = easeOutCubic(clamp((t - 1.3) / 0.4));
        if (k1 > 0) {
          const ax = W / 2, ay0 = 590, ay1 = 672;
          const yEnd = ay0 + (ay1 - ay0) * k1;
          ctx.save();
          ctx.strokeStyle = alpha(p.accent, 0.85);
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(ax, ay0);
          ctx.lineTo(ax, yEnd);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(ax - 15, yEnd - 18);
          ctx.lineTo(ax, yEnd);
          ctx.lineTo(ax + 15, yEnd - 18);
          ctx.stroke();
          ctx.restore();
        }
        K.textFade(ctx, '拆成 16 段 · 120 秒', W / 2, 765, t, 1.6, 2.9, { fonts: fm, size: 50, weight: 700, color: p.accent, align: 'center', dIn: 0.3 });
        K.textFade(ctx, '先排段，再动笔。', W / 2, 850, t, 1.8, 2.9, { fonts: f, size: 42, weight: 500, color: alpha(p.ink, 0.75), align: 'center', dIn: 0.3 });

        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p3-review', start: 3.0, end: 7.0, fadeIn: 0.28, fadeOut: 0.35,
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

        // 画面区（预览）
        const px0 = x0 + 28, py0 = y0 + 28, pw = w - 470, ph = h - 56;
        ctx.save();
        ctx.beginPath();
        ctx.rect(px0, py0, pw, ph);
        ctx.clip();
        const ccx = px0 + pw / 2, ccy = py0 + ph / 2;
        const grow = easeOutCubic(clamp((t - 5.0) / 0.5));
        const R = 150 + 14 * Math.sin(t * 2.2) + 46 * grow;
        ctx.strokeStyle = alpha(p.accent, 0.8);
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(ccx, ccy, R, 0, Math.PI * 2);
        ctx.stroke();
        rawText(ctx, 'Kotonoha', ccx, ccy + 15, { fonts: f, size: 56 + 52 * grow, weight: 700, color: p.ink });
        ctx.restore();

        // 右侧检视
        const rx = x0 + w - 410;
        K.textFade(ctx, '改这里', rx, y0 + 150, t, 4.5, 6.9, { fonts: f, size: 46, weight: 700, color: p.accent, align: 'left', dIn: 0.3 });
        K.textFade(ctx, 'size 140 → 220', rx, y0 + 232, t, 4.7, 6.9, { fonts: fm, size: 40, weight: 600, color: p.ink, align: 'left', dIn: 0.3 });
        K.textFade(ctx, '预览立刻变', rx, y0 + 300, t, 5.2, 6.9, { fonts: f, size: 36, weight: 500, color: alpha(p.ink, 0.7), align: 'left', dIn: 0.3 });

        // 时间刻度 + 游标
        const tl0 = x0, tl1 = x0 + w, ty = y0 + h + 72;
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.25);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tl0, ty);
        ctx.lineTo(tl1, ty);
        ctx.stroke();
        for (let i = 0; i <= 15; i++) {
          const x = tl0 + ((tl1 - tl0) * i) / 15;
          ctx.beginPath();
          ctx.moveTo(x, ty);
          ctx.lineTo(x, ty + (i % 3 ? 8 : 16));
          ctx.stroke();
        }
        const cp = clamp((t - 3.0) / 3.8);
        const cx = tl0 + (tl1 - tl0) * cp;
        ctx.fillStyle = alpha(p.accent, 0.9);
        ctx.fillRect(cx - 2, ty - 22, 4, 40);
        ctx.beginPath();
        ctx.moveTo(cx - 10, ty - 30);
        ctx.lineTo(cx + 10, ty - 30);
        ctx.lineTo(cx, ty - 16);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        K.textFlow(ctx, '看一版。', W / 2, 190, t, 3.2, 4.4, { fonts: f, size: 60, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.25 });
        K.textFlow(ctx, '指哪，改哪。', W / 2, 190, t, 4.5, 5.75, { fonts: f, size: 60, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.25 });
        K.textFlow(ctx, '点头，成片。', W / 2, 955, t, 5.85, 6.88, { fonts: f, size: 58, weight: 700, color: p.accent, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.25 });

        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}
