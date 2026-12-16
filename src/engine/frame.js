// 引擎入口：renderFrame(t) 是 preview / sheet / export 的唯一入口。
// 一帧只由片内时间 t 决定：不读 Date.now() / Math.random() / 帧间状态。
//
// 帧内次序：artist 坐标画（pick 在此捕获）→ post 变换（zoom / shake）→ Pick 记下 post（hit 逆变换用）。
import { buildShots } from '../scenes/index.js';
import { Pick, installPick } from './pick.js';
import { postState, applyPost, isIdentityPost } from './post.js';

export function createFilm({ canvas, cfg, assets = null, captions = null }) {
  const W = cfg.canvas.width, H = cfg.canvas.height;
  const palette = cfg.palette;
  const ctx = canvas.getContext('2d');
  installPick();
  Pick.configure({ W, H });
  ctx.__pick = true;

  const shots = buildShots({ cfg, W, H, assets, captions });
  const duration = cfg.timeline?.duration ?? Math.max(...shots.map((s) => s.end));
  let postOverride = null;   // 测试 / 调试：强制 post 变换（null = 用 cfg）

  function renderFrame(t) {
    Pick.beginFrame(t);
    Pick.setShot(null);
    const sx = canvas.width / W, sy = canvas.height / H;
    ctx.setTransform(sx, 0, 0, sy, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = palette.ground;
    ctx.fillRect(0, 0, W, H);
    for (const shot of shots) {
      if (t >= shot.start && t < shot.end) {
        Pick.setShot(shot.id);
        ctx.save();
        shot.draw(ctx, t);
        ctx.restore();
        Pick.setShot(null);
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    const post = postOverride ?? postState(t, cfg);
    Pick.setPostTransform(post);
    if (!isIdentityPost(post)) {
      const en = Pick.en;
      Pick.en = false;   // post 的整帧 drawImage 不记 record
      try { applyPost(canvas, post, { W, H, bg: palette.ground }); } finally { Pick.en = en; }
    }
  }

  return {
    renderFrame, duration, fps: cfg.canvas.fps, W, H, shots,
    setPostOverride(p) { postOverride = p || null; },
  };
}
