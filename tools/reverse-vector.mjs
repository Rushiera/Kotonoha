// reverse-vector.mjs — 把反推结果画成矢量（SVG）：时间轴 + 每段一张「元素卡」
//   node tools/reverse-vector.mjs [--in out/reverse/analysis.json] [--out out/reverse]
// 只吃 analysis.json（切点 / 文字 track / 色板）；不依赖截图。
// 遮挡处理：track 的「中位框」= 每帧可见部分；「并集框 ubox」= 可见过的最大范围。
//   两者差 = 被擦除/遮挡过的部分 → 用 ubox 补全并标 dashed(推断)。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const AN = path.resolve(root, arg('in', 'out/reverse/analysis.json'));
const OUT = path.resolve(root, arg('out', 'out/reverse'));
const an = JSON.parse(fs.readFileSync(AN, 'utf8'));
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'config.json'), 'utf8'));
const segs = JSON.parse(fs.readFileSync(path.join(root, 'assets/data/segments.json'), 'utf8'));
const W = cfg.canvas.width, H = cfg.canvas.height, DUR = cfg.timeline.duration;
const pal = an.palette.measured || { ground: [22, 22, 22], ink: [244, 241, 234], accent: [255, 91, 46], err: [255, 59, 59] };
const c = (v) => Array.isArray(v) ? `rgb(${v.map((x) => Math.round(x)).join(',')})` : v;
const COL = { ink: c(pal.ink), accent: c(pal.accent), err: c(pal.err), ground: c(pal.ground) };

fs.mkdirSync(path.join(OUT, 'vectors'), { recursive: true });

