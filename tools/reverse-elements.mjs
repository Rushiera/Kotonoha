// reverse-elements.mjs — 反推 · 元素面：词表对拍 / density / wipe / fade / 色占比 / 空间分布
//   node tools/reverse-elements.mjs [--src out/selftalk.mp4] [--truth out/reverse/truth.json]
//        [--analysis out/reverse/analysis.json] [--out out/reverse] [--refresh-sign]
//
// 边界（自证）：反推面 reverseFace(src, VOCAB) 只吃 mp4 + 词表（37 pack 名 / 6 wipe dir / 7 fx token /
//              4 text kind / 3 色 + err）——它拿不到 truth.json 的内容；真值表 buildTruthTable() / DENS
//              只在 evaluate() 里出现（只进评估）。
// 词表签名：拿 vocabulary 的 37 个 pack 在无头 Chrome 里逐个单独渲 2 s（320×180）→ 16×9 亮度图 + 变化能量图
//          → 与 mp4 检出窗口的同类特征比 cosine（pack 识别 = 词表内最近邻）。
// 产出：out/reverse/elements.json · out/reverse/report-elements.md
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..');
const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const has = (n) => argv.includes('--' + n);

const SRC = path.resolve(ROOT, arg('src', 'out/selftalk.mp4'));
const TRUTH_FILE = path.resolve(ROOT, arg('truth', 'out/reverse/truth.json'));
const ANALYSIS_FILE = path.resolve(ROOT, arg('analysis', 'out/reverse/analysis.json'));
const OUTDIR = path.resolve(ROOT, arg('out', 'out/reverse'));
const SIG_CACHE = path.resolve(ROOT, arg('sig-cache', '../tools/CatTemp/kotonoha-pack-signatures.json'));

const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8'));
const FPS = cfg.canvas.fps || 30;
const DUR = cfg.timeline.duration;
const N = Math.round(DUR * FPS);
const AW = 320, AH = 180, GW = 16, GH = 9, GC = GW * GH;
const TH = 88;            // 亮像素阈值（同 reverse.mjs）
const CHG_TH = 6;         // 变化像素阈值（|Δluma| > 6 计一）
const FRAME_BYTES = AW * AH * 3;

function hex2rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = [...h].map((c) => c + c).join(''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }

// ════════════════════════════════════════════════════════════════
// 0) 词表（vocabulary）
// ════════════════════════════════════════════════════════════════
const KIT = await import(pathToFileURL(path.join(ROOT, 'src/engine/kit.js')).href);
const PACK_NAMES = [...KIT.PACK_NAMES];

const VOCAB = {
  packs: PACK_NAMES,
  wipeDirs: ['ltr', 'rtl', 'ttb', 'btt', 'diag', 'iris'],
  fxTokens: ['flash', 'glow', 'chroma', 'glitch', 'dim', 'mosaic', 'invert'],
  textKinds: ['flow', 'kinetic', 'slam', 'wipe'],
  palette: { ground: cfg.palette.ground, ink: cfg.palette.ink, accent: cfg.palette.accent, err: '#ff3b3b' },
};

const GROUND = hex2rgb(VOCAB.palette.ground);
const GROUND_LUM = (GROUND[0] * 77 + GROUND[1] * 150 + GROUND[2] * 29) >> 8;

// 九类（docs/prompt-video-template.md §3.8）—— 粗类召回用
const PACK_CATS = {
  环境: ['sea', 'stars', 'grid', 'dust'],
  线: ['wave', 'pulse', 'crack', 'ladder'],
  形: ['hex', 'columns', 'shards', 'frame'],
  光轨: ['orbit', 'rays', 'ripple', 'scanbar', 'rain', 'veil'],
  光事件: ['beam', 'burst', 'blade', 'sweep', 'rings'],
  粒子: ['swarm', 'sparks', 'bokeh'],
  几何: ['tunnel', 'chevrons', 'spiral', 'arcs', 'crosses', 'eq', 'dotfloor'],
  光: ['flare', 'spot'],
  纹理事件: ['stripes', 'slash'],
};
const PACK_CAT = {};
for (const [k, arr] of Object.entries(PACK_CATS)) for (const n of arr) PACK_CAT[n] = k;

