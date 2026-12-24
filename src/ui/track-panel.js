// track-panel.js — preview「音画轨道」侧栏（v2.60）。
//   · 最上：整片进度条（#tracksProg · 点/拖跳帧 · 标出当前 91 帧窗口）
//   · 音轨：不用 wav —— 直接 import 乐谱模块（buildTheme(duration)）· 每乐器一轨（音符块按音高落位）
//   · 元素轨道：pick record key 行 × 帧列（当前帧前 30 + 后 60 帧）
//   · 模式：简略（只列窗口内在场元素）/ 详细（全片元素全表 · 首次切换时后台分片扫描）
//   · 播放中：跟随（白线固定在第 30 列不动· 内容滚动）——帧缓存滑窗，每 tick 最多补采 1 帧
// 画布为虚拟滚动（sticky 画布 + spacer · 只画可见行）——详细模式 1800 行也不炸画布。
export function setupTrackPanel({ btn, panel, body, canvas, spacer, meta, closeBtn, top, prog, modeEl, viewCanvas, detail, film, pick, getT, seek, isPlaying, scoreUrl }) {
  const FPS = film.fps || 30;
  const TOTAL = Math.max(1, Math.round(film.duration * FPS));
  const PRE = 30, POST = 60;
  const ROW = 20, IROW = 28, HEAD = 26, SEP = 8, PAD = 8, LABW = 186;

  let open = false;
  let cur = null;              // { fCur, f0, f1, lanes }
  let timer = null;
  let mode = 'brief';          // brief | detail
  let allElems = null;         // 详细：全片元素（按 firstFrame 排）
  let allScan = { running: false, upTo: 0 };
  let scrollY = 0;
  let scrollRaf = 0;

  // 滑窗帧缓存：frame → [{key,op,text,shot}]
  const frameCache = new Map();
  let scoreTracks = null;
  let scoreTried = false;
  let scoreLoad = null;

  const frameOf = (t) => Math.min(TOTAL - 1, Math.max(0, Math.floor(t * FPS + 1e-6)));
  const colorOf = (op) => (op === 'text' ? '#ff8a5c' : op === 'image' ? '#7fcf9f' : '#4f9bd0');
  const INST_COLORS = { pad: '#9b8cf0', bass: '#3f9fd6', pluck: '#ffb14a', bell: '#7fd6a6', hat: '#8f98a3', kick: '#ff7a5c', snare: '#ffd166' };

  // ── 乐谱（乐器轨）────────────────────────────────────────────────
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

  // ── 帧采集（缓存）────────────────────────────────────────────────
  function collectFrame(f) {
    film.renderFrame(f / FPS + 1e-4);
    const recs = [];
    const rr = pick.records;
    for (let i = 0; i < rr.length; i++) {
      const r = rr[i];
      recs.push({ key: r.key, op: r.op, text: r.text || '', shot: r.shot || '', box: r.box ? r.box.slice() : null, font: r.font || '', color: r.color || '' });
    }
    frameCache.set(f, recs);
    return recs;
  }
  function ensureRange(f0, f1) {
    let miss = 0;
    for (let f = f0; f <= f1; f++) if (!frameCache.has(f)) miss++;
    if (!miss) return false;
    for (let f = f0; f <= f1; f++) if (!frameCache.has(f)) collectFrame(f);
    film.renderFrame(getT());   // 还原当前帧
    return true;
  }
  function lanesFromRange(f0, f1) {
    const n = f1 - f0 + 1;
    const map = new Map();
    for (let f = f0; f <= f1; f++) {
      const arr = frameCache.get(f) || [];
      for (let i = 0; i < arr.length; i++) {
        const r = arr[i];
        let e = map.get(r.key);
        if (!e) {
          e = { key: r.key, op: r.op, text: r.text, shot: r.shot, cells: new Uint8Array(n), first: f - f0, color: colorOf(r.op) };
          map.set(r.key, e);
        }
        e.cells[f - f0] = 1;
      }
    }
    return [...map.values()].sort((a, b) =>
      a.first - b.first || ((a.op === 'text' ? 0 : 1) - (b.op === 'text' ? 0 : 1)) || a.key.localeCompare(b.key));
  }

  // ── 详细模式：全片元素扫描（分片，不阻塞）────────────────────────
  function startAllScan() {
    if (allScan.running || allElems) return;
    allScan.running = true;
    const map = new Map();
    let f = 0;
    const CHUNK = 36;
    const step = () => {
      const end = Math.min(TOTAL, f + CHUNK);
      for (; f < end; f++) {
        film.renderFrame(f / FPS + 1e-4);
        const rr = pick.records;
        for (let i = 0; i < rr.length; i++) {
          const r = rr[i];
          if (!map.has(r.key)) map.set(r.key, { key: r.key, op: r.op, text: r.text || '', shot: r.shot || '', firstFrame: f });
        }
      }
      film.renderFrame(getT());
      allScan.upTo = f;
      if (f < TOTAL) {
        if (open && mode === 'detail') meta.textContent = `详细扫描中… ${f}/${TOTAL} 帧 · 已见 ${map.size} 元素`;
        setTimeout(step, 0);
      } else {
        allScan.running = false;
        allElems = [...map.values()].sort((a, b) =>
          a.firstFrame - b.firstFrame || ((a.op === 'text' ? 0 : 1) - (b.op === 'text' ? 0 : 1)) || a.key.localeCompare(b.key));
        if (open) { updateMeta(); draw(); }
      }
    };
    setTimeout(step, 0);
  }

  function detailLanes() {
    const out = cur.lanes.slice();
    const seen = new Set(out.map((e) => e.key));
    for (const a of allElems) {
      if (seen.has(a.key)) continue;
      out.push({ key: a.key, op: a.op, text: a.text, shot: a.shot, cells: null, color: colorOf(a.op) });
    }
    return out;
  }

  // ── 元素详情（点行 → 临时展开 · 单元素 · 无叠层/无主画布高亮）──────
  let detailKey = null;
  function recAt(f, key) {
    const arr = frameCache.get(f);
    if (arr) for (const r of arr) if (r.key === key) return r;
    return null;
  }
  function hideDetail() {
    detailKey = null;
    if (detail && detail.el) detail.el.classList.remove('on');
    if (open) draw();
  }
  function showDetail(lane) {
    if (!detail || !detail.el) return;
    if (detailKey === lane.key) { hideDetail(); return; }   // 再点同一行 → 收起
    detailKey = lane.key;
    // 找该元素的一帧：优先当前帧 → 窗内首个在场帧 → 详细模式退「首次出现帧」
    let f = null;
    if (lane.cells) {
      const iCur = cur.fCur - cur.f0;
      let idx = lane.cells[iCur] ? iCur : -1;
      if (idx < 0) for (let i = 0; i < lane.cells.length; i++) if (lane.cells[i]) { idx = i; break; }
      if (idx >= 0) f = cur.f0 + idx;
    } else if (allElems) {
      const a = allElems.find((x) => x.key === lane.key);
      if (a) f = a.firstFrame;
    }
    let rec = f != null ? recAt(f, lane.key) : null;
    if (!rec && f != null) {
      film.renderFrame(f / FPS + 1e-4);
      const rr = pick.records;
      for (let i = 0; i < rr.length; i++) {
        const r = rr[i];
        if (r.key === lane.key) {
          rec = { key: r.key, op: r.op, text: r.text || '', shot: r.shot || '', box: r.box ? r.box.slice() : null, font: r.font || '', color: r.color || '' };
          break;
        }
      }
      film.renderFrame(getT());
    }
    const ov = pick.overrides ? pick.overrides.get(lane.key) : null;
    const cut = (s, n) => (s.length > n ? s.slice(0, n) + '…' : s);
    detail.title.textContent = `${lane.op}${lane.text ? `  “${cut(lane.text, 42)}”` : ''}`;
    const L = [];
    L.push(`${lane.op}${lane.text ? `  "${cut(lane.text, 60)}"` : ''}  @ ${f != null ? `t=${(f / FPS).toFixed(3)} · f${f}` : '未在当前窗口'}`);
    if (rec && rec.box) L.push(`shot: ${rec.shot}   box: ${rec.box.map((v) => Math.round(v)).join(', ')}`);
    else L.push(`shot: ${lane.shot || '?'}   box: —（不在当前 91 帧窗口）`);
    if (rec) L.push(rec.font ? `font: ${rec.font}` : (rec.color ? `color: ${rec.color}` : ''));
    L.push(`key: ${lane.key}`);
    L.push(`callsite: ${String(lane.key).split('|')[0]}`);
    L.push(`override: ${JSON.stringify(ov || null)}   (Alt+方向键 微调 · Shift ×10)`);
    detail.meta.textContent = L.filter(Boolean).join('\n');
    // 缩略图：该元素 box 的当前画面裁片（同 preview 点选预览；不改主画布 · 无叠层高亮）
    let drewThumb = false;
    if (detail.thumb && rec && rec.box && viewCanvas) {
      const W = 1920, H = 1080;
      const needTmp = f !== frameOf(getT());
      if (needTmp) film.renderFrame(f / FPS + 1e-4);
      try {
        const sb = pick.boxToScreen ? pick.boxToScreen(rec.box) : rec.box;
        const s = viewCanvas.width / W;
        const pad = 10;
        const x0 = Math.max(0, Math.floor((sb[0] - pad) * s));
        const y0 = Math.max(0, Math.floor((sb[1] - pad) * s));
        const x1 = Math.min(viewCanvas.width, Math.ceil((sb[2] + pad) * s));
        const y1 = Math.min(viewCanvas.height, Math.ceil((sb[3] + pad) * s));
        const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
        const sc = Math.min(260 / w, 150 / h, 4);
        detail.thumb.width = Math.max(1, Math.round(w * sc));
        detail.thumb.height = Math.max(1, Math.round(h * sc));
        const c = detail.thumb.getContext('2d');
        c.imageSmoothingEnabled = true;
        c.clearRect(0, 0, detail.thumb.width, detail.thumb.height);
        c.drawImage(viewCanvas, x0, y0, w, h, 0, 0, detail.thumb.width, detail.thumb.height);
        drewThumb = true;
      } catch { drewThumb = false; }
      if (needTmp) film.renderFrame(getT());
    }
    if (detail.thumb) detail.thumb.style.display = drewThumb ? 'block' : 'none';
    detail.el.classList.add('on');
    detail.el.scrollTop = 0;
    draw();
  }

  function shortKey(key) {
    const parts = String(key).split('|');
    const cs = parts[0] || '';
    const ord = parts[3] ? +parts[3] : 1;
    const m = /:(\d+):(\d+)$/.exec(cs);
    const tail = cs.split('/').pop() || '';
    const f = tail.replace(/:\d+:\d+$/, '');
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
  const curLanes = () => (mode === 'detail' && allElems ? detailLanes() : cur ? cur.lanes : []);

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

  // ── 主画布（虚拟滚动：只画可见行）──────────────────────────────
  function draw() {
    if (!cur) return;
    const lanes = curLanes();
    const inst = scoreTracks || [];
    const { cssW, gx, gw, cw, n } = metrics();
    const totalH = HEAD + inst.length * IROW + SEP + lanes.length * ROW + 12;
    const viewH = Math.max(120, body.clientHeight || 400);
    const cvH = Math.min(totalH, viewH);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cvH * dpr);
    canvas.style.width = cssW + 'px';
    canvas.style.height = cvH + 'px';
    if (spacer) spacer.style.height = Math.max(0, totalH - cvH) + 'px';
    const sy = Math.max(0, Math.min(body.scrollTop || 0, Math.max(0, totalH - cvH)));
    scrollY = sy;
    const g = canvas.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#0c0c0e';
    g.fillRect(0, 0, cssW, cvH);
    const vy0 = sy, vy1 = sy + cvH;

    // 标尺（相对当前帧）
    if (vy0 < HEAD) {
      g.font = '10px Consolas, monospace';
      g.textBaseline = 'middle';
      g.textAlign = 'center';
      for (let rel = -PRE; rel <= POST; rel += 10) {
        const f = cur.fCur + rel;
        if (f < cur.f0 || f > cur.f1) continue;
        const x = gx + (f - cur.f0) * cw + cw / 2;
        g.fillStyle = '#8b98a6';
        g.fillText(rel === 0 ? '0' : rel > 0 ? `+${rel}` : String(rel), x, 12 - sy);
        g.fillStyle = '#26262b';
        g.fillRect(Math.round(x) - 0.5, 20 - sy, 1, 6);
      }
    }

    // 乐器轨
    const t0s = cur.f0 / FPS, t1s = (cur.f1 + 1) / FPS;
    const secW = gw / Math.max(1e-6, t1s - t0s);
    let y = HEAD;
    g.font = '11px Consolas, monospace';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    for (let k = 0; k < inst.length; k++) {
      const yy = y + k * IROW;
      if (yy + IROW < vy0 || yy > vy1) continue;
      const tr = inst[k];
      const drawY = yy - sy;
      g.fillStyle = k % 2 ? '#0e0e11' : '#101014';
      g.fillRect(0, drawY, cssW, IROW);
      const col = INST_COLORS[tr.voice] || '#9aa4ae';
      let cnt = 0;
      for (const nt of tr.notes) if (nt[0] + nt[1] > t0s && nt[0] < t1s) cnt++;
      g.fillStyle = col;
      g.fillRect(PAD, drawY + IROW / 2 - 3, 6, 6);
      g.fillStyle = '#cfd8e3';
      g.fillText(fit(g, `♪ ${tr.voice} · ${cnt}`, LABW - 16), PAD + 12, drawY + IROW / 2 + 0.5);
      g.fillStyle = col;
      for (const nt of tr.notes) {
        const a = Math.max(nt[0], t0s), b = Math.min(nt[0] + nt[1], t1s);
        if (b <= a) continue;
        const x = gx + (a - t0s) * secW;
        const w = Math.max(2, (b - a) * secW - 1);
        const v = tr.hi > tr.lo ? (nt[2] - tr.lo) / (tr.hi - tr.lo) : 0.5;
        const by = drawY + IROW - 6 - v * (IROW - 12);
        g.fillRect(x, by, w, 4);
      }
    }
    y += inst.length * IROW;

    // 分隔（乐器 ↔ 元素）
    if (y + SEP > vy0 && y < vy1) {
      g.fillStyle = '#1e1e24';
      g.fillRect(0, y + Math.floor(SEP / 2) - sy, cssW, 1);
    }
    y += SEP;

    // 元素轨道（只画可见行）
    const i0 = Math.max(0, Math.floor((vy0 - y) / ROW));
    const i1 = Math.min(lanes.length - 1, Math.ceil((vy1 - y) / ROW));
    for (let i = i0; i <= i1; i++) {
      const e = lanes[i];
      const yy = y + i * ROW - sy;
      if (i % 2 === 0) {
        g.fillStyle = '#0e0e11';
        g.fillRect(0, yy, cssW, ROW);
      }
      g.fillStyle = e.color;
      g.fillRect(PAD, yy + ROW / 2 - 3, 6, 6);
      g.fillStyle = e.op === 'text' ? '#dfe7ef' : '#a9b6c3';
      g.font = '11px Consolas, monospace';
      g.fillText(fit(g, labelOf(e), LABW - 16), PAD + 12, yy + ROW / 2 + 0.5);
      if (e.cells) {
        g.fillStyle = e.color;
        for (let c = 0; c < n; c++) {
          if (e.cells[c]) g.fillRect(Math.round(gx + c * cw), yy + 3, Math.max(1, Math.ceil(cw) - 1), ROW - 6);
        }
      }
    }

    // 当前帧竖线 + 顶三角（白线：跟随播放时固定在第 30 列）
    const cx = gx + (cur.fCur - cur.f0) * cw + cw / 2;
    g.fillStyle = '#f4f1ea';
    g.fillRect(Math.round(cx) - 0.5, 0, 1, cvH);
    g.beginPath();
    g.moveTo(cx - 4, 0); g.lineTo(cx + 4, 0); g.lineTo(cx, 7);
    g.closePath();
    g.fill();
  }

  body.addEventListener('scroll', () => {
    if (!open || scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => { scrollRaf = 0; if (open) draw(); });
  });
  window.addEventListener('resize', () => { if (open) draw(); });

  // ── meta / 模式 ────────────────────────────────────────────────
  function updateMeta() {
    if (!cur) return;
    const nInst = scoreTracks ? scoreTracks.length : 0;
    let elemTxt;
    if (mode === 'detail') {
      elemTxt = allElems ? `元素 全片 ${allElems.length}（窗内 ${cur.lanes.length}）`
        : allScan.running ? `元素 详细扫描 ${allScan.upTo}/${TOTAL}` : `元素 ${cur.lanes.length}`;
    } else elemTxt = `元素 ${cur.lanes.length} 轨`;
    meta.textContent = `帧 ${cur.fCur} · t ${getT().toFixed(3)} s · 窗口 f${cur.f0}–f${cur.f1}（-${cur.fCur - cur.f0} / +${cur.f1 - cur.fCur}）· 乐 ${nInst} 轨 · ${elemTxt}`;
  }
  function syncModeBtns() {
    if (!modeEl) return;
    for (const b of modeEl.querySelectorAll('button')) b.classList.toggle('on', b.dataset.m === mode);
  }
  function setMode(m) {
    if (m !== 'brief' && m !== 'detail') return;
    if (mode === m) return;
    mode = m;
    syncModeBtns();
    if (mode === 'detail' && !allElems && !allScan.running) startAllScan();
    updateMeta();
    draw();
  }
  if (modeEl) {
    modeEl.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b && b.dataset.m) setMode(b.dataset.m);
    });
    syncModeBtns();
  }

  // ── 窗口装配 ───────────────────────────────────────────────────
  function build(fCur) {
    if (!open) return;
    fCur = Math.max(0, Math.min(TOTAL - 1, fCur));
    const f0 = Math.max(0, fCur - PRE);
    const f1 = Math.min(TOTAL - 1, fCur + POST);
    ensureRange(f0, f1);
    cur = { fCur, f0, f1, lanes: lanesFromRange(f0, f1) };
    updateMeta();
    draw();
    drawProg();
    ensureScore();
  }

  // 播放中跟随：白线固定（列 30）· 内容滚动 · 每 tick 至多补采 1 帧
  function follow(fCur) {
    const f0 = Math.max(0, fCur - PRE);
    const f1 = Math.min(TOTAL - 1, fCur + POST);
    ensureRange(f0, f1);
    cur = { fCur, f0, f1, lanes: lanesFromRange(f0, f1) };
    for (const k of [...frameCache.keys()]) if (k < f0 - PRE) frameCache.delete(k);
    draw();
    if (fCur % 6 === 0) updateMeta();
    drawProg();
  }

  function schedule(tNow) {
    if (!open) return;
    drawProg();
    const fCur = frameOf(tNow);
    if (isPlaying()) {
      if (cur && cur.fCur === fCur) return;
      follow(fCur);
      return;
    }
    if (cur && cur.fCur === fCur) return;
    clearTimeout(timer);
    timer = setTimeout(() => build(frameOf(getT())), 140);
  }

  function setOpen(v) {
    open = v;
    panel.classList.toggle('open', open);
    btn.classList.toggle('on', open);
    if (open) { body.scrollTop = 0; build(frameOf(getT())); }
    else {
      clearTimeout(timer);
      detailKey = null;
      if (detail && detail.el) detail.el.classList.remove('on');
    }
  }

  btn.onclick = () => setOpen(!open);
  closeBtn.onclick = () => setOpen(false);
  if (detail && detail.close) detail.close.onclick = () => hideDetail();

  canvas.addEventListener('click', (e) => {
    if (!cur) return;
    const r = canvas.getBoundingClientRect();
    const { gx, cw, n } = metrics();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top + scrollY;
    const nInst = scoreTracks ? scoreTracks.length : 0;
    const instEnd = HEAD + nInst * IROW;
    const lanes = curLanes();
    const row = Math.floor((y - instEnd - SEP) / ROW);
    if (y >= instEnd + SEP && row >= 0 && row < lanes.length) {
      showDetail(lanes[row]);        // 点元素行 → 临时展开该元素详情（单元素 · 无叠层）
      if (x < gx) return;            // 点标签列：只看详情，不跳帧
    } else if (x < gx) return;
    const col = Math.floor((x - gx) / cw);
    if (col < 0 || col >= n) return;
    seek((cur.f0 + col) / FPS + 1e-4);
  });
  canvas.addEventListener('mousemove', (e) => {
    if (!cur) return;
    const r = canvas.getBoundingClientRect();
    const y = e.clientY - r.top + scrollY;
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
    const lanes = curLanes();
    const row = Math.floor((y - instEnd - SEP) / ROW);
    if (y < instEnd + SEP || row < 0 || row >= lanes.length) { canvas.title = ''; return; }
    const e2 = lanes[row];
    canvas.title = `${e2.key}\nshot: ${e2.shot} · op: ${e2.op}${e2.text ? `\ntext: ${e2.text}` : ''}`;
  });

  return {
    isOpen: () => open,
    open: () => setOpen(true),
    close: () => setOpen(false),
    schedule,
    build,
    setMode,
    stats: () => ({
      inst: scoreTracks ? scoreTracks.length : 0,
      lanes: cur ? cur.lanes.length : 0,
      mode,
      total: allElems ? allElems.length : 0,
      scanning: allScan.running,
      fCur: cur ? cur.fCur : -1,
      f0: cur ? cur.f0 : -1,
      lineCol: cur ? cur.fCur - cur.f0 : -1,
      scrollY,
      prog: !!prog,
    }),
  };
}