// ---------- 1) 时间轴矢量图 ----------
{
  const TW = 1900, TH2 = 760, L = 80, R = 40, T = 50;
  const x = (t) => L + (t / DUR) * (TW - L - R);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="${TH2}" viewBox="0 0 ${TW} ${TH2}" font-family="sans-serif">`;
  s += `<rect width="100%" height="100%" fill="${COL.ground}"/>`;
  s += `<text x="${L}" y="28" fill="${COL.ink}" font-size="18">反推时间轴 · ${an.meta.frames} 帧 · 切点 ${an.cuts.length} · 文字 track ${an.textTracks.length}（矢量重建，非截图）</text>`;
  // 段带
  for (const sg of segs) {
    const x0 = x(sg.start), x1 = x(sg.end);
    s += `<rect x="${x0}" y="${T}" width="${x1 - x0}" height="28" fill="none" stroke="${COL.ink}" stroke-opacity=".35"/>`;
    s += `<text x="${x0 + 6}" y="${T + 19}" fill="${COL.ink}" font-size="13">${sg.n} ${sg.name}</text>`;
  }
  // 切点
  for (const cut of an.cuts) s += `<line x1="${x(cut.t)}" y1="${T + 30}" x2="${x(cut.t)}" y2="${TH2 - 40}" stroke="${COL.accent}" stroke-opacity=".45" stroke-width="1"/>`;
  // 文字 track：每行一个 lane（按 y 中心分箱）
  const lanes = [140, 220, 300, 380, 460, 540, 620];
  const laneOf = (tr) => {
    const yc = (tr.y0 + tr.y1) / 2;
    for (let i = 0; i < lanes.length; i++) if (yc < 150 + i * 140) return i;
    return lanes.length - 1;
  };
  an.textTracks.forEach((tr, i) => {
    const lane = laneOf(tr), y = lanes[lane];
    const x0 = x(tr.tStart), x1 = x(tr.tEnd);
    const col = COL[tr.cls] || COL.ink;
    s += `<rect x="${x0}" y="${y}" width="${Math.max(2, x1 - x0)}" height="34" fill="${col}" fill-opacity=".22" stroke="${col}" stroke-width="1"/>`;
    // 推断（并集）范围：> 中位框的部分画虚线段
    const bu = tr.ubox;
    const ux0 = x(tr.tStart), ux1 = x(tr.tEnd);
    s += `<text x="${x0 + 2}" y="${y + 13}" fill="${col}" font-size="11">${tr.cls} y${tr.y0}-${tr.y1}</text>`;
    s += `<text x="${x0 + 2}" y="${y + 27}" fill="${COL.ink}" fill-opacity=".7" font-size="10">${tr.tStart.toFixed(1)}–${tr.tEnd.toFixed(1)}s x${tr.x0}–${tr.x1}${bu[3] - bu[1] > (tr.y1 - tr.y0) + 20 ? ' · 部分遮挡→补全' : ''}</text>`;
  });
  // 色板
  const sw = [['ground', pal.ground], ['ink', pal.ink], ['accent', pal.accent], ['err', pal.err]];
  sw.forEach(([k, v], i) => {
    s += `<rect x="${L + i * 160}" y="${TH2 - 30}" width="28" height="20" fill="${c(v)}" stroke="${COL.ink}" stroke-opacity=".4"/>`;
    s += `<text x="${L + i * 160 + 34}" y="${TH2 - 15}" fill="${COL.ink}" font-size="12">${k} ${Array.isArray(v) ? v.map(Math.round).join(',') : v}</text>`;
  });
  s += '</svg>';
  fs.writeFileSync(path.join(OUT, 'vectors', 'timeline.svg'), s);
}

// ---------- 2) 每段一张「元素卡」：抽该段最长 track 的中点，画那一刻的矢量元素 ----------
const cards = [];
for (const sg of segs) {
  const inSeg = an.textTracks.filter((t) => t.tStart >= sg.start && t.tStart < sg.end);
  if (!inSeg.length) continue;
  const longest = inSeg.reduce((a, b) => (b.dur > a.dur ? b : a), inSeg[0]);
  const t = Math.min(Math.max(longest.tStart + longest.dur / 2, sg.start + 0.5), sg.end - 0.5);
  const active = an.textTracks.filter((tr) => tr.tStart <= t && tr.tEnd >= t);
  cards.push({ sg, t, longest, active });
}
for (const { sg, t, active } of cards) {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="sans-serif">`;
  s += `<rect width="100%" height="100%" fill="${COL.ground}"/>`;
  s += `<text x="96" y="60" fill="${COL.ink}" fill-opacity=".75" font-size="22">段 ${sg.n} · ${sg.name} · t=${t.toFixed(1)}s · 矢量元素卡（重画）</text>`;
  // HUD 占位（常驻）：段名 / 进度条 / 水印
  s += `<text x="96" y="92" fill="${COL.ink}" fill-opacity=".5" font-size="28">0${sg.n} / 06 · ${sg.name}</text>`;
  s += `<rect x="96" y="${H - 72}" width="${W - 192}" height="2" fill="${COL.ink}" fill-opacity=".12"/>`;
  s += `<rect x="96" y="${H - 72}" width="${((W - 192) * (t - sg.start) / (sg.end - sg.start)).toFixed(0)}" height="2" fill="${COL.accent}"/>`;
  s += `<text x="${W - 96}" y="${H - 44}" fill="${COL.ink}" fill-opacity=".42" font-size="30" text-anchor="end">Kotonoha</text>`;
  // 元素：active text tracks → 矢量框 + 推断框 + 标签
  for (const tr of active) {
    const col = COL[tr.cls] || COL.ink;
    const x0 = tr.x0, y0 = tr.y0, w = tr.x1 - tr.x0, h = tr.y1 - tr.y0;
    s += `<g class="element" data-cls="${tr.cls}">`;
    // 可见框（实线）
    s += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="none" stroke="${col}" stroke-width="3" stroke-opacity=".9"/>`;
    // 行内示意：用斜线填充 = 文字行的矢量占位（不复制像素）
    s += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="url(#hatch_${tr.cls})" fill-opacity=".55"/>`;
    s += `<line x1="${x0}" y1="${tr.y1}" x2="${x1Of(tr)}" y2="${tr.y1}" stroke="${col}" stroke-width="2" stroke-dasharray="6 6" stroke-opacity=".7"/>`;
    // 推断框：ubox 扩展（遮挡补全）
    const bu = tr.ubox;
    if (bu[2] - bu[0] > w + 10 || bu[3] - bu[1] > h + 10) {
      s += `<rect x="${bu[0]}" y="${bu[1]}" width="${bu[2] - bu[0]}" height="${bu[3] - bu[1]}" fill="none" stroke="${col}" stroke-width="1.5" stroke-dasharray="10 6" stroke-opacity=".75"/>`;
      s += `<text x="${bu[0]}" y="${bu[1] - 6}" fill="${col}" font-size="16">inferred full extent（跨帧并集，遮挡补全）</text>`;
    }
    s += `<text x="${x0}" y="${y0 - 8}" fill="${COL.ink}" fill-opacity=".85" font-size="18">${tr.cls} · ${tr.tStart.toFixed(1)}–${tr.tEnd.toFixed(1)}s · ~${Math.round(h / 0.85)}px · x${x0}–${tr.x1}</text>`;
    s += '</g>';
  }
  // hatch 定义
  s += `<defs>${['ink', 'accent', 'err'].map((k) => `<pattern id="hatch_${k}" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 12 L12 0" stroke="${COL[k]}" stroke-width="2" stroke-opacity=".35"/></pattern>`).join('')}</defs>`;
  s += '</svg>';
  const f = `vector-seg${sg.n}.svg`;
  fs.writeFileSync(path.join(OUT, 'vectors', f), s);
  console.log('[vector]', f, 't=' + t.toFixed(1), 'active tracks', active.length);
}

function x1Of(tr) { return tr.x1; }
console.log('[vector] timeline.svg →', path.relative(root, path.join(OUT, 'vectors')));
