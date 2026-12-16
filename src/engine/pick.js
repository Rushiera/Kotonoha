// pick.js — 自动命中注册表（零逐元素注册）。
//
// 一次性 patch CanvasRenderingContext2D（+ Path2D）：每个 paint op 留一条 record。
// v2 三改（2026-12-16，design-shape §六-1/§六-2）：
//   1. key = call-site：`src/scenes/<file>:<line>:<col>|<op>|<text>|<ordinal>` —— 跨帧稳定（亏 ordinal 区分同行多次调用）；
//   2. 精确路径命中：路径类 op 记几何（折线，曲线采样）；fill = 点在多边形内（nonzero / evenodd），stroke = 点到折线距离 ≤ lineWidth/2 + pad；
//   3. post 逆变换：record 的 box / geom 都是 **artist 坐标**（post 之前）；hit / 高亮框先逆 post 变换（Pick.toArtist / Pick.boxToScreen）。
//
// record：{ i, op, shot, text, box[4], geom, key, callsite, font, color, full }
// overrides：key → { dx, dy }（虚拟像素，paint 前平移）；可导出 pick-overrides.json（Pick.exportOverrides）。

let VW = 1920, VH = 1080;

const ctxPath = new WeakMap();    // ctx → path 状态（当前路径的折线，virtual 坐标）
const path2dPts = new WeakMap();  // Path2D → { polys, closed, ... }（local 用户坐标）

export const Pick = {
  records: [],
  shot: null,
  t: 0,
  frame: 0,
  counters: new Map(),          // callsite|op|text -> ordinal
  overrides: new Map(),         // key -> { dx, dy }
  en: true,                     // 捕获开关（导出无 override 时可关 = 零开销）
  stack: true,                  // 采 call-site（new Error → parse stack）
  post: null,                   // { scale, dx, dy }：最终画面 = 中心 + scale*(artist - 中心) + (dx,dy)

  configure({ W, H } = {}) {
    if (W > 0) VW = W;
    if (H > 0) VH = H;
  },

  beginFrame(t) {
    this.t = t;
    this.frame++;
    this.records.length = 0;
    this.counters.clear();
  },
  setShot(id) { this.shot = id || null; },

  /** post 变换（null / identity = 无变换）。 */
  setPostTransform(p) {
    if (!p) { this.post = null; return; }
    const scale = p.scale ?? 1, dx = p.dx ?? 0, dy = p.dy ?? 0;
    this.post = (scale !== 1 || dx || dy) ? { scale, dx, dy } : null;
  },

  /** 最终画面坐标 → artist 坐标（post 逆变换）。 */
  toArtist(x, y) {
    const p = this.post;
    if (!p) return [x, y];
    return [(x - VW / 2 - p.dx) / p.scale + VW / 2, (y - VH / 2 - p.dy) / p.scale + VH / 2];
  },
  /** artist 坐标 → 最终画面坐标（post 正变换）。 */
  toScreen(x, y) {
    const p = this.post;
    if (!p) return [x, y];
    return [VW / 2 + (x - VW / 2) * p.scale + p.dx, VH / 2 + (y - VH / 2) * p.scale + p.dy];
  },
  /** artist box → 最终画面 box（高亮框用）。 */
  boxToScreen(b) {
    if (!this.post) return b;
    const [x0, y0] = this.toScreen(b[0], b[1]);
    const [x1, y1] = this.toScreen(b[2], b[3]);
    return [Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1)];
  },

  /** 最终画面坐标 (x,y) 下的最上层 record。 */
  hit(x, y, pad = 3) {
    const [ax, ay] = this.toArtist(x, y);
    for (let i = this.records.length - 1; i >= 0; i--) {
      const r = this.records[i];
      if (hitRecord(r, ax, ay, pad)) return r;
    }
    return null;
  },
  hitAll(x, y, pad = 3) {
    const [ax, ay] = this.toArtist(x, y);
    const out = [];
    for (let i = this.records.length - 1; i >= 0; i--) {
      if (hitRecord(this.records[i], ax, ay, pad)) out.push(this.records[i]);
    }
    return out;
  },

  setOverride(key, dx, dy) { this.overrides.set(key, { dx: +dx || 0, dy: +dy || 0 }); },
  clearOverride(key) { this.overrides.delete(key); },
  clearOverrides() { this.overrides.clear(); },

  /** → { version: 1, overrides: { key: {dx,dy} } }（写 pick-overrides.json）。 */
  exportOverrides() {
    const overrides = {};
    for (const [k, v] of this.overrides) overrides[k] = { dx: v.dx || 0, dy: v.dy || 0 };
    return { version: 1, overrides };
  },
  /** 载入 pick-overrides.json 的形态（也接受裸 {key:{dx,dy}}）；返回条数。 */
  importOverrides(obj) {
    this.overrides.clear();
    const o = obj && (obj.overrides || obj);
    if (o && typeof o === 'object') {
      for (const [k, v] of Object.entries(o)) {
        if (v && typeof v === 'object' && (typeof v.dx === 'number' || typeof v.dy === 'number')) {
          this.overrides.set(k, { dx: +v.dx || 0, dy: +v.dy || 0 });
        }
      }
    }
    return this.overrides.size;
  },
};

