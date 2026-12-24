// panelkit.js — 「并发协议」面板 · 视觉复刻件（canvas 2D · 尺寸一律 CSS px）
// 出处：workspace:并发协议/panel/Web/index.html（406,389 字符 · mtime 2026-12-05 02:50:05）
//   L8-13 :root 变量 · L15-16 body 13px/1.55 "Cascadia Mono","Consolas","Microsoft YaHei UI",monospace
//   L17 .wrap(max-width 1560 · margin auto · padding 16 20 60) · L18-20 header/h1(17px 700)
//   L22-28 button/.on/.run/.paused/.debug · L33-37 .sum .cell · L39-41 h2
//   L42-45 table/th/td · L49-55 .pill · L168-173 .tab · L514-557 .rankbar/.rzone/.ritem
//   L560-583 .catbar/.cbar-item · L584-656 .wplist/.wsec-h/.wbtn
//   L699-708 .pfilter/.pgrid/.pcard · L722-767 .pcard 内件（.pid/.pk/.ptodo/.grp/.bd）
//   L218-227 .ctxmenu · L689-697 .cmenu · L640-655 .am-card · L658-685 实体状态色
//   computed style 实测：D:\Mau\Maudata\browser\639337029687270549\out\20261224_232721_000-eval.txt
// 用法：只画 1440×810 虚拟页（CSS 像素）；镜头（缩放 / 平移）由 index.js 的 cam() 给。

import * as D from './data.js';

export const P = {
  bg: '#0f1115', panel: '#161a21', panel2: '#1b2028', line: '#242a34',
  txt: '#d8dee9', dim: '#8b95a5', accent: '#4f9cf9',
  ok: '#4cba7c', warn: '#e0b355', err: '#e0605e', idle: '#5c6675',
  gold: '#e8b93e', cyan: '#56c8e8',
  onBg: '#1d2c42', hovBg: '#16233a', accBd: '#2d4a72',
  okBg: '#152a1f', okBd: '#284a37', warnBg: '#2a2315', warnBd: '#4a3d20',
  errBg: '#2a1717', errBd: '#4d2a2a', goldBg: '#302b19', goldTx: '#e6c977',
};
export const PF = { sans: '"Cascadia Mono", "Consolas", "Microsoft YaHei UI", monospace' };

const WC = new Map();
export function mw(ctx, s, size = 13, weight = 400) {
  const k = weight + '|' + size + '|' + s;
  let w = WC.get(k);
  if (w === undefined) {
    ctx.save(); ctx.font = weight + ' ' + size + 'px ' + PF.sans;
    w = ctx.measureText(String(s)).width; ctx.restore();
    WC.set(k, w);
  }
  return w;
}

// 截断到 maxW（带省略号）
export function fit(ctx, s, size, weight, maxW) {
  s = String(s);
  if (mw(ctx, s, size, weight) <= maxW) return s;
  let lo = 0, hi = s.length;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (mw(ctx, s.slice(0, mid) + '…', size, weight) <= maxW) lo = mid; else hi = mid - 1;
  }
  return s.slice(0, lo) + '…';
}

// 原始文本（不进 pick record）
export function tx(ctx, s, x, y, o = {}) {
  const prev = ctx.__pick;
  ctx.__pick = false;
  ctx.save();
  ctx.font = (o.weight ?? 400) + ' ' + (o.size ?? 13) + 'px ' + PF.sans;
  ctx.fillStyle = o.color ?? P.txt;
  ctx.textAlign = o.align ?? 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(String(s), x, y);
  ctx.restore();
  ctx.__pick = prev;
}

export function rr(ctx, x, y, w, h, r = 5, o = {}) {
  ctx.save();
  if (o.dash) ctx.setLineDash(o.dash);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (o.fill) { ctx.fillStyle = o.fill; ctx.fill(); }
  if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = o.lw ?? 1; ctx.stroke(); }
  ctx.restore();
}

