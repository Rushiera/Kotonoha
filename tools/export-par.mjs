// tools/export-par.mjs — 分段并行 + 增量导出（design-shape.md §2.5 定案 v2 第一件）。
//   node tools/export-par.mjs --out out/selftalk.mp4 [--jobs 4] [--force] [--even]
// 段 = assets/data/segments.json（缺省 / --even 按 jobs 按帧等分）；段产物按「段范围 + 段依赖源码哈希」缓存。
// 流程：读出口页（duration / shots）→ 逐段判缓存 → 脏段并行跑 export.mjs --no-audio
//       → ffmpeg concat -c copy → 全片音轨只混一次（audio.start 偏移）。
// 判据：concat 帧数 == round(duration×fps)；改哪个段的场景源只有那段重渲（其余命中）。
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { startServer, ROOT } from './server.mjs';

const argv = process.argv.slice(2);
const has = (n) => argv.includes(`--${n}`);
const arg = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && i + 1 < argv.length ? argv[i + 1] : d; };

const OUT = path.resolve(ROOT, arg('out', 'out/selftalk.mp4'));
const JOBS = Math.max(1, +arg('jobs', 4));
const FORCE = has('force');
const REG = JSON.parse(fs.readFileSync(path.join(ROOT, 'promos.json'), 'utf8'));
const PROMO = (REG.promos || []).find((p) => p.id === arg('promo', REG.default)) || (REG.promos || [])[0];
if (!PROMO) throw new Error('no promo in promos.json');
const IS_DEFAULT_PROMO = PROMO.id === (REG.default || 'kotonoha');
const CACHE = path.resolve(ROOT, arg('cache', IS_DEFAULT_PROMO ? 'out/.segcache' : `out/.segcache-${PROMO.id}`));

// --log <path>：console.log 同步落盘（proc-start 后台跑时看进度 / 留证据）
const LOG = arg('log', null);
if (LOG) {
  const lp = path.resolve(ROOT, LOG);
  fs.mkdirSync(path.dirname(lp), { recursive: true });
  fs.writeFileSync(lp, '');
  const orig = console.log;
  console.log = (...a) => { fs.appendFileSync(lp, a.join(' ') + '\n'); orig(...a); };
}
// 失败必须可见：未捕获异常 / 拒绝也进 log（否则 proc-start 后台跑只留 BlankError）
for (const [ev, f] of [['uncaughtException', (e) => e], ['unhandledRejection', (e) => e]]) {
  process.on(ev, (e) => { console.log(`[par][FATAL] ${e && e.stack ? e.stack : e}`); process.exit(1); });
}
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, PROMO.config), 'utf8'));
const FPS = cfg.canvas.fps;

const req = createRequire(import.meta.url);
const { chromium } = req('playwright-core');
const FFMPEG = req('ffmpeg-static');
const FFPROBE = req('ffprobe-static').path;

const sha = (b) => crypto.createHash('sha1').update(b).digest('hex');
const rel = (p) => path.relative(ROOT, p).replace(/\\/g, '/');

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'node_modules' && e.name !== '.git') walk(p, out); }
    else out.push(p);
  }
  return out;
}
function ffprobeJson(file) {
  const r = spawnSync(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,duration', '-of', 'json', file], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`ffprobe exit ${r.status}: ${(r.stderr || '').trim()}`);
  return JSON.parse(r.stdout);
}

// ── 1. 读出口页：duration + shots（判段边界与「段 → 源文件」归属） ──
console.log(`[par] 读页 · ${path.relative(ROOT, OUT)} · jobs ${JOBS}`);
let duration, shots;
{
  const { server, url } = await startServer({ port: 5180 });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await page.goto(`${url}/preview.html?mode=export&w=${cfg.canvas.width}&h=${cfg.canvas.height}&promo=${encodeURIComponent(PROMO.id)}`);
    await page.waitForFunction(() => window.__preview && window.__preview.ready, null, { timeout: 60000 });
    ({ duration, shots } = await page.evaluate(() => ({ duration: window.__preview.duration, shots: window.__preview.shots })));
  } finally { await browser.close(); server.close(); }
}
const totalFrames = Math.round(duration * FPS);
console.log(`[par] duration ${duration}s · ${totalFrames} 帧 @ ${FPS}fps · shots ${shots.length}`);

