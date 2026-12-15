// pick.js — automatic hit-test registry (no per-element registration).
//
// Wraps CanvasRenderingContext2D (and Path2D) once, so every paint op (fill / stroke /
// fillText / fillRect / strokeRect / drawImage) leaves a record for the current frame:
//   { op, shot, text, box:[x0,y0,x1,y1] (virtual 1920x1080), key, font, color, e (Error for stack) }
// Scenes stay untouched: they just draw. The engine calls Pick.beginFrame(t) / Pick.setShot(id).
//
// Preview (src/main.js setupPickUi) uses Pick.hit(vx, vy): hover → outline, click → select.
// Optional overrides (Pick.overrides: key -> {dx,dy}) let a selected element be nudged:
// the paint wrapper translates the op before it draws (same key = shot|op|text|ordinal).

const VW = 1920, VH = 1080;

const ctxPathBox = new WeakMap();   // ctx -> { box: [x0,y0,x1,y1] | null }  (device px from getTransform)
const path2dBox = new WeakMap();    // Path2D -> flat [x0,y0,x1,y1,...] in its own local coords

export const Pick = {
  records: [],
  shot: null,
  t: 0,
  frame: 0,
  counters: new Map(),
  overrides: new Map(),             // key -> { dx, dy }  (virtual px)
  en: true,
  stack: true,

  beginFrame(t) {
    this.t = t;
    this.frame++;
    this.records.length = 0;
    this.counters.clear();
  },
  setShot(id) { this.shot = id; },

  hit(x, y, pad = 3) {
    for (let i = this.records.length - 1; i >= 0; i--) {
      const r = this.records[i], b = r.box;
      if (b[2] - b[0] >= VW * 0.92 && b[3] - b[1] >= VH * 0.92) continue;   // full-page backdrop
      if (x >= b[0] - pad && x <= b[2] + pad && y >= b[1] - pad && y <= b[3] + pad) return r;
    }
    return null;
  },
  hitAll(x, y, pad = 3) {
    const out = [];
    for (let i = this.records.length - 1; i >= 0; i--) {
      const r = this.records[i], b = r.box;
      if (b[2] - b[0] >= VW * 0.92 && b[3] - b[1] >= VH * 0.92) continue;
      if (x >= b[0] - pad && x <= b[2] + pad && y >= b[1] - pad && y <= b[3] + pad) out.push(r);
    }
    return out;
  },
  setOverride(key, dx, dy) { this.overrides.set(key, { dx, dy }); },
  clearOverride(key) { this.overrides.delete(key); },
  clearOverrides() { this.overrides.clear(); },
};

const rectPts = (x, y, w, h) => [x, y, x + w, y, x + w, y + h, x, y + h];

/** Affine transform of flat pts by ctx.getTransform(), converted device → virtual (1920 wide). */
function boxOfPts(ctx, pts) {
  const m = ctx.getTransform();
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < pts.length; i += 2) {
    const x = m.a * pts[i] + m.c * pts[i + 1] + m.e;
    const y = m.b * pts[i] + m.d * pts[i + 1] + m.f;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  const s = ctx.canvas.width / VW;
  return [x0 / s, y0 / s, x1 / s, y1 / s];
}

/** Flat point list for one path-geometry call (local/user coords). */
function geomPts(name, a) {
  switch (name) {
    case 'moveTo': case 'lineTo': return [a[0], a[1]];
    case 'bezierCurveTo': return [a[0], a[1], a[2], a[3], a[4], a[5]];
    case 'quadraticCurveTo': return [a[0], a[1], a[2], a[3]];
    case 'rect': case 'roundRect': return rectPts(a[0], a[1], a[2], a[3]);
    case 'arc': case 'ellipse': {
      const cx = a[0], cy = a[1], rx = name === 'arc' ? a[2] : a[2], ry = name === 'arc' ? a[2] : a[3];
      const o = [];
      for (let i = 0; i < 16; i++) { const t = i * Math.PI / 8; o.push(cx + rx * Math.cos(t), cy + ry * Math.sin(t)); }
      return o;
    }
    case 'arcTo': return [a[0], a[1], a[2], a[3]];
    default: return [];
  }
}

function merge(b, nb) {
  if (!b) return nb;
  if (nb[0] < b[0]) b[0] = nb[0];
  if (nb[1] < b[1]) b[1] = nb[1];
  if (nb[2] > b[2]) b[2] = nb[2];
  if (nb[3] > b[3]) b[3] = nb[3];
  return b;
}

function ctxPB(ctx) {
  let o = ctxPathBox.get(ctx);
  if (!o) { o = { box: null }; ctxPathBox.set(ctx, o); }
  return o;
}

function textBox(ctx, str, x, y) {
  const m = ctx.measureText(str), w = m.width;
  if (!(w > 0)) return null;
  const asc = m.actualBoundingBoxAscent || m.fontBoundingBoxAscent || 0;
  const desc = m.actualBoundingBoxDescent || m.fontBoundingBoxDescent || 0;
  let x0 = x, x1 = x + w;
  const al = ctx.textAlign;
  if (al === 'center') { x0 = x - w / 2; x1 = x + w / 2; }
  else if (al === 'right' || al === 'end') { x0 = x - w; x1 = x; }
  let y0 = y - asc, y1 = y + desc;
  const bl = ctx.textBaseline;
  if (bl === 'top' || bl === 'hanging') { y0 = y; y1 = y + asc + desc; }
  else if (bl === 'middle') { y0 = y - (asc + desc) / 2; y1 = y + (asc + desc) / 2; }
  else if (bl === 'bottom' || bl === 'ideographic') { y0 = y - asc - desc; y1 = y; }
  return boxOfPts(ctx, rectPts(x0, y0, x1 - x0, y1 - y0));
}