export function dot(ctx, x, y, r, color) {
  ctx.save(); ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

// ── 实体 / 应用状态色（CSS 原值） ───────────────────────────────────
export const ST = {
  idle: { dot: P.ok, tagc: P.ok, bg: null, bd: null },
  online: { dot: P.ok, tagc: P.ok, bg: null, bd: null },
  news: { dot: '#4aa8dc', tagc: '#4aa8dc', bg: '#122738', bd: '#2f5d80' },
  busy: { dot: '#d7ba5b', tagc: '#d7ba5b', bg: null, bd: null },
  stalled: { dot: '#e0733c', tagc: '#e0733c', bg: '#2a1c15', bd: '#7d4530' },
  overdone: { dot: '#9a6fb5', tagc: '#9a6fb5', bg: '#1f1729', bd: '#4a3560' },
  overdoing: { dot: '#b07fd0', tagc: '#b07fd0', bg: '#241a33', bd: '#5a3f77' },
  killing: { dot: '#e06060', tagc: '#e06060', bg: '#2a1616', bd: '#7a3030' },
  off: { dot: P.idle, tagc: P.idle, bg: null, bd: null },
  unknown: { dot: '#e0733c', tagc: '#e0733c', bg: '#2a1c15', bd: '#7d4530' },
};

// ── 顶栏（header · 17px h1 + 4 页签 + 右按钮组） ─────────────────────
export function schedText(t) {
  const left = Math.max(0, Math.ceil(13 - (t % 30)));
  return '调度器 运行中 · ' + left + 's';
}

export function tabBtn(ctx, x, y, label, on) {
  const w = mw(ctx, label, 12) + 26;
  rr(ctx, x, y, w, 26, 5, { fill: on ? P.onBg : P.panel2, stroke: on ? P.accent : P.line });
  tx(ctx, label, x + w / 2, y + 17.5, { size: 12, color: on ? P.accent : P.txt, align: 'center' });
  return w;
}

export function btn(ctx, x, y, label, o = {}) {
  const size = o.size ?? 13, h = o.h ?? 27;
  const w = mw(ctx, label, size) + 24;
  const k = o.kind || '';
  const st = k === 'on' ? [P.onBg, P.accent, P.accent]
    : k === 'run' ? ['#16301f', '#2f6b45', P.ok]
    : k === 'paused' ? ['#3a2214', '#7a4a24', '#f0a860']
    : k === 'debug' ? ['#2b1f3d', '#6b4a9c', '#b48cf0']
    : [P.panel2, P.line, P.txt];
  rr(ctx, x, y, w, h, 5, { fill: st[0], stroke: st[1] });
  tx(ctx, label, x + w / 2, y + h / 2 + size * 0.35, { size, color: st[2], align: 'center' });
  return w;
}

export function header(ctx, o = {}) {
  const tab = o.tab || 'projects';
  const sub = o.sub ?? 'scheduler';
  const W = 1440;
  const st = o.schedText ?? '调度器 运行中 · 12s';
  let x = 20;
  tx(ctx, '并发协议面板', x, 37, { size: 17, weight: 700 });
  x += mw(ctx, '并发协议面板', 17, 700) + 8;
  tx(ctx, sub, x, 37, { size: 12, color: P.dim });
  x += mw(ctx, sub, 12) + 10;
  for (const [id, label] of [['work', '工作'], ['projects', '项目'], ['sched', '调度'], ['apps', '运行']]) {
    x += tabBtn(ctx, x, 21, label, id === tab) + 10;
  }
  const right = o.sched
    ? ['刷新', '自动刷新', '重扫', '跑一轮', '见证者', st, '全局暂缓', '调试模式']
    : ['见证者', st, '全局暂缓', '调试模式'];
  let rx = W - 20;
  for (const lb of right) {
    const kind = lb === st ? 'run' : lb === '自动刷新' ? 'on' : '';
    const w = mw(ctx, lb, 13) + 24;
    rx -= w;
    btn(ctx, rx, 20, lb, { kind });
    rx -= 10;
  }
  return 54;
}

// ── 四区推荐序（.rankbar：焦点 / 待办·推荐序 / 沉寂 / 归档） ──────────
export function rankBar(ctx, x, y, w, o = {}) {
  const compact = !!o.compact;
  const gap = compact ? 6 : 8;
  const zw = [Math.round(w * 0.085), Math.round(w * 0.40), Math.round(w * 0.34), 0];
  zw[3] = w - zw[0] - zw[1] - zw[2] - gap * 3;
  const zones = [
    ['focus', '焦点', D.RANK.focus, zw[0], '#2d4a72', '置顶 0'],
    ['todo', '待办 · 推荐序', D.RANK.todo, zw[1], P.line, '· 7 天内有动静'],
    ['quiet', '沉寂', D.RANK.quiet, zw[2], P.line, '· 7 天未动'],
    ['archive', '归档', D.RANK.archive, zw[3], P.line, ''],
  ];
  const fs = compact ? 10 : 11;
  const rowH = compact ? 14 : 20;
  const headH = compact ? 15 : 19;
  const pad = compact ? 7 : 9;
  const ncolOf = (id) => (id === 'todo' ? 2 : id === 'quiet' ? 4 : 1);
  let maxRows = 1;
  for (const [id, , items] of zones) {
    maxRows = Math.max(maxRows, Math.ceil(Math.max(1, items.length) / ncolOf(id)));
  }
  const H = headH + maxRows * rowH + (compact ? 4 : 8);
  let zx = x;
  for (const [id, name, items, w0, bd, sub] of zones) {
    rr(ctx, zx, y, w0, H, 7, { fill: P.panel, stroke: bd });
    let hx = zx + pad;
    const hb = y + (compact ? 11 : 14);
    tx(ctx, name, hx, hb, { size: fs, color: P.dim });
    hx += mw(ctx, name, fs) + 5;
    tx(ctx, String(items.length), hx, hb, { size: fs, weight: 700, color: P.txt });
    hx += mw(ctx, String(items.length), fs, 700) + 6;
    if (sub) tx(ctx, sub, hx, hb, { size: compact ? 9.5 : 10.5, color: P.dim });
    if (!items.length) {
      tx(ctx, '无（近期无投入）', zx + pad, y + headH + 10, { size: compact ? 10 : 10.5, color: P.dim });
    }
    const nc = ncolOf(id);
    const perCol = Math.max(1, Math.ceil(items.length / nc));
    const cw = (w0 - pad * 2) / nc;
    const maxHeat = Math.max(1, ...items.map((it) => it[1]));
    items.forEach((it, i) => {
      const c = Math.floor(i / perCol), r = i % perCol;
      ritem(ctx, zx + pad + c * cw, y + headH + r * rowH, cw, it, maxHeat, {
        compact, bar: id === 'todo',
      });
    });
    zx += w0 + gap;
  }
  return H;
}

function ritem(ctx, x, y, cw, it, maxHeat, o) {
  const [pid, heat, cnt] = it;
  const size = o.compact ? 10.5 : 11.5;
  const pad = o.compact ? 4 : 5;
  const base = y + (o.compact ? 11 : 14);
  const barW = o.compact ? 40 : 76;
  let maxW = cw - pad * 2;
  if (o.bar) maxW -= barW + 4 + (cnt ? 28 : 0);
  tx(ctx, fit(ctx, pid, size, 400, maxW), x + pad, base, { size, color: P.txt });
  if (o.bar) {
    if (cnt) tx(ctx, cnt + '次', x + cw - pad - barW - 4, base, { size: size - 1, color: P.dim, align: 'right' });
    const bx = x + cw - pad - barW;
    rr(ctx, bx, base - 5, barW, 5, 2.5, { fill: '#242424' });
    rr(ctx, bx, base - 5, Math.max(2, barW * Math.min(1, heat / maxHeat)), 5, 2.5, { fill: P.accent });
  }
}

// ── 实体条（.catbar / .cbar-item） ──────────────────────────────────
export function cbarW(ctx, o) {
  const c = !!o.compact;
  const size = c ? 10.5 : 11.5;
  const tg = c ? 9.5 : 10;
  let w = 7 + 7 + 5 + mw(ctx, o.name, size, 600) + 7;
  if (o.tag) w += 5 + mw(ctx, o.tag, tg);
  if (o.tag2) w += 5 + mw(ctx, o.tag2, tg);
  return w;
}

export function cbarItem(ctx, x, y, o) {
  const c = !!o.compact;
  const h = c ? 24 : 26;
  const size = c ? 10.5 : 11.5;
  const tg = c ? 9.5 : 10;
  const st = ST[o.state] || ST.idle;
  const w = cbarW(ctx, o);
  rr(ctx, x, y, w, h, c ? 6 : 7, {
    fill: st.bg || P.panel, stroke: st.bd || P.line, dash: o.task ? [3, 3] : null,
  });
  dot(ctx, x + 10, y + h / 2, 3.5, st.dot);
  tx(ctx, o.name, x + 17, y + h / 2 + size * 0.36, { size, weight: 600, color: P.txt });
  let rx = x + w - 7;
  if (o.tag2) { tx(ctx, o.tag2, rx, y + h / 2 + tg * 0.36, { size: tg, color: st.tagc, align: 'right' }); rx -= mw(ctx, o.tag2, tg) + 5; }
  if (o.tag) tx(ctx, o.tag, rx, y + h / 2 + tg * 0.36, { size: tg, color: st.tagc, align: 'right' });
  return w;
}

export function catBar(ctx, x, y, o = {}) {
  const compact = !!o.compact;
  const cats = o.cats || D.CATS;
  const gap = 6;
  const h = compact ? 24 : 26;
  let cx = x, cy = y, rows = 1;
  for (const [name, state, tag] of cats) {
    const w = cbarW(ctx, { name, state, tag, compact });
    if (cx + w > x + 1400) { cx = x; cy += h + gap; rows++; }
    cbarItem(ctx, cx, cy, { name, state, tag, compact });
    cx += w + gap;
  }
  return rows * (h + gap) - gap;
}

// ── 工作页 · 分类块两列瀑布（.wplist / .wsec-h / .wbtn） ───────────
export function workBlocks(ctx, x, y, w, o = {}) {
  const gap = 18;
  const colW = (w - gap) / 2;
  const hOf = (g) => 17 + g[1].length * 24 + 6;
  const hs = D.WORK_GROUPS.map(hOf);
  const total = hs.reduce((a, b) => a + b, 0);
  let acc = 0, cut = hs.length;
  for (let i = 0; i < hs.length; i++) {
    if (i > 0 && acc + hs[i] > total / 2) { cut = i; break; }
    acc += hs[i]; cut = i + 1;
  }
  const cy = [y, y];
  D.WORK_GROUPS.forEach((g, i) => {
    const col = i < cut ? 0 : 1;
    wblock(ctx, x + col * (colW + gap), cy[col], colW, g, o);
    cy[col] += hOf(g);
  });
  return Math.max(cy[0], cy[1]) - y;
}

function wblock(ctx, x, y, w, g, o) {
  const [name, pids] = g;
  tx(ctx, name, x, y + 11, { size: 10.5, color: P.accent });
  tx(ctx, String(pids.length), x + mw(ctx, name, 10.5) + 5, y + 11, { size: 9.5, color: P.dim });
  ctx.save(); ctx.fillStyle = P.line; ctx.fillRect(x, y + 15.5, w, 1); ctx.restore();
  let ry = y + 17;
  for (const pid of pids) {
    let rx = x;
    const ap = o.mounts === false ? null : ((o.mounts && o.mounts[pid]) || D.MOUNTS[pid]);
    if (ap) {
      const st = ap[2] === 'online' ? 'online' : ap[2] === 'offline' ? 'off' : 'unknown';
      rx += cbarItem(ctx, rx, ry, { name: ap[0], state: st, tag: ap[1] ? ':' + ap[1] : '', compact: true }) + 3;
      ctx.save(); ctx.fillStyle = P.line; ctx.fillRect(rx, ry + 4, 1, 16); ctx.restore();
      rx += 5;
    }
    const lv = (o.live && o.live[pid]) || D.LIVE[pid];
    if (lv) for (const [cn, cst, ctag] of lv) {
      rx += cbarItem(ctx, rx, ry, { name: cn, state: cst, tag: ctag, compact: true }) + 4;
    }
    const label = '＋ ' + pid;
    const on = o.sel === pid;
    const bw = mw(ctx, label, 11.5) + 18;
    rr(ctx, rx, ry, bw, 22, 5, { fill: on ? P.hovBg : null, stroke: on ? P.accent : P.line, dash: [3, 3] });
    tx(ctx, label, rx + 9, ry + 15.5, { size: 11.5, color: on ? P.txt : P.dim });
    ry += 24;
  }
}

// ── 项目卡（.pcard） ───────────────────────────────────────────────
export function pcardH(ctx, c) {
  const rows = c.rows || [];
  const rowBlock = rows.length ? 17 + rows.length * 24.2 : 0;
  const badgeH = (c.badges && c.badges.length) ? 27 : 0;
  return 10 + 24 + rowBlock + badgeH + 10;
}

export function pcard(ctx, x, y, w, c, o = {}) {
  const padX = 12, padT = 10;
  const rows = c.rows || [];
  const badges = c.badges || [];
  const rowBlock = rows.length ? 17 + rows.length * 24.2 : 0;
  const badgeH = badges.length ? 27 : 0;
  const h = 10 + 24 + rowBlock + badgeH + 10;
  rr(ctx, x, y, w, h, 7, { fill: o.sel ? P.hovBg : P.panel, stroke: o.sel ? P.accent : P.line });
  // head
  let hx = x + padX;
  const midY = y + padT + 15;
  if (c.zone) { tx(ctx, c.zone, hx, midY, { size: 11, color: P.dim }); hx += mw(ctx, c.zone, 11) + 9; }
  const pidW = mw(ctx, c.pid, 14, 700) + 22;
  rr(ctx, hx, y + padT, pidW, 22, 9, { fill: P.hovBg, stroke: P.accBd });
  tx(ctx, c.pid, hx + pidW / 2, y + padT + 15.5, { size: 14, weight: 700, color: P.accent, align: 'center' });
  hx += pidW + 9;
  if (c.pk) {
    const pkW = mw(ctx, c.pk, 11.5, 700) + 20;
    const kc = c.pkCls === 'pk-base' ? ['#241a33', '#4a3a6b', '#c3a8f5']
      : c.pkCls === 'pk-app' ? ['#152a1f', '#284a37', '#7fd1a0']
      : [P.hovBg, P.accBd, P.accent];
    rr(ctx, hx, y + padT + 1, pkW, 20, 9, { fill: kc[0], stroke: kc[1] });
    tx(ctx, c.pk, hx + pkW / 2, y + padT + 15, { size: 11.5, weight: 700, color: kc[2], align: 'center' });
    hx += pkW + 9;
  }
  // right: st + ver
  let rxx = x + w - padX;
  const sc = { 'st-undel': [P.idle, '#333c4a', null], 'st-pause': [P.warn, P.warnBd, P.warnBg], 'st-busy': [P.ok, P.okBd, P.okBg], 'st-agree': [P.accent, P.accBd, P.hovBg] }[c.st[1]] || [P.idle, '#333c4a', null];
  const stW = mw(ctx, c.st[0], 11) + 18;
  rr(ctx, rxx - stW, y + padT + 2, stW, 20, 10, { fill: sc[2] || null, stroke: sc[1] });
  tx(ctx, c.st[0], rxx - stW + stW / 2, y + padT + 15, { size: 11, color: sc[0], align: 'center' });
  rxx -= stW + 7;
  tx(ctx, c.ver, rxx, y + padT + 15, { size: 11, color: P.dim, align: 'right' });
  rxx -= mw(ctx, c.ver, 11) + 7;
  const titleW = rxx - hx - 4;
  if (titleW > 24) tx(ctx, fit(ctx, c.title, 11.5, 400, titleW), hx, y + padT + 15, { size: 11.5, color: P.txt });
  // rows
  if (rows.length) {
    const rb0 = y + padT + 24;
    ctx.save(); ctx.fillStyle = P.line; ctx.fillRect(x + padX, rb0 + 8, w - padX * 2, 1); ctx.restore();
    let ry = rb0 + 9 + 15;
    for (const r of rows) { prow(ctx, x + padX, ry, w - padX * 2, r); ry += 24.2; }
  }
  // badges
  if (badges.length) {
    const by = y + padT + 24 + rowBlock + 4;
    let bx = x + padX;
    for (const [text, cls] of badges) {
      const bc = cls.includes('todo') ? [P.accent, P.accBd, P.hovBg]
        : cls.includes('anom') ? [P.err, P.errBd, P.errBg]
        : cls.includes('part') ? [P.warn, P.warnBd, P.warnBg]
        : [P.dim, P.line, P.panel2];
      const bw = mw(ctx, text, 11) + 16;
      rr(ctx, bx, by, bw, 18, 10, { fill: bc[2], stroke: bc[1] });
      tx(ctx, text, bx + bw / 2, by + 13, { size: 11, color: bc[0], align: 'center' });
      bx += bw + 6;
    }
  }
  return h;
}

export function prow(ctx, x, y, w, r) {
  const cls = r.cls || '';
  const gs = 10.5;
  let gx = x;
  if (cls.includes('wvit')) {
    ctx.save(); ctx.fillStyle = '#33445e'; ctx.fillRect(x, y - 15, 2, 22); ctx.restore();
    gx = x + 10;
  } else if (cls.includes('wvdec') || cls.includes('wvstat') || cls.includes('wvval')) {
    gx = x + 26;
  }
  const gw = mw(ctx, r.grp, gs, 700) + 12;
  let grpColor = P.goldTx, grpBg = P.goldBg;
  let descColor = '#e6edf3', descWeight = 400;
  if (cls.includes('wvit')) { grpColor = P.dim; grpBg = null; descColor = '#f2f5fa'; descWeight = 600; }
  if (cls.includes('wvdec')) { grpColor = P.goldTx; grpBg = P.goldBg; descColor = P.dim; }
  if (cls.includes('wvdec') && cls.includes('rec')) { grpColor = P.warn; descColor = P.warn; }
  if (cls.includes('wvstat')) { grpColor = P.cyan; grpBg = null; descColor = '#8fd8ec'; }
  if (cls.includes('wvval')) { grpColor = P.cyan; grpBg = null; descColor = P.cyan; }
  if (cls.includes('wvrep')) { grpColor = P.dim; grpBg = null; descColor = P.txt; descWeight = 500; }
  if (grpBg) rr(ctx, gx, y - 11, gw, 15, 5, { fill: grpBg });
  tx(ctx, r.grp, gx + (grpBg ? 6 : 0), y, { size: gs, weight: 700, color: grpColor });
  const dx = gx + gw + 12;
  const tgW = r.tg ? mw(ctx, r.tg, 11) + 8 : 0;
  tx(ctx, fit(ctx, r.desc, 11, descWeight, w - (dx - x) - tgW), dx, y, { size: 11, weight: descWeight, color: descColor });
  if (r.tg) tx(ctx, r.tg, x + w, y, { size: 11, color: P.dim, align: 'right' });
}

// ── 菜单（.ctxmenu / .cmenu） ───────────────────────────────────────
export function ctxMenu(ctx, x, y, o = {}) {
  const items = o.items || [];
  const w = o.w || 200;
  const head = o.head || '';
  const rowH = 26;
  const h = 8 + (head ? 24 : 0) + items.length * rowH;
  rr(ctx, x, y, w, h, 7, { fill: P.panel2, stroke: '#3a4352' });
  let yy = y + 4;
  if (head) {
    tx(ctx, fit(ctx, head, 10.5, 400, w - 20), x + 10, yy + 13, { size: 10.5, color: P.idle });
    ctx.save(); ctx.fillStyle = P.line; ctx.fillRect(x + 8, yy + 19, w - 16, 1); ctx.restore();
    yy += 24;
  }
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (it === null) { ctx.save(); ctx.fillStyle = P.line; ctx.fillRect(x + 6, yy + rowH / 2, w - 12, 1); ctx.restore(); yy += rowH; continue; }
    const on = o.hot === i;
    if (on) rr(ctx, x + 4, yy + 2, w - 8, rowH - 4, 5, { fill: '#22304a' });
    tx(ctx, it, x + 12, yy + 17, { size: 12, color: on ? '#cfe2ff' : P.txt });
    yy += rowH;
  }
  return h;
}

