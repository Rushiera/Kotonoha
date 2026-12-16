// 02_photo — M3 第一镜：图片（Ken Burns 缓推）+ 多行文字 + captions 字幕。
// 素材 = createFilm({assets}) → buildShots(env.assets)（cfg.assets: {name: url}）；
// 字幕 = data/captions.json → createFilm({captions}) → env.captions。
import { clamp, lerp, prog, easeOutCubic } from '../engine/geom.js';
import { alpha } from '../engine/palette.js';
import { textBlock } from '../engine/type.js';
import { drawCaption } from '../engine/captions.js';

const START = 5;
const END = 10;

export function photoShot({ cfg, W, H, assets, captions }) {
  const p = cfg.palette;
  const fonts = cfg.fonts;
  const img = assets?.demo ?? null;
  const span = END - START;

  return {
    id: 'photo',
    start: START,
    end: END,
    draw(ctx, t) {
      const k = clamp((t - START) / span);
      const fade = easeOutCubic(prog(t, START, START + 0.5));

      ctx.save();
      ctx.globalAlpha = fade;

      if (img) {
        // Ken Burns：1.0 → 1.08，按画布中心缓推（cover 裁切）
        const s = lerp(1.0, 1.08, k);
        const dw = W * s, dh = H * s;
        ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
      } else {
        ctx.fillStyle = p.ground;
        ctx.fillRect(0, 0, W, H);
      }

      // 底部压暗，托字幕
      const g = ctx.createLinearGradient(0, H * 0.55, 0, H);
      g.addColorStop(0, alpha(p.ground, 0));
      g.addColorStop(1, alpha(p.ground, 0.85));
      ctx.fillStyle = g;
      ctx.fillRect(0, H * 0.55, W, H * 0.45);

      // 主文案（textBlock：多行 + 居中）
      textBlock(ctx, '用代码出片的第二镜', W / 2, 300, {
        fonts, size: 96, weight: 700, color: p.ink, maxWidth: Math.round(W * 0.72),
      });
      textBlock(ctx, '图片素材（assets）+ 字幕（data/captions.json）接进真场景', W / 2, 400, {
        fonts, size: 40, weight: 400, color: alpha(p.ink, 0.75), maxWidth: Math.round(W * 0.72),
      });
      ctx.restore();

      // 字幕（可选）：底部居中，命中才画
      drawCaption(ctx, captions, t, {
        fonts, W, H, size: 44, weight: 500, color: p.ink, bottom: 96,
      });
    },
  };
}