// ---------------------------------------------------------------- geometry helpers

function pathState(ctx) {
  let st = ctxPath.get(ctx);
  if (!st) {
    st = { polys: [], closed: [], cur: null, lastX: 0, lastY: 0, startX: 0, startY: 0 };
    ctxPath.set(ctx, st);
  }
  return st;
}

function resetPath(st) {
  st.polys.length = 0;
  st.closed.length = 0;
  st.cur = null;
  st.lastX = st.lastY = st.startX = st.startY = 0;
}

/** 当前 ctx 变换下：用户坐标 → virtual（artist）坐标。 */
function toVirtual(ctx, x, y) {
  const m = ctx.getTransform();
  const s = ctx.canvas.width / VW;
  return [(m.a * x + m.c * y + m.e) / s, (m.b * x + m.d * y + m.f) / s];
}

/** virtual → 当前用户坐标（override 时重建 Path2D 用）。 */
function fromVirtual(ctx, vx, vy) {
  const s = ctx.canvas.width / VW;
  const im = ctx.getTransform().inverse();
  const dx = vx * s, dy = vy * s;
  return [im.a * dx + im.c * dy + im.e, im.b * dx + im.d * dy + im.f];
}

function boxOfPts(pts) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < pts.length; i += 2) {
    const x = pts[i], y = pts[i + 1];
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return [x0, y0, x1, y1];
}

function boxOfVirtualRect(ctx, x, y, w, h) {
  const p0 = toVirtual(ctx, x, y);
  const p1 = toVirtual(ctx, x + w, y);
  const p2 = toVirtual(ctx, x + w, y + h);
  const p3 = toVirtual(ctx, x, y + h);
  return boxOfPts([p0[0], p0[1], p1[0], p1[1], p2[0], p2[1], p3[0], p3[1]]);
}