export function cMenu(ctx, x, y, o = {}) {
  const items = o.items || [];
  const w = o.w || 196;
  const head = o.head || '';
  const rowH = 25;
  const h = 8 + (head ? 25 : 0) + items.length * rowH;
  rr(ctx, x, y, w, h, 7, { fill: P.panel2, stroke: '#333b48' });
  let yy = y + 4;
  if (head) {
    tx(ctx, fit(ctx, head, 11, 400, w - 18), x + 9, yy + 13, { size: 11, color: P.dim });
    ctx.save(); ctx.fillStyle = P.line; ctx.fillRect(x + 8, yy + 20, w - 16, 1); ctx.restore();
    yy += 25;
  }
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (it === null) { ctx.save(); ctx.fillStyle = P.line; ctx.fillRect(x + 4, yy + rowH / 2, w - 8, 1); ctx.restore(); yy += rowH; continue; }
    tx(ctx, it, x + 10, yy + 16, { size: 12.5, color: P.txt });
    yy += rowH;
  }
  return h;
}

// ── 挂载选择框（.am-card） ──────────────────────────────────────────
export function amCard(ctx, x, y, o = {}) {
  const w = o.w || 440;
  const items = o.items || [];
  const rowH = 26;
  const h = 30 + 22 + 8 + items.length * rowH + 46;
  rr(ctx, x, y, w, h, 10, { fill: '#131a26', stroke: P.line });
  tx(ctx, '挂载到工作区', x + 12, y + 20, { size: 12.5, weight: 600, color: P.txt });
  if (o.app) tx(ctx, o.app, x + 12 + mw(ctx, '挂载到工作区', 12.5, 600) + 8, y + 20, { size: 11, color: P.dim });
  tx(ctx, o.sub || '点项目 = 挂上 / 再点取消（可挂多个）· 运行页那条不删 · 不建猫', x + 12, y + 42, { size: 10.5, color: P.dim });
  let yy = y + 52;
  for (const it of items) {
    if (it.on) rr(ctx, x + 6, yy, w - 12, rowH - 2, 6, { fill: '#16283c' });
    tx(ctx, it.on ? '☑' : '☐', x + 14, yy + 17, { size: 12, color: it.on ? P.ok : P.dim });
    tx(ctx, it.pid, x + 32, yy + 17, { size: 11.5, color: P.txt });
    tx(ctx, it.meta || '', x + w - 14, yy + 17, { size: 10, color: P.dim, align: 'right' });
    yy += rowH;
  }
  ctx.save(); ctx.fillStyle = P.line; ctx.fillRect(x, yy + 4, w, 1); ctx.restore();
  const bw = mw(ctx, '完成', 12) + 24;
  rr(ctx, x + w - 12 - bw, yy + 12, bw, 26, 5, { fill: P.panel2, stroke: '#3a4352' });
  tx(ctx, '完成', x + w - 12 - bw / 2, yy + 29, { size: 12, color: P.txt, align: 'center' });
  return h;
}