// ── 2. 段边界：assets/data/segments.json（缺省 / --even → 按帧等分） ──
let raw;
const segPath = path.resolve(ROOT, PROMO.segments || path.join('promos', PROMO.id, 'segments.json'));
if (!has('even') && fs.existsSync(segPath)) {
  raw = JSON.parse(fs.readFileSync(segPath, 'utf8'))
    .map((s, i) => ({ n: s.n ?? i + 1, name: s.name ?? '', start: Math.max(0, s.start), end: Math.min(duration, s.end) }))
    .filter((s) => s.end > s.start);
} else {
  raw = Array.from({ length: JOBS }, (_, i) => ({ n: i + 1, name: `part${i + 1}`, start: (i * duration) / JOBS, end: ((i + 1) * duration) / JOBS }));
}
if (!raw.length) throw new Error('no segments');
const segSrc = (!has('even') && fs.existsSync(segPath)) ? rel(segPath) : '--even / 按帧等分';
console.log(`[par] 段界来源 ${segSrc} · ${raw.length} 段 · 段界按帧对齐（f1 = round(end×${FPS})，t1 = f1/${FPS}）`);
let pos = 0;
const segs = raw.map((s, i) => {
  const f0 = pos;
  const f1 = i === raw.length - 1 ? totalFrames : Math.round(s.end * FPS);
  pos = f1;
  return { ...s, f0, f1, t0: f0 / FPS, t1: f1 / FPS };
});
if (pos !== totalFrames) throw new Error(`段边界没盖满片长：末帧 ${pos} ≠ ${totalFrames}`);

// ── 3. 源哈希：全局面（配置 / 引擎 / 数据 / 素材）+ 段归属场景面（含该段 shot id 的源文件） ──
const srcSet = new Set();
for (const f of ['promos.json', 'preview.html', 'pick-overrides.json', PROMO.config]) {
  const a = path.join(ROOT, f); if (fs.existsSync(a)) srcSet.add(a);
}
for (const d of ['src', 'assets']) {
  const a = path.join(ROOT, d); if (fs.existsSync(a)) for (const f of walk(a)) srcSet.add(f);
}
if (PROMO.config.startsWith('promos/')) {
  const pd = path.join(ROOT, path.dirname(PROMO.config));
  if (fs.existsSync(pd)) for (const f of walk(pd)) srcSet.add(f);
}
const sourceFiles = [...srcSet];
const fh = new Map();
const H = (f) => { if (!fh.has(f)) fh.set(f, sha(fs.readFileSync(f))); return fh.get(f); };

const shotIds = new Set(shots.map((s) => s.id));
const attributed = new Map();   // 场景文件 → 它定义的、且确实在 shots 里的 id 集
for (const f of sourceFiles.filter((x) => rel(x).startsWith('src/scenes/'))) {
  const ids = new Set([...fs.readFileSync(f, 'utf8').matchAll(/id\s*:\s*['"]([^'"]+)['"]/g)].map((m) => m[1]).filter((id) => shotIds.has(id)));
  if (ids.size) attributed.set(f, ids);
}
const globalFiles = sourceFiles.filter((f) => !attributed.has(f)).sort();
const globalHash = sha(globalFiles.map((f) => `${rel(f)}:${H(f)}`).join('\n'));
console.log(`[par] 源 ${sourceFiles.length} 文件 · 全局 ${globalFiles.length} · 段归属场景 ${attributed.size}（${[...attributed.keys()].map((f) => path.basename(f)).join(' ')}）`);

for (const s of segs) {
  const idsIn = new Set(shots.filter((sh) => sh.end > s.t0 && sh.start < s.t1).map((sh) => sh.id));
  const dep = [...attributed.entries()].filter(([, ids]) => [...ids].some((id) => idsIn.has(id))).map(([f]) => f).sort();
  s.dep = dep.map((f) => path.basename(f));
  s.hash = sha(`v1|${s.f0}|${s.f1}|${FPS}|${globalHash}|` + dep.map((f) => `${rel(f)}:${H(f)}`).join('\n')).slice(0, 16);
  s.cache = path.join(CACHE, `seg-${s.n}-${s.hash}.mp4`);
}

// ── 4. 缓存判定 + 脏段并行 ──
fs.mkdirSync(CACHE, { recursive: true });
for (const s of segs) {
  s.hit = !FORCE && fs.existsSync(s.cache) && fs.statSync(s.cache).size > 0;
  const snap = Math.abs(s.t1 - s.end) > 1e-6 ? ` · 档 end ${s.end} → 帧 ${s.f1} = ${s.t1.toFixed(3)} s` : '';
  console.log(`[par] 段 ${s.n} ${s.name} · ${s.t0.toFixed(2)}–${s.t1.toFixed(2)} s（${s.f1 - s.f0} 帧）· ${s.hash} · 场景 [${s.dep.join(' ')}] · ${s.hit ? '命中' : '重渲'}${snap}`);
}
const todo = segs.filter((s) => !s.hit);

