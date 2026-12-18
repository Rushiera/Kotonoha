// obs-summary.mjs — 观测面汇总：切点链 / 文字轨链 / shots↔cuts 对账 / 回放（读同目录观测面落盘）
//   node tools/obs-summary.mjs [--dir out/reverse_rea] [--replay "t1,t2,..."] [--out <md>] [--json <json>]
// 读：analysis.json（reverse.mjs 主产）· cut-chain.json · text-chain.json（同次 reverse.mjs 观测面）
//     elements.json（elements.py）· elements-trace.json（--trace）· label-scan.json（elements-label.py）
// 写：<dir>/observatory.md · <dir>/observatory.json（存在哪份读哪份；缺的节跳过并注明）
// 判据：只汇总磁盘实况，不做推断；--replay 逐个 t 给 ±1.5 s 内的候选 + 淘汰阶段/原因。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };

const DIR = path.resolve(root, arg('dir', 'out/reverse_rea'));
const OUT_MD = arg('out') ? path.resolve(root, arg('out')) : path.join(DIR, 'observatory.md');
const OUT_JSON = arg('json') ? path.resolve(root, arg('json')) : path.join(DIR, 'observatory.json');
const RELOAD = arg('replay', '');
const WIN = Number(arg('win', 1.5));

const read = (name) => {
  const p = path.join(DIR, name);
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null;
};
const analysis = read('analysis.json');
const cutChain = read('cut-chain.json');
const textChain = read('text-chain.json');
const elements = read('elements.json');
const labelScan = read('label-scan.json');
const trace = read('elements-trace.json');
if (!analysis) throw new Error('缺 analysis.json: ' + DIR);

const r2 = (v) => Math.round(v * 100) / 100;
const r3 = (v) => Math.round(v * 1000) / 1000;
const pct = (a, p) => (a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))] : null);
const quant = (arr) => {
  const a = arr.slice().sort((x, y) => x - y);
  return { n: a.length, min: r3(a[0] ?? 0), p50: r3(pct(a, 0.5) ?? 0), p90: r3(pct(a, 0.9) ?? 0), max: r3(a[a.length - 1] ?? 0) };
};
function nearest(arr, t) {
  let best = null, bd = Infinity;
  for (let i = 0; i < arr.length; i++) { const d = Math.abs(arr[i].v - t); if (d < bd) { bd = d; best = arr[i]; } }
  return best ? { v: best.v, d: bd, ref: best } : null;
}
const BINS = [0.1, 0.2, 0.35, 0.5];
const histOf = (ds) => {
  const out = {};
  let lo = 0;
  for (const b of BINS) { let n = 0; for (const d of ds) if (d > lo && d <= b) n++; out['(' + lo + ',' + b + ']'] = n; lo = b; }
  out['>' + BINS[BINS.length - 1]] = ds.filter((d) => d > BINS[BINS.length - 1]).length;
  return out;
};

const lines = [];
const J = { meta: { dir: path.relative(root, DIR).replace(/\\/g, '/'), generatedAt: new Date().toISOString() } };
lines.push('# 观测面汇总 — ' + path.relative(root, DIR).replace(/\\/g, '/'));
lines.push('');
lines.push('- 生成：' + new Date().toISOString());
lines.push('- 输入：' + ['analysis.json', 'cut-chain.json', 'text-chain.json', 'elements.json', 'elements-trace.json', 'label-scan.json']
  .filter((f) => fs.existsSync(path.join(DIR, f))).join(' · '));
lines.push('');

// ── 1 切点链 ──
if (cutChain) {
  const cs = cutChain.cutS || [];
  const q = quant(cs);
  lines.push('## 1 切点链（cut-chain.json）');
  lines.push(`- 漏斗：候选 ${cutChain.stages.cands} → 峰 ${cutChain.stages.peaks} → 阈值 ${cutChain.stages.thresh} → 去重 ${cutChain.stages.merged} → 保留 ${cutChain.stages.kept}`);
  lines.push(`- 淘汰：${Object.entries(cutChain.reasons).map(([k, v]) => `${k} ${v}`).join(' · ')}`);
  lines.push(`- cutS 全序列 ${cs.length} 帧：min ${q.min} · p50 ${q.p50} · p90 ${q.p90} · max ${q.max}`);
  lines.push(`- 参数：${JSON.stringify(cutChain.meta.params)}`);
  lines.push('');
  J.cutChain = { stages: cutChain.stages, reasons: cutChain.reasons, cutS: q, params: cutChain.meta.params };
} else lines.push('## 1 切点链（缺 cut-chain.json）', '');