// ── 代码块（terminal / log） ───────────────────────────────────────
export function logBox(ctx, x, y, w, lines, o = {}) {
  const size = o.size ?? 11.8;
  const lh = o.lh ?? 19;
  const pad = 10;
  const h = pad * 2 + lines.length * lh;
  rr(ctx, x, y, w, h, 7, { fill: P.panel, stroke: P.line });
  let yy = y + pad + size;
  for (const ln of lines) {
    if (typeof ln === 'string') tx(ctx, ln, x + pad, yy, { size, color: P.txt });
    else tx(ctx, ln.t, x + pad, yy, { size, color: ln.c || P.txt });
    yy += lh;
  }
  return h;
}

// ── 整页：工作页 ───────────────────────────────────────────────────
export function pageWork(ctx, o = {}) {
  const t = o.t || 0;
  let y = header(ctx, { tab: 'work', schedText: schedText(t) });
  tx(ctx, o.meta || '工作页 · 48 项目 · 四区推荐序 2026-12-22 08:31', 20, y + 11, { size: 12, color: P.dim });
  y += 20;
  y += rankBar(ctx, 20, y, 1400, { compact: true, t }) + 6;
  y += catBar(ctx, 20, y, { compact: true }) + 8;
  workBlocks(ctx, 20, y, 1400, o);
  return y;
}

