// Kotonoha 导出器：无头 Chrome 逐帧 → PNG（toDataURL）→ ffmpeg → mp4 / contact sheet。
//   node tools/export.mjs --out out/m2.mp4
//   node tools/export.mjs --out out/m2.mp4 --from 0 --to 5      （按秒区间导出；缺省全片）
//   node tools/export.mjs --out out/m3.mp4 --audio <wav>        （音轨混流；也可写 config.audio {file,start}）
//   node tools/export.mjs --sheet out/m2-sheet.png --times 0,0.5,1,1.6,2.5,4.9 [--cols 3]
//   node tools/export.mjs --sheet out/qa.png --from 0 --to 5 --step 1
//   node tools/export.mjs --sheet out/by-shot.png --by-shot [--cols 8]   （每镜取中点一格；可配 --from/--to 限窗）
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { startServer, ROOT } from './server.mjs';

const REG = JSON.parse(fs.readFileSync(path.join(ROOT, 'promos.json'), 'utf8'));
const argv = process.argv.slice(2);
const arg = (name, def) => {
  const i = argv.indexOf('--' + name);
  return i >= 0 ? argv[i + 1] : def;
};
const PROMO = (REG.promos || []).find((p) => p.id === arg('promo', REG.default)) || (REG.promos || [])[0];
if (!PROMO) throw new Error('no promo in promos.json');
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, PROMO.config), 'utf8'));

const SHEET = arg('sheet', null);
const W = +arg('width', cfg.canvas.width);
const H = +arg('height', cfg.canvas.height);
const FPS = +arg('fps', cfg.canvas.fps);
const OUT = path.resolve(ROOT, SHEET || arg('out', 'out/m2.mp4'));
if (W % 2 || H % 2) throw new Error('width/height must be even (yuv420p)');

const req = createRequire(import.meta.url);
const { chromium } = req('playwright-core');
const FFMPEG = req('ffmpeg-static');

fs.mkdirSync(path.dirname(OUT), { recursive: true });

const { server, url } = await startServer({ port: 5180 });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
let failed = null;

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => {
    failed = e;
    console.error('[pageerror]', e.message);
  });
  page.on('console', (m) => {
    if (m.type() === 'error') {
      failed = failed ?? new Error(m.text());
      console.error('[page]', m.text());
    }
  });
  await page.goto(`${url}/preview.html?mode=export&w=${W}&h=${H}&promo=${encodeURIComponent(PROMO.id)}`);
  await page.waitForFunction(() => window.__preview && window.__preview.ready, null, { timeout: 60000 });
  const duration = await page.evaluate(() => window.__preview.duration);
  const T0 = +arg('from', 0);
  const T1 = arg('to') ? +arg('to') : duration;

  // 可选音轨：config.audio {file, start?} 或 --audio <path> / --audio-start <sec>
  // --no-audio：段导出（export-par 分段并行 / 增量）只出视频——音轨全片最后只混一次
  const NO_AUDIO = argv.includes('--no-audio');
  const AUDIO = NO_AUDIO ? null : arg('audio', cfg.audio?.file ?? null);
  const AUDIO_START = +(arg('audio-start', cfg.audio?.start ?? 0));
  if (AUDIO && !fs.existsSync(path.resolve(ROOT, AUDIO))) throw new Error(`audio not found: ${AUDIO}`);

  // pick-overrides.json（可选）：有则导出时应用（key = call-site，跨帧稳定）
  const OV_PATH = arg('overrides', 'pick-overrides.json');
  const ovFile = path.resolve(ROOT, OV_PATH);
  let ovCount = 0;
  if (fs.existsSync(ovFile)) {
    const ov = JSON.parse(fs.readFileSync(ovFile, 'utf8'));
    ovCount = await page.evaluate((o) => window.__preview.setOverrides(o), ov);
    console.log(`[export] overrides: ${ovCount} 条 ← ${OV_PATH}`);
  }

  const grab = async (t) => {
    const dataUrl = await page.evaluate((tt) => {
      window.__preview.renderFrame(tt);
      return window.__preview.toDataURL();
    }, t);
    return Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
  };

  let times = null;
  let frames;
  let ffArgs;
  if (SHEET) {
    if (arg('times')) times = arg('times').split(',').map(Number);
    else if (argv.includes('--by-shot')) {
      // 每镜中点一格（读出口页的 shot 清单；--from/--to 限窗）
      const shots = await page.evaluate(() => window.__preview.shots);
      const f0 = +arg('from', 0), f1 = +arg('to', duration);
      times = shots.filter((s) => s.end > f0 && s.start < f1).map((s) => +(((Math.max(s.start, f0) + Math.min(s.end, f1)) / 2)).toFixed(3));
    }
    else {
      times = [];
      for (let t = +arg('from', 0); t <= +arg('to', duration) + 1e-6; t += +arg('step', 1)) times.push(+t.toFixed(4));
    }
    const cols = +arg('cols', 3);
    const rows = Math.ceil(times.length / cols);
    frames = times.length;
    ffArgs = ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-framerate', '1', '-i', '-',
      '-vf', `tile=${cols}x${rows}:padding=6:color=0x303030`, '-frames:v', '1', OUT];
  } else {
    frames = Math.round((T1 - T0) * FPS);
    // 音频寻址 = audio.start + 片内起点 T0（--from 段导出从 T0 处的音开始，不从 audio.start 重头）
    const audioArgs = AUDIO
      ? ['-ss', String(+(AUDIO_START + T0).toFixed(3)), '-i', path.resolve(ROOT, AUDIO), '-c:a', 'aac', '-b:a', '192k', '-t', String(+(T1 - T0).toFixed(3))]
      : [];
    ffArgs = ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(FPS), '-i', '-',
      ...audioArgs,
      '-c:v', cfg.export.codec, '-crf', String(cfg.export.crf), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT];
    if (AUDIO) console.log(`[export] audio: ${AUDIO} (file offset ${+(AUDIO_START + T0).toFixed(3)}s)`);
  }

  const ff = spawn(FFMPEG, ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] });
  const ffDone = once(ff, 'exit');
  ff.stdin.on('error', (e) => { failed = e; });

  const t0 = Date.now();
  for (let i = 0; i < frames; i++) {
    const t = SHEET ? times[i] : T0 + i / FPS;
    const buf = await grab(t);
    if (!ff.stdin.write(buf)) await once(ff.stdin, 'drain');
    if (!SHEET && (i % 30 === 29 || i === frames - 1)) process.stdout.write(`\r[export] ${i + 1}/${frames}`);
  }
  if (!SHEET) process.stdout.write('\n');
  ff.stdin.end();
  const [code] = await ffDone;
  if (code !== 0) throw new Error(`ffmpeg exit ${code}`);
  if (failed) throw failed;
  const what = SHEET ? `sheet ${frames} 格` : `${W}x${H}@${FPS} · ${frames} 帧`;
  console.log(`[export] ${what} · ${Date.now() - t0} ms → ${path.relative(ROOT, OUT)} (${(fs.statSync(OUT).size / 1024).toFixed(1)} KB)`);
} finally {
  await browser.close();
  server.close();
}
