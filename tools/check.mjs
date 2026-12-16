// check.mjs — 动效 QA（借 motlab check 判据）：同引擎逐点渲染 → 帧差 + pick records
//   node tools/check.mjs [--step 0.25] [--json]
// 报：still（≥1 s 没动）· jump（一帧大跳）· smallText（字号 <26 px）· shortText（<0.5 s）· offscreen（盒子出画）
// 退出码：0 = 无 notes · 2 = 有 notes · 1 = 出错（pageerror / console error）
import { createRequire } from 'node:module';
import { startServer } from './server.mjs';

const argv = process.argv.slice(2);
const arg = (n, def) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : def; };
const STEP = +arg('step', 0.25);
const JSON_OUT = argv.includes('--json');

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
  await page.goto(`${url}/preview.html?mode=export`);
  await page.waitForFunction(() => window.__preview && window.__preview.ready, null, { timeout: 60000 });

  const data = await page.evaluate(async (step) => {
    const P = window.__preview, pick = P.pick;
    const cv = document.getElementById('view');
    const W = cv.width, H = cv.height;
    const sw = 256, sh = Math.max(1, Math.round(256 * H / W));
    const sc = document.createElement('canvas'); sc.width = sw; sc.height = sh;
    const sctx = sc.getContext('2d', { willReadFrequently: true });
    const dur = P.duration;
    const n = Math.max(1, Math.ceil(dur / step));
    const samples = [];
    let prev = null;
    const en0 = pick.en;
    pick.en = true;
    for (let i = 0; i < n; i++) {
      const t = Math.min(i * step, dur - 1e-6);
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
      const recs = (pick.records || []).map((r) => ({ op: r.op, text: r.text || '', key: r.key || '', box: r.box || null, font: r.font || '' }));
      samples.push({ t: +t.toFixed(3), mean, share, recs });
      prev = px;
    }
    pick.en = en0;
    return { dur, W, H, step, samples };
  }, STEP);

  const notes = [];
  const s = data.samples;

  // 1) still —— 连续没动 ≥ still 秒
  for (let i = 1; i < s.length;) {
    if (s[i].share >= RULES.movingShare) { i++; continue; }
    let j = i;
    while (j < s.length && s[j].share < RULES.movingShare) j++;
    const span = (j - i) * data.step;
    if (span >= RULES.still) notes.push({ kind: 'still', t: s[i].t, text: `nothing moves ${span.toFixed(2)} s` });
    i = j;
  }

  // 2) jump —— 一帧里画面大跳（calm 基准 = 前后帧的均值）
  for (let k = 1; k < s.length; k++) {
    const x = s[k];
    const calm = Math.max(0.4, s[k - 1].mean, s[k + 1] ? s[k + 1].mean : 0);
    if (x.share > RULES.jumpShare && x.mean > RULES.jumpMean && x.mean > 5 * calm) {
      notes.push({ kind: 'jump', t: x.t, text: 'the picture jumps in one frame' });
    }
  }

  // 3) text —— 字号过小 / 出现太短 / 盒子出画
  const texts = new Map();
  for (let i = 0; i < s.length; i++) {
    for (const r of s[i].recs) {
      if (r.op !== 'text' || !r.text) continue;
      let e = texts.get(r.key);
      if (!e) texts.set(r.key, e = { text: r.text, first: s[i].t, last: s[i].t, font: r.font, box: r.box });
      e.last = s[i].t;
    }
  }
  for (const [, e] of texts) {
    const m = /(\d+(?:\.\d+)?)px/.exec(e.font || '');
    const px = m ? +m[1] : 0;
    if (px && px < RULES.textPx) notes.push({ kind: 'smallText', t: e.first, text: `font ${px}px: "${e.text.slice(0, 40)}"` });
    if (e.last - e.first + data.step < RULES.shortText) notes.push({ kind: 'shortText', t: e.first, text: `visible ${(e.last - e.first + data.step).toFixed(2)} s: "${e.text.slice(0, 40)}"` });
    if (e.box && (e.box[0] < 0 || e.box[1] < 0 || e.box[2] > data.W || e.box[3] > data.H)) {
      notes.push({ kind: 'offscreen', t: e.first, text: `box outside canvas: "${e.text.slice(0, 40)}"` });
    }
  }

  if (JSON_OUT) {
    console.log(JSON.stringify({ step: data.step, duration: data.dur, samples: s.length, notes }, null, 2));
  } else {
    console.log(`[check] ${s.length} 采样 · step ${data.step}s · ${data.dur}s · text ${texts.size} 条`);
    for (const n of notes) console.log(`[${n.kind}] t=${n.t} ${n.text}`);
    console.log(notes.length ? `[check] ${notes.length} notes` : '[check] OK — 0 notes');
  }
  if (errors.length) throw new Error(errors.join(' | '));
  process.exitCode = notes.length ? 2 : 0;
} finally {
  await browser.close();
  server.close();
}