// ── 整页：项目页 ───────────────────────────────────────────────────
export function pageProj(ctx, o = {}) {
  const t = o.t || 0;
  const view = o.view || 'route';
  let y = header(ctx, { tab: 'projects', schedText: schedText(t) });
  tx(ctx, o.meta || ('卡片 48 · 条目 Σ351 · 可派 42 · 设计未兑现 Σ58 · 异常 Σ81 · 索引 2026-12-24 18:18 · 视图：待办 区 · 卡面：' + (view === 'todo' ? '按 todo' : '按路线')), 20, y + 11, { size: 12, color: P.dim });
  y += 20;
  y += rankBar(ctx, 20, y, 1400, { t }) + 10;
  y += catBar(ctx, 20, y, { compact: false }) + 12;
  y = pfilter(ctx, 20, y, 1400, view) + 12;
  // pgrid：3 列 × 460
  const cards = o.cards || [D.CARD_KOTONOHA, D.CARD_PROTOCOL, D.CARD_MAU];
  let cx = 20, cy = y, col = 0;
  for (const c of cards) {
    if (view === 'todo') pcardTodo(ctx, cx, cy, 460, c);
    else pcard(ctx, cx, cy, 460, c);
    cx += 470; col++;
    if (col === 3) { col = 0; cx = 20; cy += 300; }
  }
  return y;
}

