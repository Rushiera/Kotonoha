// act4.js — 「Kotonoha 宣传片」· 段 9–10：pick / 音频（82–100 s）
import { K } from '../../engine/kit.js';
import { fgLayer, rawText, MONO } from './util.js';

export const S9 = { id: 's9', n: 9, name: 'pick', start: 82, end: 94 };
export const S10 = { id: 's10', n: 10, name: '音频', start: 94, end: 100 };

const { clamp, lerp, prog, easeOutCubic, easeInOutCubic, hash1, alpha } = K;
const SEG_COUNT = 13;
const hudOf = (s) => ({ seg: s.n, segCount: SEG_COUNT, name: s.name, total: s.end - s.start });

// ── 段 9 · pick（82–94）─────────────────────────────────────────
export function buildS9(env, t0 = 0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const e = { W, H, cfg };
  const hud = hudOf(S9);
  const fm = MONO;

  // 模拟预览面：一块面板 + 大字 + 高亮框 + 光标
  const mock = (ctx, t, tIn, dx) => {
    ctx.fillStyle = alpha(p.ink, 0.03);
    ctx.fillRect(360, 280, 1200, 560);
    ctx.strokeStyle = alpha(p.ink, 0.2);
    ctx.lineWidth = 2;
    ctx.strokeRect(360, 280, 1200, 560);
    K.textFade(ctx, 'Kotonoha', 960 + dx, 520, t, tIn, 99, { fonts: f, size: 110, weight: 700, color: p.ink, align: 'center', dIn: 0.4 });
    ctx.fillStyle = alpha(p.accent, 0.85);
    ctx.fillRect(830 + dx, 560, 260, 6);
    // 高亮框（四角标）
    K.pack('frame', ctx, t, e, { x: 0.5 + dx / W, y: 0.5, w: 560, h: 190 });
    // 光标
    const cx = 1150 + dx, cy = 560;
    ctx.save();
    ctx.fillStyle = p.ink;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, cy + 34);
    ctx.lineTo(cx + 10, cy + 25);
    ctx.lineTo(cx + 17, cy + 42);
    ctx.lineTo(cx + 24, cy + 39);
    ctx.lineTo(cx + 17, cy + 22);
    ctx.lineTo(cx + 29, cy + 22);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  const local = [
    K.shot({
      id: 'p9-a', start: 0, end: 4.0, fadeIn: 0.3, fadeOut: 0.3,
      draw(ctx, t) {
        K.pack('grid', ctx, t, e, { d: 0.5 });
        K.textFlow(ctx, '每一个画出来的东西，都点得回去。', 960, 150, t, 0.4, 3.7, { fonts: f, size: 56, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
        mock(ctx, t, 0.5, 0);
        fgLayer(K, ctx, t, W, H, 0.5);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
    K.shot({
      id: 'p9-b', start: 4.0, end: 8.0, fadeIn: 0.3, fadeOut: 0.3,
      draw(ctx, t) {
        K.pack('grid', ctx, t, e, { d: 0.5 });
        K.textFlow(ctx, 'hover 高亮 → 点击定位源码 → Alt + 方向键微调。', 960, 150, t, 4.3, 7.7, { fonts: f, size: 50, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
        const dx = 24 * easeOutCubic(clamp((t - 6.2) / 0.6));
        mock(ctx, t, 4.3, dx);
        K.textFade(ctx, 'src/scenes/promo/act1.js:134:5|text|Kotonoha|1', 960, 900, t, 5.0, 7.9, { fonts: fm, size: 32, weight: 500, color: p.accent, align: 'center', dIn: 0.3 });
        K.textFade(ctx, 'dx +24', 1300, 620, t, 6.4, 7.9, { fonts: fm, size: 34, weight: 700, color: p.accent, align: 'left', dIn: 0.3 });
        fgLayer(K, ctx, t, W, H, 0.5);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
    K.shot({
      id: 'p9-c', start: 8.0, end: 12.0, fadeIn: 0.3, fadeOut: 0.5,
      draw(ctx, t) {
        K.pack('stars', ctx, t, e, { d: 0.6 });
        K.textFlow(ctx, 'pick key', 960, 250, t, 8.3, 11.7, { fonts: fm, size: 72, weight: 700, color: p.accent, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.4, dOut: 0.3 });
        K.textFlow(ctx, 'file : line : col | op | text | ordinal', 960, 420, t, 8.6, 11.7, { fonts: fm, size: 52, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
        K.textFlow(ctx, '8 个候选框架，都没有这一层。', 960, 660, t, 9.2, 11.7, { fonts: f, size: 54, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 20, dIn: 0.5, dOut: 0.3 });
        K.textFade(ctx, 'Remotion · HyperFrames · Motion Canvas · Revideo · moviepy · editly · manim · vapoursynth', 960, 820, t, 9.5, 11.8, { fonts: f, size: 30, weight: 400, color: alpha(p.ink, 0.5), align: 'center', dIn: 0.3 });
        fgLayer(K, ctx, t, W, H, 0.5);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}

// ── 段 10 · 音频（94–100）───────────────────────────────────────
export function buildS10(env, t0 = 0) {
  const { cfg, W, H } = env;
  const p = cfg.palette, f = cfg.fonts;
  const e = { W, H, cfg };
  const hud = hudOf(S10);
  const fm = MONO;

  const roll = (ctx, t) => {
    ctx.save();
    for (let i = 0; i < 26; i++) {
      const sd = i * 3.71 + 1.7;
      const row = Math.floor(hash1(sd) * 8);
      const x = 260 + ((hash1(sd + 2) * 1300 + t * 70) % 1300);
      const y = 600 + row * 26;
      const w = 26 + hash1(sd + 5) * 46;
      ctx.fillStyle = alpha(i % 5 === 0 ? p.accent : p.ink, 0.5);
      ctx.fillRect(x, y, w, 10);
    }
    ctx.restore();
  };

  const local = [
    K.shot({
      id: 'p10-a', start: 0, end: 3.0, fadeIn: 0.3, fadeOut: 0.3,
      draw(ctx, t) {
        K.pack('dust', ctx, t, e, { d: 0.5 });
        K.textFlow(ctx, '音乐也是代码', 960, 300, t, 0.4, 2.8, { fonts: f, size: 68, weight: 700, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 22, dIn: 0.5, dOut: 0.3 });
        K.textFlow(ctx, 'src/audio/theme.js', 960, 430, t, 0.8, 2.8, { fonts: fm, size: 46, weight: 600, color: p.accent, align: 'center', inDir: 'up', outDir: 'up', dist: 18, dIn: 0.5, dOut: 0.3 });
        roll(ctx, t);
        K.sh.bars(ctx, t, 260, 940, 60, { bw: 10, gap: 12, h: 140, color: p.accent, a: 0.5 });
        fgLayer(K, ctx, t, W, H, 0.5);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
    K.shot({
      id: 'p10-b', start: 3.0, end: 6.0, fadeIn: 0.3, fadeOut: 0.4,
      draw(ctx, t) {
        K.pack('dust', ctx, t, e, { d: 0.5 });
        K.textFlow(ctx, '一份乐谱 → synth → wav。', 960, 250, t, 3.3, 5.7, { fonts: f, size: 60, weight: 600, color: p.ink, align: 'center', inDir: 'up', outDir: 'up', dist: 22, dIn: 0.5, dOut: 0.3 });
        const boxes = [['theme.js', 300], ['synth.mjs', 780], ['score.wav', 1260]];
        for (let i = 0; i < 3; i++) {
          const [nm, bx] = boxes[i];
          const on = clamp((t - (3.5 + i * 0.5)) / 0.35);
          ctx.strokeStyle = alpha(p.ink, 0.25 + 0.4 * on);
          ctx.lineWidth = 2;
          ctx.strokeRect(bx, 420, 360, 120);
          K.textFade(ctx, nm, bx + 180, 492, t, 3.4 + i * 0.5, 99, { fonts: fm, size: 40, weight: 600, color: i === 2 ? p.accent : p.ink, align: 'center', dIn: 0.3 });
          if (i < 2) {
            const ax = bx + 360, ay = 480;
            ctx.fillStyle = alpha(p.ink, 0.4 + 0.4 * on);
            ctx.fillRect(ax + 20, ay - 2, 70, 4);
            ctx.beginPath();
            ctx.moveTo(ax + 90, ay - 10); ctx.lineTo(ax + 110, ay); ctx.lineTo(ax + 90, ay + 10);
            ctx.closePath();
            ctx.fill();
          }
        }
        roll(ctx, t);
        K.sh.bars(ctx, t, 260, 940, 60, { bw: 10, gap: 12, h: 140, color: p.accent, a: 0.5 });
        fgLayer(K, ctx, t, W, H, 0.5);
        K.hud(ctx, t, cfg, W, H, hud);
      },
    }),
  ];
  return K.shiftShots(local, t0);
}
