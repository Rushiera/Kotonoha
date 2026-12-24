// reverse-vector-shapes.mjs — 非文字几何图元（元素 / 素材面）矢量重建
//   node tools/reverse-vector-shapes.mjs [--src out/selftalk.mp4] [--out out/reverse/vectors] [--debug]
// 直接读 mp4（ffmpeg rawvideo 320x180 → Node spawn 吞 pipe）→ 色类 mask（accent）→ 几何：
//   rays 放射光：中心 (cx,cy) / 条数 n / 角度相位 φ / 可见 spoke（observed vs inferred 对称补全）
//   components：连通域 → 凸包 + 质心 / 面积 / 长轴（observed）
// 文字带用 analysis.textTracks 的 ubox 遮掉（遮挡 → 对称推演补全，标 inferred）。
// 真值（act1–6 里 K.pack('rays', …) 的 x/y/n）只用于对拍，不进输出。
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const DEBUG = argv.includes('--debug');
const SRC = path.resolve(root, arg('src', 'out/selftalk.mp4'));
const OUT = path.resolve(root, arg('out', 'out/reverse/vectors'));
const AN_FILE = path.resolve(root, arg('analysis', 'out/reverse/analysis.json'));

const cfg = JSON.parse(fs.readFileSync(path.join(root, 'config.json'), 'utf8'));
const segs = JSON.parse(fs.readFileSync(path.join(root, 'assets/data/segments.json'), 'utf8'));
const an = JSON.parse(fs.readFileSync(AN_FILE, 'utf8'));
const W = cfg.canvas.width, H = cfg.canvas.height, FPS = cfg.canvas.fps || 30;
const AW = 320, AH = 180, FB = AW * AH * 3, SC = W / AW; // 6
const SSTEP = 30; // 采样：每 30 帧 = 1 s

// ────────────────────────── 1) 解码 + accent 加权 mask ──────────────────────────
// 只排除 accent 类文字带：ink / err 文字进不了 accent 色类 mask（遮了反而切掉与文字同高的 rays）。
function boxesAt(t) {
  const out = [];
  for (const tr of an.textTracks) {
    if (tr.cls === 'accent' && tr.tStart <= t + 0.02 && tr.tEnd >= t - 0.02) {
      const u = tr.ubox;
      out.push([u[0] / SC - 8, u[1] / SC - 8, u[2] / SC + 8, u[3] / SC + 8]);
    }
  }
  return out;
}
// accent 加权（rg−10）而非二值：让叠在 spot 渐变上的 rays 仍出峰（二值会把整片 accent 摊平）
function buildW(buf, boxes) {
  const m = new Uint16Array(AW * AH);
  for (let y = 0; y < AH; y++) {
    for (let x = 0; x < AW; x++) {
      let skip = false;
      for (const b of boxes) if (x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]) { skip = true; break; }
      if (skip) continue;
      const i = (y * AW + x) * 3;
      const r = buf[i], g = buf[i + 1], b2 = buf[i + 2];
      const rg = r - g, gb = g - b2;
      if (rg > 10 && gb > 0 && gb < rg * 0.55 && gb > rg * 0.05) m[y * AW + x] = rg - 10;
    }
  }
  return m;
}
function binOf(w) {
  const b = new Uint8Array(AW * AH);
  for (let i = 0; i < w.length; i++) b[i] = w[i] > 0 ? 1 : 0;
  return b;
}

