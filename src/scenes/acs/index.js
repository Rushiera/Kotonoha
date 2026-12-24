// src/scenes/acs/index.js — 「ACS」宣传片 v5（120 s · 5 幕 · 19 镜 · 30 fps）
// 一条连续的面板操作 —— 同一块 /panel 界面贯穿全片（顶栏 + 九区导航常驻，内容在同一块屏上演进）：
//   打开面板 → 概览 → 自检 → 选目标 → 目标抽屉 → 判形总表 → 命令台 → begin → span → evidence → 两闸 → end
//   → 回读 → 三产物 → verdict → 归因 → 边界 → 收
// 素材不复用：不铺 pack 底 —— 画面里的每个元素都是 UI 上的信息（读数 / 行 / 条 / 灯 / 光标）。
// 事实来源：ccbp:templates/skill package/ACS.md · ACS/01 · ACS/03 · ACS/04 · ccbp:Project/ACS/project.md
//           · ext/panel 九区 · reports/runs/r-20261116-0001.trace.json（实测投影）
import { K, makeSeg, hero, T, rect, dot, cursor, rawText, MONO } from '../shared.js';
import { wrapLines } from '../../engine/type.js';

export const SEGMENTS = [
  { id: 'a1', n: 1, name: '打开面板', start: 0, end: 22.5 },
  { id: 'a2', n: 2, name: '选目标', start: 22.5, end: 45 },
  { id: 'a3', n: 3, name: '命令台', start: 45, end: 80 },
  { id: 'a4', n: 4, name: '回读', start: 80, end: 105 },
  { id: 'a5', n: 5, name: '收', start: 105, end: 120 },
];

const NAME = 'ACS';
const { clamp, easeOutCubic, alpha } = K;
const ease = (lt, a, b) => easeOutCubic(clamp((lt - a) / Math.max(0.001, b - a)));

// ── 面板几何（全片一块屏）──────────────────────────────────────────
const PX = 56, PY = 118, PW = 1808, PH = 850;
const TOPH = 56;
const NAVW = 244;
const MX = PX + NAVW;      // 300
const MY = PY + TOPH;      // 174
const MB = PY + PH;        // 968
const CX0 = 336, CX1 = 1828;
const CW = CX1 - CX0;      // 1492

const NAVS = ['概览', '形态与模式', '目标', '命令台', '台账', '摩擦', '能力', '工具包', '日志'];
const ZONES = [
  ['概览', '/panel/api/summary + /session'],
  ['形态与模式', '档案 mode / form'],
  ['目标', '档案 + /panel/api/presence'],
  ['命令台', '/ops + /op + /exec'],
  ['台账', '磁盘 + /baseline'],
  ['摩擦', '/feedback'],
  ['能力', '/capability'],
  ['工具包', '目录实读'],
  ['日志', '/log'],
];
const FLOW = ['1 打开面板', '2 选目标', '3 命令台', '4 回读', '5 收'];

// ── 小件 ──────────────────────────────────────────────────────────
/** mono 行（rawText，不产生 pick record） */
function code(ctx, env, str, x, y, { size = 28, weight = 500, color, align = 'left' } = {}) {
  rawText(ctx, str, x, y, { fonts: MONO, size, weight, color: color || env.cfg.palette.ink, align });
}

/** 折行文本（逐行走 T —— 字号 ≥26，进 pick） */
function Tblock(ctx, env, str, x, y, maxW, { size = 26, weight = 500, color, lh = 32 } = {}) {
  const lines = wrapLines(ctx, str, maxW, { fonts: env.cfg.fonts, size, weight });
  let yy = y;
  for (const ln of lines) {
    if (ln) T(ctx, env, ln, x, yy, { size, weight, color, align: 'left' });
    yy += lh;
  }
  return yy;
}

/** 面板壳：顶栏 + 九区导航 + 页脚（全片常驻 —— 同一块屏） */
function shell(ctx, env, active = 0, a = 1) {
  const p = env.cfg.palette;
  rect(ctx, PX, PY, PW, PH, { fill: 'rgba(255,255,255,0.02)', stroke: alpha(p.ink, 0.2 * a), lw: 2 });
  rect(ctx, PX, PY, PW, TOPH, { fill: alpha(p.ink, 0.05 * a) });
  T(ctx, env, 'ACS', PX + 26, PY + 38, { size: 30, weight: 700, color: alpha(p.accent, a), align: 'left' });
  code(ctx, env, 'Agent Control Surface', PX + 104, PY + 36, { size: 21, color: alpha(p.ink, 0.42 * a) });
  code(ctx, env, 'v0.77.0', PX + 400, PY + 36, { size: 21, color: alpha(p.accent, 0.85 * a) });
  dot(ctx, PX + PW - 574, PY + 28, 6, alpha(p.accent, 0.9 * a));
  code(ctx, env, '127.0.0.1:18590 · targets 27 · runs 164', PX + PW - 22, PY + 36, { size: 21, color: alpha(p.ink, 0.48 * a), align: 'right' });

  for (let i = 0; i < NAVS.length; i++) {
    const y = MY + 16 + i * 62;
    const on = i === active;
    if (on) rect(ctx, PX + 12, y, NAVW - 24, 50, { fill: alpha(p.accent, 0.13 * a), stroke: alpha(p.accent, 0.55 * a), lw: 2 });
    T(ctx, env, NAVS[i], PX + 32, y + 34, { size: 27, weight: on ? 700 : 500, color: on ? alpha(p.accent, a) : alpha(p.ink, 0.5 * a), align: 'left' });
  }
  code(ctx, env, '127.0.0.1:18590', PX + 22, MB - 46, { size: 21, color: alpha(p.ink, 0.38 * a) });
  code(ctx, env, '面板只读为主 · 写面仅常驻控制', PX + 22, MB - 18, { size: 20, color: alpha(p.ink, 0.28 * a) });
}

