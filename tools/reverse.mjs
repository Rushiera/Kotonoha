// reverse.mjs — 直接读 mp4 文件（ffmpeg rawvideo 管道）反推基础元素：切点 / 文字轴 / 色板
//   node tools/reverse.mjs [--src out/selftalk.mp4] [--truth out/reverse/truth.json|none] [--out out/reverse] [--fps N] [--dur S]
//   fps / duration 由 ffprobe 从 src 探测（换片不绑 config 的 340s@30）；--fps/--dur 可显式覆盖
// 不依赖截图：帧以 rawvideo rgb24 320x180 流进 Node，逐帧统计（帧差 / 亮像素行带 / 色度直方图）。
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const SRC = path.resolve(root, arg('src', 'out/selftalk.mp4'));
const TRUTH_ARG = arg('truth', 'out/reverse/truth.json');
const TRUTH_FILE = TRUTH_ARG === 'none' ? null : path.resolve(root, TRUTH_ARG);
const OUTDIR = path.resolve(root, arg('out', 'out/reverse'));
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'config.json'), 'utf8'));

// src 自身时长 / 帧率：ffprobe 探测（换片不再绑 config 的 340s@30）
function probeSrc(file) {
  const fp = path.join(root, 'node_modules/ffprobe-static/bin/win32/x64/ffprobe.exe');
  try {
    const j = JSON.parse(execFileSync(fp, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate,duration', '-of', 'json', file], { encoding: 'utf8' }));
    const s = j.streams[0];
    const [a, b] = String(s.r_frame_rate || '30/1').split('/').map(Number);
    return { fps: a / (b || 1), dur: s.duration ? parseFloat(s.duration) : null };
  } catch { return null; }
}
const probed = probeSrc(SRC);
const FPS = Number(arg('fps', probed ? probed.fps : cfg.canvas.fps || 30));
const DUR = Number(arg('dur', probed && probed.dur ? probed.dur : cfg.timeline.duration));
const RR = 1920 / 320; // 分析分辨率 → 1920 归一化坐标比

// 亮底 vs 暗底：抽 5 帧小图取均值 luma 判极性（>128 = 亮底 → 暗字；反相后复用同一套亮字通道）
function probeLight(file) {
  const ff = path.join(root, 'node_modules/ffmpeg-static/ffmpeg.exe');
  const ts = [0.1, 0.3, 0.5, 0.7, 0.9].map((k) => (DUR * k).toFixed(2));
  let sum = 0, n = 0;
  for (const t of ts) {
    try {
      const o = execFileSync(ff, ['-v', 'error', '-ss', t, '-i', file, '-frames:v', '1', '-vf', 'scale=32:18', '-f', 'rawvideo', '-pix_fmt', 'gray', 'pipe:1'], { maxBuffer: 1 << 20 });
      for (let i = 0; i < o.length; i++) { sum += o[i]; n++; }
    } catch {}
  }
  return n ? (sum / n) > 128 : false;
}
const LIGHT = probeLight(SRC);
console.log(`[polarity] ${LIGHT ? 'light-bg (invert luma)' : 'dark-bg'} · mean luma probe`);

const AW = 320, AH = 180, FRAME_BYTES = AW * AH * 3;
const TH = Number(arg('th', 88)); // 文字亮像素 luma 阈值（默认 88 = selftalk 标定：80 吃 lattice → 13 误报；88 → 5）；换片 --th 重标
const ROW_MIN = 4;   // 一「行亮带」至少该行有这么多亮像素
const TH_LO = Number(arg('th-lo', 60)); // 小字低阈值通道（默认 60 = selftalk 标定）；换片 --th-lo 重标
// 文字带形状阈值（默认 = selftalk 标定；换片重标走这些入口，改默认不变）
const DUR_MIN = Number(arg('dur-min', 0.2));
const H_MIN = Number(arg('h-min', 18));
const ASP_MIN = Number(arg('asp-min', 1.3));
const ASP_MAX = Number(arg('asp-max', 45));
const FILL_MIN = Number(arg('fill-min', 0.05));
const FILL_MAX = Number(arg('fill-max', 0.85));
const HUGE_H = Number(arg('huge-h', 150));
const HUGE_ZF = Number(arg('huge-zf', 0.4));
const LO_MIN_N = Number(arg('lo-min-n', 15));
const LO_MAX_H = 12; // 低阈值通道只收小字带（h ≤ 12 @320x180）
const GW = 16, GH = 9, GC = GW * GH, GD = GC * 4;
let gridSig;
const gCnt = new Float32Array(GC), gR = new Float32Array(GC), gG = new Float32Array(GC), gB = new Float32Array(GC), gBri = new Float32Array(GC);

// ── 特征容器 ──
const N = Math.round(DUR * FPS);
gridSig = new Float32Array(N * GD);
const mad = new Float32Array(N);         // 相邻帧平均绝对差（0..255）
const meanLum = new Float32Array(N);
const brightN = new Int32Array(N);
const bandsByFrame = new Array(N);       // [{y0,y1,x0,x1,cnt,r,g,b}]
const colDiff = new Float32Array(N * 16); // 16 列分块帧差（wipe 判形用）

// 色板直方图（量化 4bit/通道）：全局 + 亮像素
const histAll = new Float64Array(4096);      // 计数（每 3 帧采样）
const histAllSum = new Float64Array(4096 * 3);
const histBright = new Float64Array(4096);   // 亮像素（文字候选）
const histBrightSum = new Float64Array(4096 * 3);
const histPB = new Float64Array(4096);       // 逐像素亮像素直方图（取纯色用）
const histPBS = new Float64Array(4096 * 3);

const prevLum = new Uint8Array(AW * AH);
const lum = new Uint8Array(AW * AH);
const rowCnt = new Int32Array(AH), rowMin = new Int16Array(AH), rowMax = new Int16Array(AH);
const rowSR = new Float64Array(AH), rowSG = new Float64Array(AH), rowSB = new Float64Array(AH);
const rowCntLo = new Int32Array(AH), rowMinLo = new Int16Array(AH), rowMaxLo = new Int16Array(AH);

// 行带统计：空列率 / 填充率 / 均值色
function bandStats(y0, y1, x0, x1, th, buf) {
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  const colCnt = new Int32Array(w);
  let rs = 0, gs = 0, bs = 0, n = 0;
  for (let yy = y0; yy <= y1; yy++) {
    for (let x = x0; x <= x1; x++) {
      const p = yy * AW + x;
      if (lum[p] > th) {
        colCnt[x - x0]++;
        const o = p * 3;
        rs += buf[o]; gs += buf[o + 1]; bs += buf[o + 2];
        n++;
      }
    }
  }
  let zero = 0;
  for (let i = 0; i < w; i++) if (!colCnt[i]) zero++;
  return { zeroFrac: zero / w, fill: n / (w * h), n, r: Math.round(rs / (n || 1)), g: Math.round(gs / (n || 1)), b: Math.round(bs / (n || 1)) };
}

// 带内深谷（双峰）→ 按谷底拆成两段；拆出的段去边缘弱行（< 0.4 × 段内最大）
function splitRange(y0, y1, rc) {
  const h = y1 - y0 + 1;
  if (h < 16) return [[y0, y1]];
  let bi = -1, bv = 1e9;
  for (let i = y0 + 2; i <= y1 - 2; i++) {
    let lmax = 0, rmax = 0;
    for (let j = y0; j < i; j++) if (rc[j] > lmax) lmax = rc[j];
    for (let j = i + 1; j <= y1; j++) if (rc[j] > rmax) rmax = rc[j];
    const mn = Math.min(lmax, rmax);
    if (mn >= 12 && rc[i] <= mn * 0.2 && rc[i] < bv) { bv = rc[i]; bi = i; }
  }
  if (bi < 0) return [[y0, y1]];
  const parts = [...splitRange(y0, bi - 1, rc), ...splitRange(bi + 1, y1, rc)];
  const out = [];
  for (const [a, b] of parts) {
    let mx = 0;
    for (let i = a; i <= b; i++) if (rc[i] > mx) mx = rc[i];
    let lo = a, hi = b;
    while (lo < hi && rc[lo] < mx * 0.4) lo++;
    while (hi > lo && rc[hi] < mx * 0.4) hi--;
    if (hi - lo + 1 >= 2) out.push([lo, hi]);
  }
  return out;
}

function processFrame(buf, f) {
  // 1) luma + 行投影 + 帧差 + 16x9 网格签名
  let madSum = 0, lumSum = 0, bn = 0;
  rowCnt.fill(0); rowMin.fill(AW); rowMax.fill(-1); rowSR.fill(0); rowSG.fill(0); rowSB.fill(0);
  rowCntLo.fill(0); rowMinLo.fill(AW); rowMaxLo.fill(-1);
  gCnt.fill(0); gR.fill(0); gG.fill(0); gB.fill(0); gBri.fill(0);
  const cols = new Float64Array(16);
  for (let y = 0; y < AH; y++) {
    const ro = y * AW, gy = (y * GH / AH) | 0;
    let cnt = 0, mn = AW, mx = -1, sr = 0, sg = 0, sb = 0;
    let cntLo = 0, mnLo = AW, mxLo = -1;
    for (let x = 0; x < AW; x++) {
      const p = ro + x, o = p * 3;
      const r = buf[o], g = buf[o + 1], b = buf[o + 2];
      let l = (r * 77 + g * 150 + b * 29) >> 8;
      if (LIGHT) l = 255 - l;   // 亮底暗字：反相 → 文字变成「亮」
      lum[p] = l;
      lumSum += l;
      const gi = gy * GW + ((x * GW / AW) | 0);
      gCnt[gi]++; gR[gi] += r; gG[gi] += g; gB[gi] += b;
      if (f > 0) {
        const d = Math.abs(l - prevLum[p]);
        madSum += d;
        cols[(x * 16 / AW) | 0] += d;
      }
      if (l > TH) {
        cnt++; if (x < mn) mn = x; if (x > mx) mx = x;
        sr += r; sg += g; sb += b;
        gBri[gi]++;
        const q = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
        histPB[q]++; histPBS[q * 3] += r; histPBS[q * 3 + 1] += g; histPBS[q * 3 + 2] += b;
      }
      if (l > TH_LO) { cntLo++; if (x < mnLo) mnLo = x; if (x > mxLo) mxLo = x; }
    }
    if (cnt > 0) {
      rowCnt[y] = cnt; rowMin[y] = mn; rowMax[y] = mx;
      rowSR[y] = sr; rowSG[y] = sg; rowSB[y] = sb;
      bn += cnt;
    }
    if (cntLo > 0) { rowCntLo[y] = cntLo; rowMinLo[y] = mnLo; rowMaxLo[y] = mxLo; }
  }
  for (let g = 0; g < GC; g++) {
    const c = gCnt[g] || 1, o = f * GD + g * 4;
    gridSig[o] = gR[g] / c; gridSig[o + 1] = gG[g] / c; gridSig[o + 2] = gB[g] / c; gridSig[o + 3] = gBri[g];
  }
  brightN[f] = bn;
  meanLum[f] = lumSum / (AW * AH);
  if (f > 0) {
    mad[f] = madSum / (AW * AH);
    for (let k = 0; k < 16; k++) colDiff[f * 16 + k] = cols[k] / (AH * (AW / 16));
  }
  prevLum.set(lum);

  // 2) 行带（文字行候选）：主阈值 TH；带内深谷按谷底拆开（大字吞小字）；再做一遍小字低阈值通道（40px 灰字）
  const bands = [];
  const pushBand = (y0, y1, rmn, rmx, th, lo) => {
    let x0 = AW, x1 = -1;
    for (let yy = y0; yy <= y1; yy++) {
      if (rmn[yy] < x0) x0 = rmn[yy];
      if (rmx[yy] > x1) x1 = rmx[yy];
    }
    const h = y1 - y0 + 1, w = x1 - x0 + 1;
    if (h < 2 || h > 80 || w < 6) return;
    const st = bandStats(y0, y1, x0, x1, th, buf);
    if (st.n < 12) return;
    bands.push({ f, y0, y1, x0, x1, cnt: st.n, h, w, r: st.r, g: st.g, b: st.b,
      zeroFrac: +st.zeroFrac.toFixed(3), fill: +st.fill.toFixed(3), lo: !!lo });
  };
  {
    let y = 0;
    while (y < AH) {
      if (rowCnt[y] < ROW_MIN) { y++; continue; }
      let y0 = y, y1 = y, gap = 0, yy = y + 1;
      while (yy < AH) {
        if (rowCnt[yy] >= ROW_MIN) { y1 = yy; gap = 0; yy++; }
        else if (gap < 1 && yy + 1 < AH && rowCnt[yy + 1] >= ROW_MIN) { gap++; yy++; }
        else break;
      }
      const h = y1 - y0 + 1;
      if (h >= 2 && h <= 80) for (const [a, b] of splitRange(y0, y1, rowCnt)) pushBand(a, b, rowMin, rowMax, TH, false);
      y = yy;
    }
  }
  // 低阈值通道：只收小字带，且不与主带重叠（同位置已被 TH 通道收过）
  {
    const mainBands = bands.slice();
    let y = 0;
    while (y < AH) {
      if (rowCntLo[y] < ROW_MIN) { y++; continue; }
      let y0 = y, y1 = y, gap = 0, yy = y + 1;
      while (yy < AH) {
        if (rowCntLo[yy] >= ROW_MIN) { y1 = yy; gap = 0; yy++; }
        else if (gap < 1 && yy + 1 < AH && rowCntLo[yy + 1] >= ROW_MIN) { gap++; yy++; }
        else break;
      }
      const h = y1 - y0 + 1;
      if (h >= 2 && h <= LO_MAX_H) {
        const ovMain = mainBands.some((b) => Math.min(b.y1, y1) - Math.max(b.y0, y0) + 1 >= Math.min(h, b.y1 - b.y0 + 1) * 0.5);
        if (!ovMain) {
          const before = bands.length;
          for (const [a, b] of splitRange(y0, y1, rowCntLo)) pushBand(a, b, rowMinLo, rowMaxLo, TH_LO, true);
          for (let k = before; k < bands.length; k++) {
            const bd = bands[k];
            if (bd.w < 8 || bd.cnt < 18 || bd.zeroFrac > 0.4 || bd.fill < 0.15 || bd.fill > 0.85) { bands.splice(k, 1); k--; }
          }
        }
      }
      y = yy;
    }
  }
  bandsByFrame[f] = bands;

  // 3) 色板直方图
  if (f % 3 === 0) {
    for (let p = 0; p < AW * AH; p += 3) {
      const o = p * 3, r = buf[o], g = buf[o + 1], b = buf[o + 2];
      const q = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      histAll[q]++; histAllSum[q * 3] += r; histAllSum[q * 3 + 1] += g; histAllSum[q * 3 + 2] += b;
    }
  }
  for (const bd of bands) {
    // 用行带均值色（已平均）量化
    const q = ((bd.r >> 4) << 8) | ((bd.g >> 4) << 4) | (bd.b >> 4);
    histBright[q] += bd.cnt; histBrightSum[q * 3] += bd.r * bd.cnt; histBrightSum[q * 3 + 1] += bd.g * bd.cnt; histBrightSum[q * 3 + 2] += bd.b * bd.cnt;
  }
}

// ── 解码 ──
const ffmpeg = path.join(root, 'node_modules/ffmpeg-static/ffmpeg.exe');
const ffArgs = ['-hide_banner', '-loglevel', 'error', '-i', SRC, '-an', '-vf', `scale=${AW}:${AH}:flags=area`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1'];
const t0 = Date.now();
let fIdx = 0, pending = Buffer.alloc(0);
const proc = spawn(ffmpeg, ffArgs, { stdio: ['ignore', 'pipe', 'pipe'] });
let stderr = '';
proc.stderr.on('data', (d) => { stderr += d.toString().slice(0, 2000); });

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
console.log(`[decode] ${fIdx} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s · ${AW}x${AH} rgb24`);

// ════════════════════════════════════════════════════════════════
// 1) 切点检测
// ════════════════════════════════════════════════════════════════
// 1) 切点检测 —— 端点差 C4：16x9 网格色「帧 i-4 vs i+4」的 RGB 均差（w=4 → 0.27 s 窗，覆盖 fade 0.3–0.4 s；峰落在过渡中点）
//    流程：局部极大 → NMS ±18 帧 → s≥0.8 且 ratio≥2（相对 ±90 帧中位基线）→ 邻域去重 <0.95 s 取高分
//    → 亮像素（luma>88）均值跃升 >1000 排除（文字 / kinetic 入场的签名）→ 边界 = 峰 − 0.20 s（fade 中点 → shot start）
//    旧双侧窗 sigScore 语义不变（保留对照，不用于判定：峰在 fade 中点、文字入场同样触发 → .753/.635）
function sigScore(i, k) {
  let s = 0;
  for (let d = 1; d <= k; d++) {
    const a = (i - d) * GD, b = (i + d) * GD;
    for (let q = 0; q < GC; q++) {
      const o = q * 4;
      s += Math.abs(gridSig[a + o] - gridSig[b + o]) + Math.abs(gridSig[a + o + 1] - gridSig[b + o + 1]) + Math.abs(gridSig[a + o + 2] - gridSig[b + o + 2]);
    }
  }
  return s / (k * GC * 3);
}
const CUT_W = 4;              // 端点半窗（帧）
const CUT_NMS = 18;           // 候选去重 ±0.6 s
const CUT_MIN_S = 0.8;        // 绝对分下限（暗段弱切点 ~0.8）
const CUT_MIN_RATIO = 2;      // 相对局部基线（±90 帧中位，去 ±20 帧）
const CUT_MERGE = 0.95;       // 邻域去重窗口（秒）
const CUT_EDGE = 0.20;        // 峰 → 边界偏移（秒）
const CUT_BRIGHT_JUMP = 1000; // 亮像素均值跃升阈值（文字 / kinetic 入场排除）
const CUT_BJ_S6 = Number(arg('bj-s6', 0.2)); // 亮像素跃升例外：变色格占比 s6 ≥ 此值 → 整屏变化（切点），不按文字入场排除（默认 .2；=1 关掉例外）
function cutEdge(i) {
  const a = (i - CUT_W) * GD, b = (i + CUT_W) * GD;
  let s = 0;
  for (let q = 0; q < GC; q++) {
    const o = q * 4;
    s += Math.abs(gridSig[a + o] - gridSig[b + o]) + Math.abs(gridSig[a + o + 1] - gridSig[b + o + 1]) + Math.abs(gridSig[a + o + 2] - gridSig[b + o + 2]);
  }
  return s / (GC * 3);
}
const cutS = new Float32Array(N);
for (let i = CUT_W + 1; i < N - CUT_W - 1; i++) cutS[i] = cutEdge(i);
// 文字区遮罩版 C4：亮像素多的格（文字）不计，只看「非文字格」的色差（文字入场不该触发切点）
function cutEdgeMask(i, briT) {
  const a = (i - CUT_W) * GD, b = (i + CUT_W) * GD;
  let s = 0, n = 0;
  for (let q = 0; q < GC; q++) {
    const o = q * 4;
    if (gridSig[a + o + 3] > briT || gridSig[b + o + 3] > briT) continue;
    s += Math.abs(gridSig[a + o] - gridSig[b + o]) + Math.abs(gridSig[a + o + 1] - gridSig[b + o + 1]) + Math.abs(gridSig[a + o + 2] - gridSig[b + o + 2]);
    n++;
  }
  return n >= 20 ? s / (n * 3) : 0;
}
// 切点 vs 镜内事件（文字入场 / 局部闪烁）：看 16×9 网格里「变色格占比」——整屏换景 → 多格变色；文字带变化 → 只动几行
function cutSpread(i) {
  const a = (i - CUT_W) * GD, b = (i + CUT_W) * GD;
  let sum = 0, h6 = 0, h12 = 0;
  for (let q = 0; q < GC; q++) {
    const o = q * 4;
    const d = (Math.abs(gridSig[a + o] - gridSig[b + o]) + Math.abs(gridSig[a + o + 1] - gridSig[b + o + 1]) + Math.abs(gridSig[a + o + 2] - gridSig[b + o + 2])) / 3;
    sum += d; if (d > 6) h6++; if (d > 12) h12++;
  }
  return { sm: +(sum / GC).toFixed(1), s6: +(h6 / GC).toFixed(2), s12: +(h12 / GC).toFixed(2) };
}
const cutCand = [];
for (let i = CUT_W + 1; i < N - CUT_W - 1; i++) if (cutS[i] > cutS[i - 1] && cutS[i] >= cutS[i + 1] && cutS[i] > 0.5) cutCand.push(i);
cutCand.sort((a, b) => cutS[b] - cutS[a]);
// ── 观测面②：切点链（cutS 全序列 + 每个候选的淘汰阶段 / 原因）──
//    stage = 过了哪一步（cand → peak → thresh → merged → kept）· reason = 被哪条规则丢（nms / minS / ratio / merge / bj）
const cutRec = new Map();
for (const i of cutCand) cutRec.set(i, { f: i, tp: +(i / FPS).toFixed(3), t: +Math.max(0, i / FPS - CUT_EDGE).toFixed(3), s: +cutS[i].toFixed(2), stage: 'cand', reason: null });
const cutTaken = new Uint8Array(N);
const cutPeaks = [];
for (const i of cutCand) {
  if (cutTaken[i]) { cutRec.get(i).reason = 'nms'; continue; }
  cutPeaks.push(i);
  cutRec.get(i).stage = 'peak';
  for (let k = -CUT_NMS; k <= CUT_NMS; k++) { const j = i + k; if (j >= 0 && j < N) cutTaken[j] = 1; }
}
const bgOfCut = (i) => { const b = []; for (let k = -90; k <= 90; k++) { const j = i + k; if (Math.abs(k) > 20 && j >= 0 && j < N) b.push(cutS[j]); } b.sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; };
// 阈值 → 邻域去重（升序扫；相邻 < CUT_MERGE 秒取高分）
const cutPass = [];
for (const i of cutPeaks) {
  const rec = cutRec.get(i);
  const ratio = cutS[i] / Math.max(0.1, bgOfCut(i));
  rec.ratio = +ratio.toFixed(1);
  if (cutS[i] < CUT_MIN_S) { rec.reason = 'minS'; continue; }
  if (ratio < CUT_MIN_RATIO) { rec.reason = 'ratio'; continue; }
  rec.stage = 'thresh';
  cutPass.push(i);
}
cutPass.sort((a, b) => a - b);
const cutMerged = [];
for (const i of cutPass) {
  const rec = cutRec.get(i);
  const last = cutMerged[cutMerged.length - 1];
  if (last !== undefined && (i - last) / FPS <= CUT_MERGE) {
    if (cutS[i] > cutS[last]) {
      const lr = cutRec.get(last);
      lr.stage = 'thresh'; lr.reason = 'merge'; lr.to = i;
      rec.stage = 'merged';
      cutMerged[cutMerged.length - 1] = i;
    } else { rec.reason = 'merge'; rec.to = last; }
  } else { rec.stage = 'merged'; cutMerged.push(i); }
}
// 亮像素阶跃：候选处 [i+6,i+14] 均值 − [i−14,i−6] 均值 > 阈值 → 文字 / kinetic 入场（非切点）
const brightJump = (i) => { let a = 0, b = 0; for (let k = 6; k <= 14; k++) { a += brightN[Math.max(0, i - k)]; b += brightN[Math.min(N - 1, i + k)]; } return (b - a) / 9; };
const cuts = [{ t: 0, peak: 0, ratio: 0, dur: 0, spread: 0, s6: 0, s12: 0, bj: 0, m4: 0 }];   // 片头：无前帧可比的边界
for (const i of cutMerged) {
  const rec = cutRec.get(i);
  const bj = brightJump(i);
  const sp = cutSpread(i);
  rec.bj = Math.round(bj); rec.s6 = sp.s6; rec.s12 = sp.s12;
  if (bj > CUT_BRIGHT_JUMP && sp.s6 < CUT_BJ_S6) { rec.reason = 'bj'; continue; }
  const s = cutS[i], bm = bgOfCut(i), ratio = s / Math.max(0.1, bm);
  rec.stage = 'kept'; rec.ratio = +ratio.toFixed(1);
  cuts.push({ t: +Math.max(0, i / FPS - CUT_EDGE).toFixed(3), peak: +s.toFixed(2), ratio: +ratio.toFixed(1), dur: 0, spread: sp.sm, s6: sp.s6, s12: sp.s12, bj: Math.round(bj), m4: +cutEdgeMask(i, 12).toFixed(2) });
}
cuts.sort((a, b) => a.t - b.t);

// ════════════════════════════════════════════════════════════════
// 2) 文字轴：把周帧行带串成 track
// ════════════════════════════════════════════════════════════════
function yOverlap(a, b) { return Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) + 1; }
function xOverlap(a, b) { return Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) + 1; }
const tracks = [];
{
  let active = [];
  const finish = (tr) => { if (tr.n > 0) tracks.push(tr); };
  for (let f = 0; f < N; f++) {
    const bands = bandsByFrame[f] || [];
    const usedTr = new Set();
    for (const b of bands) {
      let best = null, bs = 0;
      for (const tr of active) {
        if (f - tr.lastF > 5) continue;
        if (usedTr.has(tr)) continue;
        const ov = yOverlap(tr.last, b);
        if (ov < Math.min(b.y1 - b.y0 + 1, tr.last.y1 - tr.last.y0 + 1) * 0.35) continue;
        const xo = xOverlap(tr.last, b);
        const score = ov + Math.max(0, xo) * 0.4;
        if (score > bs) { bs = score; best = tr; }
      }
      if (best) {
        usedTr.add(best);
        best.last = b; best.lastF = f; best.frames.push(b); best.n++;
        best.tEnd = f / FPS;
      } else {
        const tr = { f0: f, f1: f, lastF: f, tStart: f / FPS, tEnd: f / FPS, last: b, frames: [b], n: 1 };
        active.push(tr); usedTr.add(tr);
      }
    }
    active = active.filter((tr) => {
      if (f - tr.lastF > 5) { finish(tr); return false; }
      return true;
    });
  }
  for (const tr of active) finish(tr);
}

// ── 同 y 内容突变拆轨（同位置快切 slam 并轨 → 分轨）
//    高度跳变 ≥2×（大字进出）或 颜色类变（ink → accent）→ 切；
//    两者都要求「新状态持续 ≥5 帧 且 旧状态此前持续 ≥5 帧」（挡动画帧间抖动 / err↔accent 闪烁）
function splitTracksByContent(list) {
  const famOf = (b) => ((b.r - b.g > 45 && b.r - b.b > 70) ? 'warm' : 'ink');
  const hOf = (b) => b.y1 - b.y0 + 1;
  const wOf = (b) => b.x1 - b.x0 + 1;
  const out = [];
  for (const tr of list) {
    const fr = tr.frames;
    const n = fr.length;
    if (n < 12) { out.push(tr); continue; }
    const cuts = [];
    for (let i = 5; i < n - 5; i++) {
      const a = fr[i - 1], b = fr[i];
      let hit = '';
      const ca = famOf(a), cb = famOf(b);
      if (ca !== cb) {
        let ok = true;
        for (let k = i; k < i + 5; k++) if (famOf(fr[k]) !== cb) { ok = false; break; }
        for (let k = i - 5; k < i; k++) if (famOf(fr[k]) !== ca) { ok = false; break; }
        if (ok) hit = 'color ' + ca + '->' + cb;
      }
      if (!hit) {
        const ha = hOf(a), hb = hOf(b), wa = wOf(a), wb = wOf(b);
        const hJump = hb >= ha * 2 || ha >= hb * 2;
        const wJump = wb >= wa * 2 || wa >= wb * 2;
        if (hJump && wJump) {
          let ok = true;
          for (let k = i; k < i + 5; k++) { const h = hOf(fr[k]); if (h < hb * 0.7 || h > hb * 1.4) { ok = false; break; } }
          if (ok) hit = 'hw ' + ha + 'x' + wa + '->' + hb + 'x' + wb;
        }
      }
      if (hit) {
        if (process.argv.includes('--debug')) console.log('[split]', b.f, (b.f / FPS).toFixed(2), 'trk0', (fr[0].f / FPS).toFixed(2), hit);
        cuts.push(i);
        i += 4;
      }
    }
    if (!cuts.length) { out.push(tr); continue; }
    let prev = 0;
    for (const c of [...cuts, fr.length]) {
      const part = fr.slice(prev, c);
      if (part.length) out.push({ f0: part[0].f, f1: part[part.length - 1].f, lastF: part[part.length - 1].f, tStart: part[0].f / FPS, tEnd: part[part.length - 1].f / FPS, last: part[part.length - 1], frames: part, n: part.length });
      prev = c;
    }
  }
  return out;
}
const contentTracks = splitTracksByContent(tracks);
// 汇总 track 统计（中位框）
const normTracks = [];
for (const tr of contentTracks) {
  const n = tr.frames.length;
  const ys0 = tr.frames.map((b) => b.y0).sort((a, b) => a - b);
  const ys1 = tr.frames.map((b) => b.y1).sort((a, b) => a - b);
  const xs0 = tr.frames.map((b) => b.x0).sort((a, b) => a - b);
  const xs1 = tr.frames.map((b) => b.x1).sort((a, b) => a - b);
  const ux0 = Math.min(...tr.frames.map((b) => b.x0)), ux1 = Math.max(...tr.frames.map((b) => b.x1));
  const uy0 = Math.min(...tr.frames.map((b) => b.y0)), uy1 = Math.max(...tr.frames.map((b) => b.y1));
  const med = (a) => a[a.length >> 1];
  // 颜色分类
  let r = 0, g = 0, b = 0, c = 0;
  for (const fr of tr.frames) { r += fr.r * fr.cnt; g += fr.g * fr.cnt; b += fr.b * fr.cnt; c += fr.cnt; }
  r /= c; g /= c; b /= c;
  let cls = 'ink';
  if (r - g > 70 && g - b < 30 && g < 120) cls = 'err';
  else if (r - g > 45 && r - b > 70) cls = 'accent';
  const zfs = tr.frames.map((b) => b.zeroFrac).sort((a, b) => a - b);
  const fills = tr.frames.map((b) => b.fill).sort((a, b) => a - b);
  normTracks.push({
    tStart: +tr.tStart.toFixed(3), tEnd: +tr.tEnd.toFixed(3), dur: +((tr.tEnd - tr.tStart) + 1 / FPS).toFixed(3), n,
    y0: +(med(ys0) * RR).toFixed(0), y1: +(med(ys1) * RR).toFixed(0), x0: +(med(xs0) * RR).toFixed(0), x1: +(med(xs1) * RR).toFixed(0),
    ubox: [+(ux0 * RR).toFixed(0), +(uy0 * RR).toFixed(0), +(ux1 * RR).toFixed(0), +(uy1 * RR).toFixed(0)],
    color: [Math.round(r), Math.round(g), Math.round(b)], cls,
    zeroFrac: +med(zfs).toFixed(3), fill: +med(fills).toFixed(3), lo: !!tr.frames[0].lo,
  });
}
// ── 观测面③：文字轨链（normTracks 候选 → 被滤原因）──
//    stage = 过了哪一步（norm → shape → text）· reason = 被哪条规则滤掉（hud / dur / h / asp / fillHi / fillLo / huge / loN / frag）
const trackRecs = new Map();
for (const t of normTracks) {
  const w = t.x1 - t.x0, h = t.y1 - t.y0;
  trackRecs.set(t, { tStart: t.tStart, tEnd: t.tEnd, dur: t.dur, x0: t.x0, y0: t.y0, x1: t.x1, y1: t.y1,
    w, h, asp: +(w / Math.max(1, h)).toFixed(2), cls: t.cls, n: t.n, fill: t.fill, zeroFrac: t.zeroFrac, lo: t.lo,
    stage: 'norm', reason: null });
}
// HUD 过滤：左上段标（y≤115 & x0≤400）与底部条/水印（y0≥980）→ 单独归类，不进文字轴指标
const hudTracks = normTracks.filter((t) => (t.y1 <= 115 && t.x0 <= 400) || (t.y0 >= 980));
for (const t of hudTracks) trackRecs.get(t).reason = 'hud';
// 文字带形状 / 纹理过滤：高≥18（1080 坐标）· 宽高比 1.3–45 · 非稀疏点线（zeroFrac）· 非实心块（fill）
const textPass = [];
for (const t of normTracks) {
  const rec = trackRecs.get(t);
  if (rec.reason) continue;
  const w = t.x1 - t.x0, h = t.y1 - t.y0;
  const asp = w / Math.max(1, h);
  let why = null;
  if (t.dur < DUR_MIN) why = 'dur';
  else if (h < H_MIN) why = 'h';
  else if (asp < ASP_MIN || asp > ASP_MAX) why = 'asp';
  else if (t.fill > FILL_MAX) why = 'fillHi';      // 实心块：方块光标
  else if (t.fill < FILL_MIN) why = 'fillLo';      // 稀疏点线 / 虚线
  else if (h > HUGE_H && t.zeroFrac > HUGE_ZF) why = 'huge';   // 巨块（lattice / 柱阵，非单行文字）；大字 slam 是密块（zeroFrac 小）
  else if (t.lo && t.n < LO_MIN_N) why = 'loN';   // 低阈值通道的瞬态光斑（短命 → 非文字）
  if (why) { rec.reason = why; continue; }
  rec.stage = 'shape';
  textPass.push(t);
}
// 裂片过滤：短命（<1 s）且被另一个更大 track 同位置覆盖（时间重叠 ≥0.6·dur · n > 2× · x 重叠 >50%）→ 字形入场的裂片 / columns 竖条
const fragDropped = new Set();
for (const x of textPass) {
  if (x.dur < 1.0 && textPass.some((y) => y !== x
    && Math.max(0, Math.min(x.tEnd, y.tEnd) - Math.max(x.tStart, y.tStart)) >= 0.6 * x.dur
    && y.n > x.n * 2
    && Math.max(0, Math.min(x.x1, y.x1) - Math.max(x.x0, y.x0)) > 0.5 * (x.x1 - x.x0))) fragDropped.add(x);
}
for (const x of fragDropped) trackRecs.get(x).reason = 'frag';
const textTracks = textPass.filter((x) => !fragDropped.has(x));
for (const x of textTracks) trackRecs.get(x).stage = 'text';
// ── 文字事件表（#17 B 分表）：textTracks 的入点 → 文字事件（与切点表并列的第二张表）──
const textEvents = textTracks.map((t, i) => ({ i, t: t.tStart, tEnd: t.tEnd, dur: t.dur, cls: t.cls }));

// ════════════════════════════════════════════════════════════════
// 3) 色板
// ════════════════════════════════════════════════════════════════
function srgb2lab(r, g, b) {
  const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const R = f(r), G = f(g), B = f(b);
  let X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
  let Y = (R * 0.2126 + G * 0.7152 + B * 0.0722) / 1.0;
  let Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const f2 = (t) => t > 0.008856 ? Math.cbrt(t) : (7.787 * t + 16 / 116);
  X = f2(X); Y = f2(Y); Z = f2(Z);
  return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)];
}
function dE(c1, c2) {
  const a = srgb2lab(...c1), b = srgb2lab(...c2);
  return Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
}
function hex2rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = [...h].map((c) => c + c).join(''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }

