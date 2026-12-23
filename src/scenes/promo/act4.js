// act4.js — 「Kotonoha 宣传片」v2.2 · 段 11–12：可是（跌 / 反转）· 拾取（爆）（74–99 s）
import { K } from '../../engine/kit.js';
import { chrome, rawText, corners, MONO } from './util.js';

export const S11 = { id: 's11', n: 11, name: '可是', start: 74, end: 87 };
export const S12 = { id: 's12', n: 12, name: '拾取', start: 87, end: 99 };

const { clamp, lerp, easeOutCubic, hash1, alpha } = K;

// ── 段 11 · 可是（74–87 · 跌 → 反转）──────────────────────────────
export function buildS11(env, t0 = 74) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  const local = [
    // 11a · 一整片 3600 帧（低点：慢、暗、字少）
    K.shot({
      id: 'p11-cost', start: 0, end: 3.4, fadeIn: 0.25, fadeOut: 0.25,
      draw(ctx, t) {
        const gt = t0 + t;
        K.pack('grid', ctx, t, e, { d: 0.25 });
        const k = easeOutCubic(clamp(t / 3.0));
        const n = Math.round(3600 * k);
        rawText(ctx, String(n).padStart(4, '0'), W / 2 - 60, 560, { fonts: fm, size: 200, weight: 700, color: alpha(p.ink, 0.9) });
        rawText(ctx, '帧', W / 2 + 280, 560, { fonts: f, size: 64, weight: 600, color: alpha(p.ink, 0.7) });
        const bx0 = 360, bx1 = 1560, by = 690;
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.2);
        ctx.lineWidth = 2;
        ctx.strokeRect(bx0, by, bx1 - bx0, 22);
        ctx.fillStyle = alpha(p.accent, 0.75);
        ctx.fillRect(bx0 + 2, by + 2, (bx1 - bx0 - 4) * k, 18);
        ctx.restore();
        K.textFlow(ctx, '一整片。', W / 2, 240, t, 0.3, 1.6, { fonts: f, size: 62, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.45, dOut: 0.25 });
        K.textFlow(ctx, '3600 帧，一帧一帧画。', W / 2, 860, t, 1.7, 3.25, { fonts: f, size: 54, weight: 600, color: alpha(p.ink, 0.92), align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.45, dOut: 0.25 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    // 11b · 改一行，从头再来（进度条跑到失速 → 归零）
    K.shot({
      id: 'p11-again', start: 3.4, end: 6.8, fadeIn: 0.25, fadeOut: 0.25,
      draw(ctx, t) {
        const gt = t0 + t;
        const lt = t - 3.4;
        rawText(ctx, 'size: 140 → 220', W / 2, 330, { fonts: fm, size: 72, weight: 600, color: alpha(p.ink, 0.78) });
        const cyc = (lt % 2.2) / 2.2;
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
          ctx.moveTo(bx1 + 26, by - 4);
          ctx.lineTo(bx1 + 78, by + 48);
          ctx.moveTo(bx1 + 78, by - 4);
          ctx.lineTo(bx1 + 26, by + 48);
          ctx.stroke();
          ctx.restore();
        }
        rawText(ctx, `${Math.round(pr * 100)}%`, W / 2, by - 26, { fonts: fm, size: 46, weight: 600, color: alpha(p.ink, 0.7) });
        K.textFlow(ctx, '改一行。', W / 2, 170, t, 3.65, 5.0, { fonts: f, size: 60, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.25 });
        K.textFlow(ctx, '从头再来。', W / 2, 760, t, 5.1, 6.6, { fonts: f, size: 58, weight: 700, color: p.accent, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.25 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    // 11c · 所以，拆开（时间轴切成 16 段）
    K.shot({
      id: 'p11-split', start: 6.8, end: 10.0, fadeIn: 0.25, fadeOut: 0.25,
      draw(ctx, t) {
        const gt = t0 + t;
        const lt = t - 6.8;
        K.pack('grid', ctx, t, e, { d: 0.25 });
        const n = 16, x0 = 200, x1 = 1720, gap = 8;
        const bw = (x1 - x0 - gap * (n - 1)) / n;
        for (let i = 0; i < n; i++) {
          const on = clamp((lt - 0.35 - i * 0.1) / 0.28);
          const bx = x0 + i * (bw + gap);
          ctx.save();
          ctx.strokeStyle = alpha(p.ink, 0.22);
          ctx.lineWidth = 1.5;
          ctx.strokeRect(bx, 500, bw, 90);
          if (on > 0) {
            const pulse = 0.35 + 0.25 * Math.sin(t * 3.2 - i * 0.4);
            ctx.fillStyle = alpha(p.accent, on < 1 ? 0.25 + 0.45 * on : 0.55 + pulse);
            ctx.fillRect(bx, 500, bw, 90);
          }
          ctx.restore();
        }
        K.textFlow(ctx, '所以，', W / 2, 250, t, 7.05, 8.2, { fonts: f, size: 60, weight: 600, color: alpha(p.ink, 0.85), align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.25 });
        K.textSlam(ctx, '拆开。', W / 2, 720, t, 8.2, { fonts: f, size: 130, weight: 700, color: p.accent, align: 'center' });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    // 11d · 一起渲；改哪段，只重渲哪段
    K.shot({
      id: 'p11-par', start: 10.0, end: 13.0, fadeIn: 0.25, fadeOut: 0.25,
      draw(ctx, t) {
        const gt = t0 + t;
        const lt = t - 10.0;
        K.pack('grid', ctx, t, e, { d: 0.25 });
        const bx0 = 190, bw = 360, gap = 40, by = 420, bh = 70;
        for (let L = 0; L < 4; L++) {
          const x = bx0 + L * (bw + gap);
          const rr = L === 1 ? lt > 1.55 : false;
          const prog = rr ? clamp((lt - 1.55) / 0.95) : clamp(lt / 1.5);
          const dim = (lt > 1.55 && L !== 1) ? 0.35 : 1;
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
        K.textFlow(ctx, '一起渲。', W / 2, 170, t, 10.25, 11.4, { fonts: f, size: 60, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.25 });
        K.textFlow(ctx, '改哪段，只重渲哪段。', W / 2, 860, t, 11.5, 12.85, { fonts: f, size: 54, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.25 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 12 · 拾取（87–99 · 14→12 s 压紧）────────────────────────────
export function buildS12(env, t0 = 87) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;
  const e = { W, H, cfg };

  // 元素场：18 列 × 7 行 小块（同一 path → 1 条 record）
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
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 34);
    ctx.lineTo(9, 26);
    ctx.lineTo(15, 42);
    ctx.lineTo(22, 39);
    ctx.lineTo(16, 23);
    ctx.lineTo(28, 23);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  const local = [
    // 12a · 元素场（0–2.3）
    K.shot({
      id: 'p12-field', start: 0, end: 2.3, fadeIn: 0.22, fadeOut: 0.22,
      draw(ctx, t) {
        const gt = t0 + t;
        field(ctx, t, 1);
        const sy = 220 + ((t * 0.55) % 1) * 560;
        ctx.save();
        ctx.fillStyle = alpha(p.accent, 0.2);
        ctx.fillRect(80, sy, W - 160, 4);
        ctx.restore();
        for (let k = 0; k < 3; k++) {
          const i = Math.floor(t * 2 + k) % 18;
          const j = (i * 3 + k * 2) % 7;
          const x = 120 + i * 96 - 12, y = 250 + j * 86 - 12;
          corners(ctx, x, y, x + 56, y + 56, { color: alpha(p.accent, 0.8), lw: 2.5, c: 12 });
        }
        rawText(ctx, `records  ${String(1200 + Math.round(t * 30)).padStart(4, '0')}`, W - 120, 170, { fonts: fm, size: 34, weight: 600, color: alpha(p.accent, 0.9), align: 'right' });
        K.textFlow(ctx, '每一笔，都留着出处。', W / 2, 170, t, 0.25, 2.1, { fonts: f, size: 52, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.45, dOut: 0.25 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    // 12b · 点中（2.3–5.4）
    K.shot({
      id: 'p12-pick', start: 2.3, end: 5.4, fadeIn: 0.22, fadeOut: 0.22,
      draw(ctx, t) {
        const gt = t0 + t;
        const lt = t - 2.3;
        field(ctx, t, 0.4);
        K.textFade(ctx, 'Kotonoha', W / 2, 560, t, 2.45, 5.3, { fonts: f, size: 160, weight: 700, color: p.ink, align: 'center', dIn: 0.3, dOut: 0.25 });
        const cp = easeOutCubic(clamp((lt - 0.15) / 0.75));
        const cx = lerp(1740, 1120, cp), cy = lerp(900, 520, cp);
        cursor(ctx, cx, cy, 1.6);
        if (lt >= 0.95) {
          const hit = clamp((lt - 0.95) / 0.4);
          K.sh.ring(ctx, 960, 500, 60 + 420 * easeOutCubic(hit), { color: alpha(p.accent, 0.85), lw: 4, a: 1 - hit });
          corners(ctx, 430, 380, 1490, 640, { color: p.accent, lw: 4, c: 34 });
          rawText(ctx, 'src/scenes/promo/act4.js:88:9 | text | Kotonoha | 1', W / 2, 740, { fonts: fm, size: 34, weight: 600, color: p.accent });
        }
        if (lt >= 1.4) {
          ctx.save();
          ctx.strokeStyle = alpha(p.accent, 0.3);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(960, 500, 400 + 30 * Math.sin(t * 2.2), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        K.textFlow(ctx, '点一下。', W / 2, 170, t, 2.55, 5.2, { fonts: f, size: 58, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.25 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    // 12c · 回到那一行（5.4–8.2）
    K.shot({
      id: 'p12-line', start: 5.4, end: 8.2, fadeIn: 0.22, fadeOut: 0.22,
      draw(ctx, t) {
        const gt = t0 + t;
        K.textFade(ctx, 'Kotonoha', 500, 520, t, 5.5, 8.15, { fonts: f, size: 108, weight: 700, color: p.ink, align: 'center', dIn: 0.3, dOut: 0.25 });
        corners(ctx, 250, 400, 750, 580, { color: p.accent, lw: 3.5, c: 26 });
        const CODE = [
          '// src/scenes/promo/act4.js',
          'export function buildS12(env, t0 = 87) {',
          '  ...',
          "  K.textFade(ctx, 'Kotonoha', 500, 520, t, 5.5, 8.15,",
          '    { fonts: f, size: 108, weight: 700, color: p.ink });',
          '  ...',
          '}',
        ];
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.3);
        ctx.lineWidth = 2;
        ctx.strokeRect(900, 300, 880, 500);
        ctx.restore();
        for (let i = 0; i < CODE.length; i++) {
          const ly = 370 + i * 62;
          const hot = i === 3 || i === 4;
          if (hot) {
            ctx.save();
            ctx.fillStyle = alpha(p.accent, 0.14);
            ctx.fillRect(906, ly - 42, 868, 56);
            ctx.restore();
          }
          rawText(ctx, String(38 + i).padStart(2, ' ') + '  ' + CODE[i], 926, ly, { fonts: fm, size: 30, weight: 500, color: hot ? p.accent : alpha(p.ink, 0.72), align: 'left' });
        }
        // 连线：元素右边 → 高亮行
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
        // 代码窗里的光标块（闪）
        ctx.save();
        ctx.globalAlpha = 0.45 + 0.45 * Math.sin(t * 9);
        ctx.fillStyle = p.accent;
        ctx.fillRect(1088, 300 + 500 - 44, 14, 30);
        ctx.restore();
        K.textFlow(ctx, '回到那一行。', W / 2, 170, t, 5.55, 8.05, { fonts: f, size: 58, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.25 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    // 12d · 改一个数（8.2–10.8）
    K.shot({
      id: 'p12-nudge', start: 8.2, end: 10.8, fadeIn: 0.22, fadeOut: 0.22,
      draw(ctx, t) {
        const gt = t0 + t;
        const lt = t - 8.2;
        const step = Math.floor(clamp((lt - 0.25) / 0.42, 0, 3));
        const dx = step * 8;
        K.textFade(ctx, 'Kotonoha', 470 + dx, 520, t, 8.35, 10.75, { fonts: f, size: 108, weight: 700, color: p.ink, align: 'center', dIn: 0.3, dOut: 0.25 });
        corners(ctx, 220 + dx, 400, 720 + dx, 580, { color: p.accent, lw: 3.5, c: 26 });
        rawText(ctx, `dx = +${dx}`, 1340, 420, { fonts: fm, size: 92, weight: 700, color: p.accent });
        rawText(ctx, 'Alt + →', 1340, 500, { fonts: fm, size: 46, weight: 600, color: alpha(p.ink, 0.75) });
        for (let k = 0; k < 4; k++) {
          ctx.save();
          ctx.fillStyle = alpha(k <= step ? p.accent : p.ink, k <= step ? 0.85 : 0.16);
          ctx.fillRect(1130 + k * 110, 560, 70, 12);
          ctx.restore();
        }
        // 流动轨道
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
        const mx = 220 + ((lt * 420) % 1480);
        ctx.save();
        ctx.fillStyle = alpha(p.accent, 0.8);
        ctx.fillRect(mx, 692, 26, 16);
        ctx.restore();
        K.textFlow(ctx, '改一个数。它跟着走。', W / 2, 170, t, 8.4, 10.65, { fonts: f, size: 56, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.4, dOut: 0.25 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    // 12e · 没有别人有这一层（10.8–12.0）
    K.shot({
      id: 'p12-end', start: 10.8, end: 12.0, fadeIn: 0.15, fadeOut: 0.25,
      draw(ctx, t) {
        const gt = t0 + t;
        const names = 'Remotion · HyperFrames · Motion Canvas · Revideo · moviepy · editly · manim · vapoursynth';
        rawText(ctx, names, W / 2, 760, { fonts: fm, size: 30, weight: 500, color: alpha(p.ink, 0.4) });
        K.textSlam(ctx, '8 个候选框架', W / 2, 400, t, 10.86, { fonts: f, size: 100, weight: 700, color: p.ink, align: 'center' });
        K.textSlam(ctx, '没一个能点。', W / 2, 570, t, 11.06, { fonts: f, size: 116, weight: 700, color: p.accent, align: 'center' });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}
