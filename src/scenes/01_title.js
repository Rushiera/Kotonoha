// 01_title — M2 的 5 秒标题卡：光晕慢漂移 · 标题淡入 · 副标题 · 强调条 · 小方块。
import { clamp, lerp, prog, easeOutCubic, easeInOutCubic } from '../engine/geom.js';
import { alpha } from '../engine/palette.js';
import { text } from '../engine/type.js';

export function titleShot({ cfg, W, H }) {
  const p = cfg.palette, fonts = cfg.fonts;
  const dur = 5;   // 本镜自己的跨度（cfg.timeline.duration 是全片总长）

  return {
    id: 'title',
    start: 0,
    end: dur,
    fadeOut: 0.5,
    draw(ctx, t) {
      const k = clamp(t / dur);

      // 光晕：全片慢漂移
      const gx = W / 2 + lerp(-90, 90, k), gy = H / 2 + lerp(-45, 45, k);
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, 510);
      g.addColorStop(0, alpha(p.accent, 0.2));
      g.addColorStop(1, alpha(p.accent, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // 标题：上移 45 + 淡入（0–0.6 s）
      const p1 = easeOutCubic(prog(t, 0, 0.6));
      ctx.globalAlpha = p1;
      text(ctx, 'Kotonoha', W / 2, 570 + (1 - p1) * 45, { fonts, size: 144, weight: 700, color: p.ink });

      // 副标题：上移 24 + 淡入（0.5–1.1 s）
      const p2 = easeOutCubic(prog(t, 0.5, 1.1));
      ctx.globalAlpha = p2;
      text(ctx, '代码出的第一支片', W / 2, 720 + (1 - p2) * 24, { fonts, size: 48, weight: 400, color: alpha(p.ink, 0.72) });

      // 强调条：从左长出（0.8–1.6 s）
      const p3 = easeInOutCubic(prog(t, 0.8, 1.6));
      ctx.globalAlpha = 1;
      ctx.fillStyle = p.accent;
      ctx.fillRect(W / 2 - 315, 780, 630 * p3, 9);

      // 小方块：全片线性横移
      ctx.fillRect(lerp(120, W - 156, k), H - 108, 36, 36);
    },
  };
}
