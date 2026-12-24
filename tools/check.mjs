// check.mjs — 动效 QA（借 motlab check 判据）：同引擎逐点渲染 → 帧差 + pick records
//   node tools/check.mjs [--step 0.25] [--json] [--from s] [--to s] [--shot <id>] [--phase s] [--explain]
// 报：still（≥1 s 没动）· jump（意外大跳）· cut（硬切点的大跳 · 单列，不算 notes）· smallText · shortText · offscreen
// 退出码：0 = 无 notes · 2 = 有 notes · 1 = 出错（pageerror / console error）
// cut-aware：镜与镜的硬切边界（后镜 fadeIn=0）处的跳变归 [cut] 单列（设计如此，不算 notes）；
//     叠化（后镜 fadeIn>0）/ 非边界的跳变仍是 [jump]。
// grain 提示：加了 K.bg.grain 的镜 still 恒过（grain 每帧换像素）→ 输出末尾列出 grain 镜。
// --from/--to 局部窗 · --shot <id> 单镜（覆盖 from/to）· --phase 采样错相（已知 0.25 相位盲区）· --explain 每条 note 打 ±3 采样表。
import { createRequire } from 'node:module';
import { startServer } from './server.mjs';

const argv = process.argv.slice(2);
const arg = (n, def) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : def; };
const has = (n) => argv.includes('--' + n);
const STEP = +arg('step', 0.25);
const JSON_OUT = has('json');
const EXPLAIN = has('explain');
const FROM = arg('from', null) != null ? +arg('from') : null;
const TO = arg('to', null) != null ? +arg('to') : null;
const SHOT = arg('shot', null);
const PHASE = +arg('phase', 0);
const PROMO = arg('promo', null);

const RULES = {
  still: 1,             // 多少秒不动才值得说
  movingShare: 0.0005,  // 256 宽缩图上，像素变化占比超过它 = 在动
  jumpShare: 0.12,      // 一帧里画面变化占比
  jumpMean: 6,          // 平均像素差
  textPx: 26,           // 1080p 最小字号
  shortText: 0.5,       // 文字最短可见秒数
};

const req = createRequire(import.meta.url);
const { chromium } = req('playwright-core');