// 全像素 top bin → ground
let gi = 0, gc = 0;
for (let q = 0; q < 4096; q++) if (histAll[q] > gc) { gc = histAll[q]; gi = q; }
const ground = [histAllSum[gi * 3] / gc, histAllSum[gi * 3 + 1] / gc, histAllSum[gi * 3 + 2] / gc];

// 亮像素按「相对 ground 的方向」分三类（α 混合沿 ground→纯色 的射线走，方向不变）；纯色 = ground + 单位方向 × 半径高分位
const clsAcc = { ink: [], accent: [], err: [] };
function clsOf(r, g, b) {
  let vr = r - ground[0], vg = g - ground[1], vb = b - ground[2];
  if (LIGHT) { vr = -vr; vg = -vg; vb = -vb; }   // 亮底：纯色在 ground 的「暗」方向（方向比同号翻转）
  const L = Math.hypot(vr, vg, vb); if (L < 25 || vr <= 0) return null;
  const gr = vg / vr, br = vb / vr;
  if (Math.abs(gr - 0.99) < 0.12 && Math.abs(br - 0.95) < 0.16) return 'ink';
  if (gr > 0.17 && gr < 0.48 && br > 0.02 && br < 0.22) return 'accent';
  if (gr > 0.06 && gr < 0.20 && Math.abs(gr - br) < 0.07) return 'err';
  return null;
}
for (let q = 0; q < 4096; q++) {
  const c = histPB[q]; if (c < 1) continue;
  const r = histPBS[q * 3] / c, g = histPBS[q * 3 + 1] / c, b = histPBS[q * 3 + 2] / c;
  const k = clsOf(r, g, b);
  if (k) clsAcc[k].push({ r, g, b, c });
}
function pickPure(list) {
  let dx = 0, dy = 0, dz = 0, tot = 0;
  for (const x of list) {
    const v = [x.r - ground[0], x.g - ground[1], x.b - ground[2]];
    const L = Math.hypot(v[0], v[1], v[2]); if (L <= 0) continue;
    const w = x.c * L;
    dx += v[0] / L * w; dy += v[1] / L * w; dz += v[2] / L * w; tot += i_weight(w);
  }
  function i_weight(w) { return w; }
  const n = Math.hypot(dx, dy, dz) || 1; const u = [dx / n, dy / n, dz / n];
  const arr = list.map((x) => ({ L: Math.hypot(x.r - ground[0], x.g - ground[1], x.b - ground[2]), c: x.c })).sort((a, b) => a.L - b.L);
  const total = arr.reduce((s, x) => s + x.c, 0);
  let cum = 0, R = 0; const target = total * 0.995;
  for (const x of arr) { cum += x.c; if (cum >= target) { R = x.L; break; } }
  if (process.argv.includes('--debug')) console.log('[dbg pure]', list.length, 'bins · R=', R.toFixed(1), 'u=', u.map((v) => v.toFixed(2)).join(','));
  return [ground[0] + u[0] * R, ground[1] + u[1] * R, ground[2] + u[2] * R];
}
const measured = { ground, ink: pickPure(clsAcc.ink), accent: pickPure(clsAcc.accent), err: pickPure(clsAcc.err) };

