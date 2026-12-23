// act5.js — 「Kotonoha 宣传片」v2.1 · 段 11–12：渲染墙 / 质检（106–115 s）· 段 15：终点（130–135 s）
import { K } from '../../engine/kit.js';
import { chrome, rawText, corners, MONO } from './util.js';

export const S11 = { id: 's11', n: 11, name: '渲染墙', start: 106, end: 110 };
export const S12 = { id: 's12', n: 12, name: '质检', start: 110, end: 115 };
export const S13 = { id: 's13', n: 15, name: '终点', start: 130, end: 135 };

const { clamp, lerp, prog, easeOutCubic, easeInOutCubic, hash1, alpha } = K;

// ── 段 11 · 渲染墙（106–110）────────────────────────────────────
export function buildS11(env, t0 = 106) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const local = [
    K.shot({
      id: 'p11-wall', start: 0, end: 4.0, fadeIn: 0.25, fadeOut: 0.4,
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
          ctx.beginPath(); ctx.rect(bx + 2, by + 2, tw - 4, th - 4); ctx.clip();
          // 每格一种 mini 画面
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
              if (k === 0) ctx.moveTo(bx + 10, yy); else ctx.lineTo(bx + 10 + u * (tw - 20), yy);
            }
            ctx.stroke();
          }
          // 进度条：各格错开
          const pr = clamp((t - (0.3 + (i % 4) * 0.25)) / 2.6);
          ctx.fillStyle = alpha(p.accent, 0.8);
          ctx.fillRect(bx + tw - 90, by + th - 12, 80 * pr, 4);
          ctx.restore();
        }
        rawText(ctx, `15 段 × 4 窗口`, W / 2, 180, { fonts: fm, size: 42, weight: 700, color: alpha(p.accent, 0.9) });
        K.textFlow(ctx, '一起渲，再拼起来。', W / 2, 140, t, 0.4, 3.8, { fonts: f, size: 52, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.5, dOut: 0.3 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 12 · 质检（110–115）──────────────────────────────────────
export function buildS12(env, t0 = 110) {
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
    ctx.moveTo(x, y); ctx.lineTo(x + s * 0.35, y + s * 0.4); ctx.lineTo(x + s, y - s * 0.5);
    ctx.stroke();
    ctx.restore();
  };

  const local = [
    K.shot({
      id: 'p12-qa', start: 0, end: 5.0, fadeIn: 0.25, fadeOut: 0.4,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('stars', ctx, t, e, { d: 0.45 });
        K.textFlow(ctx, '它会自己查自己。', W / 2, 150, t, 0.3, 4.7, { fonts: f, size: 58, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.3 });
        for (let i = 0; i < ROWS.length; i++) {
          const y = 330 + i * 135;
          const tIn = 0.5 + i * 0.4;
          const on = clamp((t - tIn) / 0.3);
          if (on > 0) tick(ctx, 360, y - 14, 46, on);
          K.textFade(ctx, ROWS[i][0], 460, y, t, tIn + 0.15, 4.9, { fonts: fm, size: 48, weight: 600, color: p.ink, align: 'left', dIn: 0.3 });
          K.textFade(ctx, ROWS[i][1], 1480, y, t, tIn + 0.3, 4.9, { fonts: fm, size: 48, weight: 700, color: p.accent, align: 'right', dIn: 0.3 });
        }
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 15 · 终点（130–135）──────────────────────────────────────
export function buildS13(env, t0 = 130) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };
  const TOT = (cfg.timeline && cfg.timeline.duration) || 135;

  const local = [
    K.shot({
      id: 'p13-end', start: 0, end: 5.0, fadeIn: 0.25, fadeOut: 0.6,
      draw(ctx, t) {
        const gt = t0 + t;
        // 0–1.9：t 走到总长停住
        if (t < 2.0) {
          rawText(ctx, `t = ${Math.min(TOT, gt).toFixed(3)}`, W / 2, 500, { fonts: fm, size: 170, weight: 700, color: p.ink });
          rawText(ctx, '到站。', W / 2, 640, { fonts: f, size: 60, weight: 600, color: alpha(p.ink, 0.8) });
        }
        // 2.0 起：标题
        if (t >= 1.9) {
          K.textSlam(ctx, 'Kotonoha', W / 2, 500, t, 1.9, { fonts: f, size: 200, weight: 700, color: p.ink, align: 'center' });
          K.textFlow(ctx, '用代码出片。', W / 2, 610, t, 2.5, 4.7, { fonts: f, size: 58, weight: 600, color: alpha(p.ink, 0.9), align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
          K.textFlow(ctx, 'github.com/Rushiera/Kotonoha', W / 2, 760, t, 2.9, 4.7, { fonts: fm, size: 44, weight: 600, color: p.accent, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.5, dOut: 0.3 });
        }
        // 终帧一条满线
        if (t >= 1.6) {
          ctx.save();
          ctx.fillStyle = alpha(p.accent, 0.9);
          ctx.fillRect(56, H - 56 - 3, (W - 112) * clamp((t - 1.6) / 0.6), 3);
          ctx.restore();
        }
        // 呼吸环（收尾段仍在动）
        if (t >= 1.9) {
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
