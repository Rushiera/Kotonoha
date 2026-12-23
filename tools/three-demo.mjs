// tools/three-demo.mjs — 「同一效果 2D vs 3D」对比样片：出 mp4 + sheet
//   node tools/three-demo.mjs
// 走与 export.mjs 同一条链（无头 Chrome → toDataURL → image2pipe → ffmpeg）：
//   out/three-demo.mp4（6 段 × 1.2 s · 硬切 · 1080p30）
//   out/three-demo-sheet.png（2 列 × 3 行：同行左=2D pack / 右=three.js 3D）
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { startServer, ROOT } from './server.mjs';

const req = createRequire(import.meta.url);
const { chromium } = req('playwright-core');
const FFMPEG = req('ffmpeg-static');
const FFPROBE = req('ffprobe-static').path;

const OUT = path.join(ROOT, 'out', 'three-demo.mp4');
const SHEET = path.join(ROOT, 'out', 'three-demo-sheet.png');
fs.mkdirSync(path.join(ROOT, 'out'), { recursive: true });

const { server, url } = await startServer({ port: 5180 });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
let failed = null;
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => { failed = failed ?? e; console.error('[pageerror]', e.message); });
  page.on('console', (m) => { if (m.type() === 'error') console.error('[page]', m.text()); });
  await page.goto(`${url}/tools/three-demo.html`);
  await page.waitForFunction(() => window.__demo && window.__demo.ready, null, { timeout: 60000 });
  const { duration, fps, shots, W, H } = await page.evaluate(() => ({
    duration: window.__demo.duration, fps: window.__demo.fps,
    shots: window.__demo.shots, W: window.__demo.W, H: window.__demo.H,
  }));

  const grab = async (t) => {
    const dataUrl = await page.evaluate((tt) => { window.__demo.renderFrame(tt); return window.__demo.toDataURL(); }, t);
    return Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
  };

  // 1) 对比 sheet：每段中点各取 1 帧 → 2 列 × 3 行
  {
    const times = shots.map((s) => +(s.start + (s.end - s.start) * 0.55).toFixed(4));
    const args = ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-framerate', '1', '-i', '-',
      '-vf', 'tile=2x3:padding=6:color=0x303030', '-frames:v', '1', SHEET];
    const ff = spawn(FFMPEG, args, { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = once(ff, 'exit');
    for (const t of times) { const buf = await grab(t); if (!ff.stdin.write(buf)) await once(ff.stdin, 'drain'); }
    ff.stdin.end();
    const [code] = await done;
    if (code !== 0) throw new Error('sheet ffmpeg exit ' + code);
    console.log(`[three-demo] sheet ${times.length} 格 → ${path.relative(ROOT, SHEET)} (${(fs.statSync(SHEET).size / 1024).toFixed(1)} KB)`);
  }

  // 2) mp4：全片逐帧
  {
    const frames = Math.round(duration * fps);
    const args = ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(fps), '-i', '-',
      '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT];
    const ff = spawn(FFMPEG, args, { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = once(ff, 'exit');
    const t0 = Date.now();
    for (let i = 0; i < frames; i++) {
      const buf = await grab(i / fps);
      if (!ff.stdin.write(buf)) await once(ff.stdin, 'drain');
    }
    ff.stdin.end();
    const [code] = await done;
    if (code !== 0) throw new Error('mp4 ffmpeg exit ' + code);
    const ms = Date.now() - t0;
    const pr = spawnSync(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration,size:stream=codec_name,width,height,r_frame_rate,nb_frames', '-of', 'json', OUT], { encoding: 'utf8' });
    const meta = JSON.parse(pr.stdout);
    console.log(`[three-demo] mp4 ${frames} 帧 · ${ms} ms (${(ms / frames).toFixed(1)} ms/帧) → ${path.relative(ROOT, OUT)}`);
    console.log('ffprobe ' + JSON.stringify(meta));
  }
  if (failed) throw failed;
} finally {
  await browser.close();
  server.close();
}