const times = [], wmasks = [];
{
  const ffmpeg = path.join(root, 'node_modules/ffmpeg-static/ffmpeg.exe');
  const args = ['-hide_banner', '-loglevel', 'error', '-i', SRC, '-an', '-vf', `scale=${AW}:${AH}:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1'];
  const t0 = Date.now();
  let fIdx = 0, pending = Buffer.alloc(0);
  const proc = spawn(ffmpeg, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  let stderr = '';
  proc.stderr.on('data', (d) => { stderr += String(d).slice(0, 500); });
  await new Promise((res, rej) => {
    proc.stdout.on('data', (chunk) => {
      pending = pending.length ? Buffer.concat([pending, chunk]) : chunk;
      let off = 0;
      while (pending.length - off >= FB) {
        if (fIdx % SSTEP === 0) {
          const t = fIdx / FPS;
          const m = buildW(pending.subarray(off, off + FB), boxesAt(t));
          times.push(t); wmasks.push(m);
        }
        fIdx++; off += FB;
      }
      pending = pending.subarray(off);
    });
    proc.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg ' + c + ' ' + stderr))));
  });
  console.log(`[decode] ${fIdx} frames · sampled ${times.length} (1/s) in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}

// ────────────────────────── 2) rays 检测 ──────────────────────────
const M = 180, NC = [8, 10, 12, 14, 16, 18, 20, 22, 24];
const RMIN = 22, RMAX = 58, HPWIN = 12, TIE = 0.03;
function ptsOfW(w) {
  const a = [];
  for (let y = 0; y < AH; y++) for (let x = 0; x < AW; x++) if (w[y * AW + x]) a.push(x, y, w[y * AW + x]);
  return a;
}
function rotcorr(h, shift) {
  let num = 0, den = 0;
  for (let i = 0; i < M; i++) {
    let j = i + shift; j = ((j % M) + M) % M;
    const j0 = Math.floor(j), f = j - j0;
    num += h[i] * (h[j0] * (1 - f) + h[(j0 + 1) % M] * f); den += h[i] * h[i];
  }
  return den ? num / den : 0;
}
function histAt(pts, cx, cy) {
  const bins = new Float32Array(M); let tot = 0, npix = 0;
  const a2 = RMIN * RMIN, b2 = RMAX * RMAX;
  for (let i = 0; i < pts.length; i += 3) {
    const dx = pts[i] - cx, dy = pts[i + 1] - cy, r2 = dx * dx + dy * dy;
    if (r2 < a2 || r2 > b2) continue;
    let a = Math.atan2(dy, dx); if (a < 0) a += Math.PI * 2;
    bins[(a / (Math.PI * 2) * M) | 0] += pts[i + 2]; tot += pts[i + 2]; npix++;
  }
  return { bins, tot, npix };
}
// 角向高通：减去 ±HPWIN 的滑动均值（背景渐变 / 大块光斑压平）
function highpass(bins) {
  const h = new Float32Array(M);
  for (let i = 0; i < M; i++) {
    let s = 0;
    for (let k = -HPWIN; k <= HPWIN; k++) s += bins[(i + k + M) % M];
    h[i] = Math.max(0, bins[i] - s / (2 * HPWIN + 1));
  }
  return h;
}
function evalC(pts, cx, cy) {
  const { bins, tot, npix } = histAt(pts, cx, cy);
  if (npix < 120) return null;
  const hp = highpass(bins);
  const h = new Float32Array(M);
  for (let i = 0; i < M; i++) h[i] = hp[(i + M - 1) % M] * 0.25 + hp[i] * 0.5 + hp[(i + 1) % M] * 0.25;
  const cc = NC.map((n) => rotcorr(h, M / n));
  let bi = 0;
  for (let i = 1; i < NC.length; i++) if (cc[i] > cc[bi]) bi = i;
  const refC = cc[bi]; // 谐波 tie-break：n 重对称在约数 n/2 也相关 → 取 refC−TIE 内最大的 n
  for (let i = 0; i < NC.length; i++) if (cc[i] >= refC - TIE && NC[i] > NC[bi]) bi = i;
  const mean = cc.reduce((s, v) => s + v, 0) / cc.length;
  const bs = cc[bi] * Math.max(0, cc[bi] - mean);
  return { score: bs, n: NC[bi], corr: cc[bi], tot, h, cc };
}
function detectRays(w) {
  const pts = ptsOfW(w);
  if (pts.length < 450) return null;
  const cand = [];
  for (let cy = 16; cy < AH; cy += 8) for (let cx = 12; cx < AW; cx += 8) {
    const r = evalC(pts, cx, cy); if (r) cand.push({ ...r, cx, cy });
  }
  if (!cand.length) return null;
  cand.sort((a, b) => b.score - a.score);
  let best = { score: -1 };
  for (let k = 0; k < Math.min(5, cand.length); k++) {
    const c0 = cand[k];
    for (let ky = -8; ky <= 8; ky += 2) for (let kx = -8; kx <= 8; kx += 2) {
      const cx = c0.cx + kx, cy = c0.cy + ky;
      if (cx < 2 || cx >= AW - 2 || cy < 2 || cy >= AH - 2) continue;
      const r = evalC(pts, cx, cy); if (r && r.score > best.score) best = { ...r, cx, cy };
    }
  }
  // 角度相位 φ：n 阶傅里叶系数 arg → φ = atan2(B, A) / n
  let A = 0, B = 0;
  for (let i = 0; i < M; i++) {
    const th = (i + 0.5) / M * Math.PI * 2;
    A += best.h[i] * Math.cos(best.n * th); B += best.h[i] * Math.sin(best.n * th);
  }
  let phi = Math.atan2(B, A) / best.n;
  const per = Math.PI * 2 / best.n;
  phi = ((phi % per) + per) % per;
  // spoke 观测：每条 spoke 角扇区内 mask 像素数
  const spokes = [];
  const secHalf = per * 0.42;
  for (let i = 0; i < best.n; i++) {
    const ang = phi + i * per;
    let c = 0;
    for (let k = 0; k < pts.length; k += 3) {
      const dx = pts[k] - best.cx, dy = pts[k + 1] - best.cy, r2 = dx * dx + dy * dy;
      if (r2 < RMIN * RMIN || r2 > RMAX * RMAX) continue;
      let a = Math.atan2(dy, dx) - ang;
      a = ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      if (Math.abs(a) <= secHalf) c++;
    }
    spokes.push({ i, ang: +(ang * 180 / Math.PI).toFixed(1), obs: c >= 12, c });
  }
  return { cx: best.cx, cy: best.cy, n: best.n, score: +best.score.toFixed(3), corr: +best.corr.toFixed(3), tot: best.tot, phi: +(phi * 180 / Math.PI).toFixed(1), cc: best.cc.map((v) => +v.toFixed(3)), spokes };
}

const dets = [];
for (let i = 0; i < times.length; i++) {
  const t = times[i];
  const d = detectRays(wmasks[i]);
  if (d) dets.push({ t, ...d });
}
{
  const dump = (arg('dump', '') || '').split(',').filter(Boolean).map(Number);
  for (const d of dets) if (dump.includes(d.t)) console.log(`[dump] t=${d.t} c=(${d.cx},${d.cy}) n=${d.n} score=${d.score} corr=${d.corr} cc=${d.cc.map((v) => v.toFixed(2)).join(' ')}`);
}
if (DEBUG) {
  for (const d of dets.filter((x) => x.score > 0.05)) console.log(`[det] t=${d.t} n=${d.n} score=${d.score} corr=${d.corr} c=(${d.cx},${d.cy}) tot=${d.tot}`);
}
console.log('[det] candidates', dets.filter((x) => x.score > 0.05).length, 'of', times.length, 'samples');

// ────────────────────────── 3) 真值（只用于对拍） ──────────────────────────
const { K } = await import('../src/engine/kit.js');
const { buildAct1, ACT1 } = await import('../src/scenes/selftalk/act1.js');
const { buildAct2, ACT2 } = await import('../src/scenes/selftalk/act2.js');
const { buildAct3, ACT3 } = await import('../src/scenes/selftalk/act3.js');
const { buildAct4, ACT4 } = await import('../src/scenes/selftalk/act4.js');
const { buildAct5, ACT5 } = await import('../src/scenes/selftalk/act5.js');
const { buildAct6, ACT6 } = await import('../src/scenes/selftalk/act6.js');
class FakeCtx {
  constructor() {
    this.canvas = { width: W, height: H }; this.stack = [];
    this._s = { font: '10px sans-serif', fillStyle: '#000', strokeStyle: '#000', globalAlpha: 1, textAlign: 'start', textBaseline: 'alphabetic', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter', shadowBlur: 0, shadowColor: 'transparent', globalCompositeOperation: 'source-over', filter: 'none' };
    Object.assign(this, this._s);
  }
  save() { this.stack.push({ ...this._s }); }
  restore() { const s = this.stack.pop(); if (s) for (const k of Object.keys(s)) this[k] = s[k]; }
  setTransform() {} translate() {} scale() {} rotate() {}
  beginPath() {} closePath() {} moveTo() {} lineTo() {} arc() {} ellipse() {} rect() {} clearRect() {}
  fill() {} stroke() {} fillRect() {} strokeRect() {} drawImage() {} clip() {} fillText() {}
  createLinearGradient() { return { addColorStop() {} }; }
  createRadialGradient() { return { addColorStop() {} }; }
  measureText(s) { return { width: String(s).length * 10 }; }
}
const truthRows = [];
let CUR_SHOT = null, CUR_T = 0;
const origPack = K.pack;
K.pack = function (name, ctx, t, e, o = {}) {
  if (name === 'rays') truthRows.push({ shot: CUR_SHOT, t: CUR_T, x: o.x, y: o.y, n: o.n, len: o.len, d: o.d });
  return origPack(name, ctx, t, e, o);
};
const env = { cfg, W, H, assets: null, captions: null };
const SEGS = [ACT1, ACT2, ACT3, ACT4, ACT5, ACT6];
const BUILDERS = { act1: buildAct1, act2: buildAct2, act3: buildAct3, act4: buildAct4, act5: buildAct5, act6: buildAct6 };
const shots = [];
let t0 = 0;
for (const seg of SEGS) { shots.push(...BUILDERS[seg.id](env, t0)); t0 = Math.max(t0, seg.end); }
{
  const ctx = new FakeCtx();
  const nSamp = Math.round(cfg.timeline.duration * FPS);
  for (let i = 0; i < nSamp; i++) {
    const t = i / FPS + 1e-4; CUR_T = +t.toFixed(4);
    for (const s of shots) if (t >= s.start && t < s.end) { CUR_SHOT = s.id; s.draw(ctx, t); }
    CUR_SHOT = null;
  }
}
const truthRays = [];
{
  const byShot = new Map();
  for (const r of truthRows) { if (!byShot.has(r.shot)) byShot.set(r.shot, r); }
  for (const [sid, r] of byShot) {
    const s = shots.find((x) => x.id === sid);
    truthRays.push({ shot: sid, start: s.start, end: s.end, x: r.x, y: r.y, n: r.n, len: r.len, d: r.d });
  }
  truthRays.sort((a, b) => a.start - b.start);
}
console.log('[truth] rays shots', truthRays.length, truthRays.map((r) => `${r.shot}:n=${r.n}@(${r.x},${r.y})`).join(' | '));

// ────────────────────────── 4) 对拍 ──────────────────────────
// 阈值（v2.18 加权+高通后重标）：score ≥ 0.2 · corr ≥ 0.85（0.80–0.85 区间全是 n=12 的 hex 角向假阳）
const TH_SCORE = +(arg('th', '0.2'));
const TH_CORR = +(arg('corr', '0.85'));
const okDets = dets.filter((d) => d.score >= TH_SCORE && d.corr >= TH_CORR);
const evalRows = [];
for (const tr of truthRays) {
  const tc = { x: tr.x * W, y: tr.y * H };
  const inShot = okDets.filter((d) => d.t >= tr.start && d.t <= tr.end);
  const scored = inShot.map((d) => ({ d, err: Math.hypot(d.cx * SC - tc.x, d.cy * SC - tc.y) }));
  scored.sort((a, b) => a.err - b.err);
  const best = scored[0] || null;
  const hit = scored.find((s) => s.d.n === tr.n && s.err <= 60) || null;
  evalRows.push({ shot: tr.shot, start: tr.start, end: tr.end, truthN: tr.n, truthC: [Math.round(tc.x), Math.round(tc.y)],
    det: best ? { t: best.d.t, n: best.d.n, cx: Math.round(best.d.cx * SC), cy: Math.round(best.d.cy * SC), err: Math.round(best.err), score: best.d.score } : null,
    hit: !!hit, hitT: hit ? hit.d.t : null, hitErr: hit ? Math.round(hit.err) : null,
    hitDet: hit ? { t: hit.d.t, cx: hit.d.cx, cy: hit.d.cy, n: hit.d.n, phi: hit.d.phi, score: hit.d.score, corr: hit.d.corr } : null });
}
const hitRows = evalRows.filter((r) => r.hit);
const fp = okDets.filter((d) => !truthRays.some((tr) => d.t >= tr.start && d.t <= tr.end && d.n === tr.n));
console.log('[eval] rays shots hit', hitRows.length, '/', truthRays.length);
for (const r of evalRows) console.log(`  ${r.shot} truth n=${r.truthN} ${r.det ? `det n=${r.det.n} t=${r.det.t} err=${r.det.err}px score=${r.det.score}` : 'no det'} ${r.hit ? 'HIT' : 'MISS'}`);
console.log('[eval] fp (score ok, 不在 rays shot)', fp.length, fp.slice(0, 20).map((d) => `${d.t}:n${d.n}:s${d.score}`).join(' '));

// ── φ / len 对拍（对每个命中镜）──
// φ 真值：rays pack `ang = i/n·2π + t·0.12`（t = 段内局部秒）→ φ = (local·0.12) mod 2π/n
// len 真值：len·(0.45 + 0.55·d)（d 取该时刻 truthRows 的 o.d）；观测 = spoke/valley 径向对比度首次跌破 0.5 的半径
// len：窄带楔对比（per-annulus n 阶对比）——|Δθ|<0.055rad 内带均值 − 0.055..0.11rad 外带均值；
// 观测 = 首次连续两环 nb < 0.5×基线（基线 = r∈[20,40] 中位数）的半径。
// （旧法 spoke/valley 径向比 (ms−mv)/(ms+mv)：a2-view2 被 spot 渐变的 accent 底摊平 → 28px 假停）
function measureLen(w, cx, cy, n, phiDeg) {
  const phi = phiDeg * Math.PI / 180, per = 2 * Math.PI / n;
  const WEDGE = 0.055;
  const prof = [];
  for (let rr = 12; rr <= 110; rr++) {
    let inSum = 0, inN = 0, outSum = 0, outN = 0;
    const rLo = rr - 0.5, rHi = rr + 0.5;
    for (let y = 0; y < AH; y++) for (let x = 0; x < AW; x++) {
      const dx = x - cx, dy = y - cy, r2 = dx * dx + dy * dy;
      if (r2 < rLo * rLo || r2 >= rHi * rHi) continue;
      const wt = w[y * AW + x];
      if (!wt) continue;
      const th = Math.atan2(dy, dx);
      let a = th - phi; a = ((a % per) + per) % per;
      const da = Math.min(a, per - a);
      if (da < WEDGE) { inSum += wt; inN++; }
      else if (da < 2 * WEDGE) { outSum += wt; outN++; }
    }
    prof.push((inN && outN) ? inSum / inN - outSum / outN : 0);
  }
  const base = prof.filter((_, i) => i + 12 >= 20 && i + 12 <= 40).sort((a, b) => a - b);
  const nbBase = base.length ? base[base.length >> 1] : 0;
  for (let i = 20 - 12; i < prof.length - 1; i++) if (prof[i] < 0.5 * nbBase && prof[i + 1] < 0.5 * nbBase) return i + 12;
  return null;
}
for (const r of evalRows) {
  if (!r.hitDet) continue;
  const hd = r.hitDet;
  const seg = segs.find((s) => hd.t >= s.start && hd.t < s.end);
  const local = hd.t - (seg ? seg.start : 0);
  const per = 360 / r.truthN;
  const truthPhi = ((local * 0.12 * 180 / Math.PI) % per + per) % per;
  let phiErr = ((hd.phi - truthPhi) % per + per) % per;
  if (phiErr > per / 2) phiErr -= per;
  r.phiTruth = +truthPhi.toFixed(1); r.phiDet = hd.phi; r.phiErr = +phiErr.toFixed(1); r.phiErrSpoke = +(phiErr / per).toFixed(2);
  const trow = truthRows.find((x) => x.shot === r.shot && Math.abs(x.t - hd.t) < 0.05);
  if (trow) r.lenTruth = Math.round(trow.len * (0.45 + 0.55 * trow.d));
  const si = times.indexOf(hd.t);
  const lo = si >= 0 ? measureLen(wmasks[si], hd.cx, hd.cy, r.truthN, hd.phi) : null;
  r.lenObs = lo ? Math.round(lo * SC) : null;
  if (r.lenTruth && r.lenObs) r.lenErrPct = +(100 * (r.lenObs - r.lenTruth) / r.lenTruth).toFixed(1);
}
const phiVals = evalRows.filter((r) => r.phiErr !== undefined).map((r) => Math.abs(r.phiErr));
const lenVals = evalRows.filter((r) => r.lenErrPct !== undefined).map((r) => Math.abs(r.lenErrPct));
const med = (a) => a.length ? [...a].sort((x, y) => x - y)[a.length >> 1] : null;
console.log('[eval] phi err(deg) per shot:', evalRows.filter((r) => r.phiErr !== undefined).map((r) => `${r.shot}:${r.phiErr}°(${r.phiErrSpoke}sp)`).join(' '));
console.log('[eval] phi |err| median', med(phiVals), 'max', phiVals.length ? Math.max(...phiVals) : null);
console.log('[eval] len truth/obs(%):', evalRows.filter((r) => r.lenErrPct !== undefined).map((r) => `${r.shot}:${r.lenTruth}/${r.lenObs}(${r.lenErrPct}%)`).join(' '));
console.log('[eval] len |err%| median', med(lenVals), 'max', lenVals.length ? Math.max(...lenVals) : null);

// ────────────────────────── 5) 连通域（元素卡用） ──────────────────────────
function components(mask) {
  const lab = new Int32Array(AW * AH).fill(-1);
  const comps = [];
  const stx = new Int32Array(AW * AH), sty = new Int32Array(AW * AH);
  for (let y = 0; y < AH; y++) for (let x = 0; x < AW; x++) {
    const p = y * AW + x;
    if (!mask[p] || lab[p] >= 0) continue;
    const id = comps.length; let sp = 0;
    stx[sp] = x; sty[sp] = y; sp++; lab[p] = id;
    let area = 0, sx = 0, sy = 0, x0 = x, x1 = x, y0 = y, y1 = y;
    const pts = [];
    while (sp > 0) {
      sp--; const px = stx[sp], py = sty[sp];
      area++; sx += px; sy += py; pts.push(px, py);
      if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = px + dx, ny = py + dy;
        if (nx < 0 || ny < 0 || nx >= AW || ny >= AH) continue;
        const q = ny * AW + nx;
        if (mask[q] && lab[q] < 0) { lab[q] = id; stx[sp] = nx; sty[sp] = ny; sp++; }
      }
    }
    const cx = sx / area, cy = sy / area;
    let sxx = 0, syy = 0, sxy = 0;
    for (let k = 0; k < pts.length; k += 2) { const dx = pts[k] - cx, dy = pts[k + 1] - cy; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; }
    sxx /= area; syy /= area; sxy /= area;
    const tr = sxx + syy, det = sxx * syy - sxy * sxy;
    const l1 = tr / 2 + Math.sqrt(Math.max(0, tr * tr / 4 - det));
    const l2 = Math.max(0.01, tr / 2 - Math.sqrt(Math.max(0, tr * tr / 4 - det)));
    const elong = Math.sqrt(l1 / l2);
    const ang = 0.5 * Math.atan2(2 * sxy, sxx - syy) * 180 / Math.PI;
    // 凸包（Andrew monotone chain）
    const pp = []; for (let k = 0; k < pts.length; k += 2) pp.push([pts[k], pts[k + 1]]);
    pp.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = []; for (const p2 of pp) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p2) <= 0) lo.pop(); lo.push(p2); }
    const up = []; for (let k = pp.length - 1; k >= 0; k--) { const p2 = pp[k]; while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p2) <= 0) up.pop(); up.push(p2); }
    const hull = lo.slice(0, -1).concat(up.slice(0, -1)).map(([hx, hy]) => [hx, hy]);
    comps.push({ area, cx: +cx.toFixed(1), cy: +cy.toFixed(1), bbox: [x0, y0, x1, y1], elong: +elong.toFixed(1), angle: Math.round(ang), hull });
  }
  comps.sort((a, b) => b.area - a.area);
  return comps;
}