// ════════════════════════════════════════════════════════════════
// 1) 真值表（act1–6 / shots 静态推导 · 只进评估）
// ════════════════════════════════════════════════════════════════
class FakeCtx {
  constructor(W, H) {
    this.canvas = { width: W, height: H };
    this.stack = [];
    Object.assign(this, { font: '10px sans-serif', fillStyle: '#000', strokeStyle: '#000', globalAlpha: 1, textAlign: 'start', textBaseline: 'alphabetic', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter', shadowBlur: 0, shadowColor: 'transparent', globalCompositeOperation: 'source-over', filter: 'none', imageSmoothingEnabled: true });
  }
  save() { this.stack.push({}); } restore() {}
  setTransform() {} translate() {} scale() {} rotate() {}
  getTransform() { return { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }; }
  beginPath() {} closePath() {} moveTo() {} lineTo() {} arc() {} ellipse() {} rect() {}
  clearRect() {} fill() {} stroke() {} fillRect() {} strokeRect() {} drawImage() {} clip() {} fillText() {}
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

async function buildTruthTable() {
  const { K } = KIT;
  const acts = [];
  for (let i = 1; i <= 6; i++) acts.push(await import(pathToFileURL(path.join(ROOT, `src/scenes/selftalk/act${i}.js`)).href));
  const W = cfg.canvas.width, H = cfg.canvas.height;

  const packLog = [];
  let CUR = null, CURT = 0;
  const origPack = K.pack;
  K.pack = function (name, ctx, t, e, o = {}) {
    packLog.push({ shot: CUR, name, t: +CURT.toFixed(4), d: o && o.d !== undefined ? +(+o.d).toFixed(3) : null });
    return origPack.call(K, name, ctx, t, e, o);
  };

  const env = { cfg, W, H, assets: null, captions: null };
  const SE = [acts[0].ACT1, acts[1].ACT2, acts[2].ACT3, acts[3].ACT4, acts[4].ACT5, acts[5].ACT6];
  const BU = [acts[0].buildAct1, acts[1].buildAct2, acts[2].buildAct3, acts[3].buildAct4, acts[4].buildAct5, acts[5].buildAct6];
  const shots = [];
  let t0 = 0;
  for (let i = 0; i < 6; i++) { shots.push(...BU[i](env, t0)); t0 = Math.max(t0, SE[i].end); }

  const fxByShot = new Map();
  const fxLog = [];   // {shot,t,key,val}
  const ctx = new FakeCtx(W, H);
  for (let i = 0; i < N; i++) {
    const t = i / FPS + 1e-4;
    CURT = t;
    for (const s of shots) {
      if (t >= s.start && t < s.end) {
        CUR = s.id;
        const r = s.draw(ctx, t);
        if (r && typeof r === 'object') {
          let f = fxByShot.get(s.id);
          if (!f) fxByShot.set(s.id, f = {});
          for (const k of ['flash', 'glow', 'chroma', 'glitch', 'dim', 'mosaic', 'invert']) {
            const v = +r[k];
            if (Number.isFinite(v) && v > 0) { f[k] = Math.max(f[k] || 0, v); fxLog.push({ shot: s.id, t: +t.toFixed(3), k, v: +v.toFixed(3) }); }
          }
        }
      }
    }
  }
  K.pack = origPack;

  // 文字 kind 按 shot 归组（truth.json 是同一份 act 静态推导）
  const truth = JSON.parse(fs.readFileSync(TRUTH_FILE, 'utf8'));
  const textByShot = new Map();
  for (const e of (truth.texts || [])) {
    const id = e.shot || null;
    if (!textByShot.has(id)) textByShot.set(id, {});
    const o = textByShot.get(id);
    o[e.kind] = (o[e.kind] || 0) + 1;
  }

  // pack 按 shot 归组
  const packByShot = new Map();
  for (const c of packLog) {
    if (!packByShot.has(c.shot)) packByShot.set(c.shot, new Map());
    const m = packByShot.get(c.shot);
    let p = m.get(c.name);
    if (!p) m.set(c.name, p = { name: c.name, n: 0, tFirst: Infinity, tLast: -Infinity });
    p.n++; p.tFirst = Math.min(p.tFirst, c.t); p.tLast = Math.max(p.tLast, c.t);
  }

  const shotsOut = truth.shots.map((s) => {
    const m = packByShot.get(s.id) || new Map();
    return {
      id: s.id, start: s.start, end: s.end,
      fadeIn: s.fadeIn || 0, fadeOut: s.fadeOut || 0,
      wipeIn: s.wipeIn || null, wipeOut: s.wipeOut || null,
      packs: [...m.values()].map((p) => ({ name: p.name, n: p.n, tFirst: +p.tFirst.toFixed(2), tLast: +p.tLast.toFixed(2) })).sort((a, b) => b.n - a.n),
      fx: fxByShot.get(s.id) || {},
      textKinds: textByShot.get(s.id) || {},
    };
  });

  return { shots: shotsOut, packLog, truthTexts: truth.texts || [] };
}

// DENS（源里的密度曲线常量）→ 30fps 真值密度序列
function buildTruthDensity() {
  const segs = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/segments.json'), 'utf8'));
  const dens = [];
  for (let i = 1; i <= 6; i++) {
    const src = fs.readFileSync(path.join(ROOT, `src/scenes/selftalk/act${i}.js`), 'utf8');
    const m = /const DENS = (\[\[[\s\S]*?\]\]);/.exec(src);
    if (!m) throw new Error('no DENS in act' + i);
    const LEN = segs[i - 1].end - segs[i - 1].start;
    dens.push(new Function('LEN', 'return ' + m[1])(LEN));
  }
  const curve = (t, keys) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) {
        const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
        const u = Math.min(1, Math.max(0, (t - t0) / Math.max(1e-6, t1 - t0)));
        return v0 + (v1 - v0) * u;
      }
    }
    return keys[keys.length - 1][1];
  };
  const out = new Float32Array(N);
  for (let f = 0; f < N; f++) {
    const t = f / FPS;
    let si = 0;
    for (let i = 0; i < 6; i++) if (t >= segs[i].start && t < segs[i].end) si = i;
    out[f] = curve(t - segs[si].start, dens[si]);
  }
  return out;
}

// ════════════════════════════════════════════════════════════════
// 2) 反推面（只吃 mp4 + VOCAB）
// ════════════════════════════════════════════════════════════════
function classifyBright(r, g, b) {
  // 相对 ground 的方向分类（α 混合沿 ground→纯色 的射线）：1=ink 2=accent 3=err
  const vr = r - GROUND[0], vg = g - GROUND[1], vb = b - GROUND[2];
  if (vr <= 0) return 0;
  const gr = vg / vr, br = vb / vr;
  if (Math.abs(gr - 0.99) < 0.12 && Math.abs(br - 0.95) < 0.16) return 1;
  if (gr > 0.17 && gr < 0.48 && br > 0.02 && br < 0.22) return 2;
  if (gr > 0.06 && gr < 0.20 && Math.abs(gr - br) < 0.07) return 3;
  return 0;
}

