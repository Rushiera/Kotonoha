// pick-shot.mjs — screenshot the preview with hover + click selection (pick registry demo).
//   node tools/pick-shot.mjs
import { chromium } from 'playwright-core';
import { startServer } from '../export/server.mjs';

const port = 5182;
const { server, url } = await startServer({ port });
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--ignore-gpu-blocklist', '--use-angle=d3d11'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto(`${url}/?t=120`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__pick && window.__preview, null, { timeout: 90000 });
await page.waitForTimeout(1200);

// pick a text record whose box is comfortably inside the frame
const target = await page.evaluate(() => {
  const p = window.__pick;
  const recs = p.records.filter((r) => r.op === 'text' && r.text.length >= 4 && r.box[2] - r.box[0] > 30);
  const r = recs[recs.length - 1];
  const cv = document.getElementById('view').getBoundingClientRect();
  return { cx: cv.left + ((r.box[0] + r.box[2]) / 2) / 1920 * cv.width, cy: cv.top + ((r.box[1] + r.box[3]) / 2) / 1080 * cv.height, text: r.text, box: r.box };
});
await page.mouse.move(target.cx, target.cy);
await page.waitForTimeout(200);
await page.screenshot({ path: 'D:/Mau/WorkSpace/Kotonoha/work/sheets/pick-demo-hover.png' });
await page.mouse.click(target.cx, target.cy);
await page.waitForTimeout(200);
await page.screenshot({ path: 'D:/Mau/WorkSpace/Kotonoha/work/sheets/pick-demo-click.png', fullPage: true });
console.log('target:', JSON.stringify(target));
console.log('panel:', await page.evaluate(() => document.getElementById('ui').lastElementChild.textContent));
console.log('thumb:', await page.evaluate(() => { const c = document.querySelector('#ui canvas'); return c ? [c.width, c.height] : null; }));
await browser.close();
server.close();
