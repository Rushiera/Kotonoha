// 引擎入口：renderFrame(t) 是 preview / sheet / export 的唯一入口。
// 一帧只由片内时间 t 决定：不读 Date.now() / Math.random() / 帧间状态。
//
// 帧内次序：artist 坐标画（pick 在此捕获）→ post 变换（zoom / shake）→ Pick 记下 post（hit 逆变换用）。
import { buildShots } from '../scenes/index.js';
import { Pick, installPick } from './pick.js';
import { postState, applyPost, isIdentityPost } from './post.js';

let fadeScratch = null;
function getFadeScratch(w, h) {
  if (!fadeScratch) fadeScratch = document.createElement('canvas');
  if (fadeScratch.width !== w || fadeScratch.height !== h) { fadeScratch.width = w; fadeScratch.height = h; }
  return fadeScratch;
}

// 转场：shot 可选 fadeIn / fadeOut（秒）—— start 起 / end 前的线性 alpha
function shotAlpha(shot, t) {
  let a = 1;
  if (shot.fadeIn > 0) a = Math.min(a, (t - shot.start) / shot.fadeIn);
  if (shot.fadeOut > 0) a = Math.min(a, (shot.end - t) / shot.fadeOut);
  return a < 0 ? 0 : a > 1 ? 1 : a;
}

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
        const a = shotAlpha(shot, t);
        if (a >= 1) {
          ctx.save();
          shot.draw(ctx, t);
          ctx.restore();
        } else {
          // fade：先画到离屏（透明底）再按 alpha 合成 —— 相邻镜重叠时即 crossfade
          const sc = getFadeScratch(canvas.width, canvas.height);
          const sctx = sc.getContext('2d');
          sctx.setTransform(1, 0, 0, 1, 0, 0);
          sctx.clearRect(0, 0, sc.width, sc.height);
          sctx.setTransform(sx, 0, 0, sy, 0, 0);
          sctx.globalAlpha = 1;
          sctx.save();
          shot.draw(sctx, t);
          sctx.restore();
          ctx.save();
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.globalAlpha = a;
          const en = Pick.en;
          Pick.en = false;   // 合成那次 drawImage 不记 record
          try { ctx.drawImage(sc, 0, 0); } finally { Pick.en = en; }
          ctx.restore();
        }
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
