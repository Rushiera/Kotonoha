// content-meter.mjs — 内容量级计量（宣传片「内容 ×N」的判据面）。
//   node tools/content-meter.mjs [--step 0.25] [--json out/content-meter.json] [--baseline out/content-meter-v22.json] [--shots]
// 量什么：镜数 / 平均单镜时长 / 文案条数（pick text record 去重 key）/ pack 实例（K.pack 调用次数）/
//         每采样平均 pack 数 · 峰值。口径 = 与 check 同源（同一 preview export 页、同渲染面）。
// --baseline <json>：与基线逐项对照（值 → 值 ×倍数）；--shots：打 shot id 表（id / start–end / len）。
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { startServer, ROOT } from './server.mjs';

const argv = process.argv.slice(2);
const arg = (n, def) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : def; };
const STEP = +arg('step', 0.25);
const OUT = arg('json', '');
const BASELINE = arg('baseline', '');
const SHOTS = argv.includes('--shots');
const PROMO = arg('promo', null);

const { server, url } = await startServer({ port: 5185 });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto(`${url}/preview.html?mode=export${PROMO ? '&promo=' + encodeURIComponent(PROMO) : ''}`);
  await page.waitForFunction(() => window.__preview && window.__preview.ready, null, { timeout: 60000 });

  const data = await page.evaluate(async (step) => {
    const P = window.__preview;
    const shots = P.shots.map((s) => ({ id: s.id, start: s.start, end: s.end }));
    const dur = P.duration;
    const kit = await import('/src/engine/kit.js');
    const K = kit.K;
    let packCalls = 0;
    const packByName = {};
    const origPack = K.pack;
    K.pack = function (name, ...rest) {
      packCalls++;
      packByName[name] = (packByName[name] || 0) + 1;
      return origPack.call(K, name, ...rest);
    };
    const pick = P.pick;
    const en0 = pick.en;
    pick.en = true;
    const texts = new Set();
    const n = Math.max(1, Math.ceil(dur / step));
    let totalPack = 0, maxPack = 0, maxTexts = 0, totalTextRecs = 0;
    for (let i = 0; i < n; i++) {
      const t = Math.min(i * step, dur - 1e-6);
      packCalls = 0;
      P.renderFrame(t);
      totalPack += packCalls;
      if (packCalls > maxPack) maxPack = packCalls;
      let nt = 0;
      for (const r of pick.records) {
        if (r.op === 'text' && r.text) { texts.add(r.key); nt++; }
      }
      totalTextRecs += nt;
      if (nt > maxTexts) maxTexts = nt;
    }
    pick.en = en0;
    K.pack = origPack;
    const lens = shots.map((s) => s.end - s.start);
    return {
      duration: dur,
      shots: shots.length,
      shotList: shots,
      shotLenAvg: +(lens.reduce((a, b) => a + b, 0) / lens.length).toFixed(3),
      timelinePerShot: +(dur / shots.length).toFixed(3),
      shotLenMin: Math.min(...lens),
      shotLenMax: Math.max(...lens),
      textKeys: texts.size,
      textRecsPerSample: Math.round(totalTextRecs / n),
      textRecsMax: maxTexts,
      packCallsTotal: totalPack,
      packCallsPerSample: +(totalPack / n).toFixed(2),
      packCallsMax: maxPack,
      packDistinct: Object.keys(packByName).length,
      packByNameTop: Object.entries(packByName).sort((a, b) => b[1] - a[1]).slice(0, 12),
    };
  }, STEP);

  let segs = 0;
  try { segs = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/segments.json'), 'utf8')).length; } catch { /* 无段表 */ }
  const out = { step: STEP, segments: segs, ...data };
  if (OUT) {
    const p = path.isAbsolute(OUT) ? OUT : path.join(ROOT, OUT);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, JSON.stringify(out, null, 2));
    console.log(`[content-meter] ${out.shots} 镜 · ${out.duration}s · step ${out.step} · textKeys ${out.textKeys} (recs/sample ${out.textRecsPerSample} · max ${out.textRecsMax}) · packCalls ${out.packCallsTotal} (${out.packCallsPerSample}/sample · max ${out.packCallsMax} · distinct ${out.packDistinct}) → ${path.relative(ROOT, p)}`);
  } else {
    console.log(JSON.stringify(out, null, 2));
  }

  // --baseline：逐项对照（值 → 值 ×倍数）
  if (BASELINE) {
    const bp = path.isAbsolute(BASELINE) ? BASELINE : path.join(ROOT, BASELINE);
    const base = JSON.parse(fs.readFileSync(bp, 'utf8'));
    const keys = ['shots', 'shotLenAvg', 'timelinePerShot', 'textKeys', 'textRecsPerSample', 'textRecsMax', 'packCallsTotal', 'packCallsPerSample', 'packCallsMax', 'packDistinct'];
    console.log(`\n[content-meter] vs 基线 ${path.relative(ROOT, bp)}`);
    for (const k of keys) {
      if (base[k] == null) continue;
      const b = +base[k], c = +out[k];
      const x = b ? `×${(c / b).toFixed(2)}` : '—';
      console.log(`  ${k.padEnd(20)} ${String(base[k]).padStart(7)} → ${String(out[k]).padStart(7)}  ${x}`);
    }
  }
  // --shots：shot id 表
  if (SHOTS) {
    console.log(`\n[content-meter] shots ${out.shotList.length}`);
    for (const s of out.shotList) console.log(`  ${s.id.padEnd(18)} ${s.start.toFixed(2)}–${s.end.toFixed(2)}  (${(s.end - s.start).toFixed(2)} s)`);
  }
} finally {
  await browser.close();
  server.close();
}