export function pfilter(ctx, x, y, w, view) {
  let bx = x;
  bx += btn(ctx, bx, y, view === 'todo' ? '按 todo' : '按路线', { kind: 'on', size: 11.5, h: 24 }) + 10;
  ctx.save(); ctx.fillStyle = P.line; ctx.fillRect(bx, y + 2, 1, 20); ctx.restore();
  bx += 10;
  const fl = [['全部', true], ['有待办', false], ['有异常', false], ['全绿', false]];
  for (const [lb, on] of fl) {
    bx += btn(ctx, bx, y, lb, { kind: on ? 'on' : '', size: 11.5, h: 24 }) + 6;
  }
  // search input
  bx += 4;
  rr(ctx, bx, y, 210, 26, 5, { fill: P.panel2, stroke: P.line });
  tx(ctx, 'pid / 定位 / 身份', bx + 9, y + 17, { size: 12, color: P.dim });
  return y + 26;
}

// 按 todo 卡面（头 + todo 行 + 徽标行）
export function pcardTodo(ctx, x, y, w, c) {
  const rows = c.todoRows || D.TODO_ROWS;
  const phantom = { ...c, rows: rows.map(([g, d, tg]) => ({ cls: '', grp: g, desc: d, tg })), badges: c.badges };
  return pcard(ctx, x, y, w, phantom);
}