// ────────────────────────── 6) 每段元素卡 + shapes.json + report ──────────────────────────
fs.mkdirSync(OUT, { recursive: true });
const maskCount = wmasks.map((m) => { let c = 0; for (let i = 0; i < m.length; i++) if (m[i]) c++; return c; });
const detByT = new Map(dets.map((d) => [d.t, d]));
const okSet = new Set(okDets.map((d) => d.t));
const pal = an.palette.measured || {};
const colOf = (a, d) => 'rgb(' + (a || d).map((x) => Math.round(x)).join(',') + ')';
const COL = { ground: colOf(pal.ground, [22, 22, 22]), ink: colOf(pal.ink, [244, 241, 234]), accent: colOf(pal.accent, [255, 91, 46]), err: colOf(pal.err, [255, 59, 59]) };
const S = SC; // 320 → 1920

const cards = [];
for (const sg of segs) {
  const idxs = [];
  for (let i = 0; i < times.length; i++) if (times[i] >= sg.start && times[i] < sg.end) idxs.push(i);
  const rayIdxs = idxs.filter((i) => okSet.has(times[i]));
  let repI;
  if (rayIdxs.length) repI = rayIdxs.reduce((a, b) => (detByT.get(times[b]).score > detByT.get(times[a]).score ? b : a));
  else repI = idxs.reduce((a, b) => (maskCount[b] > maskCount[a] ? b : a));
  const t = times[repI];
  const isHud = (c) => (c.bbox[3] <= 20 && c.bbox[0] <= 70) || c.bbox[1] >= 162; // 顶部段标 / 底部进度条+水印
  const comps = components(binOf(wmasks[repI])).filter((c) => c.area >= 12 && !isHud(c)).slice(0, 24);
  const det = okSet.has(t) ? detByT.get(t) : null;
  let spokeRows = null;
  if (det) {
    const peers = okDets.filter((d) => d.t >= sg.start && d.t < sg.end && d.n === det.n && Math.hypot(d.cx - det.cx, d.cy - det.cy) <= 6);
    const peerSeen = new Set();
    for (const p of peers) for (const sp of p.spokes) if (sp.obs) peerSeen.add(sp.i);
    spokeRows = det.spokes.map((sp) => ({ i: sp.i, ang: sp.ang, obs: sp.obs, basis: sp.obs ? 'observed' : (peerSeen.has(sp.i) ? 'inferred:同镜前后帧' : 'inferred:n重对称') }));
  }
  cards.push({ sg, t, comps, det, spokeRows });
  // ── SVG 元素卡 ──
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="sans-serif">`;
  s += `<rect width="100%" height="100%" fill="${COL.ground}"/>`;
  s += `<text x="96" y="62" fill="${COL.ink}" font-size="30">段 ${sg.n} · ${sg.name} · 元素卡（非文字几何图元 · 矢量重建，非截图） t=${t.toFixed(1)}s</text>`;
  const kind = det ? `rays n=${det.n} · centre=(${Math.round(det.cx * S)},${Math.round(det.cy * S)}) · φ=${det.phi}° · score=${det.score} corr=${det.corr}` : '本段无 rays 检出（取 mask 峰值帧）';
  s += `<text x="96" y="100" fill="${COL.ink}" fill-opacity=".7" font-size="20">${kind} · components ${comps.length}（area≥12px@320）</text>`;
  // 文字带（已排除，非元素）
  for (const tr of an.textTracks) if (tr.tStart <= t + 0.02 && tr.tEnd >= t - 0.02) {
    const u = tr.ubox;
    s += `<rect x="${u[0]}" y="${u[1]}" width="${u[2] - u[0]}" height="${u[3] - u[1]}" fill="none" stroke="#8a8a8a" stroke-width="2" stroke-dasharray="8 6" stroke-opacity=".55"/>`;
    s += `<text x="${u[0]}" y="${u[1] - 6}" fill="#9a9a9a" font-size="16">文字带（已排除 · 非元素）cls=${tr.cls}</text>`;
  }
  // components：凸包多边形（observed）
  comps.forEach((c, i) => {
    const pts = c.hull.map(([x, y]) => `${x * S},${y * S}`).join(' ');
    s += `<polygon points="${pts}" fill="${COL.ink}" fill-opacity="0.06" stroke="${COL.ink}" stroke-opacity=".6" stroke-width="2"/>`;
    if (i < 8) s += `<text x="${Math.round(c.cx * S) + 6}" y="${Math.round(c.cy * S) - 6}" fill="${COL.ink}" fill-opacity=".75" font-size="15">#${i} a=${c.area} elong=${c.elong} ∠${c.angle}°</text>`;
  });
  // rays：observed 实线 / inferred 虚线
  if (det) {
    const cx = det.cx * S, cy = det.cy * S, R = RMAX * S;
    for (const sp of spokeRows) {
      const a = sp.ang * Math.PI / 180;
      const x1 = cx + Math.cos(a) * R, y1 = cy + Math.sin(a) * R;
      s += sp.obs
        ? `<line x1="${cx}" y1="${cy}" x2="${Math.round(x1)}" y2="${Math.round(y1)}" stroke="${COL.accent}" stroke-width="3" stroke-opacity=".85"/>`
        : `<line x1="${cx}" y1="${cy}" x2="${Math.round(x1)}" y2="${Math.round(y1)}" stroke="${COL.accent}" stroke-width="2" stroke-dasharray="10 8" stroke-opacity=".6"/>`;
    }
    s += `<circle cx="${Math.round(cx)}" cy="${Math.round(cy)}" r="6" fill="${COL.accent}"/>`;
    s += `<text x="${Math.round(cx) + 12}" y="${Math.round(cy) - 8}" fill="${COL.accent}" font-size="17">centre ${Math.round(cx)},${Math.round(cy)} · n=${det.n} · φ=${det.phi}°</text>`;
    const obsN = spokeRows.filter((x) => x.obs).length;
    s += `<text x="${Math.round(cx) + 12}" y="${Math.round(cy) + 14}" fill="${COL.accent}" fill-opacity=".8" font-size="15">spokes observed ${obsN}/${det.n} · inferred ${det.n - obsN}</text>`;
  }
  // HUD 占位 + 图例
  s += `<rect x="96" y="${H - 72}" width="${W - 192}" height="2" fill="${COL.ink}" fill-opacity=".12"/>`;
  s += `<text x="${W - 96}" y="${H - 44}" fill="${COL.ink}" fill-opacity=".42" font-size="30" text-anchor="end">Kotonoha</text>`;
  s += `<text x="96" y="${H - 120}" fill="${COL.ink}" fill-opacity=".78" font-size="18">图例：实线 = observed（mask 实测）· 虚线 = inferred（同镜前后帧 / n 重对称推演补全）· 灰虚框 = 文字带（已排除，非元素）</text>`;
  s += `<text x="96" y="${H - 96}" fill="${COL.ink}" fill-opacity=".6" font-size="17">不可得：字体轮廓（文字只到带框）· 位图素材 0 件（scene 无 drawImage）· 半径上限 = 分析带 RMAX=${RMAX}px@320（${RMAX * S}px@1920）</text>`;
  s += '</svg>';
  fs.writeFileSync(path.join(OUT, `elements-seg${sg.n}.svg`), s);
}
console.log('[cards] elements-seg1..6.svg written');

