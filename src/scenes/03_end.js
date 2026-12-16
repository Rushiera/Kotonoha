// 03_end — 片尾卡（9.5–12 s · 9.5–10 wipe 擦入盖在 02_photo 上）：wipe 转场（ltr）+ 强调条 + 标题 + 副文案
import { alpha } from '../engine/palette.js';
import { text, textBlock } from '../engine/type.js';
import { clamp, lerp } from '../engine/geom.js';

const START = 9.5;
const END = 12;

export function endShot({ cfg, W, H }) {
  const p = cfg.palette, fonts = cfg.fonts;

  return {
    id: 'end',
    start: START,
    end: END,
    wipeIn: { dur: 0.5, dir: 'ltr' },
    draw(ctx, t) {
      ctx.fillStyle = p.ground;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = p.accent;
      ctx.fillRect(W / 2 - 90, 470, 180, 6);

      text(ctx, 'Kotonoha', W / 2, 600, { fonts, size: 120, weight: 700, color: p.ink });
      textBlock(ctx, '每帧 = 片内时间 t 的纯函数', W / 2, 690, {
        fonts, size: 40, weight: 400, color: alpha(p.ink, 0.7),
      });

      // 小方块：片尾缓移（check 的 still 规则要求画面有运动）
      const k = clamp((t - START) / (END - START));
      ctx.fillRect(lerp(120, W - 156, k), H - 108, 36, 36);
    },
  };
}