// ── 整页：运行页 ───────────────────────────────────────────────────
export function pageApps(ctx, o = {}) {
  const t = o.t || 0;
  let y = header(ctx, { tab: 'apps', schedText: schedText(t) });
  tx(ctx, o.meta || '应用 20 条 · 在线 8 · 离线 9 · 声明不可判 3 · 探活 2026-12-24 23:33', 20, y + 11, { size: 12, color: P.dim });
  y += 22;
  // section h2：应用
  tx(ctx, '应用', 20, y + 12, { size: 12, color: P.dim });
  tx(ctx, '声明面 = state/knobs/apps.json（人写）· 状态 = 现探（不落盘）', 20 + mw(ctx, '应用', 12) + 8, y + 12, { size: 11, color: P.idle });
  ctx.save(); ctx.fillStyle = P.line; ctx.fillRect(20, y + 20, 1400, 1); ctx.restore();
  y += 30;
  // 分组
  const groups = [];
  for (const [g, name, port, state, auto] of D.APPS2) {
    let grp = groups.find((x) => x[0] === g);
    if (!grp) groups.push(grp = [g, []]);
    grp[1].push([name, port, state, auto]);
  }
  for (const [g, items] of groups) {
    tx(ctx, g, 20, y + 11, { size: 11, color: P.accent });
    tx(ctx, String(items.length), 20 + mw(ctx, g, 11) + 6, y + 11, { size: 10, color: P.dim });
    ctx.save(); ctx.fillStyle = P.line; ctx.fillRect(20, y + 16, 1400, 1); ctx.restore();
    y += 22;
    let cx = 20, cy = y;
    for (const [name, port, state, auto] of items) {
      const st = state === 'online' ? 'online' : state === 'offline' ? 'off' : 'unknown';
      const ptag = port ? ':' + port : '';
      const stag = state === 'online' ? '在线' : state === 'offline' ? '离线' : '声明不可判';
      const w0 = cbarW(ctx, { name, state: st, tag: ptag, tag2: stag });
      if (cx + w0 > 1420) { cx = 20; cy += 32; }
      cbarItem(ctx, cx, cy, { name, state: st, tag: ptag, tag2: stag });
      if (auto) {
        // ap-auto 小标
        const ax = cx + w0 + 4;
        rr(ctx, ax, cy + 7, 30, 14, 7, { fill: null, stroke: '#2d4a52' });
        tx(ctx, '自动', ax + 15, cy + 18, { size: 9, color: P.cyan, align: 'center' });
      }
      cx += w0 + 6 + (auto ? 34 : 0);
    }
    y = cy + 26 + 12;
  }
  return y;
}

// ── 浏览器壳（顶部地址栏——只给全景镜头用） ─────────────────────────
export function browserBar(ctx, url = '127.0.0.1:8767') {
  ctx.save();
  ctx.fillStyle = '#0b0d11'; ctx.fillRect(0, 0, 1440, 26);
  ctx.fillStyle = P.line; ctx.fillRect(0, 26, 1440, 1);
  ctx.restore();
  for (let i = 0; i < 3; i++) dot(ctx, 20 + i * 16, 13, 4.5, ['#3a3f47', '#3a3f47', '#3a3f47'][i]);
  rr(ctx, 150, 5, 520, 17, 8, { fill: '#151920', stroke: P.line });
  tx(ctx, url, 166, 17, { size: 11, color: P.dim });
  return 27;
}