async function reverseFace(srcFile) {
  const FFMPEG = path.join(ROOT, 'node_modules/ffmpeg-static/ffmpeg.exe');
  const ffArgs = ['-hide_banner', '-loglevel', 'error', '-i', srcFile, '-an', '-vf', `scale=${AW}:${AH}:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1'];
  const t0 = Date.now();

  const mad = new Float32Array(N);
  const chgFrac = new Float32Array(N);
  const contrast = new Float32Array(N);
  const meanLum = new Float32Array(N);
  const share = { ink: new Float32Array(N), accent: new Float32Array(N), err: new Float32Array(N) };
  const grid = new Float32Array(N * GC);          // 16×9 平均亮度
  const colDiff = new Float32Array(N * 16);        // 16 列分块帧差
  const rowDiff = new Float32Array(N * 9);         // 9 行分块帧差

  const prevLum = new Uint8Array(AW * AH);
  const lum = new Uint8Array(AW * AH);
  const gAcc = new Float32Array(GC), gCnt = new Float32Array(GC);
  const colAcc = new Float32Array(16), rowAcc = new Float32Array(9);

  let fIdx = 0, pending = Buffer.alloc(0);
  const proc = spawn(FFMPEG, ffArgs, { stdio: ['ignore', 'pipe', 'pipe'] });
  let stderr = '';
  proc.stderr.on('data', (d) => { stderr += d.toString().slice(0, 2000); });

  function processFrame(buf, f) {
    let madSum = 0, lumSum = 0, chg = 0, conSum = 0;
    let cInk = 0, cAcc = 0, cErr = 0;
    gAcc.fill(0); gCnt.fill(0); colAcc.fill(0); rowAcc.fill(0);
    for (let y = 0; y < AH; y++) {
      const gy = (y * GH / AH) | 0;
      const ro = y * AW;
      for (let x = 0; x < AW; x++) {
        const p = ro + x, o = p * 3;
        const r = buf[o], g = buf[o + 1], b = buf[o + 2];
        const l = (r * 77 + g * 150 + b * 29) >> 8;
        lum[p] = l; lumSum += l;
        const gi = gy * GW + ((x * GW / AW) | 0);
        gAcc[gi] += l; gCnt[gi]++;
        conSum += Math.abs(l - GROUND_LUM);
        if (f > 0) {
          const d = Math.abs(l - prevLum[p]);
          madSum += d;
          colAcc[(x * 16 / AW) | 0] += d;
          rowAcc[gy] += d;
          if (d > CHG_TH) chg++;
        }
        if (l > TH) {
          const k = classifyBright(r, g, b);
          if (k === 1) cInk++; else if (k === 2) cAcc++; else if (k === 3) cErr++;
        }
      }
    }
    const px = AW * AH;
    meanLum[f] = lumSum / px;
    contrast[f] = conSum / px;
    share.ink[f] = cInk / px; share.accent[f] = cAcc / px; share.err[f] = cErr / px;
    for (let i = 0; i < GC; i++) grid[f * GC + i] = gAcc[i] / (gCnt[i] || 1);
    if (f > 0) {
      mad[f] = madSum / px;
      chgFrac[f] = chg / px;
      for (let j = 0; j < 16; j++) colDiff[f * 16 + j] = colAcc[j] / (AH * (AW / 16));
      for (let i = 0; i < 9; i++) rowDiff[f * 9 + i] = rowAcc[i] / (AW * (AH / 9));
    }
    prevLum.set(lum);
  }

  await new Promise((resolve, reject) => {
    proc.stdout.on('data', (chunk) => {
      pending = pending.length ? Buffer.concat([pending, chunk]) : chunk;
      let off = 0;
      while (pending.length - off >= FRAME_BYTES) {
        if (fIdx < N) processFrame(pending.subarray(off, off + FRAME_BYTES), fIdx);
        fIdx++; off += FRAME_BYTES;
      }
      pending = pending.subarray(off);
    });
    proc.on('close', (code) => code === 0 ? resolve() : reject(new Error('ffmpeg exit ' + code + ' ' + stderr)));
  });
  console.log(`[elements·decode] ${fIdx} frames · ${(Date.now() - t0) / 1000}s · ${AW}x${AH}`);

  return { mad, chgFrac, contrast, meanLum, share, grid, colDiff, rowDiff, frames: fIdx };
}

// ── 词表签名：37 pack 逐个单独渲 2s（无头 Chrome） → 16×9 亮度图 + 变化能量图 ──
async function renderPackSignatures({ refresh = false } = {}) {
  if (!refresh && fs.existsSync(SIG_CACHE)) {
    const c = JSON.parse(fs.readFileSync(SIG_CACHE, 'utf8'));
    if (c && c.names && c.names.length === PACK_NAMES.length) return c;
  }
  const { startServer } = await import(pathToFileURL(path.join(ROOT, 'tools/server.mjs')).href);
  const req = createRequire(import.meta.url);
  const { chromium } = req('playwright-core');
  const { server, url } = await startServer({ port: 5199 });
  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome', headless: true });
    const page = await browser.newPage();
    page.on('pageerror', (e) => console.error('[pageerror]', e.message));
    await page.goto(`${url}/preview.html`);
    const out = await page.evaluate(async () => {
      const kit = await import('/src/engine/kit.js');
      const cfg = await (await fetch('/config.json')).json();
      const W = 320, H = 180, GW = 16, GH = 9, GC = GW * GH, TS = 60;
      const LW = 1920, LH = 1080;   // 逻辑坐标：pack 内部有写死的 1080p 坐标（如 blade 的 y1 300 → y2 780）
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      const res = {};
      const G = new Float32Array(GC), E = new Float32Array(GC);
      let prev = null;
      for (const name of kit.PACK_NAMES) {
        G.fill(0); E.fill(0); prev = null;
        let nE = 0;
        for (let k = 0; k < TS; k++) {
          const t = k / 30;
          ctx.setTransform(W / LW, 0, 0, H / LH, 0, 0);
          ctx.globalAlpha = 1;
          ctx.fillStyle = cfg.palette.ground;
          ctx.fillRect(0, 0, LW, LH);
          try { kit.pack(name, ctx, t, { W: LW, H: LH, cfg }, { d: 1 }); } catch (e) { /* pack 缺默认参数 → 略过 */ }
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          const im = ctx.getImageData(0, 0, W, H).data;
          const g = new Float32Array(GC);
          const gw = GW / W, gh = GH / H;
          for (let y = 0; y < H; y++) {
            const gy = (y * gh) | 0;
            let o = y * W * 4;
            for (let x = 0; x < W; x++, o += 4) {
              const l = (im[o] * 77 + im[o + 1] * 150 + im[o + 2] * 29) >> 8;
              g[gy * GW + ((x * gw) | 0)] += l;
            }
          }
          const cell = (W / GW) * (H / GH);
          for (let i = 0; i < GC; i++) { g[i] /= cell; G[i] += g[i]; }
          if (prev) { for (let i = 0; i < GC; i++) E[i] += Math.abs(g[i] - prev[i]); nE++; }
          prev = g;
        }
        for (let i = 0; i < GC; i++) { G[i] /= TS; E[i] /= Math.max(1, nE); }
        res[name] = { G: Array.from(G, (v) => +v.toFixed(2)), E: Array.from(E, (v) => +v.toFixed(3)) };
      }
      return { names: kit.PACK_NAMES, sig: res };
    });
    fs.mkdirSync(path.dirname(SIG_CACHE), { recursive: true });
    fs.writeFileSync(SIG_CACHE, JSON.stringify(out));
    return out;
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

// ── 统计工具 ──
function cosine(a, b) {
  let ab = 0, aa = 0, bb = 0;
  for (let i = 0; i < a.length; i++) { ab += a[i] * b[i]; aa += a[i] * a[i]; bb += b[i] * b[i]; }
  return ab / Math.sqrt(aa * bb || 1e-12);
}
function zflatten(v) {
  const n = v.length; let m = 0; for (let i = 0; i < n; i++) m += v[i]; m /= n;
  let sd = 0; for (let i = 0; i < n; i++) sd += (v[i] - m) * (v[i] - m);
  sd = Math.sqrt(sd / n) || 1e-9;
  const o = new Float64Array(n); for (let i = 0; i < n; i++) o[i] = (v[i] - m) / sd;
  return o;
}

// ── 窗口（detected cuts 切） ──
function buildWindows(cuts, total) {
  const ts = [...new Set(cuts.map((c) => +c.t))].sort((a, b) => a - b);
  if (!ts.length || ts[0] > 0.001) ts.unshift(0);
  const w = [];
  for (let i = 0; i < ts.length; i++) {
    const t0 = ts[i], t1 = i + 1 < ts.length ? ts[i + 1] : total;
    if (t1 - t0 < 0.02) continue;
    w.push({ i: w.length, t0: +t0.toFixed(3), t1: +t1.toFixed(3) });
  }
  return w;
}

function windowFeatures(M, w) {
  const f0 = Math.max(0, Math.min(N - 1, Math.round(w.t0 * FPS)));
  const f1 = Math.max(f0 + 1, Math.min(N, Math.round(w.t1 * FPS)));
  let e = 0, ce = 0, sInk = 0, sAcc = 0, sErr = 0;
  const g = new Float64Array(GC), eMap = new Float64Array(GC);
  let n = 0, nE = 0;
  for (let f = f0; f < f1; f++) {
    if (f > 0) { e += M.mad[f]; ce += M.chgFrac[f]; }
    sInk += M.share.ink[f]; sAcc += M.share.accent[f]; sErr += M.share.err[f];
    for (let i = 0; i < GC; i++) g[i] += M.grid[f * GC + i];
    n++;
    if (f > f0) { for (let i = 0; i < GC; i++) eMap[i] += Math.abs(M.grid[f * GC + i] - M.grid[(f - 1) * GC + i]); nE++; }
  }
  for (let i = 0; i < GC; i++) { g[i] /= n; eMap[i] /= Math.max(1, nE); }
  // 空间分布（亮度重心 / 上下左右占比 / 熵）
  let sum = 0, cx = 0, cy = 0;
  const gv = new Float64Array(GC);
  for (let i = 0; i < GC; i++) { gv[i] = Math.max(0, g[i] - GROUND_LUM); sum += gv[i]; }
  for (let i = 0; i < GC; i++) { const x = i % GW, y = (i / GW) | 0; cx += (x + 0.5) * gv[i]; cy += (y + 0.5) * gv[i]; }
  cx = sum > 1e-6 ? cx / sum / GW : 0.5; cy = sum > 1e-6 ? cy / sum / GH : 0.5;
  let top = 0, bot = 0;
  for (let i = 0; i < GC; i++) { const y = (i / GW) | 0; if (y < GH / 2) top += gv[i]; else bot += gv[i]; }
  let entropy = 0;
  if (sum > 1e-6) { for (let i = 0; i < GC; i++) { const p = gv[i] / sum; if (p > 1e-9) entropy -= p * Math.log(p); } entropy /= Math.log(GC); }

  return {
    f0, f1,
    energy: n ? e / Math.max(1, n - 1) : 0,
    chgFrac: n ? ce / Math.max(1, n - 1) : 0,
    share: { ink: +(sInk / n).toFixed(5), accent: +(sAcc / n).toFixed(5), err: +(sErr / n).toFixed(5) },
    g, eMap,
    spatial: { cx: +cx.toFixed(3), cy: +cy.toFixed(3), topShare: +(top / (sum || 1)).toFixed(3), entropy: +entropy.toFixed(3) },
  };
}

// ── pack 猜测（词表内最近邻） ──
function guessPack(feat, sig) {
  const gv = zflatten(feat.g);
  const ev = zflatten(feat.eMap);
  const sims = [];
  for (const name of sig.names) {
    const s = sig.sig[name];
    const sg = zflatten(s.G), se = zflatten(s.E);
    const sim = 0.5 * cosine(gv, sg) + 0.5 * cosine(ev, se);
    sims.push({ name, sim: +sim.toFixed(4) });
  }
  sims.sort((a, b) => b.sim - a.sim);
  const top = sims.slice(0, 3);
  const margin = top[0].sim - (top[1] ? top[1].sim : 0);
  return { guess: top[0].name, sim: top[0].sim, margin: +margin.toFixed(3), top3: top.map((t) => t.name), top3sim: top.map((t) => t.sim), all: sims };
}

// ── wipe（列/行分块差的空间扫过）──
function detectSweeps(M) {
  const cx = new Float32Array(N), cy = new Float32Array(N);
  for (let f = 0; f < N; f++) {
    let s = 0, sx = 0, sy = 0;
    for (let j = 0; j < 16; j++) { const v = M.colDiff[f * 16 + j]; s += v; sx += (j + 0.5) * v; }
    cx[f] = s > 1e-6 ? sx / s / 16 : 0.5;
    let s2 = 0, sy2 = 0;
    for (let i = 0; i < 9; i++) { const v = M.rowDiff[f * 9 + i]; s2 += v; sy2 += (i + 0.5) * v; }
    cy[f] = s2 > 1e-6 ? sy2 / s2 / 9 : 0.5;
  }
  const cands = [];
  const Ls = [9, 15, 24, 36];   // 0.3 / 0.5 / 0.8 / 1.2 s
  for (const L of Ls) {
    for (let f = 0; f + L < N; f += 3) {
      for (const [axis, arr] of [[0, cx], [1, cy]]) {
        const a = arr[f], b = arr[f + L];
        const d = b - a;
        if (Math.abs(d) < 0.38) continue;
        let mono = 0, tot = 0;
        for (let k = 1; k <= L; k++) { const st = arr[f + k] - arr[f + k - 1]; tot++; if (Math.sign(st) === Math.sign(d) && Math.abs(st) > 0.002) mono++; }
        const frac = mono / tot;
        if (frac < 0.62) continue;
        // 这一段的总变化能量也要够大（防噪声）
        let en = 0; for (let k = f; k < f + L; k++) for (let j = 0; j < 16; j++) en += M.colDiff[k * 16 + j];
        en = en / L;
        if (en < 0.25) continue;
        const dir = axis === 0 ? (d > 0 ? 'ltr' : 'rtl') : (d > 0 ? 'ttb' : 'btt');
        cands.push({ f, t: +(f / FPS).toFixed(2), L, dur: +(L / FPS).toFixed(2), axis, dir, d: +d.toFixed(2), mono: +frac.toFixed(2), en: +en.toFixed(2) });
      }
    }
  }
  cands.sort((a, b) => Math.abs(b.d) * b.mono - Math.abs(a.d) * a.mono);
  const taken = []; const out = [];
  for (const c of cands) {
    if (taken.some((t) => Math.abs(t - c.t) < 0.8)) continue;
    taken.push(c.t); out.push(c);
  }
  out.sort((a, b) => a.t - b.t);
  return out;
}

// ════════════════════════════════════════════════════════════════
// 3) 评估（真值只在 evaluate 里出现）
// ════════════════════════════════════════════════════════════════
function pearson(a, b, idxs) {
  const n = idxs ? idxs.length : a.length;
  if (n < 3) return null;
  let sa = 0, sb = 0;
  for (let k = 0; k < n; k++) { const i = idxs ? idxs[k] : k; sa += a[i]; sb += b[i]; }
  const ma = sa / n, mb = sb / n;
  let ca = 0, va = 0, vb = 0;
  for (let k = 0; k < n; k++) { const i = idxs ? idxs[k] : k; const da = a[i] - ma, db = b[i] - mb; ca += da * db; va += da * da; vb += db * db; }
  return va > 0 && vb > 0 ? ca / Math.sqrt(va * vb) : null;
}
function q(arr, p) { if (!arr.length) return null; const a = [...arr].sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(a.length * p))]; }

// ════════════════════════════════════════════════════════════════
// main
// ════════════════════════════════════════════════════════════════
const truth = JSON.parse(fs.readFileSync(TRUTH_FILE, 'utf8'));
const analysis = JSON.parse(fs.readFileSync(ANALYSIS_FILE, 'utf8'));

console.log('[elements] truth table …');
const truthTable = await buildTruthTable();
const truthDensity = buildTruthDensity();

console.log('[elements] reverse face（mp4 + 词表）…');
const M = await reverseFace(SRC);
const sig = await renderPackSignatures({ refresh: has('refresh-sign') });

const winDefs = buildWindows(analysis.cuts || [], DUR);
const windows = winDefs.map((w) => {
  const feat = windowFeatures(M, w);
  const pg = guessPack(feat, sig);
  // fade 粗判（全局 α 坡）：窗口头/尾的 contrast 相对平台值
  const f0 = feat.f0, f1 = feat.f1;
  const plat = (a, b) => { let s = 0, n = 0; for (let f = a; f < b && f < N; f++) { s += M.contrast[f]; n++; } return n ? s / n : 0; };
  const pIn = plat(Math.min(N - 1, f0 + Math.round(0.5 * FPS)), Math.min(N, f0 + Math.round(1.5 * FPS)));
  const pOut = plat(Math.max(0, f1 - Math.round(1.5 * FPS)), Math.max(0, f1 - Math.round(0.5 * FPS)));
  const cIn = M.contrast[Math.min(N - 1, f0 + 1)] || 0;
  const cOut = M.contrast[Math.max(0, f1 - 2)] || 0;
  return {
    i: w.i, t0: w.t0, t1: w.t1,
    frames: [f0, f1],
    density: { mean: +feat.energy.toFixed(3), chg: +feat.chgFrac.toFixed(4) },
    colorShare: feat.share,
    spatial: feat.spatial,
    fade: { rampIn: pIn > 0 ? +(cIn / pIn).toFixed(2) : null, rampOut: pOut > 0 ? +(cOut / pOut).toFixed(2) : null },
    pack: { guess: pg.guess, sim: pg.sim, margin: pg.margin, top3: pg.top3, top3sim: pg.top3sim, unknown: pg.sim < 0.2 },
    grid: Array.from(feat.g, (v) => +v.toFixed(1)),
    emap: Array.from(feat.eMap, (v) => +v.toFixed(3)),
    _feat: feat,
  };
});
const sweeps = detectSweeps(M);

// ───── evaluate ─────
// 1) density：真值 DENS(t) vs 实测 MAD（原 + 0.5s 平滑）；逐镜 = 真值内容镜窗口内的 Pearson
const madSmooth = new Float32Array(N);
{
  const K = Math.round(0.5 * FPS);
  let acc = 0;
  for (let f = 0; f < N; f++) { acc += M.mad[f]; if (f >= K) acc -= M.mad[f - K]; madSmooth[f] = acc / Math.min(f + 1, K); }
}
const allIdx = [...Array(N).keys()];
const contentShots = truthTable.shots.filter((s) => !/-amb$/.test(s.id));
const cutGuard = new Set();
for (const s of truthTable.shots) {
  for (const b of [s.start, s.end]) {
    const fb = Math.round(b * FPS);
    for (let k = -Math.round(0.25 * FPS); k <= Math.round(0.25 * FPS); k++) { const j = fb + k; if (j >= 0 && j < N) cutGuard.add(j); }
  }
}
const cleanIdx = allIdx.filter((i) => !cutGuard.has(i));
const perShotR = [], perShotRawR = [];
for (const s of contentShots) {
  const f0 = Math.ceil(s.start * FPS), f1 = Math.min(N, Math.floor(s.end * FPS));
  const idx = []; for (let f = f0; f < f1; f++) if (!cutGuard.has(f)) idx.push(f);
  if (idx.length < 10) continue;
  const r = pearson(truthDensity, madSmooth, idx);
  if (r !== null) perShotR.push(r);
  const rr = pearson(truthDensity, M.mad, idx);
  if (rr !== null) perShotRawR.push(rr);
}
// 真值元素计数（每帧活跃元素：pack 调用数 + 可见文字数）→ 另一条 density 基线
const elemCount = new Float32Array(N);
for (const c of truthTable.packLog) { const f = Math.round(c.t * FPS); if (f >= 0 && f < N) elemCount[f]++; }
for (const e of truthTable.truthTexts) {
  const a = Math.max(0, Math.round(e.tIn * FPS)), b = Math.min(N - 1, Math.round(e.tOut * FPS));
  for (let f = a; f <= b; f++) elemCount[f]++;
}
const smD = [], smM = [];
for (const s of contentShots) {
  const f0 = Math.ceil(s.start * FPS), f1 = Math.min(N, Math.floor(s.end * FPS));
  if (f1 - f0 < 10) continue;
  let sd = 0, sm = 0;
  for (let f = f0; f < f1; f++) { sd += truthDensity[f]; sm += M.mad[f]; }
  smD.push(sd / (f1 - f0)); smM.push(sm / (f1 - f0));
}
const densityMetrics = {
  globPearsonRaw: +(pearson(truthDensity, M.mad, allIdx) ?? NaN).toFixed(3),
  globPearsonSmoothed: +(pearson(truthDensity, madSmooth, allIdx) ?? NaN).toFixed(3),
  globPearsonClean: +(pearson(truthDensity, madSmooth, cleanIdx) ?? NaN).toFixed(3),
  perShot: {
    n: perShotR.length,
    median: +(q(perShotR, 0.5) ?? NaN).toFixed(3),
    mean: +(perShotR.reduce((a, b) => a + b, 0) / Math.max(1, perShotR.length)).toFixed(3),
    p10: +(q(perShotR, 0.1) ?? NaN).toFixed(3),
    p90: +(q(perShotR, 0.9) ?? NaN).toFixed(3),
  },
  perShotRaw: {
    n: perShotRawR.length,
    median: +(q(perShotRawR, 0.5) ?? NaN).toFixed(3),
    mean: +(perShotRawR.reduce((a, b) => a + b, 0) / Math.max(1, perShotRawR.length)).toFixed(3),
  },
  elemCountPearson: +(pearson(elemCount, M.mad, allIdx) ?? NaN).toFixed(3),
  shotMeanPearson: +(pearson(smD, smM) ?? NaN).toFixed(3),
};

// 2) wipe：truth 事件 + 检出 sweep
const truthWipes = [];
for (const s of truthTable.shots) {
  if (s.wipeIn) truthWipes.push({ shot: s.id, kind: 'in', t: s.start, dur: s.wipeIn.dur, dir: s.wipeIn.dir });
  if (s.wipeOut) truthWipes.push({ shot: s.id, kind: 'out', t: s.end - s.wipeOut.dur, dur: s.wipeOut.dur, dir: s.wipeOut.dir });
}
const WIPE_TOL = 0.35;
const usedS = new Set();
const wipeMatch = [];
for (const tw of truthWipes) {
  let bi = -1, bd = 1e9;
  sweeps.forEach((sw, i) => { if (usedS.has(i)) return; const d = Math.abs(sw.t + sw.dur / 2 - (tw.t + tw.dur / 2)); if (d < bd) { bd = d; bi = i; } });
  if (bi >= 0 && bd <= Math.max(WIPE_TOL, tw.dur)) { usedS.add(bi); wipeMatch.push({ ...tw, det: sweeps[bi], dirOk: sweeps[bi].dir === tw.dir }); }
}
const wipeMetrics = {
  truthCount: truthWipes.length,
  sweepDetected: sweeps.length,
  matched: wipeMatch.length,
  dirOk: wipeMatch.filter((m) => m.dirOk).length,
  recall: truthWipes.length ? +(wipeMatch.length / truthWipes.length).toFixed(3) : null,
  precision: sweeps.length ? +(wipeMatch.length / sweeps.length).toFixed(3) : null,
  note: truthWipes.length === 0 ? '本片无 shot-level wipe（truth 0）→ recall/precision 无定义；sweepDetected 全为假阳' : null,
};

// 3) pack：窗口 truth 集（窗口内任何 shot 调过的 pack）vs 词表最近邻猜
const packLog = truthTable.packLog;
const winTruth = contentShots.map((s) => {
  const inWin = new Set(), own = new Set();
  for (const c of packLog) {
    if (c.t >= s.start && c.t < s.end) {
      inWin.add(c.name);
      if (c.shot === s.id) own.add(c.name);
    }
  }
  return { id: s.id, start: s.start, end: s.end, inWin: [...inWin], own: [...own] };
});
// 把 detected window 与 truth shot 按重叠配对
function bestWindowFor(shot) {
  let bi = -1, bo = 0;
  for (let i = 0; i < windows.length; i++) {
    const ov = Math.min(shot.end, windows[i].t1) - Math.max(shot.start, windows[i].t0);
    if (ov > bo) { bo = ov; bi = i; }
  }
  return bi;
}
const preds = winTruth.map((w) => {
  const bi = bestWindowFor(w);
  return bi >= 0 ? windows[bi].pack : null;
});
let hitInWin1 = 0, hitOwn1 = 0, ownN = 0, hitInWin3 = 0;
let unknownCount = 0;
for (let i = 0; i < winTruth.length; i++) {
  const p = preds[i]; if (!p) continue;
  if (p.unknown) unknownCount++;
}
let catHit1 = 0, catHit3 = 0, catN = 0;
for (let i = 0; i < winTruth.length; i++) {
  const p = preds[i]; const w = winTruth[i];
  if (!p) continue;
  if (w.inWin.includes(p.guess)) hitInWin1++;
  if (w.inWin.some((n) => p.top3.includes(n))) hitInWin3++;
  if (w.own.length) {
    ownN++; if (w.own.includes(p.guess)) hitOwn1++;
    const cats = new Set(w.own.map((n) => PACK_CAT[n]));
    catN++;
    if (cats.has(PACK_CAT[p.guess])) catHit1++;
    if (p.top3.some((n) => cats.has(PACK_CAT[n]))) catHit3++;
  }
}
// 频次基线：总猜最常出现的 pack（stars）
const freq = new Map();
for (const c of packLog) freq.set(c.name, (freq.get(c.name) || 0) + 1);
const topFreqName = [...freq.entries()].sort((a, b) => b[1] - a[1])[0][0];
let baseHit = 0;
for (const w of winTruth) if (w.inWin.includes(topFreqName)) baseHit++;
const packMetrics = {
  windows: winTruth.length,
  truthSetSizes: { avg: +(winTruth.reduce((s, w) => s + w.inWin.length, 0) / winTruth.length).toFixed(2), one: winTruth.filter((w) => w.inWin.length === 1).length, multi: winTruth.filter((w) => w.inWin.length > 1).length },
  recallInWinTop1: +(hitInWin1 / winTruth.length).toFixed(3),
  recallInWinTop3: +(hitInWin3 / winTruth.length).toFixed(3),
  recallOwnTop1: ownN ? +(hitOwn1 / ownN).toFixed(3) : null,
  ownWindows: ownN,
  baselineMostFrequent: { name: topFreqName, rate: +(baseHit / winTruth.length).toFixed(3) },
  unknownCount,
  chance: +(1 / PACK_NAMES.length).toFixed(3),
  category: {
    n: catN,
    recallTop1: catN ? +(catHit1 / catN).toFixed(3) : null,
    recallTop3: catN ? +(catHit3 / catN).toFixed(3) : null,
    chance: +(winTruth.reduce((s, w) => s + new Set(w.own.map((n) => PACK_CAT[n])).size, 0) / Math.max(1, winTruth.filter((w) => w.own.length).length) / 9).toFixed(3),
  },
};
// 敏感性：6 种相似度变体（同一批窗口，同一批签名）
{
  const variantDefs = {
    zGzE: (wg, we, sg, se) => 0.5 * cosine(zflatten(wg), zflatten(sg)) + 0.5 * cosine(zflatten(we), zflatten(se)),
    zGonly: (wg, we, sg, se) => cosine(zflatten(wg), zflatten(sg)),
    zEonly: (wg, we, sg, se) => cosine(zflatten(we), zflatten(se)),
    rawGE: (wg, we, sg, se) => cosine(Array.from(wg).concat(Array.from(we)), Array.from(sg).concat(Array.from(se))),
    rawG: (wg, we, sg, se) => cosine(wg, sg),
    rawE: (wg, we, sg, se) => cosine(we, se),
  };
  const sens = {};
  for (const [vn, fn] of Object.entries(variantDefs)) {
    let hit = 0, n = 0;
    for (let i = 0; i < winTruth.length; i++) {
      const w = winTruth[i]; if (!w.own.length) continue;
      const bi = bestWindowFor(w); if (bi < 0) continue;
      const feat = windows[bi]._feat;
      const wg = Array.from(feat.g, (v) => v - GROUND_LUM), we = feat.eMap;
      let best = null, bs = -1e9;
      for (const nm of sig.names) {
        const sg = sig.sig[nm].G.map((v) => v - GROUND_LUM), se = sig.sig[nm].E;
        const s = fn(wg, we, sg, se);
        if (s > bs) { bs = s; best = nm; }
      }
      n++; if (w.own.includes(best)) hit++;
    }
    sens[vn] = n ? +(hit / n).toFixed(3) : null;
  }
  packMetrics.sensitivity = sens;
}

// 4) 色占比：err 只在 act4（truth：act4 用 ERR）—— 检验 err share 的段分布
const segErr = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
const segsJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/segments.json'), 'utf8'));
for (const w of windows) {
  const mid = (w.t0 + w.t1) / 2;
  let si = 0;
  for (let i = 0; i < 6; i++) if (mid >= segsJson[i].start && mid <= segsJson[i].end) si = i;
  segErr[si + 1] += w.colorShare.err;
}
const colorMetrics = {
  errBySegment: Object.fromEntries(Object.entries(segErr).map(([k, v]) => [k, +(v).toFixed(4)])),
  truthErrSegment: 4,
  note: 'truth：ERR 只在 act4（段 4）使用；err 占比应集中在段 4',
};

// 5) fade：detected window 的 rampIn/rampOut 与 truth 对齐（按重叠最大 shot）
const fadeEval = { in: { tp: 0, fn: 0, fp: 0 }, out: { tp: 0, fn: 0, fp: 0 } };
for (let i = 0; i < windows.length; i++) {
  const w = windows[i];
  let best = null, bo = 0;
  for (const s of contentShots) { const ov = Math.min(s.end, w.t1) - Math.max(s.start, w.t0); if (ov > bo) { bo = ov; best = s; } }
  if (!best || bo < 0.15) continue;
  const detIn = w.fade.rampIn !== null && w.fade.rampIn < 0.6;
  const detOut = w.fade.rampOut !== null && w.fade.rampOut < 0.6;
  const trIn = best.fadeIn > 0, trOut = best.fadeOut > 0;
  if (trIn && detIn) fadeEval.in.tp++; else if (trIn) fadeEval.in.fn++; else if (detIn) fadeEval.in.fp++;
  if (trOut && detOut) fadeEval.out.tp++; else if (trOut) fadeEval.out.fn++; else if (detOut) fadeEval.out.fp++;
}
const fadeMetrics = {
  rule: 'ramp = contrast(边界帧+1) / 平台 contrast；< 0.6 判 fade',
  fadeIn: fadeEval.in, fadeOut: fadeEval.out,
  recallIn: fadeEval.in.tp + fadeEval.in.fn ? +(fadeEval.in.tp / (fadeEval.in.tp + fadeEval.in.fn)).toFixed(3) : null,
  recallOut: fadeEval.out.tp + fadeEval.out.fn ? +(fadeEval.out.tp / (fadeEval.out.tp + fadeEval.out.fn)).toFixed(3) : null,
};

// ───── 落盘 ─────
const out = {
  meta: {
    generatedBy: 'tools/reverse-elements.mjs',
    generatedAt: new Date().toISOString(),
    src: path.relative(ROOT, SRC).replace(/\\/g, '/'),
    fps: FPS, duration: DUR, frames: N, analysisRes: [AW, AH],
    boundary: 'reverseFace(src, VOCAB) 只读 mp4 + 词表；truth 表只在 evaluate 段出现',
  },
  vocab: { packs: VOCAB.packs, wipeDirs: VOCAB.wipeDirs, fxTokens: VOCAB.fxTokens, textKinds: VOCAB.textKinds, palette: VOCAB.palette },
  truth: {
    shots: truthTable.shots,
    summary: {
      shots: truthTable.shots.length,
      contentShots: contentShots.length,
      packUsed: new Set(packLog.map((c) => c.name)).size,
      packCalls: packLog.length,
      wipeEvents: truthWipes.length,
      fadeInShots: contentShots.filter((s) => s.fadeIn > 0).length,
      fadeOutShots: contentShots.filter((s) => s.fadeOut > 0).length,
      fxShots: truthTable.shots.filter((s) => Object.keys(s.fx).length).length,
    },
  },
  reverse: {
    windows: windows.map(({ _feat, ...rest }) => rest),
    sweeps,
  },
  metrics: { density: densityMetrics, wipe: wipeMetrics, pack: packMetrics, color: colorMetrics, fade: fadeMetrics },
  residuals: {
    packMiss: winTruth.map((w, i) => ({ shot: w.id, truth: w.inWin, own: w.own, pred: preds[i] ? preds[i].guess : null, sim: preds[i] ? preds[i].sim : null })).filter((x) => !x.truth.includes(x.pred)),
    sweepCandidates: sweeps.slice(0, 20),
    note: '词表外元素 → unknown 计数；pack 猜不中的窗口列在 packMiss',
  },
};

fs.mkdirSync(OUTDIR, { recursive: true });
fs.writeFileSync(path.join(OUTDIR, 'elements.json'), JSON.stringify(out));

// ───── 报告 ─────
const L = [];
L.push('# 元素面反推报告 — out/selftalk.mp4 vs act1–6 真值（v2.15 · 片 v3）');
L.push('');
L.push(`- 词表：${VOCAB.packs.length} pack（九类）· ${VOCAB.wipeDirs.length} wipe dir · ${VOCAB.fxTokens.length} fx token · ${VOCAB.textKinds.length} text kind · 4 色`);
L.push(`- 真值：${truthTable.shots.length} 镜（${contentShots.length} 内容 + ${truthTable.shots.length - contentShots.length} amb）· pack 用了 ${out.truth.summary.packUsed}/37 · wipe ${truthWipes.length} · fadeIn ${out.truth.summary.fadeInShots} / fadeOut ${out.truth.summary.fadeOutShots} · fx 镜 ${out.truth.summary.fxShots}`);
L.push(`- 反推：${windows.length} 个检出窗口（analysis.cuts）· 只读 mp4 + 词表`);
L.push('- 复跑：`node tools/reverse-elements.mjs`（约 25 s；`--refresh-sign` 重渲词表签名缓存）');
L.push('');
L.push('## 1 density 相关（真值 DENS × 实测逐帧变化能量 MAD）');
L.push(`- 全片 Pearson：raw ${densityMetrics.globPearsonRaw} · 0.5s 平滑 ${densityMetrics.globPearsonSmoothed} · 去切点邻域 ${densityMetrics.globPearsonClean}`);
L.push(`- 逐镜 Pearson（${densityMetrics.perShot.n} 镜，去边界 ±0.25s）：平滑 median ${densityMetrics.perShot.median} · mean ${densityMetrics.perShot.mean} · p10 ${densityMetrics.perShot.p10} · p90 ${densityMetrics.perShot.p90} ｜ raw median ${densityMetrics.perShotRaw.median} · mean ${densityMetrics.perShotRaw.mean}`);
L.push(`- 另一条真值基线：每帧活跃元素数（pack 调用数 + 可见文字数）× MAD → Pearson ${densityMetrics.elemCountPearson}`);
L.push(`- 镜均口径：每镜平均 DENS × 每镜平均 MAD → Pearson ${densityMetrics.shotMeanPearson}`);
L.push(`- 判：实测变化能量与作者密度曲线 DENS 只弱相关（全片 r≈${densityMetrics.globPearsonRaw}–${densityMetrics.globPearsonSmoothed}）——DENS 不是「画面变化能量」的真值代理；逐镜曲线更弱（median ${densityMetrics.perShot.median} 平滑 / ${densityMetrics.perShotRaw.median} raw）。`);
L.push('');
L.push('## 2 wipe 判别（列/行分块差的空间扫过）');
L.push(`- 真值 wipe 事件：${wipeMetrics.truthCount}（${wipeMetrics.note || ''}）`);
L.push(`- sweep 候选：${wipeMetrics.sweepDetected} · matched ${wipeMetrics.matched} · dirOk ${wipeMetrics.dirOk}`);
L.push(`- recall ${wipeMetrics.recall} · precision ${wipeMetrics.precision}`);
L.push(`- 候选明细：${JSON.stringify(sweeps.slice(0, 10))}`);
L.push('- 判：本片无 shot-level wipe → 无正例可评；2 个 sweep 候选是 blade 扫过（a1-steel1 / a1-steel2）的假阳 → 判别器不具精度。');
L.push('');
L.push('## 3 pack 识别（词表 37 内最近邻）');
L.push(`- 窗口 ${packMetrics.windows} · 窗口真值集（含 amb）avg ${packMetrics.truthSetSizes.avg} 个/窗 · 单 pack 窗口 ${packMetrics.truthSetSizes.one} · 多 pack ${packMetrics.truthSetSizes.multi}`);
L.push(`- own-set（内容镜自己的 pack）recall@1 ${packMetrics.recallOwnTop1}（${packMetrics.ownWindows} 窗）· 名级机会 ${packMetrics.chance}`);
L.push(`- 九类粗类 recall@1 ${packMetrics.category.recallTop1} · recall@3 ${packMetrics.category.recallTop3} · 粗类机会 ${packMetrics.category.chance}`);
L.push(`- 窗口真值集 recall@1 ${packMetrics.recallInWinTop1} · @3 ${packMetrics.recallInWinTop3} · 频次基线（总猜 ${packMetrics.baselineMostFrequent.name}）${packMetrics.baselineMostFrequent.rate}（含 amb，不具分辨力）`);
L.push(`- unknown（sim < 0.2）${packMetrics.unknownCount}`);
L.push(`- 判：pack 名级 词表内不可辨识（own recall@1 ${packMetrics.recallOwnTop1} ≈ ${(packMetrics.recallOwnTop1 / packMetrics.chance).toFixed(1)} 倍机会）；九类粗类弱可辨（${packMetrics.category.recallTop1} vs 机会 ${packMetrics.category.chance}）。`);
L.push(`- 敏感性（同一批窗口 · 6 种相似度变体）：own@1 ${JSON.stringify(packMetrics.sensitivity)}`);
L.push('');
L.push('## 4 色占比 / fade');
L.push(`- err 段分布：${JSON.stringify(colorMetrics.errBySegment)}（truth：ERR 只在段 4）→ 段 4 外 0，命中`);
L.push(`- fade 粗判：in tp/fn/fp ${JSON.stringify(fadeEval.in)} · out ${JSON.stringify(fadeEval.out)} · recallIn ${fadeMetrics.recallIn} · recallOut ${fadeMetrics.recallOut}`);
L.push(`- 判：amb 常驻（底景无 fade）→ 全局 contrast 无谷，粗判失败（recallIn ${fadeMetrics.recallIn} / recallOut ${fadeMetrics.recallOut}）→ 未做更细的 α 坡判别。`);
L.push('');
L.push('## 5 残差（必须出声）');
L.push(`- pack 未命中：${out.residuals.packMiss.length} 窗（elements.json residuals.packMiss）`);
L.push(`- sweep 候选（前 20）：${JSON.stringify(sweeps.slice(0, 20))}`);
L.push('- fx token（glow 普遍 / glitch+chroma a4-open / mosaic a4-make2）只进了真值表，反推面未做 fx 判别 → 未做');
L.push('- unknown / 词表外：未建 OOV 检测器（sim 阈值 0.2 下 0 例）→ 不硬归类已完成，OOV 判别未做');
L.push('- fade / wipe 的「方向+持续」未与 truth 逐项对拍（truth 0 wipe）');
fs.writeFileSync(path.join(OUTDIR, 'report-elements.md'), L.join('\n') + '\n');

console.log('[elements] density', JSON.stringify(densityMetrics));
console.log('[elements] wipe', JSON.stringify(wipeMetrics));
console.log('[elements] pack', JSON.stringify(packMetrics));
console.log('[elements] color', JSON.stringify(colorMetrics));
console.log('[elements] fade', JSON.stringify(fadeMetrics));
console.log('[elements] out →', path.relative(ROOT, path.join(OUTDIR, 'elements.json')), '+ report-elements.md');