// ════════════════════════════════════════════════════════════════
// 4) 与真值对账
// ════════════════════════════════════════════════════════════════
const truth = TRUTH_FILE && fs.existsSync(TRUTH_FILE) ? JSON.parse(fs.readFileSync(TRUTH_FILE, 'utf8')) : null;
let cutMetrics = null, textMetrics = null, paletteMetrics = null, textMatches = [], tMissed = [], tFalse = [];
const TOL = 0.35;
if (truth) {
// 4.1 切点
const truthCuts = truth.cuts.slice();
const usedDet = new Set();
const cutMatches = [];
const cutMissed = [];
for (const tc of truthCuts) {
  let bi = -1, bd = 1e9;
  cuts.forEach((c, i) => { if (usedDet.has(i)) return; const d = Math.abs(c.t - tc); if (d < bd) { bd = d; bi = i; } });
  if (bi >= 0 && bd <= TOL) { usedDet.add(bi); cutMatches.push({ truth: tc, det: cuts[bi].t, err: +(cuts[bi].t - tc).toFixed(3), dur: cuts[bi].dur, peak: cuts[bi].peak }); }
  else cutMissed.push({ truth: tc, nearest: bi >= 0 ? cuts[bi].t : null, d: bi >= 0 ? +bd.toFixed(3) : null });
}
const cutFalse = cuts.filter((c, i) => !usedDet.has(i)).map((c) => ({ t: c.t, peak: c.peak, dur: c.dur, ratio: c.ratio, spread: c.spread, s6: c.s6, s12: c.s12, bj: c.bj, m4: c.m4 }));
// ── 分表（#17 B）：误报里落在真值文字事件 ±0.5 s 邻域 → 文字事件类（切点表不计它）──
const TEXT_EVENT_NEAR = 0.5;
const nearTruthText = (t) => truth.texts.some((e) => t >= e.tIn - TEXT_EVENT_NEAR && t <= e.tOut + TEXT_EVENT_NEAR);
const cutFalseText = cutFalse.filter((c) => nearTruthText(c.t));
const cutFalseOther = cutFalse.filter((c) => !nearTruthText(c.t));
const absErrs = cutMatches.map((m) => Math.abs(m.err)).sort((a, b) => a - b);
cutMetrics = {
  truth: truthCuts.length, detected: cuts.length, matched: cutMatches.length,
  recall: +(cutMatches.length / truthCuts.length).toFixed(3),
  precision: +(cutMatches.length / Math.max(1, cuts.length)).toFixed(3),
  medianAbsErr: +(absErrs[absErrs.length >> 1] ?? null), p90AbsErr: +(absErrs[Math.floor(absErrs.length * 0.9)] ?? null), maxAbsErr: +(absErrs[absErrs.length - 1] ?? null),
  meanBias: +(cutMatches.reduce((s, m) => s + m.err, 0) / Math.max(1, cutMatches.length)).toFixed(3),
  missed: cutMissed, false: cutFalse,
  // 分表（#17 B）：切点表 = 检出 − 文字事件类误报；文字事件表见 textEvents / textMetrics
  falseTextEvents: cutFalseText, falseOther: cutFalseOther,
  cutTable: { detected: cuts.length - cutFalseText.length, precision: +(cutMatches.length / Math.max(1, cuts.length - cutFalseText.length)).toFixed(3) },
};

// 4.2 文字轴
const tTruth = truth.texts.map((e) => ({
  ...e,
  // 真值近似带（1080 坐标）：alphabetic baseline
  band: [Math.round(e.y - e.size * 0.85), Math.round(e.y + e.size * 0.28)],
}));
const tDet = textTracks.map((t) => ({ ...t }));
const pairs = [];
tTruth.forEach((e, i) => {
  tDet.forEach((d, j) => {
    const ov = Math.min(e.tOut, d.tEnd) - Math.max(e.tIn, d.tStart);
    if (ov < 0.12) return;
    const yOv = Math.min(e.band[1], d.y1) - Math.max(e.band[0], d.y0);
    const yNear = (yOv >= Math.min(e.band[1] - e.band[0], d.y1 - d.y0) * 0.2) || (Math.abs((e.band[0] + e.band[1]) / 2 - (d.y0 + d.y1) / 2) < 70);
    if (!yNear) return;
    const cover = ov / Math.max(0.05, Math.min(e.tOut - e.tIn + 1 / FPS, d.dur));
    pairs.push({ i, j, ov, cover, score: cover + ov * 0.2 });
  });
});
pairs.sort((a, b) => b.score - a.score);
const usedT = new Set(), usedD = new Set(); textMatches = [];
for (const p of pairs) {
  if (usedT.has(p.i) || usedD.has(p.j)) continue;
  usedT.add(p.i); usedD.add(p.j);
  const e = tTruth[p.i], d = tDet[p.j];
  textMatches.push({
    text: e.text, kind: e.kind, size: e.size,
    tIn: e.tIn, tOut: e.tOut, dStart: d.tStart, dEnd: d.tEnd,
    startErr: +(d.tStart - e.tIn).toFixed(3), endErr: +(d.tEnd - e.tOut).toFixed(3),
    cover: +p.cover.toFixed(2),
    yErr: +(((d.y0 + d.y1) / 2) - ((e.band[0] + e.band[1]) / 2)).toFixed(0),
  });
}
tMissed = tTruth.filter((_, i) => !usedT.has(i)).map((e) => ({ text: e.text.slice(0, 24), kind: e.kind, tIn: e.tIn, tOut: e.tOut, size: e.size, band: e.band }));
tFalse = tDet.filter((_, j) => !usedD.has(j)).map((d) => ({ tStart: d.tStart, tEnd: d.tEnd, y0: d.y0, y1: d.y1, x0: d.x0, x1: d.x1, dur: d.dur, cls: d.cls }));
const sErrs = textMatches.map((m) => Math.abs(m.startErr)).sort((a, b) => a - b);
const eErrs = textMatches.map((m) => Math.abs(m.endErr)).sort((a, b) => a - b);
const textMetricsDummy = 0;
textMetrics = {
  truth: tTruth.length, detected: tDet.length, matched: textMatches.length,
  recall: +(textMatches.length / tTruth.length).toFixed(3),
  precision: +(textMatches.length / Math.max(1, tDet.length)).toFixed(3),
  startMedianAbsErr: +(sErrs[sErrs.length >> 1] ?? null), startP90: +(sErrs[Math.floor(sErrs.length * 0.9)] ?? null),
  endMedianAbsErr: +(eErrs[eErrs.length >> 1] ?? null), endP90: +(eErrs[Math.floor(eErrs.length * 0.9)] ?? null),
  coverMean: +(textMatches.reduce((s, m) => s + m.cover, 0) / Math.max(1, textMatches.length)).toFixed(2),
  missed: tMissed, false: tFalse,
};

// 4.3 色板 ΔE
const palTruth = truth.palette;
paletteMetrics = {};
for (const [k, hex] of Object.entries({ ground: palTruth.ground, ink: palTruth.ink, accent: palTruth.accent, err: palTruth.err })) {
  const m = measured[k];
  paletteMetrics[k] = {
    truth: hex, truthRgb: hex2rgb(hex),
    measured: m ? m.map((v) => Math.round(v)) : null,
    dE: m ? +dE(m, hex2rgb(hex)).toFixed(2) : null,
  };
}
} // end if (truth)

