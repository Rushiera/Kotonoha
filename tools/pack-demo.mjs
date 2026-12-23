// tools/pack-demo.mjs — 学科印象 pack 画廊（实测 + 一览 sheet）
//   node tools/pack-demo.mjs
// 每个 pack 三项实测：
//   ① 同 t 复跑两次像素一致（帧 = t 纯函数）  ② 换 t 变帧（有动）  ③ 出 6×6 一览 sheet
// 产物：out/packs-sheet.png（34 格 · t=1.3 · scale 480×270 / 格）
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { startServer, ROOT } from './server.mjs';

const req = createRequire(import.meta.url);
const { chromium } = req('playwright-core');
const FFMPEG = req('ffmpeg-static');

const SHEET = path.join(ROOT, 'out', 'packs-sheet.png');
fs.mkdirSync(path.join(ROOT, 'out'), { recursive: true });

const { server, url } = await startServer({ port: 5180 });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => { errors.push(e.message); console.error('[pageerror]', e.message); });
  page.on('console', (m) => { if (m.type() === 'error') { errors.push(m.text()); console.error('[page]', m.text()); } });
  await page.goto(`${url}/tools/pack-demo.html`);
  await page.waitForFunction(() => window.__packdemo && window.__packdemo.ready, null, { timeout: 60000 });
  const { names, all } = await page.evaluate(() => ({ names: window.__packdemo.names, all: window.__packdemo.all }));

  const grab = (name, t, label) =>
    page.evaluate(([n, tt, lb]) => {
      window.__packdemo.render(n, tt, lb);
      return window.__packdemo.toDataURL();
    }, [name, t, label]);

  const TIMES = [2.9, 2.1, 3.7, 4.5];
  let det = 0, mot = 0, tvis = 0;
  const detMiss = [], motMiss = [], tmiss = [];
  const TILE_MIN = 0.002;   // tile 框内非底色像素占比下限（150×110 框）
  const tiles = [];
  for (const name of names) {
    const a = await grab(name, 2.9, false);
    const b = await grab(name, 2.9, false);
    if (a === b) det++; else detMiss.push(name);
    let moved = false;
    for (const tt of TIMES.slice(1)) {
      if ((await grab(name, tt, false)) !== a) { moved = true; break; }
    }
    if (moved) mot++; else motMiss.push(name);
    const cov = await page.evaluate(([n, tt]) => window.__packdemo.tileCoverage(n, tt), [name, 2.9]);
    if (cov >= TILE_MIN) tvis++; else tmiss.push(`${name}(${cov})`);
    tiles.push(await grab(name, 2.9, true));
  }

  // 6×6 网格 → 补空格到 36
  const TILE_N = 36;
  while (tiles.length < TILE_N) tiles.push(await page.evaluate(() => window.__packdemo.blank()));

  const args = ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-framerate', '1', '-i', '-',
    '-vf', `scale=480:270,tile=6x6:padding=6:color=0x303030`, '-frames:v', '1', SHEET];
  const ff = spawn(FFMPEG, args, { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = once(ff, 'exit');
  for (const dataUrl of tiles) {
    const buf = Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
    if (!ff.stdin.write(buf)) await once(ff.stdin, 'drain');
  }
  ff.stdin.end();
  const [code] = await done;
  if (code !== 0) throw new Error('sheet ffmpeg exit ' + code);

  const n = names.length;
  console.log(`[pack-demo] 总数 ${all} · 本次 ${n} · 确定性 ${det}/${n} · 变帧 ${mot}/${n} · tile 可见 ${tvis}/${n} · sheet ${(fs.statSync(SHEET).size / 1024).toFixed(1)} KB → out/packs-sheet.png`);
  if (detMiss.length) console.log(`[pack-demo] 确定性失败: ${detMiss.join(', ')}`);
  if (motMiss.length) console.log(`[pack-demo] 变帧失败: ${motMiss.join(', ')}`);
  if (tmiss.length) console.log(`[pack-demo] tile 空/过淡（<${TILE_MIN}）: ${tmiss.join(', ')}`);
  if (det !== n || mot !== n || tmiss.length || errors.length) process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
