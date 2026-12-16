// 03_end — 片尾卡（10–12 s）：wipe 擦入（ltr）+ 强调条 + 标题 + 副文案。M3-c：wipe 转场样例
import { alpha } from '../engine/palette.js';
import { text, textBlock } from '../engine/type.js';

const START = 10;
const END = 12;

export function endShot({ cfg, W, H }) {
  const p = cfg.palette, fonts = cfg.fonts;

  return {
    id: 'end',
    start: START,
    end: END,
    wipeIn: { dur: 0.5, dir: 'ltr' },
    draw(ctx) {
      ctx.fillStyle = p.ground;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = p.accent;
      ctx.fillRect(W / 2 - 90, 470, 180, 6);

      text(ctx, 'Kotonoha', W / 2, 600, { fonts, size: 120, weight: 700, color: p.ink });
      textBlock(ctx, '每帧 = 片内时间 t 的纯函数', W / 2, 690, {
        fonts, size: 40, weight: 400, color: alpha(p.ink, 0.7),
      });
    },
  };
}