// ════════════════════════════════════════════════════════════════
// 5) 落盘
// ════════════════════════════════════════════════════════════════
fs.mkdirSync(OUTDIR, { recursive: true });
const analysis = {
  meta: { src: path.relative(root, SRC).replace(/\\/g, '/'), fps: FPS, duration: DUR, frames: fIdx, analysisRes: [AW, AH], frameBytes: FRAME_BYTES, generatedAt: new Date().toISOString() },
  cuts: cuts.map((c) => ({ t: c.t, peak: c.peak, dur: c.dur, ratio: c.ratio, spread: c.spread, s6: c.s6, s12: c.s12, bj: c.bj, m4: c.m4 })),
  textTracks: textTracks,
  textEvents: textEvents,
  hudTracks: hudTracks,
  palette: { measured, truth: truth ? truth.palette : null, metrics: paletteMetrics },
  metrics: { cut: cutMetrics, text: textMetrics, palette: paletteMetrics },
  series: { mad: Array.from(mad).map((v) => +v.toFixed(2)) },
};
fs.writeFileSync(path.join(OUTDIR, 'analysis.json'), JSON.stringify(analysis));

// ── 观测面落盘（cut-chain / text-chain）：中间量不进 analysis.json，同目录单放 ──
const cutCandsOut = [...cutRec.values()].sort((a, b) => a.f - b.f);
const cutChainDoc = {
  meta: { src: path.relative(root, SRC).replace(/\\/g, '/'), fps: FPS, duration: DUR, frames: fIdx, generatedAt: new Date().toISOString(),
    params: { cutW: CUT_W, cutNms: CUT_NMS, cutMinS: CUT_MIN_S, cutMinRatio: CUT_MIN_RATIO, cutMerge: CUT_MERGE, cutEdge: CUT_EDGE, cutBrightJump: CUT_BRIGHT_JUMP, cutBjS6: CUT_BJ_S6 } },
  stages: { cands: cutCand.length, peaks: cutPeaks.length, thresh: cutPass.length, merged: cutMerged.length, kept: cuts.length - 1 },
  reasons: Object.fromEntries(['nms', 'minS', 'ratio', 'merge', 'bj'].map((k) => [k, cutCandsOut.filter((c) => c.reason === k).length])),
  cutS: Array.from(cutS).map((v) => +v.toFixed(2)),
  cands: cutCandsOut,
};
fs.writeFileSync(path.join(OUTDIR, 'cut-chain.json'), JSON.stringify(cutChainDoc));
const trackRecsOut = [...trackRecs.values()].sort((a, b) => a.tStart - b.tStart || a.x0 - b.x0);
const textChainDoc = {
  meta: { src: path.relative(root, SRC).replace(/\\/g, '/'), fps: FPS, duration: DUR, frames: fIdx, generatedAt: new Date().toISOString(),
    params: { durMin: DUR_MIN, hMin: H_MIN, aspMin: ASP_MIN, aspMax: ASP_MAX, fillMin: FILL_MIN, fillMax: FILL_MAX, hugeH: HUGE_H, hugeZf: HUGE_ZF, loMinN: LO_MIN_N, loMaxH: LO_MAX_H } },
  stages: { tracks: tracks.length, content: contentTracks.length, norm: normTracks.length, hud: hudTracks.length, shape: textPass.length, text: textTracks.length },
  reasons: Object.fromEntries(['hud', 'dur', 'h', 'asp', 'fillHi', 'fillLo', 'huge', 'loN', 'frag'].map((k) => [k, trackRecsOut.filter((c) => c.reason === k).length])),
  tracks: trackRecsOut,
};
fs.writeFileSync(path.join(OUTDIR, 'text-chain.json'), JSON.stringify(textChainDoc));