const shapes = {
  meta: {
    generatedBy: 'tools/reverse-vector-shapes.mjs', src: path.relative(root, SRC).replace(/\\/g, '/'),
    analysisRes: `${AW}x${AH}`, sampleStep: `${SSTEP} frames = 1 s`, samples: times.length, scaleTo1080: S,
    generatedAt: new Date().toISOString(),
  },
  unobtainable: [
    '字体轮廓：文字只到文字带框（textTracks），字形轮廓不可得',
    '位图素材：本片 0 件（src/scenes/selftalk 无 drawImage）',
    `半径：检出用分析带 [${RMIN},${RMAX}] px@320（${RMIN * S}–${RMAX * S} px@1920）；len 对拍扫到 110 px@320（${110 * S} px@1920），更外未量`,
  ],
  rays: {
    method: 'accent 加权（w=rg−10，色相 rg>10 ∧ gb∈(0.05,0.55)·rg）→ 只遮 accent 类文字带 → 中心搜索（粗格 8 px + top5 精修）→ 角度直方图（180 bins）→ 角向高通（减 ±12 bin 均值）→ 旋转自相关 n∈{8..24} · 谐波 tie-break（refC−0.03 内取最大 n）→ score=corr·(corr−mean) → φ=atan2(Σh sin nθ, Σh cos nθ)/n',
    thresholds: { score: TH_SCORE, corr: TH_CORR, bandPx: [RMIN, RMAX], hpWinBins: HPWIN, tie: TIE },
    truthShots: truthRays.length, hitShots: hitRows.length,
    detail: evalRows,
    detections: okDets.map((d) => ({ t: d.t, n: d.n, cx: Math.round(d.cx * S), cy: Math.round(d.cy * S), phi: d.phi, score: d.score, corr: d.corr })),
  },
  segments: cards.map((c) => ({
    n: c.sg.n, name: c.sg.name, start: c.sg.start, end: c.sg.end, t: c.t,
    rays: c.det ? { n: c.det.n, center: [Math.round(c.det.cx * S), Math.round(c.det.cy * S)], phi: c.det.phi, score: c.det.score, corr: c.det.corr, spokes: c.spokeRows } : null,
    components: c.comps.map((x) => ({ area: x.area, cx: x.cx, cy: x.cy, elong: x.elong, angle: x.angle, bbox: x.bbox, hull: x.hull })),
  })),
};
fs.writeFileSync(path.join(OUT, 'shapes.json'), JSON.stringify(shapes));

