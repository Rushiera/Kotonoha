// reverse-truth.mjs — 从 act1–6 源码取「真值」（不跑浏览器）：shot 表 / 文字轴 / 色板
//   node tools/reverse-truth.mjs [--out out/reverse/truth.json]
// 做法：import act1–6 的 builder（纯 JS）→ 用假 ctx 以 30 fps 采样执行 shot.draw；
//       包裹 K.textFlow / kinetic / textSlam / textWipe 记录「可见」调用（返回的包络 > 0）。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { K } from '../src/engine/kit.js';
import { buildAct1, ACT1 } from '../src/scenes/selftalk/act1.js';
import { buildAct2, ACT2 } from '../src/scenes/selftalk/act2.js';
import { buildAct3, ACT3 } from '../src/scenes/selftalk/act3.js';
import { buildAct4, ACT4 } from '../src/scenes/selftalk/act4.js';
import { buildAct5, ACT5 } from '../src/scenes/selftalk/act5.js';
import { buildAct6, ACT6 } from '../src/scenes/selftalk/act6.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const OUT = path.resolve(root, arg('out', 'out/reverse/truth.json'));

const cfg = JSON.parse(fs.readFileSync(path.join(root, 'config.json'), 'utf8'));
const segs = JSON.parse(fs.readFileSync(path.join(root, 'assets/data/segments.json'), 'utf8'));
const W = cfg.canvas.width, H = cfg.canvas.height, FPS = cfg.canvas.fps || 30;

// ── 假 ctx（只够让 draw 跑通 + measureText 估值；文字可见性由 K.* 包裹记录） ──
class FakeCtx {
  constructor() {
    this.canvas = { width: W, height: H };
    this.stack = [];
    this._s = {
      font: '10px sans-serif', fillStyle: '#000', strokeStyle: '#000', globalAlpha: 1,
      textAlign: 'start', textBaseline: 'alphabetic', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter',
      shadowBlur: 0, shadowColor: 'transparent', globalCompositeOperation: 'source-over', filter: 'none',
      imageSmoothingEnabled: true, clipEmpty: false,
    };
    Object.assign(this, this._s);
  }
  _snap() { const o = {}; for (const k of Object.keys(this._s)) o[k] = this[k]; return o; }
  save() { this.stack.push(this._snap()); }
  restore() { const s = this.stack.pop(); if (s) Object.assign(this, s); }
  setTransform() {} translate() {} scale() {} rotate() {}
  getTransform() { return { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }; }
  beginPath() {} closePath() {} moveTo() {} lineTo() {} arc() {} ellipse() {} rect() {}
  clearRect() {} fill() {} stroke() {} fillRect() {} strokeRect() {} drawImage() {} clip() {}
  fillText() {}
  createLinearGradient() { return { addColorStop() {} }; }
  createRadialGradient() { return { addColorStop() {} }; }
  measureText(s) {
    const m = /(\d+(?:\.\d+)?)px/.exec(this.font || '');
    const sz = m ? +m[1] : 16;
    let w = 0;
    for (const ch of String(s)) w += /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/.test(ch) ? sz : (ch === ' ' ? 0.3 * sz : 0.56 * sz);
    return { width: w };
  }
}

// ── 包裹 K.text* 记录可见性 ──
const rows = [];
let CUR_SHOT = null, CUR_T = 0;
function note(kind, str, x, y, o, def) {
  rows.push({
    shot: CUR_SHOT, t: CUR_T, kind, text: String(str), x, y,
    size: o.size ?? def.size, weight: o.weight ?? def.weight, color: String(o.color ?? def.color), align: o.align ?? def.align,
  });
}
const origFlow = K.textFlow;
K.textFlow = function (ctx, str, x, y, t, tIn, tOut, o = {}) {
  const r = origFlow.call(K, ctx, str, x, y, t, tIn, tOut, o);
  if (r > 0.02) note('flow', str, x, y, o, { size: 48, weight: 600, color: '#f4f1ea', align: 'center' });
  return r;
};
const origKin = K.kinetic;
K.kinetic = function (ctx, str, x, y, k, o = {}) {
  origKin(ctx, str, x, y, k, o);
  if (k > 0) note('kinetic', str, x, y, o, { size: 100, weight: 700, color: '#fff', align: 'center' });
};
const origSlam = K.textSlam;
K.textSlam = function (ctx, str, x, y, t, t0, o = {}) {
  const p = origSlam(ctx, str, x, y, t, t0, o);
  if (p > 0) note('slam', str, x, y, o, { size: 96, weight: 700, color: '#f4f1ea', align: 'left' });
  return p;
};
const origWipe = K.textWipe;
K.textWipe = function (ctx, str, x, y, t, tIn, dur = 0.45, o = {}) {
  const p = origWipe(ctx, str, x, y, t, tIn, dur, o);
  if (p > 0) note('wipe', str, x, y, o, { size: 56, weight: 600, color: '#f4f1ea', align: 'left' });
  return p;
};