// 报告（小）
const lines = [];
if (truth) {
lines.push('# 反推闭环报告 — out/selftalk.mp4 vs act1–6 真值');
lines.push('');
lines.push(`- 解码：${AW}x${AH}@${FPS} · ${fIdx} 帧 · 直接读文件（ffmpeg rawvideo 管道）`);
lines.push(`- 真值：${truth.counts.shots} 镜 / ${truth.counts.texts} 句 / ${truth.counts.chars} 字 / 切点 ${truth.cuts.length}`);
lines.push('');
lines.push('## 1 切点');
lines.push(`- 检出 ${cutMetrics.detected} · 命中 ${cutMetrics.matched}/${cutMetrics.truth}（recall ${cutMetrics.recall} · precision ${cutMetrics.precision}）`);
lines.push(`- 误差 |Δ|：median ${cutMetrics.medianAbsErr}s · p90 ${cutMetrics.p90AbsErr}s · max ${cutMetrics.maxAbsErr}s · bias ${cutMetrics.meanBias}s（容差 ±${TOL}s）`);
lines.push(`- 漏检 ${cutMetrics.missed.length} · 误报 ${cutMetrics.false.length}`);
lines.push(`- 分表（#17 B）：切点表 ${cutMetrics.cutTable.detected} 条 · precision ${cutMetrics.cutTable.precision}（扣文字事件类 ${cutMetrics.falseTextEvents.length}）· 纯误报 ${cutMetrics.falseOther.length}`);
lines.push(`- 文字事件表：${textEvents.length} 条（textTracks 入点）· 命中 ${textMetrics.matched}/${textMetrics.truth}（recall ${textMetrics.recall} · precision ${textMetrics.precision}）`);
lines.push('');
lines.push('## 2 文字轴');
lines.push(`- 检出 track ${textMetrics.detected} · 命中 ${textMetrics.matched}/${textMetrics.truth}（recall ${textMetrics.recall} · precision ${textMetrics.precision}）`);
lines.push(`- 起点误差 median ${textMetrics.startMedianAbsErr}s · p90 ${textMetrics.startP90}s · 终点 median ${textMetrics.endMedianAbsErr}s · p90 ${textMetrics.endP90}s`);
lines.push(`- 覆盖均值 ${textMetrics.coverMean} · 漏检 ${tMissed.length} · 误报 ${tFalse.length}`);
lines.push('');
lines.push('## 3 色板');
lines.push('| 色 | 真值 | 测得 | ΔE |');
lines.push('|:--|:--|:--|--:|');
for (const [k, v] of Object.entries(paletteMetrics)) lines.push(`| ${k} | ${v.truth} | ${v.measured ? 'rgb(' + v.measured.join(',') + ')' : '—'} | ${v.dE ?? '—'} |`);
lines.push('');
lines.push('## 4 残差（必须出声）');
lines.push(`- 切点漏检：${JSON.stringify(cutMetrics.missed.slice(0, 16))}`);
lines.push(`- 切点误报：${JSON.stringify(cutMetrics.false.slice(0, 16))}`);
lines.push(`- 文字漏检：${JSON.stringify(tMissed.slice(0, 20))}`);
lines.push(`- 文字误报：${JSON.stringify(tFalse.slice(0, 16))}`);
lines.push('');
lines.push('## 5 文字轴匹配明细（前 30）');
lines.push('| 句 | kind | tIn | tOut | 检出起 | 检出止 | startErr | endErr | cover | yErr |');
lines.push('|:--|:--|--:|--:|--:|--:|--:|--:|--:|--:|');
for (const m of textMatches.slice(0, 30)) lines.push(`| ${m.text.slice(0, 16)} | ${m.kind} | ${m.tIn} | ${m.tOut} | ${m.dStart} | ${m.dEnd} | ${m.startErr} | ${m.endErr} | ${m.cover} | ${m.yErr} |`);
} else {
lines.push(`# 反推检测报告 — ${path.basename(SRC)}（无真值）`);
lines.push('');
lines.push(`- 解码：${AW}x${AH}@${FPS} · ${fIdx} 帧（${DUR}s）· 直接读文件（ffmpeg rawvideo 管道）`);
lines.push('- 真值：无（--truth none / 文件不在）→ 只报检测输出；recall / precision 无定义');
lines.push('');
lines.push('## 1 切点');
lines.push(`- 检出 ${cuts.length}（含 t=0）· 文字事件表 ${textEvents.length}（textTracks 入点）`);
lines.push(`- t 前 60：${JSON.stringify(cuts.slice(0, 60).map((c) => c.t))}`);
lines.push('');
lines.push('## 2 文字轴');
lines.push(`- track ${textTracks.length} · HUD ${hudTracks.length}`);
for (const t of textTracks.slice(0, 60)) lines.push(`  - ${t.tStart}–${t.tEnd} (${t.dur}s) · y ${t.y0}–${t.y1} · x ${t.x0}–${t.x1} · ${t.cls} · fill ${t.fill} z ${t.zeroFrac} n ${t.n}${t.lo ? ' · lo' : ''}`);
lines.push('');
lines.push('## 3 色板（实测）');
lines.push(`- ground rgb(${measured.ground.map(Math.round).join(',')}) · ink rgb(${measured.ink.map(Math.round).join(',')}) · accent rgb(${measured.accent.map(Math.round).join(',')}) · err rgb(${measured.err.map(Math.round).join(',')})`);
lines.push('');
lines.push('## 4 备注');
lines.push(`- 阈值 / 形状过滤（320×180 分析；坐标 ×6 = 1920 归一化）：TH ${TH} · TH_LO ${TH_LO} · aspect ${ASP_MIN}–${ASP_MAX} · h≥${H_MIN} · fill ${FILL_MIN}–${FILL_MAX} · dur≥${DUR_MIN} · 亮跃升 bj>${CUT_BRIGHT_JUMP} 仅当 s6<${CUT_BJ_S6} 排除 · 谷 0.2×峰 · 拆轨 5 帧持续`);
}
lines.push('');
lines.push('## 观测面（cut-chain.json · text-chain.json）');
lines.push(`- 切点链：候选 ${cutCand.length} → 峰 ${cutPeaks.length} → 阈值 ${cutPass.length} → 去重 ${cutMerged.length} → 保留 ${cuts.length - 1} · 淘汰 ${JSON.stringify(cutChainDoc.reasons)}`);
lines.push(`- 文字轨链：tracks ${tracks.length} → content ${contentTracks.length} → norm ${normTracks.length} → hud ${hudTracks.length} → shape ${textPass.length} → text ${textTracks.length} · 淘汰 ${JSON.stringify(textChainDoc.reasons)}`);
fs.writeFileSync(path.join(OUTDIR, 'report.md'), lines.join('\n'));