// report
const rl = [];
rl.push('# 反推·非文字几何元素（D · 素材 / 矢量重建）— 报告');
rl.push('');
rl.push('- 工具：`tools/reverse-vector-shapes.mjs`（只读 `out/selftalk.mp4` + `out/reverse/analysis.json` 的 textTracks；真值只用于对拍）');
rl.push(`- 复跑：\`node tools/reverse-vector-shapes.mjs\`（cwd = workspace:Kotonoha；~35 s：解码 12 s + 检测 22 s）`);
rl.push(`- 采样：${AW}x${AH} rawvideo · 1 s 1 帧 · ${times.length} 样本 · accent 加权 mask（w=rg−10）· 只遮 accent 类文字带（ink/err 不遮）`);
rl.push('');
rl.push('## 1 rays 对拍（vs 源码真值 K.pack(\'rays\', …) 的 x/y/n/φ/len）');
rl.push(`- 真值 rays 镜 ${truthRays.length} · 命中 ${hitRows.length}（n 相同 + 中心误差 ≤60 px@1920）`);
rl.push('');
rl.push('| 镜 | 真值 n | 真值中心(1920) | 检出 n | 检出 t | 中心误差 px | score | φ真/检 | φ误差°(sp) | len真/观 | len err% | 判定 |');
rl.push('|:--|--:|:--|--:|--:|--:|--:|:--|:--|:--|:--|:--|');
for (const r of evalRows) {
  const phi = r.phiErr !== undefined ? `${r.phiTruth}/${r.phiDet} | ${r.phiErr} (${r.phiErrSpoke})` : '— | —';
  const len = r.lenErrPct !== undefined ? `${r.lenTruth}/${r.lenObs} | ${r.lenErrPct}` : '— | —';
  rl.push(`| ${r.shot} | ${r.truthN} | ${r.truthC.join(',')} | ${r.det ? r.det.n : '—'} | ${r.det ? r.det.t : '—'} | ${r.det ? r.det.err : '—'} | ${r.det ? r.det.score : '—'} | ${phi} | ${len} | ${r.hit ? 'HIT' : 'MISS'} |`);
}
rl.push('');
rl.push(`- φ 对拍：真值 φ =（段内局部 t · 0.12 rad）mod 360/n · |err| median ${med(phiVals)}° · max ${phiVals.length ? Math.max(...phiVals) : '—'}°`);
rl.push(`- len 对拍：真值 len·(0.45+0.55·d) ↔ 观测 = 窄带楔对比（内带 |Δθ|<0.055rad 均值 − 外带 0.055–0.11rad 均值）首次两连 < 0.5×基线（r∈[20,40] 中位）的半径 · |err| median ${med(lenVals)}% · max ${lenVals.length ? Math.max(...lenVals) : '—'}%`);
rl.push(`- 误报（过阈但不在真值 rays 镜内/条数不符）：${fp.length}`);
rl.push(`- 残差（必须出声）：${evalRows.filter((r) => !r.hit).map((r) => r.shot).join(' · ') || '无'}`);
rl.push('- 方法：accent 加权（w=rg−10）→ 只遮 accent 文字带 → 角度直方图 180 bins → 角向高通 ±' + HPWIN + ' bins → 自相关 n∈{8..24} → 谐波 tie-break（refC−' + TIE + ' 内取最大 n）→ score=corr·(corr−mean)');
rl.push('- 阈值：score ≥ ' + TH_SCORE + ' 且 corr ≥ ' + TH_CORR + '；分析带 R ∈ [' + RMIN + ',' + RMAX + '] px@320（' + RMIN * S + '–' + RMAX * S + ' px@1920）');
rl.push('- 未做/不可得：OCR / 内容不属本份；ink / err 类几何未入本表（见 §5）');
rl.push('');
rl.push('## 2 每段元素卡（out/reverse/vectors/elements-seg*.svg）');
rl.push('| 段 | 名 | t(s) | rays n | 中心(1920) | spokes observed/inferred | components |');
rl.push('|:--:|:--|--:|--:|:--|:--|--:|');
for (const c of cards) {
  const o = c.spokeRows ? `${c.spokeRows.filter((x) => x.obs).length}/${c.det.n}` : '—';
  rl.push(`| ${c.sg.n} | ${c.sg.name} | ${c.t.toFixed(1)} | ${c.det ? c.det.n : '—'} | ${c.det ? Math.round(c.det.cx * S) + ',' + Math.round(c.det.cy * S) : '—'} | ${o} | ${c.comps.length} |`);
}
rl.push('');
rl.push('## 3 标注纪律');
rl.push('- 实线 = observed（accent mask 实测）· 虚线 = inferred（同镜前后帧 / n 重对称推演补全，basis 写进 shapes.json）');
rl.push('- 文字带（灰虚框）= analysis.textTracks 的 ubox，**只遮 accent 类**（ink/err 文字进不了 accent mask；全遮会切掉与文字同高的 rays）；HUD 带按位置排除');
rl.push('- 不可得：字体轮廓（只到带框）· 位图素材 0 件（selftalk 场景无 drawImage）');
rl.push('- 颜色类 mask 只取了 accent 类（rays 为 accent）；ink / err 类几何见 §5');
rl.push('');
rl.push('## 4 复跑命令');
rl.push('```');
rl.push('node tools/reverse-vector-shapes.mjs            # → out/reverse/vectors/{shapes.json,elements-seg1..6.svg,shapes-report.md}');
rl.push('node tools/reverse-vector-shapes.mjs --debug    # 打印每条检出（t/n/score/center）');
rl.push('```');
rl.push('');
rl.push('## 5 ink / err 类几何（一次性探针 · 2026-12-17 · 探针已删）');
rl.push('- columns 计数（a5-r1 t=249 · 真值 columns n=14 · bw16 gap14 → pitch 30 px@1920 = 10 px@640）：640×360 x 投影（y∈[0.50,0.74]H · textTracks 盒遮掉）→ 等距 run 链 **14 个** · gap 10 px@640 → **命中 n=14**（后段有杂 run，需等距链筛）');
rl.push('- hex 晶格 pitch（960×540 复测 · 2D 自相关 vs 同距基线）：**成立**——a5-title t=228（真值 s=26 · amb hex grow=2/46 未长）：far top lag (25,0) corr .250 vs 同距基线 .035（7.1×）→ x pitch 50 px@1920 = 1.9·s → s≈26 ✓；辅证 (0,44) .103 ↔ 2 行之隔 2·1.7s/2=44.2@960 ✓ · (12,22) .078 ↔ (0.95s,1.7s)=(12.35,22.1) ✓');
rl.push('- hex pitch 的 a5-a1 t=242 前轮「未成立」归因 = **amb hex 混频**：amb 的 hex s=34 → x-pitch 32.3@960 盖过 shot 的 s=24 → far top (33,0)=.118 ↔ 32.3 ✓；裁到 shot 区（x 660–767@960 · ink 734 px）后 s=24 的 (11,20)/(11,21)=.075–.083 · (23,0)=.076 出现（基线 .043）但弱（amb 残留）');
rl.push('- err 类几何（640×360 · err 掩码 = classifyBright 类 3）：a4-fix t=196（真值 frame x 131..1251 · y 422..702 · 四角臂 c=30）→ 四角 ±8 px 的 err 像素 13/14/7/9 vs 均匀背景期望 1.2 → **四角可判**；但 err 类连通域 66–90 个（err wall 9 条/0.33 s + 文字 + frame 混在一起）→ 取不到整框 bbox → **角点级（部分）**');
fs.writeFileSync(path.join(OUT, 'shapes-report.md'), rl.join('\n'));

console.log('[out]', path.relative(root, OUT), '· shapes.json · elements-seg1..6.svg · shapes-report.md');
