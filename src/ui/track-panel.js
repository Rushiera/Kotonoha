// track-panel.js — preview「音画轨道」侧栏（2026-12-24）。
// 打开 = 当前帧（floor(t·fps)）的前 30 帧 + 后 60 帧（共 91 帧）：
//   · 顶部标尺（相对当前帧的帧号 -30 … +60）
//   · 音频道（懒解码整条 wav → 每帧峰值，窗口内画波形）
//   · 元素轨道：每行 = 一条 pick record 的 key（call-site 稳定）· 列 = 帧 · 实心格 = 该帧在场
// 交互：点轨道区 → 跳到该帧；悬停行 → title 显示完整 key / shot / text。
// 采集：逐帧 film.renderFrame → pick.records（只在面板开着 + 非播放时做，去抖 140ms）。
export function setupTrackPanel({ btn, panel, body, canvas, meta, closeBtn, film, pick, getT, seek, isPlaying, audioUrl }) {
  const FPS = film.fps || 30;
  const TOTAL = Math.max(1, Math.round(film.duration * FPS));
  const PRE = 30, POST = 60;
  const ROW = 20, HEAD = 26, AU = 36, PAD = 8, LABW = 186;

  let open = false;
  let cur = null;              // { fCur, f0, f1, lanes: [...] }
  let timer = null;
  let peaks = null, peaksTried = false;

  const frameOf = (t) => Math.min(TOTAL - 1, Math.max(0, Math.floor(t * FPS + 1e-6)));
  const colorOf = (op) => (op === 'text' ? '#ff8a5c' : op === 'image' ? '#7fcf9f' : '#4f9bd0');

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
    const cs = String(key).split('|')[0] || '';
    const m = /:(\d+):(\d+)$/.exec(cs);
    const f = cs.split('/').pop() || '';
    return m ? `${f}:${m[1]}` : f;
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

  function draw() {
    if (!cur) return;
    const lanes = cur.lanes;
    const { cssW, gx, gw, cw, n } = metrics();
    const H = HEAD + AU + lanes.length * ROW + 12;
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

    // 音频道
    const ay = HEAD;
    g.fillStyle = '#101014';
    g.fillRect(0, ay, cssW, AU);
    g.font = '11px Consolas, monospace';
    g.textAlign = 'left';
    g.fillStyle = '#cfd8e3';
    const aname = audioUrl ? decodeURIComponent(String(audioUrl).split('/').pop()) : '无';
    g.fillText(fit(g, `audio · ${aname}`, LABW - 12), PAD, ay + AU / 2);
    if (peaks) {
      g.fillStyle = '#3f6f8f';
      for (let i = 0; i < n; i++) {
        const p = peaks[cur.f0 + i] || 0;
        const h = Math.max(1, Math.round(p * (AU - 12)));
        g.fillRect(Math.round(gx + i * cw), ay + (AU - h) / 2, Math.max(1, Math.ceil(cw) - 1), h);
      }
    } else {
      g.fillStyle = '#34343a';
      g.fillRect(gx, ay + AU / 2 - 1, gw, 2);
    }

    // 元素轨道
    for (let i = 0; i < lanes.length; i++) {
      const e = lanes[i];
      const y = HEAD + AU + i * ROW;
      if (i % 2 === 0) {
        g.fillStyle = '#0e0e11';
        g.fillRect(0, y, cssW, ROW);
      }
      g.fillStyle = e.color;
      g.fillRect(PAD, y + ROW / 2 - 3, 6, 6);
      g.fillStyle = e.op === 'text' ? '#dfe7ef' : '#a9b6c3';
      g.font = '11px Consolas, monospace';
      g.fillText(fit(g, labelOf(e), LABW - 16), PAD + 12, y + ROW / 2 + 0.5);
      g.fillStyle = e.color;
      for (let c = 0; c < n; c++) {
        if (e.cells[c]) g.fillRect(Math.round(gx + c * cw), y + 3, Math.max(1, Math.ceil(cw) - 1), ROW - 6);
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

  async function ensurePeaks() {
    if (peaks || peaksTried) return;
    peaksTried = true;
    if (!audioUrl) return;
    try {
      const buf = await (await fetch(audioUrl)).arrayBuffer();
      const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      const oac = new OAC(1, 1, 44100);
      const ab = await oac.decodeAudioData(buf);
      const ch = ab.getChannelData(0), sr = ab.sampleRate;
      const p = new Float32Array(TOTAL);
      const per = sr / FPS;
      for (let f = 0; f < TOTAL; f++) {
        const a = Math.floor(f * per), b = Math.min(ch.length, Math.floor((f + 1) * per));
        let m = 0;
        for (let i = a; i < b; i++) { const v = ch[i] < 0 ? -ch[i] : ch[i]; if (v > m) m = v; }
        p[f] = m;
      }
      let mx = 0;
      for (let i = 0; i < TOTAL; i++) if (p[i] > mx) mx = p[i];
      if (mx > 0) for (let i = 0; i < TOTAL; i++) p[i] /= mx;
      peaks = p;
    } catch { peaks = null; }
    if (open) draw();
  }

  function build(fCur) {
    if (!open) return;
    fCur = Math.max(0, Math.min(TOTAL - 1, fCur));
    const f0 = Math.max(0, fCur - PRE);
    const f1 = Math.min(TOTAL - 1, fCur + POST);
    cur = { fCur, f0, f1, lanes: collect(f0, f1) };
    meta.textContent = `帧 ${fCur} · t ${getT().toFixed(3)} s · 窗口 f${f0}–f${f1}（-${fCur - f0} / +${f1 - fCur}）· ${cur.lanes.length} 轨道`;
    draw();
    ensurePeaks();
  }

  function schedule(tNow) {
    if (!open || isPlaying()) return;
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
    const row = Math.floor((y - HEAD - AU) / ROW);
    if (y < HEAD + AU || row < 0 || row >= cur.lanes.length) { canvas.title = ''; return; }
    const e2 = cur.lanes[row];
    canvas.title = `${e2.key}\nshot: ${e2.shot} · op: ${e2.op}${e2.text ? `\ntext: ${e2.text}` : ''}`;
  });

  return {
    isOpen: () => open,
    open: () => setOpen(true),
    close: () => setOpen(false),
    schedule,
    build,
  };
}
