// pick-selftest.mjs — headless check of the automatic pick registry.
//   node tools/pick-selftest.mjs
// Loads the preview at ?t=120, asserts records exist, hit() returns the record under a point,
// and a Pick.overrides entry shifts that record on the next render.
import { chromium } from 'playwright-core';
import { startServer } from '../export/server.mjs';

const port = 5181;
const { server, url } = await startServer({ port });
const args = ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=d3d11', '--force_high_performance_gpu'];
let browser;
for (const channel of ['chrome', 'msedge', undefined]) {
  try { browser = await chromium.launch({ channel, headless: true, args }); break; } catch { /* next */ }
}
if (!browser) throw new Error('no browser');

const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

await page.goto(`${url}/?t=120`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__pick && window.__preview && window.__preview.engine, null, { timeout: 90000 });
await page.waitForTimeout(1500);

const info = await page.evaluate(() => {
  const p = window.__pick;
  return {
    n: p.records.length,
    sample: p.records.slice(-6).map((r) => ({ op: r.op, text: r.text.slice(0, 30), box: r.box.map(Math.round), shot: r.shot, key: r.key.slice(-24) })),
  };
});
console.log('records:', info.n);
console.log('sample:', JSON.stringify(info.sample));

const res = await page.evaluate(() => {
  const p = window.__pick;
  const recs = p.records.filter((r) => r.op === 'text' && r.text.length > 2);
  if (!recs.length) return { ok: false, why: 'no text record' };
  const r = recs[recs.length - 1];
  const cx = (r.box[0] + r.box[2]) / 2, cy = (r.box[1] + r.box[3]) / 2;
  const h = p.hit(cx, cy);
  const stack = (r.e && r.e.stack || '').split('\n').slice(0, 8);
  return { ok: !!h, same: h && h.key === r.key, hitOp: h && h.op, hitText: h && h.text.slice(0, 30), box: r.box.map(Math.round), key: r.key, stack };
});
console.log('hit test:', JSON.stringify(res));

const ov = await page.evaluate(() => {
  const p = window.__pick, e = window.__preview.engine;
  const recs = p.records.filter((r) => r.op === 'text' && r.text.length > 2);
  if (!recs.length) return { ok: false };
  const r = recs[recs.length - 1];
  const before = [...r.box];
  p.setOverride(r.key, 12, 0);
  e.renderFrame(p.t);
  const after = p.records.find((x) => x.key === r.key);
  const d = after ? Math.round(after.box[0] - before[0]) : null;
  p.clearOverride(r.key);
  return { ok: d === 12, before: before.map(Math.round), after: after && after.box.map(Math.round), dx: d };
});
console.log('override test:', JSON.stringify(ov));

console.log('errors:', errors.slice(0, 5));
await browser.close();
server.close();