const runSeg = (s) => new Promise((resolve, reject) => {
  const tmp = `${s.cache}.part-${process.pid}.mp4`;
  const started = Date.now();
  const p = spawn(process.execPath, [path.join(ROOT, 'tools', 'export.mjs'), '--out', tmp, '--from', String(s.t0), '--to', String(s.t1), '--no-audio', '--promo', PROMO.id], { cwd: ROOT });
  let out = '', err = '';
  p.stdout.on('data', (d) => { out += d; });
  p.stderr.on('data', (d) => { err += d; });
  p.on('error', reject);
  p.on('close', (code) => {
    if (code !== 0) {
      try { fs.rmSync(tmp, { force: true }); } catch {}
      return reject(new Error(`段 ${s.n} export exit ${code}: ${(err || out).split(/\r?\n/).filter(Boolean).slice(-2).join(' | ')}`));
    }
    fs.renameSync(tmp, s.cache);
    console.log(`[par] 段 ${s.n} ✓ ${((Date.now() - started) / 1000).toFixed(1)} s · ${(fs.statSync(s.cache).size / 1048576).toFixed(1)} MB · ${path.basename(s.cache)}`);
    resolve();
  });
});

if (todo.length) {
  const t0 = Date.now();
  let at = 0;
  await Promise.all(Array.from({ length: Math.min(JOBS, todo.length) }, async () => {
    while (at < todo.length) await runSeg(todo[at++]);
  }));
  console.log(`[par] 重渲 ${todo.length} 段 · 墙钟 ${((Date.now() - t0) / 1000).toFixed(1)} s`);
}

// ── 5. concat -c copy（段按帧边界切、时间戳连续） ──
const listFile = path.join(CACHE, 'concat.txt');
fs.writeFileSync(listFile, 'ffconcat version 1.0\n' + segs.map((s) => `file '${path.basename(s.cache)}'`).join('\n') + '\n');
const vOnly = path.join(CACHE, 'video-only.mp4');
{
  const r = spawnSync(FFMPEG, ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', listFile, '-c', 'copy', vOnly], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`concat exit ${r.status}: ${(r.stderr || '').trim()}`);
}
const pv = ffprobeJson(vOnly).streams.find((x) => x.codec_type === 'video') ?? {};
if (Number(pv.nb_frames) !== totalFrames) throw new Error(`concat 帧数 ${pv.nb_frames} ≠ ${totalFrames}`);
console.log(`[par] concat ✓ ${pv.nb_frames} 帧 · ${pv.width}x${pv.height}@${pv.r_frame_rate}`);

// ── 6. 全片音轨只混一次 ──
const AUDIO = arg('audio', cfg.audio?.file ?? null);
const AUDIO_START = +(arg('audio-start', cfg.audio?.start ?? 0));
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const outTmp = `${OUT}.part-${process.pid}.mp4`;
if (AUDIO) {
  const abs = path.resolve(ROOT, AUDIO);
  if (!fs.existsSync(abs)) throw new Error(`audio not found: ${AUDIO}`);
  const r = spawnSync(FFMPEG, ['-y', '-hide_banner', '-loglevel', 'error', '-i', vOnly, '-ss', String(AUDIO_START), '-i', abs,
    '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', String(duration), '-movflags', '+faststart', outTmp], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`mux exit ${r.status}: ${(r.stderr || '').trim()}`);
} else {
  fs.copyFileSync(vOnly, outTmp);
}
fs.renameSync(outTmp, OUT);
const fin = ffprobeJson(OUT);
const fv = fin.streams.find((x) => x.codec_type === 'video') ?? {};
const fa = fin.streams.find((x) => x.codec_type === 'audio');
console.log(`[par] 完成 → ${path.relative(ROOT, OUT)} · ${fv.nb_frames} 帧 · ${Number(fin.format.duration).toFixed(3)} s · ${(Number(fin.format.size) / 1048576).toFixed(1)} MB · audio ${fa ? fa.codec_name : '无'}`);

// ── 7. 清掉本轮不用的段缓存 / 中间件 ──
const keep = new Set(segs.map((s) => path.basename(s.cache)));
for (const f of fs.readdirSync(CACHE)) {
  if (f.endsWith('.mp4') && !keep.has(f)) fs.unlinkSync(path.join(CACHE, f));
}
fs.rmSync(vOnly, { force: true });
fs.rmSync(listFile, { force: true });
