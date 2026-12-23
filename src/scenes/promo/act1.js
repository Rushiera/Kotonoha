// act1.js — 「Kotonoha 宣传片」v2 · 段 1–3：t / 函数 / 一行（0–27 s）
// v2 叙事：t 是主角（一个数字，从 0 走到 135）。
import { K } from '../../engine/kit.js';
import { chrome, rawText, MONO } from './util.js';

export const S1 = { id: 's1', n: 1, name: 't', start: 0, end: 7 };
export const S2 = { id: 's2', n: 2, name: '函数', start: 7, end: 17 };
export const S3 = { id: 's3', n: 3, name: '一行', start: 17, end: 27 };

const { clamp, lerp, prog, easeOutCubic, easeInOutCubic, hash1, alpha } = K;

// ── 段 1 · t（0–7）──────────────────────────────────────────────
export function buildS1(env, t0 = 0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;

  const local = [
    K.shot({
      id: 'p1-count', start: 0, end: 3.5,
      draw(ctx, t) {
        const gt = t0 + t;
        // 背景巨型 t 字形 + 中央计数器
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
        K.textFlow(ctx, '一个数字。', W / 2, 850, t, 0.8, 3.4, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p1-name', start: 3.5, end: 7.0, fadeIn: 0.3, fadeOut: 0.4,
      draw(ctx, t) {
        const gt = t0 + t;
        // 粒子向中心汇聚（由散 → 聚）
        ctx.save();
        ctx.fillStyle = alpha(p.accent, 0.75);
        ctx.beginPath();
        for (let i = 0; i < 70; i++) {
          const sd = i * 4.91 + 0.7;
          const ang = hash1(sd) * Math.PI * 2 + t * 0.25;
          const r0 = 340 + hash1(sd + 2) * 560;
          const pr = easeOutCubic(clamp((t - hash1(sd + 5) * 0.5) / 1.1));
          const r = lerp(r0, 16, pr) + Math.sin(t * 1.7 + i * 0.3) * 9 * pr;
          ctx.rect(W / 2 + Math.cos(ang) * r - 3, 510 + Math.sin(ang) * r * 0.62 - 3, 6, 6);
        }
        ctx.fill();
        ctx.restore();
        // 呼吸环（让收束之后还在动）
        ctx.save();
        ctx.strokeStyle = alpha(p.accent, 0.4);
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(W / 2, 510, 250 + 36 * Math.sin(t * 2.1), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        K.textSlam(ctx, '它叫 t。', W / 2, 500, t, 0.35, { fonts: f, size: 116, weight: 700, color: p.ink, align: 'center' });
        K.textFlow(ctx, '你给它的每一个数，都是一帧。', W / 2, 690, t, 1.3, 3.15, { fonts: f, size: 52, weight: 600, color: alpha(p.ink, 0.92), align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 2 · 函数（7–17）────────────────────────────────────────────
export function buildS2(env, t0 = 7) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const fm = MONO;

  const local = [
    K.shot({
      id: 'p2-flow', start: 0, end: 5.6, fadeIn: 0.3, fadeOut: 0.3,
      draw(ctx, t) {
        const gt = t0 + t;
        // 左：t 的读数
        rawText(ctx, 't', 210, 470, { fonts: fm, size: 92, weight: 700, color: p.accent, align: 'left' });
        rawText(ctx, gt.toFixed(2), 210, 545, { fonts: fm, size: 44, weight: 500, color: alpha(p.ink, 0.7), align: 'left' });
        // 流线：左 → 框
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.25);
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 10]);
        ctx.beginPath();
        ctx.moveTo(330, 500); ctx.lineTo(690, 500);
        ctx.moveTo(1230, 500); ctx.lineTo(1540, 500);
        ctx.stroke();
        ctx.setLineDash([]);
        // 线上的流动点
        ctx.fillStyle = p.accent;
        const u1 = ((t * 0.85) % 1 + 1) % 1;
        ctx.fillRect(lerp(330, 690, u1) - 4, 496, 8, 8);
        const u2 = ((t * 0.85 + 0.5) % 1 + 1) % 1;
        ctx.fillRect(lerp(1230, 1540, u2) - 4, 496, 8, 8);
        ctx.restore();
        // 中央：函数框
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.4);
        ctx.lineWidth = 2.5;
        ctx.strokeRect(690, 415, 540, 170);
        ctx.restore();
        K.textFade(ctx, 'draw(ctx, t)', 960, 516, t, 0.3, 5.4, { fonts: fm, size: 62, weight: 700, color: p.ink, align: 'center', dIn: 0.4, dOut: 0.3 });
        // 右：预览窗
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.3);
        ctx.lineWidth = 2;
        ctx.strokeRect(1540, 380, 320, 240);
        ctx.restore();
        const on = easeOutCubic(clamp((t - 1.6) / 0.8));
        if (on > 0) {
          ctx.save();
          ctx.globalAlpha = on;
          ctx.strokeStyle = alpha(p.accent, 0.9);
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(1700, 500, 44 + 10 * Math.sin(t * 2.2), 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = alpha(p.ink, 0.8);
          ctx.fillRect(1620, 610, 200 * on, 4);
          ctx.restore();
          K.textFade(ctx, '一帧', 1700, 516, t, 1.8, 5.4, { fonts: f, size: 46, weight: 700, color: p.ink, align: 'center', dIn: 0.5, dOut: 0.3 });
        }
        K.textFlow(ctx, '给它一个 t。', W / 2, 800, t, 0.4, 3.1, { fonts: f, size: 60, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
        K.textFlow(ctx, '它画一帧。', W / 2, 800, t, 3.3, 5.4, { fonts: f, size: 60, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
    K.shot({
      id: 'p2-fn', start: 5.6, end: 10.0, fadeIn: 0.3, fadeOut: 0.4,
      draw(ctx, t) {
        const gt = t0 + t;
        // 左边三行代码，右边按同一个公式长出来的字
        const LINES = [
          'const p = easeOutCubic(prog(t, 0, 0.8));',
          'ctx.globalAlpha = p;',
          "text(ctx, 'Kotonoha', 960, 540, { size: 140 });",
        ];
        ctx.save();
        ctx.strokeStyle = alpha(p.ink, 0.22);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(72, 300, 940, 330);
        ctx.restore();
        for (let i = 0; i < LINES.length; i++) {
          rawText(ctx, LINES[i], 104, 390 + i * 84, { fonts: fm, size: 31, weight: 500, color: alpha(p.ink, i === 0 ? 0.86 : 0.7), align: 'left' });
        }
        // 代码窗扫描线（持续动）
        ctx.save();
        ctx.fillStyle = alpha(p.accent, 0.14);
        ctx.fillRect(72, 300 + ((t * 0.6) % 1) * 330, 940, 3);
        ctx.restore();
        // 右边：结果（按 easeOutCubic(prog(t,0,0.8)) 出现 → 循环演示）
        const cyc = (t * 0.9) % 2.2;                // 每 2.2 s 一轮
        const pp = easeOutCubic(clamp(cyc / 0.8));
        ctx.save();
        ctx.globalAlpha = pp;
        K.textFade(ctx, 'Kotonoha', 1420, 560, t, 0, 99, { fonts: f, size: 140, weight: 700, color: p.ink, align: 'center', dIn: 0.01, dOut: 0.01 });
        ctx.restore();
        K.textFlow(ctx, '函数里，只有 t。', W / 2, 800, t, 0.5, 4.0, { fonts: f, size: 58, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 3 · 一行（17–27）──────────────────────────────────────────
export function buildS3(env, t0 = 17) {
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
      id: 'p3-edit', start: 0, end: 10, fadeIn: 0.25, fadeOut: 0.4,
      draw(ctx, t) {
        const gt = t0 + t;
        const big = t >= 5.0;          // 改 size
        const acc = t >= 6.7;          // 改 color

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
          const hot = (i === 4 && t >= 4.6 && t < 6.4) || (i === 5 && t >= 6.3);
          if (hot) {
            ctx.save();
            ctx.fillStyle = alpha(p.accent, 0.14);
            ctx.fillRect(84, 160 + 60 + i * 62 - 42, 936, 58);
            ctx.restore();
          }
          rawText(ctx, line, 104, 230 + 60 + i * 62, { fonts: fm, size: 32, weight: 500, color: hot ? p.accent : alpha(p.ink, 0.78), align: 'left' });
        }
        // 改的那一下：光标横条
        if (t >= 4.6 && t < 6.4) {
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
        K.textFade(ctx, 'Kotonoha', cxT, 540, t, 0.7, 99, { fonts: f, size: sz, weight: 700, color: col, align: 'center', dIn: 0.5 });
        // 改完后的下划线也变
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

        // 台词
        K.textFlow(ctx, '改一行。', 500, 940, t, 3.4, 6.0, { fonts: f, size: 58, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
        K.textFlow(ctx, '全片跟着变。', 1459, 940, t, 6.2, 9.4, { fonts: f, size: 58, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
        chrome(ctx, gt, cfg, W, H);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}
