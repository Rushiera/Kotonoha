// 引擎入口：renderFrame(t) 是 preview / sheet / export 的唯一入口。
// 一帧只由片内时间 t 决定：不读 Date.now() / Math.random() / 帧间状态。
import { buildShots } from '../scenes/index.js';

export function createFilm({ canvas, cfg }) {
  const W = cfg.canvas.width, H = cfg.canvas.height;
  const palette = cfg.palette;
  const ctx = canvas.getContext('2d');
  const shots = buildShots({ cfg, W, H });
  const duration = cfg.timeline?.duration ?? Math.max(...shots.map((s) => s.end));

  function renderFrame(t) {
    const sx = canvas.width / W, sy = canvas.height / H;
    ctx.setTransform(sx, 0, 0, sy, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = palette.ground;
    ctx.fillRect(0, 0, W, H);
    for (const shot of shots) {
      if (t >= shot.start && t < shot.end) {
        ctx.save();
        shot.draw(ctx, t);
        ctx.restore();
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  return { renderFrame, duration, fps: cfg.canvas.fps, W, H, shots };
}