function boxOfPolys(polys) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const pts of polys) {
    for (let i = 0; i < pts.length; i += 2) {
      const x = pts[i], y = pts[i + 1];
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  return [x0, y0, x1, y1];
}

// ---------------------------------------------------------------- path recording

/**
 * 把一次路径几何调用折成折线点，经 emit(px,py) 输出（用户坐标，未变换）。
 * st 里的 lastX/lastY 跟踪当前点（曲线 / 圆弧采样需要）。
 */
function buildGeom(st, name, a, emit) {
  const ensureSub = () => {
    if (!st.cur) {
      st.cur = [];
      st.polys.push(st.cur);
      st.closed.push(false);
    }
  };
  switch (name) {
    case 'moveTo': {
      st.cur = [];
      st.polys.push(st.cur);
      st.closed.push(false);
      emit(a[0], a[1]);
      st.startX = st.lastX = a[0]; st.startY = st.lastY = a[1];
      break;
    }
    case 'lineTo': {
      if (!st.cur) { ensureSub(); emit(st.lastX, st.lastY); }
      emit(a[0], a[1]);
      st.lastX = a[0]; st.lastY = a[1];
      break;
    }
    case 'bezierCurveTo': {
      if (!st.cur) { ensureSub(); emit(st.lastX, st.lastY); }
      const [x1, y1, x2, y2, x3, y3] = a;
      const x0 = st.lastX, y0 = st.lastY;
      for (let i = 1; i <= 16; i++) {
        const t = i / 16, u = 1 - t;
        emit(u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
             u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3);
      }
      st.lastX = x3; st.lastY = y3;
      break;
    }
    case 'quadraticCurveTo': {
      if (!st.cur) { ensureSub(); emit(st.lastX, st.lastY); }
      const [cx, cy, x2, y2] = a;
      const x0 = st.lastX, y0 = st.lastY;
      for (let i = 1; i <= 12; i++) {
        const t = i / 12, u = 1 - t;
        emit(u * u * x0 + 2 * u * t * cx + t * t * x2,
             u * u * y0 + 2 * u * t * cy + t * t * y2);
      }
      st.lastX = x2; st.lastY = y2;
      break;
    }
    case 'arc': {
      const [cx, cy, r, a0 = 0, a1 = Math.PI * 2, ccw = false] = a;
      if (!st.cur) { ensureSub(); emit(st.lastX, st.lastY); }
      const d = sweep(a0, a1, ccw);
      const n = Math.max(8, Math.min(64, Math.ceil(Math.abs(d) / (Math.PI / 12))));
      for (let i = 0; i <= n; i++) {
        const ang = a0 + (d * i) / n;
        emit(cx + r * Math.cos(ang), cy + r * Math.sin(ang));
      }
      const end = a0 + d;
      st.lastX = cx + r * Math.cos(end); st.lastY = cy + r * Math.sin(end);
      break;
    }
    case 'ellipse': {
      const [cx, cy, rx, ry, rot = 0, a0 = 0, a1 = Math.PI * 2, ccw = false] = a;
      if (!st.cur) { ensureSub(); emit(st.lastX, st.lastY); }
      const d = sweep(a0, a1, ccw);
      const n = Math.max(8, Math.min(64, Math.ceil(Math.abs(d) / (Math.PI / 12))));
      const cr = Math.cos(rot), sr = Math.sin(rot);
      for (let i = 0; i <= n; i++) {
        const ang = a0 + (d * i) / n;
        const px = rx * Math.cos(ang), py = ry * Math.sin(ang);
        emit(cx + px * cr - py * sr, cy + px * sr + py * cr);
      }
      const e = a0 + d;
      const ex = rx * Math.cos(e), ey = ry * Math.sin(e);
      st.lastX = cx + ex * cr - ey * sr; st.lastY = cy + ex * sr + ey * cr;
      break;
    }
    case 'rect': {
      const [x, y, w, h] = a;
      st.cur = [];
      st.polys.push(st.cur);
      st.closed.push(true);
      emit(x, y); emit(x + w, y); emit(x + w, y + h); emit(x, y + h);
      st.startX = st.lastX = x; st.startY = st.lastY = y;
      break;
    }
    case 'roundRect': {
      const [x, y, w, h, radii] = a;
      st.cur = [];
      st.polys.push(st.cur);
      st.closed.push(true);
      for (const [px, py] of roundRectPts(x, y, w, h, radii)) emit(px, py);
      st.startX = st.lastX = x; st.startY = st.lastY = y;
      break;
    }
    case 'arcTo': {
      if (!st.cur) { ensureSub(); emit(st.lastX, st.lastY); }
      // 近似：切线交点 —— 只记端点（够 hit 用；精确弧段少见）
      emit(a[0], a[1]);
      st.lastX = a[0]; st.lastY = a[1];
      break;
    }
  }
}

function sweep(a0, a1, ccw) {
  const TAU = Math.PI * 2;
  let d = a1 - a0;
  if (!ccw) {
    if (d >= TAU) d = TAU;
    else if (d <= 0) d = (d % TAU + TAU) % TAU;
  } else {
    if (d <= -TAU) d = -TAU;
    else if (d >= 0) d = -((TAU - (d % TAU)) % TAU || TAU);
  }
  return d;
}

function roundRectPts(x, y, w, h, radii) {
  let r = 0;
  if (typeof radii === 'number') r = radii;
  else if (Array.isArray(radii) && radii.length) r = typeof radii[0] === 'number' ? radii[0] : (radii[0]?.x ?? 0);
  else if (radii && typeof radii === 'object') r = radii.x ?? 0;
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  if (r === 0) return [x, y, x + w, y, x + w, y + h, x, y + h];
  const pts = [x + r, y];
  const corners = [
    [x + w - r, y + r, -Math.PI / 2, 0],
    [x + w - r, y + h - r, 0, Math.PI / 2],
    [x + r, y + h - r, Math.PI / 2, Math.PI],
    [x + r, y + r, Math.PI, Math.PI * 1.5],
  ];
  for (const [cx, cy, a0, a1] of corners) {
    for (let i = 0; i <= 6; i++) {
      const ang = a0 + ((a1 - a0) * i) / 6;
      pts.push(cx + r * Math.cos(ang), cy + r * Math.sin(ang));
    }
  }
  return pts;
}

// ---------------------------------------------------------------- hit testing

function inPolys(polys, x, y, rule) {
  if (rule === 'evenodd') {
    let inside = false;
    for (const pts of polys) if (inPolyEvenOdd(pts, x, y)) inside = !inside;
    return inside;
  }
  let w = 0;
  for (const pts of polys) w += winding(pts, x, y);
  return w !== 0;
}

function inPolyEvenOdd(pts, x, y) {
  let inside = false;
  for (let i = 0, j = pts.length - 2; i < pts.length; j = i, i += 2) {
    const xi = pts[i], yi = pts[i + 1], xj = pts[j], yj = pts[j + 1];
    if (((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}

function winding(pts, x, y) {
  let w = 0;
  for (let i = 0, j = pts.length - 2; i < pts.length; j = i, i += 2) {
    const x1 = pts[j], y1 = pts[j + 1], x2 = pts[i], y2 = pts[i + 1];
    if (y1 <= y) {
      if (y2 > y && (x2 - x1) * (y - y1) - (x - x1) * (y2 - y1) > 0) w++;
    } else if (y2 <= y && (x2 - x1) * (y - y1) - (x - x1) * (y2 - y1) < 0) w--;
  }
  return w;
}

function nearPolys(polys, x, y, dist) {
  const d2 = dist * dist;
  for (const pts of polys) {
    const n = pts.length / 2;
    if (n === 1) {
      const dx = pts[0] - x, dy = pts[1] - y;
      if (dx * dx + dy * dy <= d2) return true;
      continue;
    }
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const x1 = pts[j * 2], y1 = pts[j * 2 + 1], x2 = pts[i * 2], y2 = pts[i * 2 + 1];
      if (segDist2(x1, y1, x2, y2, x, y) <= d2) return true;
    }
  }
  return false;
}

function segDist2(x1, y1, x2, y2, x, y) {
  let dx = x2 - x1, dy = y2 - y1;
  const l2 = dx * dx + dy * dy;
  let t = l2 ? ((x - x1) * dx + (y - y1) * dy) / l2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const px = x1 + dx * t - x, py = y1 + dy * t - y;
  return px * px + py * py;
}

function hitRecord(r, x, y, pad) {
  if (r.full) return false;
  const b = r.box;
  const g = r.geom;
  if (g && g.kind === 'path') {
    if (g.stroke) {
      const half = (g.lineWidth || 1) / 2;
      const m = pad + half;
      if (x < b[0] - m || x > b[2] + m || y < b[1] - m || y > b[3] + m) return false;
      if (nearPolys(g.polys, x, y, m)) return true;
      // 极短路径（点）已在 nearPolys 里按点距处理；无折线时退回 box
      return g.polys.length === 0 && x >= b[0] - pad && x <= b[2] + pad && y >= b[1] - pad && y <= b[3] + pad;
    }
    if (x < b[0] - pad || x > b[2] + pad || y < b[1] - pad || y > b[3] + pad) return false;
    if (g.polys.length) return inPolys(g.polys, x, y, g.rule);
    return true;
  }
  return x >= b[0] - pad && x <= b[2] + pad && y >= b[1] - pad && y <= b[3] + pad;
}

// ---------------------------------------------------------------- call-site

function callsiteOf() {
  const s = new Error('pick').stack || '';
  const lines = s.split('\n');
  for (const l of lines) {
    const m = l.match(/\/src\/((?:scenes|modules|components)\/[^:()?\s]+):(\d+):(\d+)/);
    if (m) return `src/${m[1]}:${m[2]}:${m[3]}`;
  }
  for (const l of lines) {
    if (l.includes('pick.js')) continue;
    const m = l.match(/\/src\/([^:()?\s]+):(\d+):(\d+)/);
    if (m) return `src/${m[1]}:${m[2]}:${m[3]}`;
  }
  return '?';
}

// ---------------------------------------------------------------- text box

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
  return boxOfVirtualRect(ctx, x0, y0, x1 - x0, y1 - y0);
}

// ---------------------------------------------------------------- paint wrapper

/**
 * 记一条 record：doPaint(ctx, op, text, run, measure)。
 *   run()       —— 真正绘制（含 override 应用，由调用方安排）
 *   measure(ov) —— 返回 { box, geom }（virtual 坐标；ov 存在时同时搬到平移后的位置）
 */
function doPaint(ctx, op, text, run, measure) {
  if (!Pick.en || !ctx.__pick || !Pick.shot) return run(null);
  const shot = Pick.shot;
  const callsite = Pick.stack ? callsiteOf() : '';
  const base = `${callsite}|${op}|${text || ''}`;
  const ord = (Pick.counters.get(base) || 0) + 1;
  Pick.counters.set(base, ord);
  const key = `${base}|${ord}`;
  const ov = Pick.overrides.get(key) || null;

  let ret;
  let m = null;
  try {
    ret = run(ov);
    try { m = measure(ov); } catch { m = null; }
  } finally {
    // run 内部的 save/restore 自己收尾（text / rect 类由这里包）
  }

  if (m && m.box && isFinite(m.box[0]) && isFinite(m.box[2]) && (m.box[2] > m.box[0] || m.box[3] > m.box[1])) {
    const b = m.box;
    const full = b[2] - b[0] >= VW * 0.92 && b[3] - b[1] >= VH * 0.92;
    Pick.records.push({
      i: Pick.records.length,
      op, shot, text: text || '',
      box: b, geom: m.geom || null, full,
      key, callsite,
      font: op === 'text' ? ctx.font : '',
      color: typeof ctx.fillStyle === 'string' ? ctx.fillStyle : (typeof ctx.strokeStyle === 'string' ? ctx.strokeStyle : ''),
    });
  }
  return ret;
}

function shiftPts(pts, dx, dy) {
  const out = new Array(pts.length);
  for (let i = 0; i < pts.length; i += 2) { out[i] = pts[i] + dx; out[i + 1] = pts[i + 1] + dy; }
  return out;
}

function path2dFromPolys(ctx, polys, closed, dx, dy) {
  const p = new Path2D();
  for (let i = 0; i < polys.length; i++) {
    const pts = polys[i];
    for (let j = 0; j < pts.length; j += 2) {
      const [ux, uy] = fromVirtual(ctx, pts[j] + dx, pts[j + 1] + dy);
      if (j === 0) p.moveTo(ux, uy); else p.lineTo(ux, uy);
    }
    if (closed[i]) p.closePath();
  }
  return p;
}

/** 解析 fill/stroke 的参数：{ path: Path2D|null, rule } */
function parsePaintArgs(a) {
  let path = null, rule = 'nonzero';
  for (const v of a) {
    if (typeof v === 'string') rule = v;
    else if (typeof Path2D !== 'undefined' && v instanceof Path2D) path = v;
  }
  return { path, rule };
}

let installed = false;

export function installPick() {
  if (installed || typeof CanvasRenderingContext2D === 'undefined') return;
  installed = true;

  // ---- Path2D: 本地点集（fill(path) / stroke(path) 时按当前变换转 virtual）----
  if (typeof Path2D !== 'undefined') {
    const PP = Path2D.prototype;
    for (const name of ['moveTo', 'lineTo', 'bezierCurveTo', 'quadraticCurveTo', 'arc', 'ellipse', 'rect', 'roundRect', 'arcTo']) {
      const orig = PP[name];
      if (typeof orig !== 'function') continue;
      PP[name] = function (...a) {
        try {
          let st = path2dPts.get(this);
          if (!st) { st = { polys: [], closed: [], cur: null, lastX: 0, lastY: 0, startX: 0, startY: 0 }; path2dPts.set(this, st); }
          buildGeom(st, name, a, (px, py) => {
            if (!st.cur) return;
            st.cur.push(px, py);
          });
        } catch { /* ignore */ }
        return orig.apply(this, a);
      };
    }
    if (typeof PP.closePath === 'function') {
      const cp = PP.closePath;
      PP.closePath = function () {
        const st = path2dPts.get(this);
        if (st && st.cur) { st.closed[st.closed.length - 1] = true; st.cur = null; st.lastX = st.startX; st.lastY = st.startY; }
        return cp.apply(this);
      };
    }
  }

  const P = CanvasRenderingContext2D.prototype;

  // ---- path geometry（ctx 路径：立刻折成 virtual 折线）----
  for (const name of ['moveTo', 'lineTo', 'bezierCurveTo', 'quadraticCurveTo', 'arc', 'ellipse', 'rect', 'roundRect', 'arcTo']) {
    const orig = P[name];
    if (typeof orig !== 'function') continue;
    P[name] = function (...a) {
      if (this.__pick && Pick.en) {
        try {
          const st = pathState(this);
          buildGeom(st, name, a, (px, py) => {
            const [vx, vy] = toVirtual(this, px, py);
            st.cur.push(vx, vy);
          });
        } catch { /* ignore */ }
      }
      return orig.apply(this, a);
    };
  }
  const beginPath = P.beginPath;
  P.beginPath = function (...a) {
    if (this.__pick) { try { resetPath(pathState(this)); } catch { /* ignore */ } }
    return beginPath.apply(this, a);
  };
  const closePath = P.closePath;
  if (typeof closePath === 'function') {
    P.closePath = function (...a) {
      if (this.__pick) {
        try {
          const st = pathState(this);
          if (st.cur) { st.closed[st.closed.length - 1] = true; st.cur = null; st.lastX = st.startX; st.lastY = st.startY; }
        } catch { /* ignore */ }
      }
      return closePath.apply(this, a);
    };
  }

  // ---- paints: fill / stroke ----
  for (const name of ['fill', 'stroke']) {
    const orig = P[name];
    P[name] = function (...a) {
      if (!this.__pick) return orig.apply(this, a);
      const { path, rule } = parsePaintArgs(a);
      const st = pathState(this);

      // polys in virtual（Path2D 的参数走本地→当前变换；ctx 路径已经是 virtual）
      const srcPolys = () => {
        if (path) {
          const pst = path2dPts.get(path);
          if (!pst || !pst.polys.length) return { polys: [], closed: [] };
          const polys = pst.polys.map((pts) => {
            const out = [];
            for (let i = 0; i < pts.length; i += 2) {
              const [vx, vy] = toVirtual(this, pts[i], pts[i + 1]);
              out.push(vx, vy);
            }
            return out;
          });
          return { polys, closed: pst.closed };
        }
        return { polys: st.polys, closed: st.closed };
      };

      return doPaint(this, name, '', (ov) => {
        const dx = ov ? ov.dx || 0 : 0, dy = ov ? ov.dy || 0 : 0;
        if (!ov) return orig.apply(this, a);
        // 路径在构建期已烘进坐标：带 override 时重建为 Path2D 再平移绘制
        const { polys, closed } = srcPolys();
        if (!polys.length) return orig.apply(this, a);
        const p2 = path2dFromPolys(this, polys, closed, dx, dy);
        if (name === 'fill') return orig.call(this, p2, rule);
        return orig.call(this, p2);
      }, (ov) => {
        const dx = ov ? ov.dx || 0 : 0, dy = ov ? ov.dy || 0 : 0;
        const { polys, closed: closedRaw } = srcPolys();
        const closed = closedRaw.slice();
        if (!polys.length) return null;
        // 🔴 必须拷贝：路径状态数组会被下一次 beginPath 清空（record 不能共享引用）
        const snap = polys.map((pts) => (dx || dy ? shiftPts(pts, dx, dy) : pts.slice()));
        const box = boxOfPolys(snap);
        return {
          box,
          geom: {
            kind: 'path',
            polys: snap,
            closed,
            rule,
            stroke: name === 'stroke',
            lineWidth: name === 'stroke' ? this.lineWidth : 0,
          },
        };
      });
    };
  }

  // ---- fillRect / strokeRect ----
  for (const name of ['fillRect', 'strokeRect']) {
    const orig = P[name];
    P[name] = function (x, y, w, h) {
      if (!this.__pick) return orig.call(this, x, y, w, h);
      return doPaint(this, name, '', (ov) => {
        if (!ov) return orig.call(this, x, y, w, h);
        this.save();
        this.translate(ov.dx || 0, ov.dy || 0);
        try { return orig.call(this, x, y, w, h); } finally { this.restore(); }
      }, (ov) => {
        const dx = ov ? ov.dx || 0 : 0, dy = ov ? ov.dy || 0 : 0;
        return { box: boxOfVirtualRect(this, x + dx, y + dy, w, h) };
      });
    };
  }

  // ---- fillText / strokeText ----
  for (const name of ['fillText', 'strokeText']) {
    const orig = P[name];
    P[name] = function (str, x, y, mw) {
      if (!this.__pick) return orig.call(this, str, x, y, mw);
      const s = String(str);
      return doPaint(this, 'text', s, (ov) => {
        if (!ov) return orig.call(this, str, x, y, mw);
        this.save();
        this.translate(ov.dx || 0, ov.dy || 0);
        try { return orig.call(this, str, x, y, mw); } finally { this.restore(); }
      }, (ov) => {
        const dx = ov ? ov.dx || 0 : 0, dy = ov ? ov.dy || 0 : 0;
        const box = textBox(this, s, x + dx, y + dy);
        return box ? { box } : null;
      });
    };
  }

  // ---- drawImage ----
  const drawImage = P.drawImage;
  P.drawImage = function (img, ...rest) {
    if (!this.__pick) return drawImage.call(this, img, ...rest);
    let dx = 0, dy = 0, dw = 0, dh = 0;
    if (rest.length === 2) { dx = rest[0]; dy = rest[1]; dw = img.width || img.naturalWidth || 0; dh = img.height || img.naturalHeight || 0; }
    else if (rest.length === 4) { [dx, dy, dw, dh] = rest; }
    else if (rest.length === 8) { dx = rest[4]; dy = rest[5]; dw = rest[6]; dh = rest[7]; }
    return doPaint(this, 'image', '', (ov) => {
      if (!ov) return drawImage.call(this, img, ...rest);
      this.save();
      this.translate(ov.dx || 0, ov.dy || 0);
      try { return drawImage.call(this, img, ...rest); } finally { this.restore(); }
    }, (ov) => {
      const ox = ov ? ov.dx || 0 : 0, oy = ov ? ov.dy || 0 : 0;
      return { box: boxOfVirtualRect(this, dx + ox, dy + oy, dw, dh) };
    });
  };
}
