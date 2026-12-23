// act5.js — 「Kotonoha 宣传片」· 段 11–13：导出 / 质量 / 收尾（100–120 s）
import { K } from '../../engine/kit.js';
import { fgLayer, MONO } from './util.js';

export const S11 = { id: 's11', n: 11, name: '导出', start: 100, end: 108 };
export const S12 = { id: 's12', n: 12, name: '质量', start: 108, end: 114 };
export const S13 = { id: 's13', n: 13, name: '收尾', start: 114, end: 120 };

const { clamp, prog, easeOutCubic, alpha } = K;
const SEG_COUNT = 13;
const hudOf = (s) => ({ seg: s.n, segCount: SEG_COUNT, name: s.name, total: s.end - s.start });

// ── 段 11 · 导出（100–108）──────────────────────────────────────
export function buildS11(env, t0 = 0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const e = { W, H, cfg };
  const hud = hudOf(S11);
  const fm = MONO;

  const local = [
    K.shot({
      id: 'p11-par', start: 0, end: 4.5, fadeIn: 0.3, fadeOut: 0.5,
      draw(ctx, t) {
        K.pack('grid', ctx, t, e, { d: 0.5 });
        K.textFlow(ctx, '分段并行 → concat → 音轨一次混。', 960, 130, t, 0.4, 4.2, { fonts: f, size: 54, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
        K.textFlow(ctx, '13 段 × jobs 4', 960, 240, t, 0.7, 4.2, { fonts: fm, size: 40, weight: 600, color: p.accent, align: 'center', inDir: 'up', outDir: 'up', dist: 16, dIn: 0.4, dOut: 0.3 });

        const n = 13;
        const bx0 = 200, bx1 = 1720, gap = 10;
        const bw = (bx1 - bx0 - gap * (n - 1)) / n;
        for (let i = 0; i < n; i++) {
          const x = bx0 + i * (bw + gap);
          const p0 = clamp((t - (0.5 + i * 0.2)) / 1.3);
          ctx.fillStyle = alpha(p.ink, 0.12);
          ctx.fillRect(x, 380, bw, 140);
          ctx.fillStyle = alpha(p.accent, 0.8);
          ctx.fillRect(x, 380 + 140 * (1 - p0), bw, 140 * p0);
        }
        const cp = easeOutCubic(clamp((t - 3.3) / 0.8));
        if (cp > 0) {
          ctx.fillStyle = alpha(p.accent, 0.8);
          ctx.fillRect(bx0, 620, (bx1 - bx0) * cp, 20);
          K.textFade(ctx, 'concat -c copy', 960, 700, t, 3.4, 4.3, { fonts: fm, size: 36, weight: 600, color: alpha(p.ink, 0.7), align: 'center', dIn: 0.3 });
        }
        fgLayer(K, ctx, t, W, H, 0.5);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
    K.shot({
      id: 'p11-inc', start: 4.5, end: 8.0, fadeIn: 0.3, fadeOut: 0.4,
      draw(ctx, t) {
        K.pack('grid', ctx, t, e, { d: 0.5 });
        K.textFlow(ctx, '段哈希增量', 960, 200, t, 4.8, 7.7, { fonts: f, size: 60, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
        K.textFlow(ctx, '无改 25 秒 · 改一段 124 秒', 960, 380, t, 5.2, 7.7, { fonts: f, size: 62, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
        K.textFlow(ctx, 'PSNR 59.32 dB', 960, 560, t, 5.8, 7.7, { fonts: fm, size: 54, weight: 700, color: p.accent, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.5, dOut: 0.3 });
        fgLayer(K, ctx, t, W, H, 0.5);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.05 };
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 12 · 质量（108–114）──────────────────────────────────────
export function buildS12(env, t0 = 0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const e = { W, H, cfg };
  const hud = hudOf(S12);
  const fm = MONO;

  const ROWS = [
    ['check.mjs', '0 notes'],
    ['pick-selftest', '15 / 15'],
    ['three-selftest', '15 / 15'],
    ['smoke', '12 / 12'],
  ];

  const local = [
    K.shot({
      id: 'p12-qa', start: 0, end: 6.0, fadeIn: 0.3, fadeOut: 0.5,
      draw(ctx, t) {
        K.pack('stars', ctx, t, e, { d: 0.5 });
        K.textFlow(ctx, '质量面', 960, 150, t, 0.3, 5.7, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
        for (let i = 0; i < ROWS.length; i++) {
          const y = 360 + i * 120;
          const tIn = 0.5 + i * 0.45;
          K.textFade(ctx, ROWS[i][0], 480, y, t, tIn, 5.9, { fonts: fm, size: 46, weight: 600, color: p.ink, align: 'left', dIn: 0.35 });
          K.textFade(ctx, ROWS[i][1], 1440, y, t, tIn + 0.15, 5.9, { fonts: fm, size: 46, weight: 700, color: p.accent, align: 'right', dIn: 0.35 });
        }
        K.textFlow(ctx, 'check 0 notes · selftest 15/15 · smoke 一键回归。', 960, 940, t, 2.8, 5.8, { fonts: f, size: 40, weight: 500, color: alpha(p.ink, 0.8), align: 'center', inDir: 'up', outDir: 'up', dist: 16, dIn: 0.4, dOut: 0.3 });
        fgLayer(K, ctx, t, W, H, 0.5);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 13 · 收尾（114–120）──────────────────────────────────────
export function buildS13(env, t0 = 0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const e = { W, H, cfg };
  const hud = hudOf(S13);
  const fm = MONO;

  const local = [
    K.shot({
      id: 'p13-stats', start: 0, end: 2.8, fadeIn: 0.3, fadeOut: 0.3,
      draw(ctx, t) {
        K.pack('stars', ctx, t, e, { d: 0.5 });
        K.textFade(ctx, '上一支片「Majordomo 自述」', 960, 300, t, 0.2, 2.7, { fonts: f, size: 36, weight: 400, color: alpha(p.ink, 0.55), align: 'center', dIn: 0.3 });
        K.textFlow(ctx, '37 pack · 3D 层 · 87 镜 · 93 句', 960, 450, t, 0.4, 2.6, { fonts: f, size: 62, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
        K.textFlow(ctx, '10200 帧 · 340 秒', 960, 570, t, 0.9, 2.6, { fonts: f, size: 62, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
        fgLayer(K, ctx, t, W, H, 0.5);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
    K.shot({
      id: 'p13-end', start: 2.8, end: 6.0, fadeIn: 0.3, fadeOut: 0.6,
      draw(ctx, t) {
        K.pack('stars', ctx, t, e, { d: 0.7 });
        K.kinetic(ctx, 'Kotonoha', 960, 470, t - 2.9, { fonts: f, size: 190, weight: 700, color: p.ink, stagger: 0.05, dur: 0.5, rise: 28, align: 'center' });
        K.textFlow(ctx, '用代码出片', 960, 580, t, 3.6, 5.6, { fonts: f, size: 56, weight: 400, color: alpha(p.ink, 0.85), align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.4 });
        K.textFlow(ctx, 'github.com/Rushiera/Kotonoha', 960, 760, t, 4.0, 5.6, { fonts: fm, size: 44, weight: 600, color: p.accent, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.5, dOut: 0.4 });
        fgLayer(K, ctx, t, W, H, 0.6);
        K.hud(ctx, t, cfg, W, H, hud);
        return { glow: 0.07 * prog(t, 2.8, 3.8) };
      },
    }),
  ];
  return K.shiftShots(local, t0);
}
