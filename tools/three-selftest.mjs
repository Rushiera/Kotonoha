// tools/three-selftest.mjs — 3D 层自测（无头 Chrome 跑 tools/three-selftest.html）
//   node tools/three-selftest.mjs
// 判据：三项全绿 → exit 0；否则 exit 1（逐条打印 fail）。
// 产物：out/three-selftest-<name>.png（证明帧，可目视）。
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { startServer, ROOT } from './server.mjs';

const req = createRequire(import.meta.url);
const { chromium } = req('playwright-core');

const { server, url } = await startServer({ port: 5180 });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
let failed = null;
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => { failed = failed ?? e; console.error('[pageerror]', e.message); });
  page.on('console', (m) => { if (m.type() === 'error') console.error('[page]', m.text()); });
  await page.goto(`${url}/tools/three-selftest.html`);
  await page.waitForFunction(() => window.__selftest, null, { timeout: 120000 });
  const r = await page.evaluate(() => window.__selftest);

  fs.mkdirSync(path.join(ROOT, 'out'), { recursive: true });
  for (const [name, dataUrl] of Object.entries(r.shots || {})) {
    const buf = Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
    fs.writeFileSync(path.join(ROOT, 'out', `three-selftest-${name}.png`), buf);
  }
  for (const t of r.results) console.log(`${t.ok ? 'PASS' : 'FAIL'}  ${t.name}  ${t.detail}`);
  console.log(`[three-selftest] ${r.passCount}/${r.total} PASS · three r${r.revision} · webgl2 ${r.webgl2}`);
  if (failed) throw failed;
  if (!r.pass) process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
