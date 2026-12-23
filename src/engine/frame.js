// 引擎入口：renderFrame(t) 是 preview / sheet / export 的唯一入口。
// 一帧只由片内时间 t 决定：不读 Date.now() / Math.random() / 帧间状态。
//
// 帧内次序：artist 坐标画（pick 在此捕获）→ post 变换（zoom / shake）→ Pick 记下 post（hit 逆变换用）。
import { buildShots } from '../scenes/index.js';
import { Pick, installPick } from './pick.js';
import { postState, applyPost, isIdentityPost } from './post.js';
import { mergeFx, applyFrameFx } from './frame-fx.js';
import { clamp, easeOutCubic, easeInOutCubic } from './geom.js';

let fadeScratch = null;
function getFadeScratch(w, h) {
  if (!fadeScratch) fadeScratch = document.createElement('canvas');
  if (fadeScratch.width !== w || fadeScratch.height !== h) { fadeScratch.width = w; fadeScratch.height = h; }
  return fadeScratch;
}

const FADE_EASE = { linear: (x) => x, out: easeOutCubic, smooth: easeInOutCubic };

// 转场：shot 可选 fadeIn / fadeOut（秒）· fadeEase（linear | out | smooth）
function shotAlpha(shot, t) {
  let a = 1;
  const ez = FADE_EASE[shot.fadeEase] || FADE_EASE.linear;
  if (shot.fadeIn > 0) a = Math.min(a, ez(clamp((t - shot.start) / shot.fadeIn)));
  if (shot.fadeOut > 0) a = Math.min(a, ez(clamp((shot.end - t) / shot.fadeOut)));
  return a;
}

// 擦除转场：shot 可选 wipeIn / wipeOut = { dur, dir }（dir: ltr | rtl | ttb | btt）
function shotWipe(shot, t) {
  const wi = shot.wipeIn, wo = shot.wipeOut;
  if (!wi && !wo) return null;
  let p = 1;
  if (wi && wi.dur > 0) p = Math.min(p, (t - shot.start) / wi.dur);
  if (wo && wo.dur > 0) p = Math.min(p, (shot.end - t) / wo.dur);
  return { dir: (wi || wo).dir || 'ltr', p: clamp(p) };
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
    const frameFx = {};   // 帧末 post fx token（shot.draw 的返回值合并）
    for (const shot of shots) {
      if (t >= shot.start && t < shot.end) {
        Pick.setShot(shot.id);
        const a = shotAlpha(shot, t);
        const wipe = shotWipe(shot, t);
        if (a >= 1 && !wipe) {
          ctx.save();
          const r = shot.draw(ctx, t);
          ctx.restore();
          mergeFx(frameFx, r);
        } else {
          // fade：先画到离屏（透明底）再按 alpha 合成 —— 相邻镜重叠时即 crossfade
          const sc = getFadeScratch(canvas.width, canvas.height);
          const sctx = sc.getContext('2d');
          sctx.__pick = true;   // v2.3：过渡帧也记 pick record（否则 fade/wipe 帧的文案可见窗被吃掉）
          sctx.setTransform(1, 0, 0, 1, 0, 0);
          sctx.clearRect(0, 0, sc.width, sc.height);
          sctx.setTransform(sx, 0, 0, sy, 0, 0);
          sctx.globalAlpha = 1;
          sctx.save();
          const r = shot.draw(sctx, t);
          sctx.restore();
          mergeFx(frameFx, r);
          ctx.save();
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.globalAlpha = a;
          if (wipe) {
            const cw = canvas.width, ch = canvas.height, p = wipe.p;
            ctx.beginPath();
            if (wipe.dir === 'iris') ctx.arc(cw / 2, ch / 2, Math.hypot(cw, ch) / 2 * p, 0, Math.PI * 2);
            else if (wipe.dir === 'diag') {
              const xTop = cw * p * 1.2, xBot = cw * p * 1.2 - ch * 0.5;
              ctx.moveTo(0, 0); ctx.lineTo(xTop, 0); ctx.lineTo(xBot, ch); ctx.lineTo(0, ch); ctx.closePath();
            }
            else if (wipe.dir === 'rtl') ctx.rect(cw * (1 - p), 0, cw * p, ch);
            else if (wipe.dir === 'ttb') ctx.rect(0, 0, cw, ch * p);
            else if (wipe.dir === 'btt') ctx.rect(0, ch * (1 - p), cw, ch * p);
            else ctx.rect(0, 0, cw * p, ch);   // ltr
            ctx.clip();
          }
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
    applyFrameFx(canvas, frameFx, { W, H, t });
  }

  return {
    renderFrame, duration, fps: cfg.canvas.fps, W, H, shots,
    setPostOverride(p) { postOverride = p || null; },
  };
}