// ── 2 文字轨链 ──
if (textChain) {
  lines.push('## 2 文字轨链（text-chain.json）');
  lines.push(`- 漏斗：tracks ${textChain.stages.tracks} → content ${textChain.stages.content} → norm ${textChain.stages.norm} → hud ${textChain.stages.hud} → shape ${textChain.stages.shape} → text ${textChain.stages.text}`);
  lines.push(`- 淘汰：${Object.entries(textChain.reasons).map(([k, v]) => `${k} ${v}`).join(' · ')}`);
  lines.push(`- 参数：${JSON.stringify(textChain.meta.params)}`);
  lines.push('');
  J.textChain = { stages: textChain.stages, reasons: textChain.reasons, params: textChain.meta.params };
} else lines.push('## 2 文字轨链（缺 text-chain.json）', '');

// ── 3 shots ↔ cuts 对账 ──
if (elements) {
  const shots = (elements.shots || []).map((s) => (typeof s === 'number' ? s : s.t)).sort((a, b) => a - b);
  const cutT = (analysis.cuts || []).map((c) => c.t).sort((a, b) => a - b);
  const cutArr = cutT.map((v) => ({ v }));
  const shotArr = shots.map((v) => ({ v }));
  const s2c = shots.map((t) => { const n = nearest(cutArr, t); return { t, d: n.d, cut: n.v, signed: r3(n.v - t) }; });
  const c2s = cutT.map((t) => { const n = nearest(shotArr, t); return { t, d: n.d, shot: n.v, signed: r3(n.v - t) }; });
  const ds = s2c.map((x) => x.d);
  const big = s2c.filter((x) => x.d > 0.5);
  lines.push('## 3 shots ↔ cuts 对账');
  lines.push(`- shots（elements.py）${shots.length} · cuts（reverse.mjs，含 t=0）${cutT.length}`);
  lines.push(`- shots → 最近 cut（边界 t）距离：${JSON.stringify(histOf(ds))} · p50 ${quant(ds).p50} · p90 ${quant(ds).p90} · ≤0.5 s 覆盖 ${ds.filter((d) => d <= 0.5).length}/${shots.length}`);
  lines.push(`- 符号差（cut − shot）中位：${quant(s2c.map((x) => x.signed)).p50} s`);
  if (big.length) lines.push(`- >0.5 s 的 shot（${big.length}）：${big.map((x) => `${x.t}（最近 ${x.cut}，Δ${r3(x.d)}）`).join(' · ')}`);
  const cds = c2s.map((x) => x.d);
  const cbig = c2s.filter((x) => x.d > 0.5);
  lines.push(`- cuts → 最近 shot 距离：${JSON.stringify(histOf(cds))} · >0.5 s ${cbig.length} 条（前 12：${cbig.slice(0, 12).map((x) => x.t).join(', ')}）`);
  J.reconcile = {
    shots: shots.length, cuts: cutT.length,
    shotToCut: { hist: histOf(ds), p50: quant(ds).p50, p90: quant(ds).p90, over05: big.map((x) => ({ t: x.t, cut: x.cut, d: r3(x.d) })) },
    cutToShot: { hist: histOf(cds), over05: cbig.length, over05Sample: cbig.slice(0, 20).map((x) => x.t) },
  };
  // 峰时刻（kept 候选的 tp）vs shot
  if (cutChain) {
    const peaks = (cutChain.cands || []).filter((c) => c.stage === 'kept').map((c) => c.tp).sort((a, b) => a - b);
    const peakArr = peaks.map((v) => ({ v }));
    const p2s = shots.map((t) => { const n = nearest(peakArr, t); return { t, d: n.d, signed: r3(n.v - t) }; });
    const pds = p2s.map((x) => x.d);
    lines.push(`- shots → 最近 cut 峰（kept.tp）距离：${JSON.stringify(histOf(pds))} · p50 ${quant(pds).p50} · 符号差中位 ${quant(p2s.map((x) => x.signed)).p50} s`);
    J.reconcile.shotToPeak = { hist: histOf(pds), p50: quant(pds).p50, signedMedian: quant(p2s.map((x) => x.signed)).p50 };
  }
  lines.push('');
} else lines.push('## 3 shots ↔ cuts 对账（缺 elements.json）', '');