/** Run one paint call with override translation (if any) and push a record with `boxFn()`. */
function doPaint(ctx, op, text, call, boxFn) {
  if (!Pick.en || !ctx.__pick) return call();
  const shot = Pick.shot ?? '?';
  const base = shot + '|' + op + '|' + (text || '');
  const ord = (Pick.counters.get(base) || 0) + 1;
  Pick.counters.set(base, ord);
  const key = base + '|' + ord;
  const ov = Pick.overrides.get(key);
  if (ov) { ctx.save(); ctx.translate(ov.dx || 0, ov.dy || 0); }
  try {
    const ret = call();
    let box = null;
    try { box = boxFn ? boxFn() : null; } catch { /* keep null */ }
    if (box && isFinite(box[0]) && isFinite(box[2]) && (box[2] > box[0] || box[3] > box[1])) {
      Pick.records.push({
        i: Pick.records.length, op, shot, text: text || '', box, key,
        font: op === 'text' ? ctx.font : '',
        color: typeof ctx.fillStyle === 'string' ? ctx.fillStyle : (typeof ctx.strokeStyle === 'string' ? ctx.strokeStyle : ''),
        e: Pick.stack ? new Error('pick') : null,
      });
    }
    return ret;
  } finally {
    if (ov) ctx.restore();
  }
}

/** path argument (Path2D) or the accumulated current path → virtual box. */
function pathBoxOf(ctx, a) {
  const p = a && a[0] && typeof a[0] === 'object' ? a[0] : null;
  if (p && typeof Path2D !== 'undefined' && p instanceof Path2D) {
    const pts = path2dBox.get(p);
    return pts && pts.length ? boxOfPts(ctx, pts) : null;
  }
  return ctxPB(ctx).box;
}

let installed = false;

export function installPick() {
  if (installed || typeof CanvasRenderingContext2D === 'undefined') return;
  installed = true;

  // ---- Path2D: local bbox for fill(path) / stroke(path) ----
  if (typeof Path2D !== 'undefined') {
    const PP = Path2D.prototype;
    for (const name of ['moveTo', 'lineTo', 'bezierCurveTo', 'quadraticCurveTo', 'arc', 'ellipse', 'rect', 'roundRect', 'arcTo']) {
      const orig = PP[name];
      if (typeof orig !== 'function') continue;
      PP[name] = function (...a) {
        try {
          const pts = geomPts(name, a);
          let box = path2dBox.get(this);
          if (!box) { box = []; path2dBox.set(this, box); }
          for (let i = 0; i < pts.length; i++) box.push(pts[i]);
        } catch { /* ignore */ }
        return orig.apply(this, a);
      };
    }
  }

  const P = CanvasRenderingContext2D.prototype;

  // ---- path geometry: accumulate bbox into ctxPathBox ----
  for (const name of ['moveTo', 'lineTo', 'bezierCurveTo', 'quadraticCurveTo', 'arc', 'ellipse', 'rect', 'roundRect', 'arcTo']) {
    const orig = P[name];
    if (typeof orig !== 'function') continue;
    P[name] = function (...a) {
      if (this.__pick) {
        try {
          const nb = boxOfPts(this, geomPts(name, a));
          const o = ctxPB(this);
          o.box = merge(o.box, nb);
        } catch { /* ignore */ }
      }
      return orig.apply(this, a);
    };
  }

  const beginPath = P.beginPath;
  P.beginPath = function (...a) {
    if (this.__pick) ctxPB(this).box = null;
    return beginPath.apply(this, a);
  };

  // ---- paints ----
  for (const name of ['fill', 'stroke']) {
    const orig = P[name];
    P[name] = function (...a) {
      if (!this.__pick) return orig.apply(this, a);
      return doPaint(this, name, '', () => orig.apply(this, a), () => pathBoxOf(this, a));
    };
  }

  const fillRect = P.fillRect, strokeRect = P.strokeRect;
  P.fillRect = function (x, y, w, h) {
    if (!this.__pick) return fillRect.call(this, x, y, w, h);
    return doPaint(this, 'fillRect', '', () => fillRect.call(this, x, y, w, h), () => boxOfPts(this, rectPts(x, y, w, h)));
  };
  P.strokeRect = function (x, y, w, h) {
    if (!this.__pick) return strokeRect.call(this, x, y, w, h);
    return doPaint(this, 'strokeRect', '', () => strokeRect.call(this, x, y, w, h), () => boxOfPts(this, rectPts(x, y, w, h)));
  };

  for (const name of ['fillText', 'strokeText']) {
    const orig = P[name];
    P[name] = function (str, x, y, mw) {
      if (!this.__pick) return orig.call(this, str, x, y, mw);
      const s = String(str);
      return doPaint(this, 'text', s, () => orig.call(this, str, x, y, mw), () => textBox(this, s, x, y));
    };
  }

  const drawImage = P.drawImage;
  P.drawImage = function (img, ...rest) {
    if (!this.__pick) return drawImage.call(this, img, ...rest);
    let dx = 0, dy = 0, dw = 0, dh = 0;
    if (rest.length === 2) { dx = rest[0]; dy = rest[1]; dw = img.width || img.naturalWidth || 0; dh = img.height || img.naturalHeight || 0; }
    else if (rest.length === 4) { [dx, dy, dw, dh] = rest; }
    else if (rest.length === 8) { dx = rest[4]; dy = rest[5]; dw = rest[6]; dh = rest[7]; }
    return doPaint(this, 'image', '', () => drawImage.call(this, img, ...rest), () => boxOfPts(this, rectPts(dx, dy, dw, dh)));
  };
}
