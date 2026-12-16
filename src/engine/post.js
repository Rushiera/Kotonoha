// post.js — 全片后处理：post 变换（zoom / shake）在帧末整帧施加。
//
// 次序（design-shape §2.4 / §六-2）：
//   scene 画在 artist 坐标（pick record 也是 artist 坐标）
//     → post 变换（绕画面中心 zoom + 平移 shake）：dst = center + scale*(src - center) + (dx, dy)
//       → 画面效果（vignette 等；可后补）
//   pick：hit 前先逆 post（Pick.toArtist）→ 在 artist 坐标里命中；高亮框用 Pick.boxToScreen 正变换。
//
// 纯函数：postState(t, cfg) 只依赖 t 与 cfg。

export function isIdentityPost(p) {
  return !p || (p.scale === 1 && !p.dx && !p.dy);
}

/** t 时刻的 post 变换（virtual px / 比例）。未启用 → identity。 */
export function postState(t, cfg) {
  const out = { scale: 1, dx: 0, dy: 0 };
  const post = cfg && cfg.post;
  if (!post || !post.enabled) return out;

  const z = post.zoom;
  if (z && z.amount) {
    const period = z.period || 2;
    const phase = ((t % period) + period) % period;
    // 0 → amount 的平滑呼吸（cos 缓起缓落）
    out.scale = 1 + z.amount * (0.5 - 0.5 * Math.cos((2 * Math.PI * phase) / period));
  }
  const s = post.shake;
  if (s && s.amp) {
    const w = 2 * Math.PI * (s.hz || 10);
    out.dx = s.amp * Math.sin(w * t);
    out.dy = s.amp * Math.cos(w * t * 1.31);
  }
  return out;
}

let scratch = null;
function getScratch(w, h) {
  if (!scratch) {
    scratch = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : document.createElement('canvas');
    scratch.width = w;
    scratch.height = h;
  }
  if (scratch.width !== w || scratch.height !== h) { scratch.width = w; scratch.height = h; }
  return scratch;
}

/**
 * 把 post 变换施加到 canvas 像素上（原地）。
 * @param canvas 目标 canvas（已经是渲染好的 artist 帧）
 * @param p      { scale, dx, dy }（virtual px）
 * @param W,H    虚拟画面尺寸（cfg.canvas）
 * @param bg     缩放露边时的底色（palette.ground）
 */
export function applyPost(canvas, p, { W, H, bg = '#000' } = {}) {
  if (isIdentityPost(p)) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const k = w / W;                       // device px per virtual px
  const buf = getScratch(w, h);
  const bctx = buf.getContext('2d');

  bctx.setTransform(1, 0, 0, 1, 0, 0);
  bctx.fillStyle = bg;
  bctx.fillRect(0, 0, w, h);
  bctx.translate(w / 2 + p.dx * k, h / 2 + p.dy * k);
  bctx.scale(p.scale, p.scale);
  bctx.translate(-w / 2, -h / 2);
  bctx.drawImage(canvas, 0, 0);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(buf, 0, 0);
}
