// pick-ui.js — preview 的 pick 交互（design-shape §2.4）。
// hover → 橙框高亮（只高亮，不浮字框）；click → 面板（信息 + 组件预览小图）；
// Alt+方向键 → 微调 override（1px，Shift 10px）；导出 pick-overrides.json。
import { Pick } from '../engine/pick.js';

const LS_KEY = 'kotonoha-pick-overrides';

export function setupPickUi({ canvas, stage, host, W = 1920, H = 1080, getT, redraw }) {
  // 高亮框（放在 stage 里，绝对定位）
  const box = document.createElement('div');
  box.style.cssText = 'position:absolute;border:1px solid #ffb060;background:rgba(255,176,96,.10);pointer-events:none;display:none;box-sizing:border-box;z-index:5;';
  stage.appendChild(box);

  const meta = document.createElement('pre');
  meta.style.cssText = 'margin:0;white-space:pre-wrap;font:12px/1.5 Consolas,monospace;color:#9fc0de;';
  const cap = document.createElement('div');
  cap.style.cssText = 'margin-top:6px;color:#5f87ab;font:12px/1.4 Consolas,monospace;';
  const thumb = document.createElement('canvas');
  thumb.style.cssText = 'display:none;max-width:480px;margin-top:4px;border:1px solid #2b4460;background:#05070a;';
  const tools = document.createElement('div');
  tools.style.cssText = 'margin-top:6px;display:flex;gap:8px;align-items:center;';
  const btn = document.createElement('button');
  btn.textContent = '导出 pick-overrides.json';
  btn.style.display = 'none';   // 默认隐藏：有 override（微调过）才出现
  btn.onclick = () => {
    const blob = new Blob([JSON.stringify(Pick.exportOverrides(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'pick-overrides.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const count = document.createElement('span');
  count.style.cssText = 'color:#5f87ab;font:12px Consolas,monospace;';
  tools.append(btn, count);
  host.append(tools, meta, cap, thumb);

  // 启动载入：localStorage 优先；pick-overrides.json 只补 localStorage 没有的 key
  const lsObj = (() => {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch { return null; }
  })();
  if (lsObj) Pick.importOverrides(lsObj);
  const showCount = () => {
    const n = Pick.overrides.size;
    count.textContent = `overrides: ${n}`;
    btn.style.display = n > 0 ? '' : 'none';
  };
  showCount();
  fetch('./pick-overrides.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => {
      if (!j) return;
      const o = j.overrides || j;
      let added = 0;
      for (const [k, v] of Object.entries(o || {})) {
        if (!Pick.overrides.has(k) && v && typeof v === 'object') { Pick.overrides.set(k, { dx: +v.dx || 0, dy: +v.dy || 0 }); added++; }
      }
      if (added) { showCount(); redraw(); }
    })
    .catch(() => { /* 没有文件就跳过 */ });

  const save = () => { localStorage.setItem(LS_KEY, JSON.stringify(Pick.exportOverrides())); showCount(); };

  const rect = () => canvas.getBoundingClientRect();
  const vxy = (e) => {
    const r = rect();
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
  };
  const place = (el, vb) => {
    const sr = stage.getBoundingClientRect(), vr = rect();
    const sx = vr.width / W, sy = vr.height / H;
    el.style.left = `${vr.left - sr.left + vb[0] * sx}px`;
    el.style.top = `${vr.top - sr.top + vb[1] * sy}px`;
    el.style.width = `${(vb[2] - vb[0]) * sx}px`;
    el.style.height = `${(vb[3] - vb[1]) * sy}px`;
  };

  const desc = (r) => {
    const t = r.text ? (r.text.length > 60 ? `${r.text.slice(0, 60)}…` : r.text) : '';
    return [
      `${r.op}${t ? `  "${t}"` : ''}  @ t=${Pick.t.toFixed(3)}`,
      `shot: ${r.shot}   box: ${r.box.map((v) => Math.round(v)).join(', ')}`,
      r.font ? `font: ${r.font}` : (r.color ? `color: ${r.color}` : ''),
      `key: ${r.key}`,
      `callsite: ${r.callsite}`,
      `override: ${JSON.stringify(Pick.overrides.get(r.key) || null)}   (Alt+方向键 微调 · Shift ×10)`,
    ].filter(Boolean).join('\n');
  };

  let selected = null;
  const renderPreview = (r) => {
    const sb = Pick.boxToScreen(r.box);
    const s = canvas.width / W, pad = 10;
    const x0 = Math.max(0, Math.floor((sb[0] - pad) * s));
    const y0 = Math.max(0, Math.floor((sb[1] - pad) * s));
    const x1 = Math.min(canvas.width, Math.ceil((sb[2] + pad) * s));
    const y1 = Math.min(canvas.height, Math.ceil((sb[3] + pad) * s));
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    const sc = Math.min(480 / w, 240 / h, 4);
    thumb.width = Math.max(1, Math.round(w * sc));
    thumb.height = Math.max(1, Math.round(h * sc));
    const c = thumb.getContext('2d');
    c.imageSmoothingEnabled = true;
    c.drawImage(canvas, x0, y0, w, h, 0, 0, thumb.width, thumb.height);
    cap.textContent = `component · ${r.op}${r.text ? ` "${r.text.slice(0, 30)}"` : ''} · ${Math.round(r.box[2] - r.box[0])}×${Math.round(r.box[3] - r.box[1])}`;
  };

  canvas.addEventListener('mousemove', (e) => {
    const [x, y] = vxy(e);
    const r = Pick.hit(x, y);
    if (!r) { box.style.display = 'none'; return; }
    box.style.display = 'block';
    box.style.borderColor = selected && selected.key === r.key ? '#7fd6ff' : '#ffb060';
    place(box, Pick.boxToScreen(r.box));
  });
  canvas.addEventListener('mouseleave', () => { box.style.display = 'none'; });
  canvas.addEventListener('click', (e) => {
    const [x, y] = vxy(e);
    const r = Pick.hit(x, y);
    selected = r;
    host.dataset.key = r ? r.key : '';
    if (!r) { meta.textContent = ''; cap.textContent = ''; thumb.style.display = 'none'; return; }
    thumb.style.display = 'block';
    meta.textContent = desc(r);
    renderPreview(r);
    place(box, Pick.boxToScreen(r.box));
  });
  window.addEventListener('keydown', (e) => {
    if (!selected || !e.altKey || !e.key.startsWith('Arrow')) return;
    const k = e.shiftKey ? 10 : 1;
    const d = e.key === 'ArrowLeft' ? [-k, 0] : e.key === 'ArrowRight' ? [k, 0] : e.key === 'ArrowUp' ? [0, -k] : [0, k];
    const cur = Pick.overrides.get(selected.key) || { dx: 0, dy: 0 };
    Pick.overrides.set(selected.key, { dx: cur.dx + d[0], dy: cur.dy + d[1] });
    save();
    e.preventDefault();
    redraw();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const nr = Pick.records.find((x) => x.key === selected.key);
      if (nr) { selected = nr; meta.textContent = desc(nr); renderPreview(nr); place(box, Pick.boxToScreen(nr.box)); }
    }));
  });
}