/** 主区页头：标题 + 右侧 hint + 分隔线 */
function zoneHead(ctx, env, title, hint) {
  const p = env.cfg.palette;
  T(ctx, env, title, CX0, 246, { size: 42, weight: 700, color: p.ink, align: 'left' });
  if (hint) code(ctx, env, hint, CX1, 242, { size: 23, color: alpha(p.ink, 0.45), align: 'right' });
  rect(ctx, CX0, 264, CW, 2, { fill: alpha(p.ink, 0.14) });
}

/** 底部流程条：同一趟操作的 5 步 —— 当前步高亮（内容连贯的锚） */
function flowStrip(ctx, env, step) {
  const p = env.cfg.palette;
  for (let i = 0; i < FLOW.length; i++) {
    const on = i === step;
    T(ctx, env, FLOW[i], CX1 - (FLOW.length - 1 - i) * 176, 940, {
      size: 26, weight: on ? 700 : 500,
      color: on ? p.accent : alpha(p.ink, 0.26), align: 'right',
    });
  }
}

/** 光标 + 点击涟漪（从 from 滑到 x,y，tClick 时刻点击） */
function clickFx(ctx, env, x, y, lt, tClick, { from = [x + 120, y - 50], s = 0.85 } = {}) {
  const p = env.cfg.palette;
  const u = ease(lt, tClick - 0.5, tClick);
  if (lt >= tClick - 0.5 && lt <= tClick + 0.8) {
    const fade = lt > tClick + 0.35 ? clamp(1 - (lt - tClick - 0.35) / 0.45) : 1;
    const cx = from[0] + (x - from[0]) * u;
    const cy = from[1] + (y - from[1]) * u;
    ctx.save();
    ctx.globalAlpha *= fade;
    cursor(ctx, cx, cy, s, p.ink);
    ctx.restore();
  }
  const rp = clamp((lt - tClick) / 0.55);
  if (rp > 0 && rp < 1) {
    ctx.save();
    ctx.strokeStyle = alpha(p.accent, (1 - rp) * 0.95);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 8 + 46 * rp, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

/** 点左侧导航（九区之一） */
function clickNav(ctx, env, idx, lt, tClick = 0.35) {
  const y = MY + 16 + idx * 62 + 26;
  clickFx(ctx, env, PX + 96, y, lt, tClick, { from: [PX + 240, y + 44], s: 0.8 });
}

/** 白场（撞点）—— 全片只用一次（a5-final） */
function whiteField(ctx, env) {
  rect(ctx, 0, 0, env.W, env.H, { fill: env.cfg.palette.ink });
}

/** 白场上的低熵动（motion() 的暗色版） */
function sweepDark(ctx, t, W, H, a = 0.12) {
  const prev = ctx.__pick;
  ctx.__pick = false;
  ctx.save();
  const period = 6;
  const ph = (((t % period) + period) % period) / period;
  const y = 110 + ph * (H - 220);
  const g = ctx.createLinearGradient(0, y - 26, 0, y + 26);
  g.addColorStop(0, 'rgba(12,17,22,0)');
  g.addColorStop(0.5, `rgba(12,17,22,${a})`);
  g.addColorStop(1, 'rgba(12,17,22,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, y - 26, W, 52);
  ctx.restore();
  ctx.__pick = prev;
}

// ── 数据（实测 · 来自 ACS 仓）─────────────────────────────────────
const TROWS = ['livo', 'comfyui', 'qqbotb', 'fileclean', 'rs-jxl', 'kkfetch', 'comfydock', 'hime', 'clashverge', 'koikatu', 'cgss', 'blender'];
const TMODE = ['contract', 'contract', 'contract', 'contract', 'contract', 'contract', 'contract', 'break', 'break', 'break', 'break', 'break'];
const RUNS = [
  ['r-20261122-0006', 'blender', 'ok', '251 ms'],
  ['r-20261122-0005', 'cgss', 'ok', '563 ms'],
  ['r-20261122-0004', 'cgss', 'ok', '402 ms'],
  ['r-20261122-0003', 'koikatu', 'ok', '160 ms'],
  ['r-20261122-0002', 'koikatu', 'fail', '42 ms'],
  ['r-20261122-0001', 'koikatu', 'fail', '43 ms'],
];
const OPS = [
  'session.create', 'session.list', 'session.release',
  'run.begin', 'run.span', 'run.event', 'run.end',
  'trace.get', 'capability.get', 'feedback.list',
  'feedback.stats', 'feedback.proposals', 'baseline.snapshot',
  'baseline.diff', 'baseline.list', 'health.get',
  'version.get', 'log.get', 'exec.run',
  'cmd.run', 'action.status',
];
const WRITE_OPS = new Set(['run.begin', 'run.span', 'run.event', 'run.end', 'baseline.snapshot', 'exec.run', 'cmd.run']);
const SPANS = [
  { id: 's1', layer: 'context', start: 9890, dur: 22489, ev: 26668, detail: 'probe · GET /capability：tiers 五档（L4=partial）+ limitations 按目标全集' },
  { id: 's2', layer: 'tool', start: 32583, dur: 7296, ev: 35982, detail: 'probe · GET /ops：count=21，run.begin 声明 I7 三层与 evidence 形状' },
  { id: 's3', layer: 'exec', start: 40087, dur: 7409, ev: 44390, detail: 'probe · 本 Run 未改目标：exec 层显式记录（无写类事件，故不涉 I5）' },
];
const RUN_TOTAL = 50880;

/** 目标档案表（a2-targets 与 a2-drawer 共用） */
function targetTable(ctx, env, a = 1, hot = -1, hotA = 0) {
  const p = env.cfg.palette;
  TROWS.forEach((nm, i) => {
    if (a <= 0) return;
    const y = 322 + i * 46;
    const isHot = i === hot && hotA > 0;
    if (isHot) rect(ctx, CX0 - 8, y - 32, CW + 16, 44, { fill: alpha(p.accent, 0.12 * hotA), stroke: alpha(p.accent, 0.7 * hotA), lw: 2 });
    code(ctx, env, nm, CX0 + 16, y, { size: 28, color: alpha(p.ink, (isHot ? 0.98 : 0.72) * a) });
    const bx = CX0 + 380;
    rect(ctx, bx, y - 27, 150, 34, { stroke: alpha(TMODE[i] === 'break' ? p.ink : p.accent, 0.5 * a), lw: 2 });
    T(ctx, env, TMODE[i], bx + 75, y - 2, { size: 26, weight: 600, color: alpha(TMODE[i] === 'break' ? p.ink : p.accent, 0.9 * a) });
  });
}

/** Run 时间轴（a3-spans 与 a4-trace 共用）—— 三条 Span 按真实 ms 摆位 + event 点 */
function gantt(ctx, env, lt) {
  const p = env.cfg.palette;
  const X = (ms) => CX0 + (CX1 - CX0) * (ms / RUN_TOTAL);
  for (let s = 0; s <= 50; s += 10) {
    const x = X(s * 1000);
    rect(ctx, x, 312, 1, 470, { fill: alpha(p.ink, 0.08) });
    code(ctx, env, `${s}s`, x + 6, 302, { size: 20, color: alpha(p.ink, 0.32) });
  }
  SPANS.forEach((sp, i) => {
    const y = 366 + i * 168;
    const a = ease(lt, 0.3 + i * 0.5, 0.8 + i * 0.5);
    if (a <= 0) return;
    code(ctx, env, `${sp.id} · ${sp.layer}`, CX0, y, { size: 30, weight: 700, color: alpha(p.accent, a) });
    code(ctx, env, `${(sp.dur / 1000).toFixed(1)} s`, CX1, y, { size: 26, color: alpha(p.ink, 0.6 * a), align: 'right' });
    const bx = X(sp.start), bw = X(sp.start + sp.dur) - bx;
    rect(ctx, bx, y + 16, Math.max(4, bw * a), 26, { fill: alpha(p.accent, 0.32 * a), stroke: alpha(p.accent, 0.85 * a), lw: 2 });
    dot(ctx, X(sp.ev), y + 29, 8, alpha(p.ink, 0.9 * a));
    code(ctx, env, sp.detail, CX0, y + 78, { size: 25, color: alpha(p.ink, 0.25 + 0.6 * a) });
  });
}

/** 幕内装配：makeSeg 的 prefix 拼成完整 shot id（a1-open） */
function mk(env, t0, prefix, items) {
  return makeSeg(env, t0, prefix, NAME, items);
}

// ── 幕 1 · 打开面板（0–22.5）──────────────────────────────────────
function buildA1(env, t0 = 0) {
  const { W, H } = env, p = env.cfg.palette;
  return mk(env, t0, 'a1', [
    { id: 'open', dt: 5.5, chrome: false, draw(ctx, lt, gt) {
      // 冷开：敲 GET /panel → 200 → 九区落位（同一块屏，从这一刻起不换）
      const cmd = '$ curl -s http://127.0.0.1:18590/panel';
      const n = Math.floor(cmd.length * clamp(lt / 1.0));
      const fade0 = clamp(1 - (lt - 1.9) / 0.5);
      if (lt < 2.4) code(ctx, env, cmd.slice(0, n), 140, 430, { size: 42, color: alpha(p.ink, 0.82 * fade0) });
      if (lt > 1.1 && lt < 2.5) {
        const r = '200 text/html · 九区 · 只读为主';
        const m = Math.floor(r.length * clamp((lt - 1.1) / 0.6));
        const fade1 = clamp(1 - (lt - 2.0) / 0.5);
        code(ctx, env, r.slice(0, m), 140, 520, { size: 52, weight: 700, color: alpha(p.accent, fade1) });
      }
      const rev = ease(lt, 2.2, 3.0);
      if (rev > 0) {
        shell(ctx, env, 0, rev);
        for (let i = 0; i < ZONES.length; i++) {
          const a = ease(lt, 2.7 + i * 0.1, 3.2 + i * 0.1);
          if (a <= 0) continue;
          const c = i % 3, r = Math.floor(i / 3);
          const x = CX0 + c * 504, y = 286 + r * 222;
          rect(ctx, x, y, 484, 202, { fill: alpha(p.ink, 0.035 * a), stroke: alpha(p.ink, 0.2 * a), lw: 2 });
          T(ctx, env, ZONES[i][0], x + 26, y + 72, { size: 36, weight: 700, color: alpha(p.ink, 0.16 + 0.8 * a), align: 'left' });
          code(ctx, env, ZONES[i][1], x + 26, y + 122, { size: 22, color: alpha(p.ink, 0.42 * a) });
        }
      }
    } },
    { id: 'overview', dt: 7, draw(ctx, lt, gt) {
      shell(ctx, env, 0);
      clickNav(ctx, env, 0, lt, 0.35);
      zoneHead(ctx, env, '概览', 'GET /panel/api/summary · 服务态 · 台账三数 · 最近 Run · 会话');

      const cards = [
        ['服务', 'v0.77.0', 'node 24 · 127.0.0.1:18590', 36],
        ['目标', '27', '22 contract · 5 break', 36],
        ['台账', '164 / 164 / 153', 'runs / feedback / gaps', 30],
        ['最近 Run', 'r-20261122-0006', 'blender · outcome ok', 27],
      ];
      cards.forEach(([k, v, n, vs], i) => {
        const a = ease(lt, 0.25 + i * 0.16, 0.7 + i * 0.16);
        if (a <= 0) return;
        const x = CX0 + i * 377;
        rect(ctx, x, 286, 361, 148, { fill: alpha(p.ink, 0.035 * a), stroke: alpha(p.ink, 0.22 * a), lw: 2 });
        T(ctx, env, k, x + 20, 326, { size: 26, weight: 500, color: alpha(p.ink, 0.5 * a), align: 'left' });
        code(ctx, env, v, x + 20, 380, { size: vs, weight: 700, color: alpha(p.ink, 0.95 * a) });
        code(ctx, env, n, x + 20, 418, { size: 21, color: alpha(p.ink, 0.45 * a) });
      });

      T(ctx, env, '最近 Run', CX0, 500, { size: 30, weight: 700, align: 'left' });
      code(ctx, env, '最新 10 条 · 点击看详情', CX0 + 150, 498, { size: 22, color: alpha(p.ink, 0.42) });
      const hx = [CX0 + 20, CX0 + 470, CX0 + 660, CX0 + 830];
      code(ctx, env, 'run_id', hx[0], 540, { size: 22, color: alpha(p.ink, 0.4) });
      code(ctx, env, '目标', hx[1], 540, { size: 22, color: alpha(p.ink, 0.4) });
      code(ctx, env, 'outcome', hx[2], 540, { size: 22, color: alpha(p.ink, 0.4) });
      code(ctx, env, '耗时', hx[3], 540, { size: 22, color: alpha(p.ink, 0.4) });
      RUNS.forEach((r, i) => {
        const a = ease(lt, 1.3 + i * 0.18, 1.75 + i * 0.18);
        if (a <= 0) return;
        const y = 580 + i * 46;
        code(ctx, env, r[0], hx[0], y, { size: 26, color: alpha(p.ink, 0.85 * a) });
        code(ctx, env, r[1], hx[1], y, { size: 26, color: alpha(p.ink, 0.7 * a) });
        T(ctx, env, r[2], hx[2], y, { size: 26, weight: 700, color: r[2] === 'ok' ? alpha(p.accent, a) : alpha(p.ink, 0.4 * a), align: 'left' });
        code(ctx, env, r[3], hx[3], y, { size: 26, color: alpha(p.ink, 0.55 * a) });
      });
      code(ctx, env, '同目标写模式独占 · 第二个写会话 → 409 TARGET_BUSY', CX0, 890, { size: 22, color: alpha(p.ink, 0.45) });
      flowStrip(ctx, env, 0);
    } },
    { id: 'selfcheck', dt: 10, draw(ctx, lt, gt) {
      shell(ctx, env, 0);
      zoneHead(ctx, env, '档 0 · 上工自检', '≤4 次免握手 GET · 每轮第一件事');
      const rows = [
        ['curl 127.0.0.1:18590/health', 'ok:true · targets.count 27'],
        ['curl 127.0.0.1:18590/capability', 'tiers[] · limitations[]'],
        ['curl 127.0.0.1:18590/ops', 'count=21 · coverage.missing=[]'],
      ];
      rows.forEach(([cmd, res], i) => {
        const a = ease(lt, 0.5 + i * 1.0, 1.0 + i * 1.0);
        if (a <= 0) return;
        const y = 330 + i * 130;
        rect(ctx, CX0, y - 56, CW, 104, { fill: alpha(p.ink, 0.03 * a), stroke: alpha(i === 2 ? p.accent : p.ink, (i === 2 ? 0.45 : 0.2) * a), lw: 2 });
        dot(ctx, CX0 + 34, y + 2, 9, alpha(p.accent, a));
        code(ctx, env, cmd, CX0 + 70, y + 10, { size: 32, color: alpha(p.ink, 0.3 + 0.62 * a) });
        code(ctx, env, '→', CX0 + 700, y + 10, { size: 32, color: alpha(p.ink, 0.3 * a) });
        code(ctx, env, res, CX0 + 760, y + 10, { size: 30, weight: 600, color: alpha(p.accent, a) });
      });
      if (lt > 4.2) hero(ctx, env, '三条都过 = 活着，且面齐', lt - 4.2, 5.8, { y: 830, size: 72 });
      code(ctx, env, '时点值只认本轮实读 · targets.count 是档案份数，不是在线数', CX0, 902, { size: 22, color: alpha(p.ink, 0.42) });
      flowStrip(ctx, env, 0);
    } },
  ]);
}

// ── 幕 2 · 选目标（22.5–45）──────────────────────────────────────
function buildA2(env, t0 = 22.5) {
  const { W, H } = env, p = env.cfg.palette;
  return mk(env, t0, 'a2', [
    { id: 'targets', dt: 7.5, draw(ctx, lt, gt) {
      shell(ctx, env, 2);
      clickNav(ctx, env, 2, lt, 0.35);
      zoneHead(ctx, env, '目标档案 · 27 份', '22 contract · 5 break · 档案目录实读');
      const ta = ease(lt, 0.4, 0.9);
      const hotA = ease(lt, 4.2, 4.6);
      targetTable(ctx, env, ta, 0, hotA);
      clickFx(ctx, env, CX0 + 200, 322 - 8, lt, 4.2, { from: [CX0 + 420, 520], s: 0.9 });
      code(ctx, env, '… 另 15 份 · 共 27 · 22 contract · 5 break', CX0, 890, { size: 22, color: alpha(p.ink, 0.45) });
      code(ctx, env, '在线面随时点变 · 按 entry / launch 逐条实测', CX0 + 560, 890, { size: 22, color: alpha(p.ink, 0.45) });
      flowStrip(ctx, env, 1);
    } },
    { id: 'drawer', dt: 8.5, draw(ctx, lt, gt) {
      shell(ctx, env, 2);
      targetTable(ctx, env, 0.26, 0, 1);
      // 抽屉：从右滑入（同一块屏上的一个面板）
      const u = ease(lt, 0.15, 0.9);
      const dx = 1150 + (1 - u) * 760;
      rect(ctx, dx, MY, 714, MB - MY, { fill: 'rgba(11,16,21,0.98)', stroke: alpha(p.accent, 0.55), lw: 2 });
      if (u < 1) return;   // 抽屉完全就位才写内容（否则文字 box 会落在画布外）
      const x0 = dx + 28;

      T(ctx, env, '目标 · livo', x0, 228, { size: 36, weight: 700, align: 'left', color: p.accent });
      rect(ctx, x0, 244, 658, 2, { fill: alpha(p.ink, 0.2) });

      const kv = [
        ['target_id', 'livo'],
        ['form / mode', 'a · contract'],
        ['接入状态', '在线'],
      ];
      kv.forEach(([k, v], i) => {
        code(ctx, env, k, x0, 292 + i * 44, { size: 22, color: alpha(p.ink, 0.42) });
        T(ctx, env, v, x0 + 220, 292 + i * 44, { size: 28, weight: 600, align: 'left', color: p.ink });
      });

      code(ctx, env, 'launch', x0, 428, { size: 22, color: alpha(p.ink, 0.42) });
      let yy = Tblock(ctx, env,
        '文件面目标，无常驻进程：工程根 + CLI（out\\channel\\livo.exe）+ Cubism Core + moc3check 齐备即在场；驱动走 /exec（cwd 锁 root），ACS 不代起进程。',
        x0, 458, 658, { size: 26, weight: 500, color: alpha(p.ink, 0.86), lh: 32 });

      code(ctx, env, 'limitations · 4', x0, yy + 20, { size: 22, color: alpha(p.ink, 0.42) });
      const lims = [
        '文件面无像素 / 控件树——/shot /ui /controls 无等价物',
        '在场判据来自文件事实（工程根 / CLI / Core / 校验器）',
        'log 面读 out\\logs 最新一份尾部；since_supported=false',
        '一次运行才产生产物；跨运行内存态不保留',
      ];
      let ly = yy + 52;
      lims.forEach((s, i) => {
        code(ctx, env, `${i + 1}`, x0, ly, { size: 22, color: alpha(p.accent, 0.8) });
        ly = Tblock(ctx, env, s, x0 + 30, ly, 628, { size: 26, color: alpha(p.ink, 0.8), lh: 31 }) + 10;
      });
      code(ctx, env, 'baseline  runnable: true · 2026-11-11', x0, Math.min(ly + 10, 936), { size: 24, color: alpha(p.ink, 0.55) });
    } },
    { id: 'verdicts', dt: 6.5, draw(ctx, lt, gt) {
      shell(ctx, env, 2);
      zoneHead(ctx, env, '判形总表', '判据名单 + 扫描实况 · verdicts.json · 只读派生面');
      const cards = [
        ['本次扫描', '425', '冻结快照'],
        ['已接入', '27', '命中 35'],
        ['判不接', '25', '名单 19'],
        ['判可接', '5', '名单 4'],
        ['不在判形面', '360', '11 类'],
        ['判形面', '已扫尽', '扫过 2 批'],
      ];
      cards.forEach(([k, v, n], i) => {
        const a = ease(lt, 0.25 + i * 0.18, 0.75 + i * 0.18);
        if (a <= 0) return;
        const c = i % 3, r = Math.floor(i / 3);
        const x = CX0 + c * 504, y = 292 + r * 216;
        rect(ctx, x, y, 484, 196, { fill: alpha(p.ink, 0.035 * a), stroke: alpha(p.ink, 0.22 * a), lw: 2 });
        T(ctx, env, k, x + 24, y + 44, { size: 26, color: alpha(p.ink, 0.5 * a), align: 'left' });
        code(ctx, env, v, x + 24, y + 122, { size: 64, weight: 700, color: alpha(i === 5 ? p.accent : p.ink, 0.95 * a) });
        code(ctx, env, n, x + 24, y + 168, { size: 22, color: alpha(p.ink, 0.45 * a) });
      });
      if (lt > 3.2) T(ctx, env, '判形条目必须带 evidence · 无证据一律 UNVERIFIED', W / 2, 836, { size: 40, weight: 700, color: alpha(p.accent, ease(lt, 3.2, 3.7)) });
      flowStrip(ctx, env, 1);
    } },
  ]);
}

// ── 幕 3 · 命令台（45–80）────────────────────────────────────────
function buildA3(env, t0 = 45) {
  const { W, H } = env, p = env.cfg.palette;
  return mk(env, t0, 'a3', [
    { id: 'ops', dt: 6, draw(ctx, lt, gt) {
      shell(ctx, env, 3);
      clickNav(ctx, env, 3, lt, 0.35);
      zoneHead(ctx, env, '命令台 · 指令目录', 'GET /ops · count=21 · coverage.missing=[]');
      OPS.forEach((o, i) => {
        const a = ease(lt, 0.3 + i * 0.05, 0.75 + i * 0.05);
        if (a <= 0) return;
        const c = i % 3, r = Math.floor(i / 3);
        const x = CX0 + c * 504, y = 286 + r * 78;
        const hot = o === 'run.begin' ? ease(lt, 4.4, 4.8) : 0;
        rect(ctx, x, y, 484, 66, {
          fill: alpha(p.ink, (0.03 + 0.08 * hot) * a),
          stroke: alpha(hot > 0.2 ? p.accent : p.ink, (0.2 + 0.6 * hot) * a), lw: 2,
        });
        code(ctx, env, o, x + 20, y + 42, { size: 28, weight: hot > 0.2 ? 700 : 500, color: alpha(hot > 0.2 ? p.accent : p.ink, 0.35 + 0.55 * a) });
        if (WRITE_OPS.has(o)) dot(ctx, x + 462, y + 20, 5, alpha(p.accent, 0.7 * a));
      });
      clickFx(ctx, env, CX0 + 242, 286 + 78 + 33, lt, 5.0, { from: [CX0 + 560, 286 + 78 + 120], s: 0.85 });
      code(ctx, env, '覆盖自证 12/12 · exec.run 拒绝清单 81 条 · 点行可填命令台', CX0, 900, { size: 22, color: alpha(p.ink, 0.45) });
      flowStrip(ctx, env, 2);
    } },
    { id: 'begin', dt: 7, draw(ctx, lt, gt) {
      shell(ctx, env, 3);
      zoneHead(ctx, env, 'POST /run · begin', 'run_id 由服务签发');
      rect(ctx, CX0, 286, CW, 360, { fill: 'rgba(0,0,0,0.35)', stroke: alpha(p.ink, 0.22), lw: 2 });
      code(ctx, env, 'POST /run', CX0 + 24, 334, { size: 32, weight: 700, color: p.accent });
      code(ctx, env, 'X-ACS-Session: s-7f3a2c', CX0 + 24, 378, { size: 28, color: alpha(p.ink, 0.8) });
      const body = [
        '{ "action": "begin",',
        '  "goal": "验证说明书最小 Run 链：读能力面 / 指令面 / 运维面，三层 Span",',
        '  "expects": { "layers": ["context", "tool", "exec"] } }',
      ];
      body.forEach((l, i) => {
        const a = ease(lt, 0.5 + i * 0.25, 0.8 + i * 0.25);
        code(ctx, env, l, CX0 + 24, 448 + i * 52, { size: 28, color: alpha(p.ink, 0.25 + 0.65 * a) });
      });
      const ra = ease(lt, 1.8, 2.3);
      if (ra > 0) {
        code(ctx, env, '→ 200', CX0 + 24, 614, { size: 34, weight: 700, color: alpha(p.accent, ra) });
        code(ctx, env, 'run_id: r-20261116-0001', CX0 + 190, 614, { size: 34, weight: 700, color: alpha(p.accent, ra) });
      }
      T(ctx, env, '两个头，缺一不可', CX0, 700, { size: 36, weight: 700, align: 'left', color: alpha(p.ink, ease(lt, 2.6, 3.0)) });
      const ha = ease(lt, 3.0, 3.5);
      if (ha > 0) {
        rect(ctx, CX0, 726, 720, 100, { fill: alpha(p.accent, 0.08 * ha), stroke: alpha(p.accent, 0.55 * ha), lw: 2 });
        T(ctx, env, 'X-ACS-Session', CX0 + 20, 770, { size: 30, weight: 700, color: alpha(p.accent, ha), align: 'left' });
        code(ctx, env, '建会话时给（POST /session）', CX0 + 20, 806, { size: 22, color: alpha(p.ink, 0.5 * ha) });
        rect(ctx, CX0 + 750, 726, 742, 100, { fill: alpha(p.accent, 0.08 * ha), stroke: alpha(p.accent, 0.55 * ha), lw: 2 });
        T(ctx, env, 'X-ACS-Run-Id', CX0 + 770, 770, { size: 30, weight: 700, color: alpha(p.accent, ha), align: 'left' });
        code(ctx, env, 'span / event / end 还要它 —— 缺 → 400 BAD_ARGS', CX0 + 770, 806, { size: 22, color: alpha(p.ink, 0.5 * ha) });
      }
      flowStrip(ctx, env, 2);
    } },
    { id: 'spans', dt: 9, draw(ctx, lt, gt) {
      shell(ctx, env, 3);
      zoneHead(ctx, env, 'Run → Span → Event', 'span 串行 open / close · 三层齐（I7）');
      gantt(ctx, env, lt);
      if (lt > 3.4) T(ctx, env, '3 Span · 3 Event · 串行 open / close · 三层齐', CX0, 900, { size: 34, weight: 600, align: 'left', color: alpha(p.ink, 0.85 * ease(lt, 3.4, 3.9)) });
      flowStrip(ctx, env, 2);
    } },
    { id: 'evidence', dt: 6, draw(ctx, lt, gt) {
      shell(ctx, env, 3);
      zoneHead(ctx, env, 'evidence · 写类事件必带（I5）', 'kind ∈ move / click / wheel / key / exec');
      const rows = [
        ['sent', '必填', '完整入参：at · to · payload_hash'],
        ['verdict', '必填', 'EFFECTIVE · NO_CHANGE · UNVERIFIED'],
        ['verified', '可选', 'at · by · observed_ref'],
      ];
      rows.forEach(([k, req, d], i) => {
        const a = ease(lt, 0.25 + i * 0.3, 0.75 + i * 0.3);
        if (a <= 0) return;
        const y = 320 + i * 110;
        rect(ctx, CX0, y - 44, CW, 88, { fill: alpha(p.ink, 0.03 * a), stroke: alpha(p.ink, 0.2 * a), lw: 2 });
        code(ctx, env, k, CX0 + 24, y + 8, { size: 32, weight: 700, color: alpha(p.accent, a) });
        T(ctx, env, req, CX0 + 230, y + 4, { size: 26, weight: 600, color: alpha(p.ink, 0.5 * a), align: 'left' });
        code(ctx, env, d, CX0 + 330, y + 8, { size: 28, color: alpha(p.ink, 0.25 + 0.6 * a) });
      });
      const sa = ease(lt, 1.6, 2.1);
      if (sa > 0) {
        rect(ctx, CX0, 636, CW, 180, { fill: 'rgba(0,0,0,0.3)', stroke: alpha(p.accent, 0.35 * sa), lw: 2 });
        code(ctx, env, '{ "kind": "click", "detail": "点「开始生成」", "layer": "exec",', CX0 + 24, 690, { size: 24, color: alpha(p.ink, 0.75 * sa) });
        code(ctx, env, '  "evidence": { "sent": { "at": "…", "to": "comfyui/queue", "payload_hash": "sha256:…" },', CX0 + 24, 732, { size: 24, color: alpha(p.ink, 0.75 * sa) });
        code(ctx, env, '    "verdict": "EFFECTIVE",', CX0 + 24, 774, { size: 24, color: alpha(p.ink, 0.75 * sa) });
        code(ctx, env, '    "verified": { "by": "readback", "observed_ref": "/history 新增 1 条 prompt_id" } } }', CX0 + 24, 816, { size: 24, color: alpha(p.ink, 0.75 * sa) });
      }
      T(ctx, env, '缺 verified → verdict 只能是 UNVERIFIED', W / 2, 890, { size: 32, weight: 600, color: alpha(p.ink, 0.75) });
      flowStrip(ctx, env, 2);
    } },
    { id: 'gates', dt: 4.5, draw(ctx, lt, gt) {
      shell(ctx, env, 3);
      zoneHead(ctx, env, '消耗性动作 · 两闸', '未确认 → 零副作用');
      const cards = [
        ['consumptive: true', '未确认', '400 CONSUMPTIVE_REQUIRED', '零副作用'],
        ['idempotency_key', '缺幂等键', '400 IDEMPOTENCY_KEY_REQUIRED', '写类必带 · 命中回首次原件'],
      ];
      cards.forEach(([k, t, c1, note], i) => {
        const a = ease(lt, 0.25 + i * 0.35, 0.75 + i * 0.35);
        if (a <= 0) return;
        const x = CX0 + i * 760;
        rect(ctx, x, 300, 732, 340, { fill: alpha(p.ink, 0.035 * a), stroke: alpha(i === 0 ? p.accent : p.ink, 0.35 * a), lw: 2 });
        code(ctx, env, k, x + 28, 384, { size: 40, weight: 700, color: alpha(p.ink, 0.25 + 0.7 * a) });
        T(ctx, env, t, x + 28, 464, { size: 30, color: alpha(p.ink, 0.55 * a), align: 'left' });
        code(ctx, env, c1, x + 28, 544, { size: 30, weight: 700, color: alpha(p.accent, a) });
        code(ctx, env, note, x + 28, 604, { size: 24, color: alpha(p.ink, 0.45 * a) });
      });
      if (lt > 2.2) T(ctx, env, '先确认，再幂等 · 超时 / 断线 → 先回读，不自动重试', W / 2, 760, { size: 40, weight: 600, color: alpha(p.ink, 0.85 * ease(lt, 2.2, 2.7)) });
      flowStrip(ctx, env, 2);
    } },
    { id: 'end', dt: 2.5, draw(ctx, lt, gt) {
      shell(ctx, env, 3);
      zoneHead(ctx, env, 'POST /run · end', '回同一份投影');
      code(ctx, env, '{ "action": "end" }', CX0, 380, { size: 40, weight: 700, color: alpha(p.ink, 0.85) });
      code(ctx, env, '→ outcome: "ok" · span_total: 3 · event_total: 3', CX0, 460, { size: 36, color: p.accent });
      if (lt > 0.5) hero(ctx, env, '回执到手。', lt - 0.5, 2.0, { y: 620, size: 110 });
      T(ctx, env, '下一步：回读', W / 2, 740, { size: 40, color: alpha(p.ink, 0.7) });
    } },
  ]);
}

// ── 幕 4 · 回读（80–105）─────────────────────────────────────────
function buildA4(env, t0 = 80) {
  const { W, H } = env, p = env.cfg.palette;
  return mk(env, t0, 'a4', [
    { id: 'trace', dt: 9, draw(ctx, lt, gt) {
      shell(ctx, env, 4);
      clickNav(ctx, env, 4, lt, 0.35);
      zoneHead(ctx, env, '台账 · GET /trace?run_id=r-20261116-0001', '要会话头 X-ACS-Session（无头 401 SESSION_REQUIRED）');
      gantt(ctx, env, lt);
      const sa = ease(lt, 2.6, 3.1);
      if (sa > 0) {
        T(ctx, env, 'outcome: ok · span_total: 3 · event_total: 3 · 50.88 s', CX0, 840, { size: 34, weight: 700, align: 'left', color: alpha(p.ink, sa) });
        T(ctx, env, '端点回执 == 磁盘 trace · 逐字段相同', CX0, 896, { size: 36, weight: 700, align: 'left', color: alpha(p.accent, sa) });
      }
      flowStrip(ctx, env, 3);
    } },
    { id: 'three', dt: 6.5, draw(ctx, lt, gt) {
      shell(ctx, env, 4);
      zoneHead(ctx, env, '三产物 · 同名三目录', 'reports/runs · feedback · gaps');
      const rows = [
        ['reports/runs/r-20261116-0001.trace.json', 'span_total 3 · event_total 3 · outcome ok'],
        ['reports/feedback/r-20261116-0001.feedback.json', 'record_total 0'],
        ['reports/gaps/r-20261116-0001.gap.json', 'expected_total 3 · gap_total 0'],
      ];
      rows.forEach(([f, d], i) => {
        const a = ease(lt, 0.3 + i * 0.35, 0.8 + i * 0.35);
        if (a <= 0) return;
        const y = 310 + i * 170;
        rect(ctx, CX0, y, CW, 140, { fill: alpha(p.ink, 0.035 * a), stroke: alpha(p.ink, 0.22 * a), lw: 2 });
        code(ctx, env, f, CX0 + 24, y + 56, { size: 30, weight: 600, color: alpha(p.ink, 0.3 + 0.6 * a) });
        code(ctx, env, d, CX0 + 24, y + 108, { size: 28, color: alpha(p.accent, a) });
      });
      T(ctx, env, '有 expects 才产 gap —— 少一件不是丢件', CX0, 860, { size: 34, weight: 600, align: 'left', color: alpha(p.ink, 0.8) });
      flowStrip(ctx, env, 3);
    } },
    { id: 'verdict', dt: 5, draw(ctx, lt, gt) {
      shell(ctx, env, 4);
      zoneHead(ctx, env, 'verdict 只有三个', '核心裁决 · 客户端不提交');
      const vs = [
        ['EFFECTIVE', '回读，与期望一致'],
        ['NO_CHANGE', '读了，没动'],
        ['UNVERIFIED', '没读回'],
      ];
      vs.forEach(([v, d], i) => {
        const a = ease(lt, 0.25 + i * 0.3, 0.75 + i * 0.3);
        if (a <= 0) return;
        const x = CX0 + i * 504;
        rect(ctx, x, 300, 484, 250, { fill: alpha(p.ink, 0.035 * a), stroke: alpha(i === 2 ? p.accent : p.ink, (i === 2 ? 0.6 : 0.22) * a), lw: 2 });
        code(ctx, env, v, x + 24, 400, { size: 44, weight: 700, color: alpha(i === 2 ? p.accent : p.ink, 0.25 + 0.7 * a) });
        T(ctx, env, d, x + 24, 480, { size: 28, color: alpha(p.ink, 0.55 * a), align: 'left' });
      });
      T(ctx, env, '缺回读 → 一律 UNVERIFIED · 不许默认成功', W / 2, 700, { size: 44, weight: 700, color: alpha(p.accent, ease(lt, 2.0, 2.5)) });
      flowStrip(ctx, env, 3);
    } },
    { id: 'attr', dt: 4.5, draw(ctx, lt, gt) {
      shell(ctx, env, 4);
      zoneHead(ctx, env, '没成 → 归到最深的失败 Span', '五层栈 · model / context / tool / exec / product');
      const layers = [
        ['model', '目标选错'],
        ['context', '档案没写 · 字段没取到'],
        ['tool', '走错端点 · 参数面不全'],
        ['exec', '缺通道码 · 目标不在场 · 回读不一致'],
        ['product', '过程全绿 · 语义目标没达成'],
      ];
      layers.forEach(([k, d], i) => {
        const a = ease(lt, 0.2 + i * 0.14, 0.6 + i * 0.14);
        if (a <= 0) return;
        const y = 300 + i * 92;
        rect(ctx, CX0, y, CW, 76, { fill: alpha(p.ink, 0.03 * a), stroke: alpha(i === 3 ? p.accent : p.ink, (i === 3 ? 0.6 : 0.2) * a), lw: 2 });
        code(ctx, env, k, CX0 + 20, y + 50, { size: 30, weight: 700, color: alpha(i === 3 ? p.accent : p.ink, 0.25 + 0.7 * a) });
        code(ctx, env, d, CX0 + 220, y + 50, { size: 26, color: alpha(p.ink, 0.2 + 0.6 * a) });
      });
      T(ctx, env, '层未知 → next_probe · limited ≠ failed', CX0, 800, { size: 32, weight: 600, align: 'left', color: alpha(p.ink, 0.8) });
      T(ctx, env, 'limited（no_control_tree）  /  failed（TARGET_NOT_RUNNING）', CX0, 860, { size: 26, align: 'left', color: alpha(p.ink, 0.5) });
      flowStrip(ctx, env, 3);
    } },
  ]);
}

// ── 幕 5 · 收（105–120）──────────────────────────────────────────
function buildA5(env, t0 = 105) {
  const { W, H } = env, p = env.cfg.palette;
  return mk(env, t0, 'a5', [
    { id: 'bound', dt: 6, draw(ctx, lt, gt) {
      shell(ctx, env, 4);
      zoneHead(ctx, env, '边界', '控制面，不是自动化魔法');
      const a = ease(lt, 0.2, 0.7);
      rect(ctx, CX0, 296, CW, 200, { fill: 'rgba(0,0,0,0.35)', stroke: alpha(p.ink, 0.25 * a), lw: 2 });
      code(ctx, env, 'HTTP 503  TARGET_NOT_RUNNING', CX0 + 28, 380, { size: 52, weight: 700, color: alpha(p.accent, a) });
      code(ctx, env, 'launch: "…"  →  由人拉起。服务不代起。', CX0 + 28, 450, { size: 30, color: alpha(p.ink, 0.75 * a) });
      const B = ['不代起', '不取凭据', '不跨机', '不碰私密面'];
      B.forEach((s, i) => {
        const b = ease(lt, 1.2 + i * 0.25, 1.7 + i * 0.25);
        if (b <= 0) return;
        const x = CX0 + i * 378;
        rect(ctx, x, 560, 360, 110, { fill: alpha(p.ink, 0.035 * b), stroke: alpha(p.ink, 0.25 * b), lw: 2 });
        T(ctx, env, s, x + 180, 626, { size: 40, weight: 700, color: alpha(p.ink, 0.25 + 0.7 * b) });
      });
      T(ctx, env, '判形结论归人 · 面板只读为主', W / 2, 760, { size: 32, color: alpha(p.ink, 0.6) });
      flowStrip(ctx, env, 4);
    } },
    { id: 'final', dt: 4.5, chrome: false, grain: false, draw(ctx, lt, gt) {
      whiteField(ctx, env);
      sweepDark(ctx, gt, W, H);
      hero(ctx, env, '回执不是证据，', lt, 4.5, { y: 470, size: 130, color: p.ground });
      hero(ctx, env, '回读才是。', lt, 4.5, { y: 640, size: 150, color: p.ground });
      const u = clamp(lt / 3.6);
      rect(ctx, W / 2 - 520 * u, 700, 1040 * u, 18, { fill: alpha(p.ground, 0.9) });
    } },
    { id: 'end', dt: 4.5, draw(ctx, lt, gt) {
      shell(ctx, env, -1, 0.35);
      hero(ctx, env, 'ACS · 18590', lt, 4.5, { y: 470, size: 130 });
      T(ctx, env, '回执不是证据，回读才是。', W / 2, 570, { size: 46, color: p.accent });
      code(ctx, env, 'Agent Control Surface · 127.0.0.1:18590/panel', W / 2, 650, { size: 26, align: 'center', color: alpha(p.ink, 0.55) });
      code(ctx, env, '概览 · 形态与模式 · 目标 · 命令台 · 台账 · 摩擦 · 能力 · 工具包 · 日志', W / 2, 740, { size: 26, align: 'center', color: alpha(p.ink, 0.42) });
    } },
  ]);
}

export function buildAcs(env) {
  const shots = [
    ...buildA1(env, 0), ...buildA2(env, 22.5), ...buildA3(env, 45),
    ...buildA4(env, 80), ...buildA5(env, 105),
  ];
  const total = shots.reduce((m, s) => Math.max(m, s.end), 0);
  return { shots, total };
}
