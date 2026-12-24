// track-panel.js — preview「音画轨道」侧栏（v2.59）。
//   · 最上：整片进度条（#tracksProg · 点/拖跳帧 · 标出当前 91 帧窗口）
//   · 音轨：**不用 wav** —— 直接 import 乐谱模块（scoreUrl → buildTheme(duration)）· 每乐器一轨（音高映射竖位 · 音符 = 时间块）
//   · 元素轨道：pick record key 行 × 帧列（当前帧前 30 + 后 60 帧）
// 采集：逐帧 film.renderFrame → pick.records（只开面板 + 非播放时 · 去抖 140ms）。
export function setupTrackPanel({ btn, panel, body, canvas, meta, closeBtn, top, prog, film, pick, getT, seek, isPlaying, scoreUrl }) {
  const FPS = film.fps || 30;
  const TOTAL = Math.max(1, Math.round(film.duration * FPS));
  const PRE = 30, POST = 60;
  const ROW = 20, IROW = 28, HEAD = 26, SEP = 8, PAD = 8, LABW = 186;

  let open = false;
  let cur = null;              // { fCur, f0, f1, lanes: [...] }
  let timer = null;
  let scoreTracks = null;      // [{ voice, gain, notes:[[t,dur,midi,vel]], lo, hi }]
  let scoreTried = false;
  let scoreLoad = null;

  const frameOf = (t) => Math.min(TOTAL - 1, Math.max(0, Math.floor(t * FPS + 1e-6)));
  const colorOf = (op) => (op === 'text' ? '#ff8a5c' : op === 'image' ? '#7fcf9f' : '#4f9bd0');
  const INST_COLORS = { pad: '#9b8cf0', bass: '#3f9fd6', pluck: '#ffb14a', bell: '#7fd6a6', hat: '#8f98a3', kick: '#ff7a5c', snare: '#ffd166' };

  // ── 乐谱（乐器轨）：浏览器直接 import theme 模块 ──────────────────
  function ensureScore() {
    if (scoreTried) return scoreLoad || Promise.resolve();
    scoreTried = true;
    if (!scoreUrl) return Promise.resolve();
    scoreLoad = import(new URL(scoreUrl, location.href).href).then((mod) => {
      let sc = null;
      if (typeof mod.buildTheme === 'function') sc = mod.buildTheme(film.duration);
      else if (mod.default && Array.isArray(mod.default.tracks)) sc = mod.default;
      if (sc && Array.isArray(sc.tracks)) {
        scoreTracks = sc.tracks.map((tr) => {
          const notes = tr.notes || [];
          let lo = Infinity, hi = -Infinity;
          for (const n of notes) { if (n[2] < lo) lo = n[2]; if (n[2] > hi) hi = n[2]; }
          if (!notes.length) { lo = 0; hi = 1; }
          return { voice: tr.voice, gain: tr.gain ?? 0.5, notes, lo, hi };
        });
      }
    }).catch(() => { scoreTracks = null; }).then(() => {
      if (open) { updateMeta(); draw(); }
    });
    return scoreLoad;
  }

  function collect(f0, f1) {
    const n = f1 - f0 + 1;
    const map = new Map();
    for (let f = f0; f <= f1; f++) {
      film.renderFrame(f / FPS + 1e-4);
      const recs = pick.records;
      for (let i = 0; i < recs.length; i++) {
        const r = recs[i];
        let e = map.get(r.key);
        if (!e) {
          e = { key: r.key, op: r.op, text: r.text || '', shot: r.shot || '', cells: new Uint8Array(n), first: f - f0, color: colorOf(r.op) };
          map.set(r.key, e);
        }
        e.cells[f - f0] = 1;
      }
    }
    film.renderFrame(getT());   // 还原当前帧（canvas + pick.records）
    return [...map.values()].sort((a, b) =>
      a.first - b.first || ((a.op === 'text' ? 0 : 1) - (b.op === 'text' ? 0 : 1)) || a.key.localeCompare(b.key));
  }

  function shortKey(key) {
    const parts = String(key).split('|');
    const cs = parts[0] || '';
    const ord = parts[3] ? +parts[3] : 1;
    const m = /:(\d+):(\d+)$/.exec(cs);
    const f = cs.split('/').pop() || '';
    const base = m ? `${f}:${m[1]}` : f;
    return ord > 1 ? `${base} #${ord}` : base;
  }
  function labelOf(e) {
    if (e.op === 'text') return e.text ? `“${e.text}”` : '(text)';
    return `${e.op} · ${shortKey(e.key)}${e.text ? ` “${e.text}”` : ''}`;
  }
  function fit(g, str, maxW) {
    if (g.measureText(str).width <= maxW) return str;
    let s = str;
    while (s.length > 1 && g.measureText(s + '…').width > maxW) s = s.slice(0, -1);
    return s + '…';
  }

  const metrics = () => {
    const cssW = Math.max(420, body.clientWidth - 14);
    const gx = PAD + LABW, gw = cssW - gx - PAD;
    const n = cur ? cur.f1 - cur.f0 + 1 : 1;
    return { cssW, gx, gw, cw: gw / n, n };
  };

  // ── 最上：整片进度条 ────────────────────────────────────────────
  function drawProg() {
    if (!prog || !top) return;
    const cssW = Math.max(200, top.clientWidth);
    const H = 24;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    prog.width = Math.round(cssW * dpr);
    prog.height = Math.round(H * dpr);
    prog.style.width = cssW + 'px';
    prog.style.height = H + 'px';
    const g = prog.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, cssW, H);
    const x0 = 6, x1 = cssW - 6, bw = x1 - x0, y = 12;
    g.fillStyle = '#1c1c21';
    g.fillRect(x0, y - 4, bw, 8);
    if (cur) {
      const wa = x0 + (cur.f0 / TOTAL) * bw;
      const wb = x0 + ((cur.f1 + 1) / TOTAL) * bw;
      g.fillStyle = 'rgba(255,138,92,.30)';
      g.fillRect(wa, y - 4, Math.max(2, wb - wa), 8);
    }
    const pt = Math.max(0, Math.min(1, getT() / film.duration));
    g.fillStyle = '#ff8a5c';
    g.fillRect(x0, y - 4, bw * pt, 8);
    const px = x0 + bw * pt;
    g.fillStyle = '#f4f1ea';
    g.fillRect(Math.round(px) - 1, y - 7, 2, 14);
    g.font = '9px Consolas, monospace';
    g.fillStyle = '#68717c';
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText('0', x0, H - 4);
    g.textAlign = 'right';
    g.fillText(`${Math.round(film.duration)}s`, x1, H - 4);
  }

  let dragging = false;
  function seekFromProg(e) {
    if (!prog) return;
    const r = prog.getBoundingClientRect();
    const x0 = 6, x1 = r.width - 6;
    const ratio = Math.max(0, Math.min(1, (e.clientX - r.left - x0) / Math.max(1, x1 - x0)));
    seek(ratio * (film.duration - 1e-3));
  }
  if (prog) {
    prog.addEventListener('mousedown', (e) => { dragging = true; seekFromProg(e); e.preventDefault(); });
    window.addEventListener('mousemove', (e) => { if (dragging) seekFromProg(e); });
    window.addEventListener('mouseup', () => { dragging = false; });
  }

  // ── 主画布：标尺 → 乐器轨 → 元素轨 ──────────────────────────────
  function draw() {
    if (!cur) return;
    const lanes = cur.lanes;
    const inst = scoreTracks || [];
    const { cssW, gx, gw, cw, n } = metrics();
    const H = HEAD + inst.length * IROW + SEP + lanes.length * ROW + 12;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = cssW + 'px';
    canvas.style.height = H + 'px';
    const g = canvas.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#0c0c0e';
    g.fillRect(0, 0, cssW, H);

    // 标尺（相对当前帧）
    g.font = '10px Consolas, monospace';
    g.textBaseline = 'middle';
    g.textAlign = 'center';
    for (let rel = -PRE; rel <= POST; rel += 10) {
      const f = cur.fCur + rel;
      if (f < cur.f0 || f > cur.f1) continue;
      const x = gx + (f - cur.f0) * cw + cw / 2;
      g.fillStyle = '#8b98a6';
      g.fillText(rel === 0 ? '0' : rel > 0 ? `+${rel}` : String(rel), x, 12);
      g.fillStyle = '#26262b';
      g.fillRect(Math.round(x) - 0.5, 20, 1, 6);
    }

    // 乐器轨（每乐器一行 · 音符块按音高落位）
    const t0s = cur.f0 / FPS, t1s = (cur.f1 + 1) / FPS;
    const secW = gw / Math.max(1e-6, t1s - t0s);
    let y = HEAD;
    g.font = '11px Consolas, monospace';
    g.textAlign = 'left';
    for (let k = 0; k < inst.length; k++) {
      const tr = inst[k];
      const yy = y + k * IROW;
      g.fillStyle = k % 2 ? '#0e0e11' : '#101014';
      g.fillRect(0, yy, cssW, IROW);
      const col = INST_COLORS[tr.voice] || '#9aa4ae';
      let cnt = 0;
      for (const nt of tr.notes) if (nt[0] + nt[1] > t0s && nt[0] < t1s) cnt++;
      g.fillStyle = col;
      g.fillRect(PAD, yy + IROW / 2 - 3, 6, 6);
      g.fillStyle = '#cfd8e3';
      g.fillText(fit(g, `♪ ${tr.voice} · ${cnt}`, LABW - 16), PAD + 12, yy + IROW / 2 + 0.5);
      g.fillStyle = col;
      for (const nt of tr.notes) {
        const a = Math.max(nt[0], t0s), b = Math.min(nt[0] + nt[1], t1s);
        if (b <= a) continue;
        const x = gx + (a - t0s) * secW;
        const w = Math.max(2, (b - a) * secW - 1);
        const v = tr.hi > tr.lo ? (nt[2] - tr.lo) / (tr.hi - tr.lo) : 0.5;
        const by = yy + IROW - 6 - v * (IROW - 12);
        g.fillRect(x, by, w, 4);
      }
    }
    y += inst.length * IROW;

    // 分隔（乐器 ↔ 元素）
    g.fillStyle = '#1e1e24';
    g.fillRect(0, y + Math.floor(SEP / 2), cssW, 1);
    y += SEP;

    // 元素轨道
    for (let i = 0; i < lanes.length; i++) {
      const e = lanes[i];
      const yy = y + i * ROW;
      if (i % 2 === 0) {
        g.fillStyle = '#0e0e11';
        g.fillRect(0, yy, cssW, ROW);
      }
      g.fillStyle = e.color;
      g.fillRect(PAD, yy + ROW / 2 - 3, 6, 6);
      g.fillStyle = e.op === 'text' ? '#dfe7ef' : '#a9b6c3';
      g.font = '11px Consolas, monospace';
      g.fillText(fit(g, labelOf(e), LABW - 16), PAD + 12, yy + ROW / 2 + 0.5);
      g.fillStyle = e.color;
      for (let c = 0; c < n; c++) {
        if (e.cells[c]) g.fillRect(Math.round(gx + c * cw), yy + 3, Math.max(1, Math.ceil(cw) - 1), ROW - 6);
      }
    }

    // 当前帧竖线 + 顶三角
    const cx = gx + (cur.fCur - cur.f0) * cw + cw / 2;
    g.fillStyle = '#f4f1ea';
    g.fillRect(Math.round(cx) - 0.5, 0, 1, H);
    g.beginPath();
    g.moveTo(cx - 4, 0); g.lineTo(cx + 4, 0); g.lineTo(cx, 7);
    g.closePath();
    g.fill();
  }

  function updateMeta() {
    if (!cur) return;
    const nInst = scoreTracks ? scoreTracks.length : 0;
    meta.textContent = `帧 ${cur.fCur} · t ${getT().toFixed(3)} s · 窗口 f${cur.f0}–f${cur.f1}（-${cur.fCur - cur.f0} / +${cur.f1 - cur.fCur}）· 乐 ${nInst} 轨 · 元素 ${cur.lanes.length} 轨`;
  }

  function build(fCur) {
    if (!open) return;
    fCur = Math.max(0, Math.min(TOTAL - 1, fCur));
    const f0 = Math.max(0, fCur - PRE);
    const f1 = Math.min(TOTAL - 1, fCur + POST);
    cur = { fCur, f0, f1, lanes: collect(f0, f1) };
    updateMeta();
    draw();
    drawProg();
    ensureScore();
  }

  function schedule(tNow) {
    if (!open) return;
    drawProg();                       // 进度条跟手（播放/拖动都动）
    if (isPlaying()) return;          // 播放中：轨道窗口冻结
    const fCur = frameOf(tNow);
    if (cur && cur.fCur === fCur) return;
    clearTimeout(timer);
    timer = setTimeout(() => build(frameOf(getT())), 140);
  }

  function setOpen(v) {
    open = v;
    panel.classList.toggle('open', open);
    btn.classList.toggle('on', open);
    if (open) build(frameOf(getT()));
    else clearTimeout(timer);
  }

  btn.onclick = () => setOpen(!open);
  closeBtn.onclick = () => setOpen(false);

  canvas.addEventListener('click', (e) => {
    if (!cur) return;
    const r = canvas.getBoundingClientRect();
    const { gx, cw, n } = metrics();
    const x = e.clientX - r.left;
    if (x < gx) return;
    const col = Math.floor((x - gx) / cw);
    if (col < 0 || col >= n) return;
    seek((cur.f0 + col) / FPS + 1e-4);
  });
  canvas.addEventListener('mousemove', (e) => {
    if (!cur) return;
    const r = canvas.getBoundingClientRect();
    const y = e.clientY - r.top;
    const nInst = scoreTracks ? scoreTracks.length : 0;
    const instEnd = HEAD + nInst * IROW;
    if (y >= HEAD && y < instEnd && nInst) {
      const k = Math.floor((y - HEAD) / IROW);
      const tr = scoreTracks[k];
      const t0s = cur.f0 / FPS, t1s = (cur.f1 + 1) / FPS;
      let cnt = 0;
      for (const nt of tr.notes) if (nt[0] + nt[1] > t0s && nt[0] < t1s) cnt++;
      canvas.title = `♪ ${tr.voice} · gain ${tr.gain} · 窗口内 ${cnt} 音（共 ${tr.notes.length}）`;
      return;
    }
    const row = Math.floor((y - instEnd - SEP) / ROW);
    if (y < instEnd + SEP || row < 0 || row >= cur.lanes.length) { canvas.title = ''; return; }
    const e2 = cur.lanes[row];
    canvas.title = `${e2.key}\nshot: ${e2.shot} · op: ${e2.op}${e2.text ? `\ntext: ${e2.text}` : ''}`;
  });

  return {
    isOpen: () => open,
    open: () => setOpen(true),
    close: () => setOpen(false),
    schedule,
    build,
    stats: () => ({ inst: scoreTracks ? scoreTracks.length : 0, lanes: cur ? cur.lanes.length : 0, prog: !!prog }),
  };
}