// ── 建 shots（与 selftalk/index.js 同序、同 t0） ──
const env = { cfg, W, H, assets: null, captions: null };
const SEGS = [ACT1, ACT2, ACT3, ACT4, ACT5, ACT6];
const BUILDERS = { act1: buildAct1, act2: buildAct2, act3: buildAct3, act4: buildAct4, act5: buildAct5, act6: buildAct6 };
const shots = [];
let t0 = 0;
for (const seg of SEGS) {
  shots.push(...BUILDERS[seg.id](env, t0));
  t0 = Math.max(t0, seg.end);
}

// ── 30 fps 采样 ──
const dt = 1 / FPS;
const T = cfg.timeline.duration;
const n = Math.round(T * FPS);
const ctx = new FakeCtx();
for (let i = 0; i < n; i++) {
  const t = i * dt + 1e-4;
  CUR_T = +t.toFixed(4);
  for (const s of shots) {
    if (t >= s.start && t < s.end) {
      CUR_SHOT = s.id;
      s.draw(ctx, t);
    }
  }
  CUR_SHOT = null;
}

// ── 汇总文字事件 ──
const evMap = new Map();
for (const r of rows) {
  const key = [r.shot, r.kind, r.text, +r.x.toFixed(1), +r.y.toFixed(1), r.size, r.weight, r.align].join('|');
  let e = evMap.get(key);
  if (!e) evMap.set(key, e = { shot: r.shot, kind: r.kind, text: r.text, x: r.x, y: r.y, size: r.size, weight: r.weight, color: r.color, align: r.align, tIn: r.t, tOut: r.t, n: 0 });
  e.tIn = Math.min(e.tIn, r.t); e.tOut = Math.max(e.tOut, r.t); e.n++;
}
const texts = [...evMap.values()].sort((a, b) => a.tIn - b.tIn || a.x - b.x);
for (const e of texts) e.chars = [...e.text].length;

const shotOut = shots.map((s) => ({ id: s.id, start: s.start, end: s.end, fadeIn: s.fadeIn, fadeOut: s.fadeOut, wipeIn: s.wipeIn || null, wipeOut: s.wipeOut || null }));
const cuts = [...new Set(shots.filter((s) => !/-amb$/.test(s.id)).map((s) => +s.start.toFixed(4)))].sort((a, b) => a - b);

const truth = {
  meta: { generatedBy: 'tools/reverse-truth.mjs', fps: FPS, duration: T, W, H, samples: n },
  segments: segs,
  palette: { ...cfg.palette, err: '#ff3b3b' },
  shots: shotOut,
  cuts,
  texts,
  counts: {
    shots: shots.length, contentShots: shots.filter((s) => !/-amb$/.test(s.id)).length,
    texts: texts.length, chars: texts.reduce((s, e) => s + e.chars, 0),
    kinetic: texts.filter((e) => e.kind === 'kinetic').length, slam: texts.filter((e) => e.kind === 'slam').length,
    wipe: texts.filter((e) => e.kind === 'wipe').length, flow: texts.filter((e) => e.kind === 'flow').length,
  },
};

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(truth, null, 1));
console.log('[truth] shots', truth.counts.shots, '(content', truth.counts.contentShots + ')', '· texts', truth.counts.texts, '· chars', truth.counts.chars,
  '· flow', truth.counts.flow, 'kinetic', truth.counts.kinetic, 'slam', truth.counts.slam, 'wipe', truth.counts.wipe);
console.log('[truth] cuts', cuts.length, '→', OUT);
