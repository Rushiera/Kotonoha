// 静态文件服务器（零依赖）——preview 与 export 共用。
//   node tools/server.mjs [--port 5173]
// 外加两个本地 API（preview 的「导出视频」按钮用）：
//   POST /api/export            body {promo, jobs?} → 起 export-par（后台）→ {ok, job}
//   GET  /api/export/status?promo=<id>             → {ok, job|null}（state / tail / out / bytes）
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
};

// ── 导出作业（进程内台账） ───────────────────────────────────────────
const exportJobs = new Map();   // promo id → { promo, state, startedAt, endedAt, out, log, error }

function readRegistry() {
  try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'promos.json'), 'utf8')); }
  catch { return { promos: [] }; }
}
function sendJson(res, code, obj) {
  const b = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(b), 'Cache-Control': 'no-store' });
  res.end(b);
}
function readJsonBody(req) {
  return new Promise((resolve) => {
    let s = '';
    req.on('data', (d) => { s += d; if (s.length > 65536) req.destroy(); });
    req.on('end', () => { try { resolve(JSON.parse(s || '{}')); } catch { resolve({}); } });
    req.on('error', () => resolve({}));
  });
}
function tailLine(file) {
  try {
    const b = fs.readFileSync(file);
    const lines = b.toString('utf8').split(/\r?\n/).filter(Boolean);
    return lines.length ? lines[lines.length - 1] : '';
  } catch { return ''; }
}
function pubJob(j) {
  if (!j) return null;
  let bytes = 0;
  try { bytes = fs.statSync(path.join(ROOT, j.out)).size; } catch { /* not yet */ }
  let tail = '';
  try {
    const p = path.join(ROOT, j.log);
    if (fs.existsSync(p)) tail = tailLine(p);
  } catch { /* ignore */ }
  return {
    promo: j.promo, state: j.state, startedAt: j.startedAt, endedAt: j.endedAt || null,
    out: j.out, url: '/' + j.out.replace(/\\/g, '/'), bytes, error: j.error || null, tail,
  };
}
function startExportJob(promo, jobs) {
  const out = promo.out || `out/${promo.id}.mp4`;
  const log = promo.log || `out/${promo.id}-export.log`;
  const args = [
    path.join(ROOT, 'tools', 'export-par.mjs'),
    '--promo', promo.id,
    '--out', out,
    '--jobs', String(jobs || 4),
    '--log', log,
  ];
  const job = { promo: promo.id, state: 'running', startedAt: Date.now(), endedAt: null, out, log, error: null };
  exportJobs.set(promo.id, job);
  const child = spawn(process.execPath, args, { cwd: ROOT, stdio: 'ignore' });
  child.on('exit', (code) => {
    job.endedAt = Date.now();
    if (code === 0) job.state = 'done';
    else { job.state = 'error'; job.error = `export-par exit ${code}`; }
  });
  child.on('error', (e) => { job.state = 'error'; job.error = e.message; });
  return job;
}

async function handleApi(req, res, url) {
  if (url.pathname === '/api/export' && req.method === 'POST') {
    const body = await readJsonBody(req);
    const reg = readRegistry();
    const promo = (reg.promos || []).find((p) => p.id === body.promo);
    if (!promo) return sendJson(res, 404, { ok: false, error: 'unknown promo' });
    const cur = exportJobs.get(promo.id);
    if (cur && cur.state === 'running') return sendJson(res, 200, { ok: true, job: pubJob(cur) });
    const job = startExportJob(promo, body.jobs);
    return sendJson(res, 200, { ok: true, job: pubJob(job) });
  }
  if (url.pathname === '/api/export/status' && req.method === 'GET') {
    const id = url.searchParams.get('promo') || '';
    return sendJson(res, 200, { ok: true, job: pubJob(exportJobs.get(id)) });
  }
  return false;
}

function serveFile(req, res) {
  let url;
  try { url = new URL(req.url, 'http://x'); }
  catch { res.writeHead(400).end(); return; }

  if (url.pathname.startsWith('/api/')) {
    handleApi(req, res, url).then((handled) => {
      if (handled === false) sendJson(res, 404, { ok: false, error: 'not found' });
    }).catch((e) => sendJson(res, 500, { ok: false, error: String(e && e.message || e) }));
    return;
  }

  let rel;
  try {
    rel = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400).end();
    return;
  }
  if (rel === '/') rel = '/preview.html';
  if (rel === '/favicon.ico') { res.writeHead(204).end(); return; }
  const file = path.resolve(ROOT, '.' + rel);
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) {
    res.writeHead(403).end();
    return;
  }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404).end('not found');
      return;
    }
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    // Range（视频 / 音频拖动必需）：bytes=a-b / bytes=a- / bytes=-n → 206
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (m && (m[1] || m[2])) {
      let start, end;
      if (m[1]) {
        start = +m[1];
        end = m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1;
      } else {
        start = Math.max(0, st.size - +m[2]);
        end = st.size - 1;
      }
      if (start > end || start >= st.size) {
        res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }).end();
        return;
      }
      res.writeHead(206, {
        'Content-Type': type,
        'Content-Range': `bytes ${start}-${end}/${st.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
        'Cache-Control': 'no-store',
      });
      fs.createReadStream(file, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, {
      'Content-Type': type,
      'Accept-Ranges': 'bytes',
      'Content-Length': st.size,
      'Cache-Control': 'no-store',
    });
    fs.createReadStream(file).pipe(res);
  });
}

/** 起服务；端口被占就顺延（最多试 20 个）。 */
export function startServer({ port = 5173 } = {}) {
  return new Promise((resolve, reject) => {
    const server = http.createServer(serveFile);
    let tries = 0;
    server.on('error', (e) => {
      if (e.code === 'EADDRINUSE' && tries++ < 20) server.listen(++port, '127.0.0.1');
      else reject(e);
    });
    server.on('listening', () => {
      const p = server.address().port;
      resolve({ server, port: p, url: `http://127.0.0.1:${p}` });
    });
    server.listen(port, '127.0.0.1');
  });
}

// 直接运行：起预览服务器
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--port');
  const { url } = await startServer({ port: i >= 0 ? +process.argv[i + 1] : 5173 });
  console.log(`preview: ${url}/preview.html   (Ctrl+C to stop)`);
}