const { server, url } = await startServer({ port: 5181 });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`${url}/preview.html?mode=export${PROMO ? '&promo=' + encodeURIComponent(PROMO) : ''}`);
  await page.waitForFunction(() => window.__preview && window.__preview.ready, null, { timeout: 60000 });

  const data = await page.evaluate(async ({ step, from, to, shotId, phase }) => {
    const P = window.__preview, pick = P.pick;
    const cv = document.getElementById('view');
    const W = cv.width, H = cv.height;
    const sw = 256, sh = Math.max(1, Math.round(256 * H / W));
    const sc = document.createElement('canvas'); sc.width = sw; sc.height = sh;
    const sctx = sc.getContext('2d', { willReadFrequently: true });
    const dur = P.duration;
    const shots = P.shots;
    const shotAtT = (t) => {
      let cur = null;
      for (const s of shots) if (t >= s.start && t < s.end) { if (!cur || s.start >= cur.start) cur = s; }
      return cur;
    };
    let T0 = from != null ? from : 0;
    let T1 = to != null ? to : dur;
    if (shotId) {
      const sh2 = shots.find((s) => s.id === shotId);
      if (!sh2) throw new Error(`shot not found: ${shotId}`);
      T0 = sh2.start; T1 = sh2.end;
    }
    T1 = Math.min(T1, dur);
    if (!(T1 > T0)) throw new Error(`empty range: ${T0}..${T1}`);

    // grain 检测：包 K.bg.grain → 记哪些 shot 调过它（grain 镜 still 恒过）
    const kit = await import('/src/engine/kit.js');
    const K = kit.K;
    const grainShots = new Set();
    const origGrain = K.bg.grain;
    let curShot = null;
    K.bg.grain = function (...a) { if (curShot) grainShots.add(curShot); return origGrain.apply(this, a); };

    const n = Math.max(1, Math.ceil((T1 - T0 - phase) / step));
    const samples = [];
    let prev = null;
    const en0 = pick.en;
    pick.en = true;
    try {
      for (let i = 0; i < n; i++) {
        let t = T0 + phase + i * step;
        if (t > T1 - 1e-6) t = T1 - 1e-6;
        const sh2 = shotAtT(t);
        curShot = sh2 ? sh2.id : null;
        P.renderFrame(t);
        sctx.drawImage(cv, 0, 0, sw, sh);
        const px = sctx.getImageData(0, 0, sw, sh).data;
        let mean = 0, share = 0;
        if (prev) {
          for (let k = 0; k < px.length; k += 4) {
            const d = Math.max(Math.abs(px[k] - prev[k]), Math.abs(px[k + 1] - prev[k + 1]), Math.abs(px[k + 2] - prev[k + 2]));
            mean += d; if (d > 4) share++;
          }
          mean /= sw * sh; share /= sw * sh;
        }
        const recs = (pick.records || []).map((r) => ({ op: r.op, text: r.text || '', key: r.key || '', box: r.box || null, font: r.font || '', shot: r.shot || '' }));
        samples.push({ t: +t.toFixed(3), shot: curShot, mean, share, recs });
        prev = px;
      }
    } finally {
      K.bg.grain = origGrain;
      pick.en = en0;
    }
    return { dur, W, H, step, samples, shots, grainShots: [...grainShots], range: [T0, T1] };
  }, { step: STEP, from: FROM, to: TO, shotId: SHOT, phase: PHASE });

  const notes = [];
  const cuts = [];
  const s = data.samples;
  const shotAt = (t) => {
    let cur = null;
    for (const sh of data.shots) if (t >= sh.start && t < sh.end) { if (!cur || sh.start >= cur.start) cur = sh; }
    return cur;
  };
  const idxByT = new Map(s.map((x, i) => [x.t, i]));

  // 1) still —— 连续没动 ≥ still 秒
  for (let i = 1; i < s.length;) {
    if (s[i].share >= RULES.movingShare) { i++; continue; }
    let j = i;
    while (j < s.length && s[j].share < RULES.movingShare) j++;
    const span = (j - i) * data.step;
    if (span >= RULES.still) {
      const sh = shotAt(s[i].t);
      notes.push({ kind: 'still', t: s[i].t, shot: sh ? sh.id : '', span: +span.toFixed(2), text: `nothing moves ${span.toFixed(2)} s` });
    }
    i = j;
  }

  // 2) jump —— 一帧里画面大跳（calm 基准 = 前后帧的均值）；硬切边界处单列 [cut]
  for (let k = 1; k < s.length; k++) {
    const x = s[k];
    const calm = Math.max(0.4, s[k - 1].mean, s[k + 1] ? s[k + 1].mean : 0);
    if (x.share > RULES.jumpShare && x.mean > RULES.jumpMean && x.mean > 5 * calm) {
      const pv = shotAt(s[k - 1].t), cu = shotAt(x.t);
      const crossed = pv && cu && pv.id !== cu.id;
      const soft = crossed && ((cu.fadeIn > 0) || (pv.fadeOut > 0));   // 叠化 / fade 不是硬切
      const rec = { t: x.t, shot: cu ? cu.id : (x.shot || ''), mean: +x.mean.toFixed(2), share: +x.share.toFixed(3), calm: +calm.toFixed(2) };
      if (crossed && !soft) {
        cuts.push({ kind: 'cut', ...rec, from: pv.id, text: `hard cut ${pv.id} → ${cu.id} · mean ${rec.mean} share ${rec.share} calm ${rec.calm}` });
      } else {
        notes.push({ kind: 'jump', ...rec, text: `the picture jumps in one frame · mean ${rec.mean} share ${rec.share} calm ${rec.calm}` });
      }
    }
  }

  // 3) text —— 字号过小 / 出现太短 / 盒子出画
  const texts = new Map();
  for (let i = 0; i < s.length; i++) {
    for (const r of s[i].recs) {
      if (r.op !== 'text' || !r.text) continue;
      let e = texts.get(r.key);
      if (!e) texts.set(r.key, e = { text: r.text, first: s[i].t, last: s[i].t, font: r.font, box: r.box, shot: r.shot || s[i].shot || '' });
      e.last = s[i].t;
    }
  }
  for (const [, e] of texts) {
    const m = /(\d+(?:\.\d+)?)px/.exec(e.font || '');
    const px = m ? +m[1] : 0;
    if (px && px < RULES.textPx) notes.push({ kind: 'smallText', t: e.first, shot: e.shot, text: `font ${px}px: "${e.text.slice(0, 40)}"` });
    if (e.last - e.first + data.step < RULES.shortText) notes.push({ kind: 'shortText', t: e.first, shot: e.shot, text: `visible ${(e.last - e.first + data.step).toFixed(2)} s: "${e.text.slice(0, 40)}"` });
    if (e.box && (e.box[0] < 0 || e.box[1] < 0 || e.box[2] > data.W || e.box[3] > data.H)) {
      notes.push({ kind: 'offscreen', t: e.first, shot: e.shot, text: `box outside canvas [${e.box.map((x) => Math.round(x)).join(',')}]: "${e.text.slice(0, 40)}"` });
    }
  }

  const fmt = (n) => {
    const sh = n.shot ? ` shot=${n.shot}` : '';
    if (n.kind === 'cut') return `[cut] t=${n.t}${sh} ${n.text}`;
    if (n.kind === 'still') return `[still] t=${n.t}${sh} span=${n.span}s`;
    if (n.kind === 'jump') return `[jump] t=${n.t}${sh} mean ${n.mean} share ${n.share} calm ${n.calm}`;
    return `[${n.kind}] t=${n.t}${sh} ${n.text}`;
  };
  const explain = (n) => {
    const i0 = idxByT.has(n.t) ? idxByT.get(n.t) : s.findIndex((x) => Math.abs(x.t - n.t) < data.step / 2);
    if (i0 < 0) return;
    const lo = Math.max(0, i0 - 3), hi = Math.min(s.length - 1, i0 + 3);
    console.log(`  explain ${n.kind} t=${n.t} (±3 采样):`);
    for (let i = lo; i <= hi; i++) {
      const x = s[i];
      console.log(`    t=${String(x.t).padEnd(8)} mean ${x.mean.toFixed(2).padStart(6)}  share ${x.share.toFixed(3)}  shot=${x.shot || '-'}`);
    }
  };

  if (JSON_OUT) {
    console.log(JSON.stringify({
      step: data.step, duration: data.dur, range: data.range, samples: s.length,
      notes, cuts, grainShots: data.grainShots,
    }, null, 2));
  } else {
    console.log(`[check] ${s.length} 采样 · step ${data.step}s · 范围 ${data.range[0]}–${data.range[1]}s · text ${texts.size} 条`);
    for (const n of notes) { console.log(fmt(n)); if (EXPLAIN) explain(n); }
    for (const c of cuts) { console.log(fmt(c)); if (EXPLAIN) explain(c); }
    if (data.grainShots.length) console.log(`[check] grain 镜 ${data.grainShots.length}（still 恒过）：${data.grainShots.join(' ')}`);
    console.log(notes.length ? `[check] ${notes.length} notes` : `[check] OK — 0 notes${cuts.length ? ` · ${cuts.length} cuts` : ''}`);
  }
  if (errors.length) throw new Error(errors.join(' | '));
  process.exitCode = notes.length ? 2 : 0;
} finally {
  await browser.close();
  server.close();
}
