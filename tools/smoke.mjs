// tools/smoke.mjs — 一键回归：自产音频 → 导出 → ffprobe 对账 → 动效 QA → pick 自测
//   node tools/smoke.mjs                 全链（约 80 s：synth ~0.5 + export ~70 + check ~2 + selftest ~3）
//   node tools/smoke.mjs --skip-export   只跑 synth + 音频对账 + check + selftest
//   node tools/smoke.mjs --skip-synth    跳过重摇（用现有 assets/score.wav）
//   node tools/smoke.mjs --out out/selftalk.mp4
// 判据：每步的消费点读数（ffprobe JSON / exit code / 关键字）全对 → exit 0；任一败 → exit 1。
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const req = createRequire(import.meta.url);
const FFPROBE = req('ffprobe-static').path;
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8'));
const argv = process.argv.slice(2);
const has = (n) => argv.includes(`--${n}`);
const arg = (n, d) => { const i = argv.indexOf(`--${n}`); return i >= 0 && i + 1 < argv.length ? argv[i + 1] : d; };

const W = cfg.canvas.width, H = cfg.canvas.height, FPS = cfg.canvas.fps;
const DUR = cfg.timeline.duration;
const OUT = path.resolve(ROOT, arg('out', 'out/selftalk.mp4'));

let pass = 0, fail = 0;
const ok = (m) => { pass++; console.log(`  \u2713 ${m}`); };
const bad = (m) => { fail++; console.log(`  \u2717 ${m}`); };
const near = (a, b, tol = 0.05) => Math.abs(Number(a) - Number(b)) <= tol;

function runNode(script, args = [], timeout = 300000) {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', script), ...args], { cwd: ROOT, encoding: 'utf8', timeout, maxBuffer: 16 * 1024 * 1024 });
  return { code: r.status, out: r.stdout ?? '', err: r.stderr ?? '' };
}
function probe(file) {
  const r = spawnSync(FFPROBE, ['-v', 'error', '-show_entries',
    'format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,duration,sample_rate,channels',
    '-of', 'json', file], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`ffprobe exit ${r.status}: ${(r.stderr || '').trim()}`);
  return JSON.parse(r.stdout);
}

console.log(`[smoke] ${W}x${H}@${FPS} · duration ${DUR}s · out ${path.relative(ROOT, OUT)}`);

// 1) 自产音频：synth → config.audio.file（§2.3 乐谱 → wav）
console.log('[smoke] 1/4 自产音频');
if (!has('skip-synth')) {
  const r = runNode('synth.mjs');
  if (r.code === 0) ok(`synth: ${r.out.trim()}`);
  else bad(`synth exit ${r.code}: ${(r.err || r.out).trim()}`);
}
const wav = path.resolve(ROOT, cfg.audio?.file ?? 'assets/score.wav');
if (!fs.existsSync(wav)) bad(`audio missing: ${wav}`);
else {
  const j = probe(wav), a = (j.streams ?? []).find((x) => x.codec_type === 'audio') ?? {};
  const dur = Number(j.format?.duration);
  (near(dur, DUR) ? ok : bad)(`score.wav duration ${dur} vs config ${DUR}`);
  (a.codec_name === 'pcm_s16le' ? ok : bad)(`score.wav codec ${a.codec_name} (pcm_s16le)`);
  (Number(a.sample_rate) === 44100 ? ok : bad)(`score.wav sample_rate ${a.sample_rate}`);
}

// 2) 导出 out/m3.mp4（全片）
console.log('[smoke] 2/4 导出');
if (!has('skip-export')) {
  const r = runNode('export.mjs', ['--out', path.relative(ROOT, OUT)]);
  if (r.code === 0) ok(`export: ${(r.out.trim().split(/\r?\n/).filter(Boolean).pop() ?? '').slice(0, 140)}`);
  else bad(`export exit ${r.code}: ${(r.err || r.out).trim().split(/\r?\n/).slice(-2).join(' | ')}`);
}
if (!fs.existsSync(OUT)) bad(`mp4 missing: ${OUT}`);
else {
  const j = probe(OUT), v = (j.streams ?? []).find((x) => x.codec_type === 'video') ?? {}, a = (j.streams ?? []).find((x) => x.codec_type === 'audio') ?? {};
  const frames = Math.round(DUR * FPS);
  (v.codec_name === 'h264' ? ok : bad)(`video codec ${v.codec_name} (h264)`);
  (v.width === W && v.height === H ? ok : bad)(`video ${v.width}x${v.height} (${W}x${H})`);
  (v.r_frame_rate === `${FPS}/1` ? ok : bad)(`video fps ${v.r_frame_rate} (${FPS}/1)`);
  (Number(v.nb_frames) === frames ? ok : bad)(`video nb_frames ${v.nb_frames} (${frames})`);
  if (cfg.audio) {
    (a.codec_name === 'aac' ? ok : bad)(`audio codec ${a.codec_name} (aac)`);
    (Number(a.sample_rate) === 44100 ? ok : bad)(`audio sample_rate ${a.sample_rate}`);
  }
  (near(j.format?.duration, DUR) ? ok : bad)(`mp4 duration ${j.format?.duration} (${DUR})`);
}

// 3) 动效 QA：check.mjs（still / jump / smallText / shortText）→ 0 notes
console.log('[smoke] 3/4 动效 QA');
{
  const r = runNode('check.mjs');
  const tail = (r.out.trim().split(/\r?\n/).filter(Boolean).pop() ?? '').trim();
  (r.code === 0 && /0 notes/.test(r.out) ? ok : bad)(`check: exit ${r.code} · ${tail || (r.err || '').trim()}`);
}

// 4) pick 自测：15/15 PASS
console.log('[smoke] 4/4 pick 自测');
{
  const r = runNode('pick-selftest.mjs');
  const tail = (r.out.trim().split(/\r?\n/).filter(Boolean).pop() ?? '').trim();
  (r.code === 0 && /15\/15 PASS/.test(r.out) ? ok : bad)(`pick-selftest: exit ${r.code} · ${tail || (r.err || '').trim()}`);
}

console.log(`[smoke] ${fail === 0 ? 'PASS' : 'FAIL'} — ${pass} 过 / ${fail} 败`);
process.exit(fail ? 1 : 0);