// ── 4 回放（--replay）──
if (RELOAD && cutChain) {
  const ts = RELOAD.split(',').map((s) => Number(s.trim())).filter((v) => Number.isFinite(v));
  lines.push(`## 4 回放（±${WIN} s 内候选 · 淘汰阶段/原因）`);
  lines.push('| t | 附近 cand（f / tp / t / s / ratio / stage / reason / bj / s6） |');
  lines.push('|--:|:--|');
  const rep = [];
  for (const t of ts) {
    const near = (cutChain.cands || []).filter((c) => Math.abs(c.tp - t) <= WIN)
      .sort((a, b) => Math.abs(a.tp - t) - Math.abs(b.tp - t));
    const desc = near.map((c) =>
      `${c.f}@${c.tp} ${c.stage}${c.reason ? '/' + c.reason : ''}${c.bj != null ? ' bj' + c.bj : ''}${c.s6 != null ? ' s6=' + c.s6 : ''}${c.ratio != null ? ' r' + c.ratio : ''}${c.s != null ? ' s' + c.s : ''}`).join(' ; ');
    const kept = near.find((c) => c.stage === 'kept');
    lines.push(`| ${t} | ${desc || '（无候选）'} |`);
    rep.push({ t, nearestKept: kept ? { f: kept.f, tp: kept.tp, t: kept.t, d: r3(Math.abs(kept.tp - t)) } : null, cands: near.slice(0, 6).map((c) => ({ f: c.f, tp: c.tp, t: c.t, s: c.s, ratio: c.ratio ?? null, stage: c.stage, reason: c.reason, bj: c.bj ?? null, s6: c.s6 ?? null })) });
  }
  const withKept = rep.filter((r) => r.nearestKept && r.nearestKept.d <= 0.6).length;
  lines.push('');
  lines.push(`- ${ts.length} 个 t 中，±${WIN} s 内有 kept 候选（峰距 ≤0.6 s）：${withKept}/${ts.length}`);
  lines.push('');
  J.replay = { win: WIN, withKept, items: rep };
}

// ── 5 label-scan ──
if (labelScan) {
  lines.push('## 5 label-scan（label-scan.json）');
  lines.push(`- summary：${JSON.stringify(labelScan.summary)}`);
  lines.push(`- 阈值：${JSON.stringify(labelScan.meta.thresholds)} · tracks ${labelScan.meta.tracks}`);
  lines.push('');
  J.labelScan = { summary: labelScan.summary, thresholds: labelScan.meta.thresholds };
}

// ── 6 elements-trace ──
if (trace) {
  const kinds = {};
  for (const ev of trace.events || []) kinds[ev.k] = (kinds[ev.k] || 0) + 1;
  let nHits = 0, nHitFrames = 0;
  for (const [, ids] of trace.hits || []) { nHits += ids.length; nHitFrames++; }
  const fr = trace.frames || [];
  const fracs = fr.map((r) => r[1]);
  lines.push('## 6 elements-trace（elements-trace.json）');
  lines.push(`- frames ${fr.length} · hits 帧 ${nHitFrames} / 命中 ${nHits} · events ${JSON.stringify(kinds)}`);
  lines.push(`- 逐帧 frac：min ${Math.min(...fracs)} · max ${Math.max(...fracs)}（frames 行 = [f, frac, comps, active]）`);
  lines.push('');
  J.trace = { frames: fr.length, hitFrames: nHitFrames, hits: nHits, events: kinds };
}

fs.mkdirSync(path.dirname(OUT_MD), { recursive: true });
fs.writeFileSync(OUT_MD, lines.join('\n'));
fs.writeFileSync(OUT_JSON, JSON.stringify(J, null, 1));
console.log('[obs]', path.relative(root, OUT_MD).replace(/\\/g, '/'), '·', path.relative(root, OUT_JSON).replace(/\\/g, '/'));
if (J.reconcile) console.log('[obs] reconcile', JSON.stringify({ shotToCut: J.reconcile.shotToCut.hist, cutToShot: J.reconcile.cutToShot.hist }));