console.log('[chain] cut', `cand ${cutCand.length} → peak ${cutPeaks.length} → thresh ${cutPass.length} → merged ${cutMerged.length} → kept ${cuts.length - 1}`, JSON.stringify(cutChainDoc.reasons));
console.log('[chain] text', `raw ${tracks.length} → content ${contentTracks.length} → norm ${normTracks.length} → hud ${hudTracks.length} → shape ${textPass.length} → text ${textTracks.length}`, JSON.stringify(textChainDoc.reasons));
if (truth) {
console.log('[cuts] detected', cuts.length, '· matched', cutMetrics.matched, '/', cutMetrics.truth,
  '· recall', cutMetrics.recall, '· precision', cutMetrics.precision,
  '· medErr', cutMetrics.medianAbsErr, '· p90', cutMetrics.p90AbsErr, '· bias', cutMetrics.meanBias);
console.log('[cuts][B] cutTable', cutMetrics.cutTable.detected, '· precision', cutMetrics.cutTable.precision, '· falseTextEvents', cutMetrics.falseTextEvents.length, '· falseOther', cutMetrics.falseOther.length);
console.log('[text] tracks', textTracks.length, '· matched', textMetrics.matched, '/', textMetrics.truth,
  '· recall', textMetrics.recall, '· precision', textMetrics.precision,
  '· start med', textMetrics.startMedianAbsErr, '· end med', textMetrics.endMedianAbsErr, '· cover', textMetrics.coverMean);
console.log('[palette]', Object.entries(paletteMetrics).map(([k, v]) => `${k} ΔE=${v.dE}`).join(' · '));
} else {
console.log('[no-truth] cuts', cuts.length, '· textTracks', textTracks.length, '· hudTracks', hudTracks.length);
console.log('[palette measured]', JSON.stringify(Object.fromEntries(Object.entries(measured).map(([k, v]) => [k, v ? v.map((x) => Math.round(x)) : null]))));
}
console.log('[out]', path.relative(root, OUTDIR));
