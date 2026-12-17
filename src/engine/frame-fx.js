// frame-fx.js — 帧末 post fx：scene 的 draw 返回 fx token（{ flash, glow, chroma, glitch, dim, flashColor }），
// frame.js 合并（数值取最大）后在帧末施加到这里（post 变换之后；pick 的 artist 坐标不受影响）。
// 全 0 = 零开销（直接返回）。
import { hash1 } from './fx.js';

let scratch = null;

function getScratch(w, h) {
  if (!scratch) scratch = document.createElement('canvas');
  if (scratch.width !== w || scratch.height !== h) { scratch.width = w; scratch.height = h; }
  return scratch;
}

let mosaicScratch = null;
function getMosaicScratch(w, h) {
  if (!mosaicScratch) mosaicScratch = document.createElement('canvas');
  if (mosaicScratch.width !== w || mosaicScratch.height !== h) { mosaicScratch.width = w; mosaicScratch.height = h; }
  return mosaicScratch;
}

/** 合并：数值取最大；flashColor 取最后给的。 */
export function mergeFx(dst, src) {
  if (!src || typeof src !== 'object') return dst;
  for (const k of ['flash', 'glow', 'chroma', 'glitch', 'dim', 'mosaic', 'invert']) {
    const v = +src[k];
    if (Number.isFinite(v) && v > (dst[k] || 0)) dst[k] = v;
  }
  if (src.flashColor) dst.flashColor = src.flashColor;
  return dst;
}

/**
 * 施加帧末 fx（screen 空间；分辨率无关，按 virtual px × k 缩放）。
 * @param fx { flash, glow, chroma, glitch, dim, flashColor }
 * @param t  用于 glitch 的分带相位（确定性）
 */
export function applyFrameFx(canvas, fx, { W, H, t = 0 } = {}) {
  if (!fx) return;
  const active = (fx.flash || 0) + (fx.glow || 0) + (fx.chroma || 0) + (fx.glitch || 0) + (fx.dim || 0) + (fx.mosaic || 0) + (fx.invert || 0);
  if (!(active > 0)) return;

  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const k = w / W;
  let snap = null;
  const snapshot = () => {
    const sc = getScratch(w, h);
    const sctx = sc.getContext('2d');
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.clearRect(0, 0, w, h);
    sctx.drawImage(canvas, 0, 0);
    snap = sc;
    return sc;
  };

  // 1) glitch：横带错位（每 1/10 s 换一批，不是每帧乱跳）
  if (fx.glitch > 0) {
    const sc = snapshot();
    const bands = 16, q = Math.floor(t * 10);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < bands; i++) {
      const hh = hash1(i * 5.3 + q * 3.7);
      if (hh > fx.glitch * 0.55) continue;
      const y = (i / bands) * h;
      const bh = (h / bands) * (0.5 + hash1(i * 2.1 + q) * 0.8);
      const off = (hash1(i * 8.9 + q * 1.3) - 0.5) * 90 * k * fx.glitch;
      ctx.drawImage(sc, 0, y, w, bh, off, y, w, bh);
    }
    ctx.restore();
  }

  // 1.5) mosaic：马赛克（快照降采样 → 最近邻放大）
  if (fx.mosaic > 0) {
    const sc = snapshot();
    const k = Math.max(2, Math.round((2 + 26 * Math.min(1, fx.mosaic)) * (w / (W || w))));
    const mw = Math.max(1, Math.round(w / k)), mh = Math.max(1, Math.round(h / k));
    const mc = getMosaicScratch(mw, mh);
    const mctx = mc.getContext('2d');
    mctx.setTransform(1, 0, 0, 1, 0, 0);
    mctx.clearRect(0, 0, mw, mh);
    mctx.drawImage(sc, 0, 0, w, h, 0, 0, mw, mh);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(mc, 0, 0, mw, mh, 0, 0, w, h);
    ctx.restore();
  }

  // 2) chroma：左右错位的重影（'lighter' 近似色散）
  if (fx.chroma > 0) {
    const sc = snapshot();
    const d = Math.max(1, Math.round(7 * k * Math.min(1, fx.chroma)));
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.28 * Math.min(1, fx.chroma);
    ctx.drawImage(sc, d, 0);
    ctx.drawImage(sc, -d, 0);
    ctx.restore();
  }

  // 3) glow：模糊副本 additive（近似 bloom；只做全画面散射）
  if (fx.glow > 0) {
    const sc = snapshot();
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.min(1, fx.glow);
    ctx.filter = `blur(${Math.max(1, Math.round(16 * k))}px)`;
    ctx.drawImage(sc, 0, 0);
    ctx.restore();
  }

  // 4) dim：压暗
  if (fx.dim > 0) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = `rgba(0,0,0,${Math.min(0.9, fx.dim)})`;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // 4.5) invert：整帧反相（difference 合成）
  if (fx.invert > 0) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'difference';
    ctx.globalAlpha = Math.min(1, fx.invert);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // 5) flash：整帧闪（白 / 自定义色）
  if (fx.flash > 0) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = Math.min(1, fx.flash);
    ctx.fillStyle = fx.flashColor || '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}
