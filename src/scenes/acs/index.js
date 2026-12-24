// src/scenes/acs/index.js — 「ACS」宣传片 v6（120 s · 5 幕 · 16 镜 · 30 fps）
// 一个真实反例（r-20261122-0004：200 / done / outcome ok —— verdict UNVERIFIED）
// → 它是什么（桌面程序的 CDP）→ 接什么 / 多难 → 一次 Run（r-20261122-0005）
// → 同一条命令再跑一次（verified → EFFECTIVE）→ 回读对账 → 边界 → 回执不是证据，回读才是。
// 旁白 / 字幕：promos/acs/captions.json（16 句 · 逐字稿）；屏幕只放证据（文字量 ≤ v5 一半）。
// 事实来源：reports/runs/r-20261122-000{4,5}.trace.json（实读）· targets/livo.json
//   · ccbp:templates/skill package/ACS.md · ACS/01 · ACS/03 · ACS/04 · ccbp:Project/ACS/project.md
import { K, makeSeg, hero, T, rect, dot, rawText, MONO } from '../shared.js';
import { wrapLines, fontOf } from '../../engine/type.js';
import { activeCaption } from '../../engine/captions.js';

export const SEGMENTS = [
  { id: 'a1', n: 1, name: '假成功', start: 0, end: 27.5 },
  { id: 'a2', n: 2, name: '接什么', start: 27.5, end: 42.5 },
  { id: 'a3', n: 3, name: '一次 Run', start: 42.5, end: 82.5 },
  { id: 'a4', n: 4, name: '回读', start: 82.5, end: 100 },
  { id: 'a5', n: 5, name: '收', start: 100, end: 120 },
];

const NAME = 'ACS';
const { clamp, easeOutCubic, alpha } = K;
const ease = (lt, a, b) => easeOutCubic(clamp((lt - a) / Math.max(0.001, b - a)));

// ── 面板几何（幕 1 第 4 镜亮起后不换）────────────────────────────────
const PX = 56, PY = 118, PW = 1808, PH = 850;
const TOPH = 56;
const NAVW = 244;
const MX = PX + NAVW;      // 300
const MY = PY + TOPH;      // 174
const MB = PY + PH;        // 968
const CX0 = 336, CX1 = 1828;
const CW = CX1 - CX0;      // 1492

const NAVS = ['概览', '形态与模式', '目标', '命令台', '台账', '摩擦', '能力', '工具包', '日志'];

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

/** 面板壳：顶栏 + 九区导航 + 页脚 */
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

// ── 数据（实读 · trace / targets）──────────────────────────────────
const R4 = {
  id: 'r-20261122-0004', target: 'cgss', cmd: 'cmd.run「animation」',
  outcome: 'ok', spans: 5, events: 5, ms: 402, hash: '28c9c2159dd8c080',
  verdict: 'UNVERIFIED', verified: null,
};
const R5 = {
  id: 'r-20261122-0005', target: 'cgss', cmd: 'cmd.run「animation」',
  outcome: 'ok', spans: 5, events: 5, ms: 563, hash: '28c9c2159dd8c080',
  verdict: 'EFFECTIVE', verified: 'core:adjudicate@cmd → ok',
  goal: 'cgss CLI 中转 Break：discover → observe → cmd.run「animation」',
};
const RUN_MS = 563;
// 0005 的 span 树（ms 相对 run 起 · started_at 差值来自 trace）
const SPANS5 = [
  { id: 's1', layer: 'context', start: 5, dur: 16, ev: 17, indent: 0 },
  { id: 's2', layer: 'tool', start: 24, dur: 5, ev: 26, indent: 1 },
  { id: 's3', layer: 'exec', start: 31, dur: 529, ev: 558, indent: 2 },
  { id: 's4', layer: 'exec', start: 35, dur: 0, ev: 35, indent: 0 },
  { id: 's5', layer: 'exec', start: 556, dur: 0, ev: 556, indent: 0 },
];
// 目标档案示例（实读 27 份 = 22 Contract + 5 Break）
const TROWS = ['livo', 'comfyui', 'qqbotb', 'fileclean', 'hime', 'clashverge'];
const TMODE = ['contract', 'contract', 'contract', 'contract', 'break', 'break'];

/** 幕内装配：makeSeg 的 prefix 拼成完整 shot id */
function mk(env, t0, prefix, items) {
  return makeSeg(env, t0, prefix, NAME, items);
}

// ── 幕 1 · 假成功（0–27.5）──────────────────────────────────────────
function buildA1(env, t0 = 0) {
  const { W, H } = env, p = env.cfg.palette;
  return mk(env, t0, 'a1', [
    { id: 'claim', dt: 5, chrome: false, draw(ctx, lt) {
      const a0 = ease(lt, 0.2, 0.6);
      code(ctx, env, 'agent：帮我把那个按钮点一下', W / 2, 300, { size: 34, color: alpha(p.ink, 0.42 * a0), align: 'center' });
      const a1 = ease(lt, 0.4, 0.95);
      if (a1 > 0) T(ctx, env, '点了。', W / 2, 470, { size: 120, weight: 700, color: alpha(p.ink, 0.95 * a1) });
      const a2 = ease(lt, 2.6, 3.1);
      if (a2 > 0) T(ctx, env, '你怎么证明？', W / 2, 650, { size: 64, weight: 600, color: alpha(p.accent, a2) });
    } },
    { id: 'run', dt: 7.5, chrome: false, draw(ctx, lt) {
      code(ctx, env, `${R4.id} · ${R4.target} · ${R4.cmd}`, 140, 300, { size: 32, color: alpha(p.ink, 0.62 * ease(lt, 0.2, 0.6)) });
      const ra = ease(lt, 0.7, 1.1);
      code(ctx, env, '200', 140, 410, { size: 46, weight: 700, color: alpha(p.accent, 0.95 * ra) });
      code(ctx, env, 'state=done', 300, 410, { size: 46, color: alpha(p.ink, 0.85 * ra) });
      code(ctx, env, 'outcome=ok', 660, 410, { size: 46, color: alpha(p.ink, 0.85 * ra) });
      code(ctx, env, '5 Span · 5 Event · ok', 1080, 410, { size: 46, color: alpha(p.ink, 0.6 * ra) });
      const dv = ease(lt, 1.9, 2.4);
      rect(ctx, 140, 470, 1640 * dv, 2, { fill: alpha(p.ink, 0.2) });
      const la = ease(lt, 2.0, 2.5);
      code(ctx, env, 'verdict', 140, 570, { size: 30, color: alpha(p.ink, 0.45 * la) });
      const va = ease(lt, 2.6, 3.2);
      if (va > 0) code(ctx, env, R4.verdict, 140, 680, { size: 96, weight: 700, color: alpha(p.accent, va) });
      const ul = ease(lt, 3.0, 3.8);
      if (ul > 0) rect(ctx, 140, 700, 620 * ul, 6, { fill: alpha(p.accent, 0.8) });
      const vl = ease(lt, 4.0, 4.4);
      code(ctx, env, 'verified', 140, 786, { size: 30, color: alpha(p.ink, 0.45 * vl) });
      if (vl > 0) code(ctx, env, 'null', 140, 852, { size: 52, weight: 700, color: alpha(p.ink, 0.7 * vl) });
      code(ctx, env, 'reports/runs/r-20261122-0004.trace.json', 140, 930, { size: 26, color: alpha(p.ink, 0.4 * ease(lt, 5.2, 5.6)) });
    } },
    { id: 'three', dt: 7.5, chrome: false, draw(ctx, lt) {
      const ta = ease(lt, 0.2, 0.6);
      T(ctx, env, '三种「假成功」', 140, 250, { size: 38, weight: 700, color: alpha(p.ink, 0.6 * ta), align: 'left' });
      const rows = [
        ['命令回了 ok', '消息进了队列 · 目标没动'],
        ['进程还在、端口通', '壳在 · 本体不在'],
        ['目录里有报告', '落盘失败 · 只记一条 issue'],
      ];
      rows.forEach(([k, v], i) => {
        const a = ease(lt, 0.4 + i * 2.0, 0.9 + i * 2.0);
        if (a <= 0) return;
        const y = 380 + i * 170;
        code(ctx, env, `0${i + 1}`, 140, y, { size: 30, color: alpha(p.accent, 0.8 * a) });
        T(ctx, env, k, 220, y, { size: 50, weight: 600, color: alpha(p.ink, 0.95 * a), align: 'left' });
        T(ctx, env, v, 780, y, { size: 32, weight: 500, color: alpha(p.ink, 0.5 * a), align: 'left' });
        rect(ctx, 140, y + 34, 1640 * a, 1.5, { fill: alpha(p.ink, 0.12) });
      });
    } },
    { id: 'what', dt: 7.5, draw(ctx, lt) {
      shell(ctx, env, 0, ease(lt, 0.15, 0.85));
      const cx = (CX0 + CX1) / 2;
      const a1 = ease(lt, 0.9, 1.5);
      if (a1 > 0) T(ctx, env, '桌面程序的 CDP', cx, 400, { size: 96, weight: 700, color: alpha(p.ink, 0.96 * a1) });
      const a2 = ease(lt, 2.2, 2.8);
      if (a2 > 0) code(ctx, env, '不绑宿主 · 不改源码 · 每一步都要自证', cx, 466, { size: 34, color: alpha(p.ink, 0.55 * a2), align: 'center' });
      const a3 = ease(lt, 3.6, 4.2);
      if (a3 > 0) T(ctx, env, '模型已经会调工具了', cx, 600, { size: 40, weight: 500, color: alpha(p.ink, 0.62 * a3) });
      const a4 = ease(lt, 4.8, 5.4);
      if (a4 > 0) T(ctx, env, '缺的是最后一层：它真做了吗？', cx, 684, { size: 52, weight: 600, color: alpha(p.accent, a4) });
    } },
  ]);
}

// ── 幕 2 · 接什么（27.5–42.5）──────────────────────────────────────
function buildA2(env, t0 = 27.5) {
  const { W, H } = env, p = env.cfg.palette;
  return mk(env, t0, 'a2', [
    { id: 'funnel', dt: 7.5, draw(ctx, lt) {
      shell(ctx, env, 2);
      zoneHead(ctx, env, '目标 · 27 份档案', 'targets/*.json 档案目录实读');
      const fn = [['425', '条发现 · 冻结快照'], ['35', '条命中 · accepted'], ['27', '份档案 · 22 Contract + 5 Break']];
      const bx = [CX0 + 20, CX0 + 420, CX0 + 780];
      fn.forEach(([n, lab], i) => {
        const a = ease(lt, 0.4 + i * 1.0, 0.9 + i * 1.0);
        if (a <= 0) return;
        T(ctx, env, n, bx[i], 400, { size: 108, weight: 700, color: alpha(i === 2 ? p.accent : p.ink, 0.95 * a), align: 'left' });
        code(ctx, env, lab, bx[i] + 4, 446, { size: 26, color: alpha(p.ink, 0.5 * a) });
        if (i < 2) code(ctx, env, '→', bx[i] + 300, 400, { size: 60, color: alpha(p.ink, 0.3 * a) });
      });
      const a = ease(lt, 3.2, 3.7);
      if (a > 0) T(ctx, env, '每份档案写清两件事：它能问什么 · 它缺什么', CX0, 550, { size: 36, weight: 600, color: alpha(p.ink, 0.85 * a), align: 'left' });
      TROWS.forEach((nm, i) => {
        const ra = ease(lt, 3.9 + i * 0.12, 4.35 + i * 0.12);
        if (ra <= 0) return;
        const y = 620 + i * 42;
        code(ctx, env, nm, CX0 + 16, y, { size: 28, color: alpha(p.ink, 0.75 * ra) });
        const px = CX0 + 380;
        rect(ctx, px, y - 26, 150, 32, { stroke: alpha(TMODE[i] === 'break' ? p.ink : p.accent, 0.5 * ra), lw: 2 });
        T(ctx, env, TMODE[i], px + 75, y - 3, { size: 26, weight: 600, color: alpha(TMODE[i] === 'break' ? p.ink : p.accent, 0.9 * ra) });
      });
      code(ctx, env, `…… 另 ${27 - TROWS.length} 份 · 共 27`, CX0, 890, { size: 24, color: alpha(p.ink, 0.42 * ease(lt, 5.0, 5.4)) });
    } },
    { id: 'livo', dt: 7.5, draw(ctx, lt) {
      shell(ctx, env, 2);
      TROWS.forEach((nm, i) => {
        const y = 620 + i * 42;
        code(ctx, env, nm, CX0 + 16, y, { size: 28, color: alpha(p.ink, 0.2) });
        rect(ctx, CX0 + 380, y - 26, 150, 32, { stroke: alpha(p.ink, 0.14), lw: 2 });
      });
      const u = ease(lt, 0.15, 0.95);
      const dx = 1150 + (1 - u) * 760;
      rect(ctx, dx, MY, 714, MB - MY, { fill: 'rgba(11,16,21,0.98)', stroke: alpha(p.accent, 0.55), lw: 2 });
      if (u < 1) return;
      const x0 = dx + 28;
      T(ctx, env, '目标 · livo', x0, 232, { size: 36, weight: 700, align: 'left', color: p.accent });
      rect(ctx, x0, 248, 658, 2, { fill: alpha(p.ink, 0.2) });
      const kv = [['target_id', 'livo'], ['form · mode', 'a · contract'], ['接入状态', '在线']];
      kv.forEach(([k, v], i) => {
        code(ctx, env, k, x0, 296 + i * 44, { size: 22, color: alpha(p.ink, 0.42) });
        T(ctx, env, v, x0 + 220, 296 + i * 44, { size: 28, weight: 600, align: 'left', color: p.ink });
      });
      let y = 432;
      code(ctx, env, 'launch', x0, y, { size: 22, color: alpha(p.ink, 0.42) });
      y = Tblock(ctx, env, '工程根 + CLI（livo.exe）+ Cubism Core + moc3check 齐备即在场；ACS 不代起进程。', x0, y + 28, 658, { size: 26, color: alpha(p.ink, 0.86), lh: 32 });
      y += 6;
      code(ctx, env, 'limitations · 4', x0, y + 12, { size: 22, color: alpha(p.ink, 0.42) });
      y += 36;
      const lims = [
        '文件面无像素 / 控件树——/shot /ui /controls 无等价物',
        '在场判据来自文件事实（工程根 / CLI / Core / 校验器）',
        'log 面读 out\\logs 最新一份尾部；since_supported=false',
        '一次运行才产生产物；跨运行内存态不保留',
      ];
      lims.forEach((s, i) => {
        code(ctx, env, `${i + 1}`, x0, y, { size: 22, color: alpha(p.accent, 0.8) });
        y = Tblock(ctx, env, s, x0 + 30, y, 628, { size: 26, color: alpha(p.ink, 0.8), lh: 31 }) + 10;
      });
      code(ctx, env, 'baseline  runnable: true · 2026-11-11', x0, Math.min(y + 8, 940), { size: 24, color: alpha(p.ink, 0.55) });
    } },
  ]);
}

// ── 幕 3 · 一次 Run（42.5–82.5）─────────────────────────────────────
function buildA3(env, t0 = 42.5) {
  const { W, H } = env, p = env.cfg.palette;
  return mk(env, t0, 'a3', [
    { id: 'begin', dt: 7.5, draw(ctx, lt) {
      shell(ctx, env, 3);
      zoneHead(ctx, env, 'POST /run · begin', 'GET /ops · count=21');
      const ba = ease(lt, 0.25, 0.7);
      if (ba > 0) {
        rect(ctx, CX0, 286, CW, 330, { fill: 'rgba(0,0,0,0.35)', stroke: alpha(p.ink, 0.22 * ba), lw: 2 });
        code(ctx, env, 'POST /run', CX0 + 24, 334, { size: 32, weight: 700, color: alpha(p.accent, ba) });
        code(ctx, env, 'X-ACS-Session: s-3a9c1e', CX0 + 24, 378, { size: 26, color: alpha(p.ink, 0.75 * ba) });
      }
      const body = [
        '{ "action": "begin",',
        `  "goal": "${R5.goal}",`,
        '  "expects": { "layers": ["context", "tool", "exec"] } }',
      ];
      body.forEach((l, i) => {
        const a = ease(lt, 0.9 + i * 0.25, 1.2 + i * 0.25);
        if (a <= 0) return;
        code(ctx, env, l, CX0 + 24, 428 + i * 46, { size: 26, color: alpha(p.ink, 0.25 + 0.65 * a) });
      });
      const ra = ease(lt, 2.6, 3.1);
      if (ra > 0) {
        code(ctx, env, '→ 200', CX0 + 24, 578, { size: 34, weight: 700, color: alpha(p.accent, ra) });
        code(ctx, env, `run_id: ${R5.id}`, CX0 + 190, 578, { size: 34, weight: 700, color: alpha(p.accent, ra) });
      }
      const ha = ease(lt, 3.6, 4.1);
      if (ha > 0) {
        rect(ctx, CX0, 650, 720, 100, { fill: alpha(p.accent, 0.08 * ha), stroke: alpha(p.accent, 0.55 * ha), lw: 2 });
        T(ctx, env, 'X-ACS-Session', CX0 + 20, 694, { size: 30, weight: 700, color: alpha(p.accent, ha), align: 'left' });
        code(ctx, env, '建会话时给', CX0 + 20, 730, { size: 22, color: alpha(p.ink, 0.5 * ha) });
        rect(ctx, CX0 + 750, 650, 742, 100, { fill: alpha(p.accent, 0.08 * ha), stroke: alpha(p.accent, 0.55 * ha), lw: 2 });
        T(ctx, env, 'X-ACS-Run-Id', CX0 + 770, 694, { size: 30, weight: 700, color: alpha(p.accent, ha), align: 'left' });
        code(ctx, env, '之后每次 span / event / end 都要它', CX0 + 770, 730, { size: 22, color: alpha(p.ink, 0.5 * ha) });
      }
      code(ctx, env, '21 op · 写类 7 条：run.begin · run.span · run.event · run.end · baseline.snapshot · exec.run · cmd.run', CX0, 890, { size: 22, color: alpha(p.ink, 0.42 * ease(lt, 5.0, 5.4)) });
    } },
    { id: 'spans', dt: 7.5, draw(ctx, lt) {
      shell(ctx, env, 3);
      zoneHead(ctx, env, 'Run → Span → Event', 'span 串行 open / close · 三层齐');
      const X = (ms) => CX0 + CW * (ms / RUN_MS);
      for (let s = 0; s <= 500; s += 100) {
        const x = X(s);
        rect(ctx, x, 300, 1, 470, { fill: alpha(p.ink, 0.08) });
        code(ctx, env, `${s}`, x + 6, 292, { size: 20, color: alpha(p.ink, 0.32) });
      }
      SPANS5.forEach((sp, i) => {
        const y = 350 + i * 96;
        const a = ease(lt, 0.5 + i * 0.55, 1.0 + i * 0.55);
        if (a <= 0) return;
        code(ctx, env, `${sp.id} · ${sp.layer}`, CX0 + sp.indent * 44, y, { size: 30, weight: 700, color: alpha(p.accent, a) });
        code(ctx, env, `${sp.dur} ms`, CX1, y, { size: 26, color: alpha(p.ink, 0.6 * a), align: 'right' });
        const bx = X(sp.start), bw = Math.max(4, X(sp.start + sp.dur) - bx);
        rect(ctx, bx, y + 14, bw * a, 24, { fill: alpha(p.accent, 0.32 * a), stroke: alpha(p.accent, 0.85 * a), lw: 2 });
        dot(ctx, X(sp.ev), y + 26, 7, alpha(p.ink, 0.9 * a));
      });
      const sa = ease(lt, 3.2, 3.7);
      if (sa > 0) T(ctx, env, '5 Span · 5 Event · 三层齐 · 563 ms', CX0, 890, { size: 40, weight: 600, color: alpha(p.ink, 0.85 * sa), align: 'left' });
    } },
    { id: 'evidence', dt: 12.5, draw(ctx, lt) {
      shell(ctx, env, 3);
      zoneHead(ctx, env, 'evidence · 写类事件必带', 'sent · verdict · verified');
      const fields = [
        ['sent', '发了什么 — to · payload_hash'],
        ['verdict', '回读的结论'],
        ['verified', '依据 · 可选'],
      ];
      fields.forEach(([k, d], i) => {
        const a = ease(lt, 0.3 + i * 0.25, 0.8 + i * 0.25);
        if (a <= 0) return;
        const x = CX0 + i * 500;
        rect(ctx, x, 290, 474, 84, { fill: alpha(p.ink, 0.03 * a), stroke: alpha(p.ink, 0.2 * a), lw: 2 });
        T(ctx, env, k, x + 18, 330, { size: 30, weight: 700, color: alpha(p.accent, a), align: 'left' });
        code(ctx, env, d, x + 150, 328, { size: 22, color: alpha(p.ink, 0.45 * a) });
      });
      const cx = [CX0 + 420, CX0 + 930];
      const hA = ease(lt, 1.4, 1.9);
      if (hA > 0) {
        code(ctx, env, R4.id, cx[0], 440, { size: 30, weight: 700, color: alpha(p.ink, 0.8 * hA) });
        code(ctx, env, R5.id, cx[1], 440, { size: 30, weight: 700, color: alpha(p.accent, hA) });
        rect(ctx, CX0, 458, CW, 1.5, { fill: alpha(p.ink, 0.14 * hA) });
      }
      const rows = [
        ['命令', R4.cmd, R5.cmd],
        ['payload_hash', R4.hash, R5.hash],
        ['回执', '200 · state=done', '200 · state=done'],
      ];
      rows.forEach(([k, v1, v2], i) => {
        const at = 1.9 + i * 0.5;
        const a = ease(lt, at, at + 0.45);
        if (a <= 0) return;
        const y = 502 + i * 46;
        code(ctx, env, k, CX0, y, { size: 24, color: alpha(p.ink, 0.42 * a) });
        code(ctx, env, v1, cx[0], y, { size: 26, color: alpha(p.ink, 0.82 * a) });
        code(ctx, env, v2, cx[1], y, { size: 26, color: alpha(p.ink, 0.82 * a) });
      });
      const v4 = ease(lt, 4.0, 4.5);
      if (v4 > 0) {
        code(ctx, env, 'verified', CX0, 650, { size: 24, color: alpha(p.ink, 0.42 * v4) });
        code(ctx, env, 'null', cx[0], 650, { size: 30, weight: 700, color: alpha(p.ink, 0.55 * v4) });
      }
      const v5 = ease(lt, 6.6, 7.1);
      if (v5 > 0) code(ctx, env, R5.verified, cx[1], 650, { size: 26, weight: 600, color: alpha(p.accent, 0.9 * v5) });
      const w4 = ease(lt, 4.8, 5.3);
      if (w4 > 0) {
        code(ctx, env, 'verdict', CX0, 742, { size: 24, color: alpha(p.ink, 0.42 * w4) });
        T(ctx, env, R4.verdict, cx[0], 800, { size: 52, weight: 700, color: alpha(p.ink, 0.86 * w4), align: 'left' });
      }
      const w5 = ease(lt, 7.4, 7.9);
      if (w5 > 0) T(ctx, env, R5.verdict, cx[1], 800, { size: 52, weight: 700, color: alpha(p.accent, w5), align: 'left' });
      const fa = ease(lt, 9.6, 10.1);
      if (fa > 0) T(ctx, env, '两次都是 outcome ok —— 区别只在有没有读回', W / 2, 900, { size: 32, weight: 600, color: alpha(p.ink, 0.8 * fa) });
    } },
    { id: 'gates', dt: 7.5, draw(ctx, lt) {
      shell(ctx, env, 3);
      zoneHead(ctx, env, '写类动作 · 两闸', '未确认 → 零副作用');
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
    } },
    { id: 'end', dt: 5, draw(ctx, lt) {
      shell(ctx, env, 3);
      zoneHead(ctx, env, 'POST /run · end', '回同一份投影');
      code(ctx, env, '{ "action": "end" }', CX0, 370, { size: 40, weight: 700, color: alpha(p.ink, 0.85) });
      code(ctx, env, '→ outcome: ok · span_total 5 · event_total 5 · 563 ms', CX0, 450, { size: 34, color: p.accent });
      if (lt > 0.4) hero(ctx, env, '回执到手。', lt - 0.4, 3.2, { y: 640, size: 104 });
      const a = ease(lt, 3.5, 4.0);
      if (a > 0) T(ctx, env, '下一步：回读', W / 2, 760, { size: 40, weight: 500, color: alpha(p.ink, 0.7 * a) });
    } },
  ]);
}

// ── 幕 4 · 回读（82.5–100）──────────────────────────────────────────
function buildA4(env, t0 = 82.5) {
  const { W, H } = env, p = env.cfg.palette;
  return mk(env, t0, 'a4', [
    { id: 'trace', dt: 10, draw(ctx, lt) {
      shell(ctx, env, 4);
      zoneHead(ctx, env, '台账 · GET /trace', 'GET /trace?run_id=r-20261122-0005 · 无会话头 → 401 SESSION_REQUIRED');
      const colL = CX0 + 300, colE = CX0 + 700, colR = CX0 + 760;
      const ha = ease(lt, 0.3, 0.8);
      if (ha > 0) {
        code(ctx, env, 'GET /trace 回执', colL, 330, { size: 26, weight: 700, color: alpha(p.accent, ha) });
        code(ctx, env, '磁盘 runs/r-20261122-0005.trace.json', colR, 330, { size: 26, weight: 700, color: alpha(p.accent, ha) });
        rect(ctx, CX0, 346, CW, 1.5, { fill: alpha(p.ink, 0.14 * ha) });
      }
      const rows = [
        ['run_id', R5.id, R5.id],
        ['target_id', R5.target, R5.target],
        ['outcome', 'ok', 'ok'],
        ['span_total', '5', '5'],
        ['event_total', '5', '5'],
        ['evidence.verdict', 'EFFECTIVE', 'EFFECTIVE'],
      ];
      rows.forEach(([k, v1, v2], i) => {
        const a = ease(lt, 0.9 + i * 0.75, 1.35 + i * 0.75);
        if (a <= 0) return;
        const y = 410 + i * 62;
        code(ctx, env, k, CX0, y, { size: 24, color: alpha(p.ink, 0.42 * a) });
        code(ctx, env, v1, colL, y, { size: 28, color: alpha(p.ink, 0.85 * a) });
        code(ctx, env, '=', colE, y, { size: 28, weight: 700, color: alpha(p.accent, 0.9 * a), align: 'center' });
        code(ctx, env, v2, colR, y, { size: 28, color: alpha(p.ink, 0.85 * a) });
      });
      const fa = ease(lt, 5.8, 6.3);
      if (fa > 0) T(ctx, env, '同一个投影 · 两个出口 · 逐字段相同', W / 2, 860, { size: 38, weight: 700, color: alpha(p.accent, fa) });
      const ga = ease(lt, 7.2, 7.7);
      if (ga > 0) code(ctx, env, '另两份同源产物：reports/feedback/r-20261122-0005.feedback.json · reports/gaps/r-20261122-0005.gap.json', W / 2, 916, { size: 22, color: alpha(p.ink, 0.42 * ga), align: 'center' });
    } },
    { id: 'verdict', dt: 7.5, draw(ctx, lt) {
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
        rect(ctx, x, 290, 484, 190, { fill: alpha(p.ink, 0.035 * a), stroke: alpha(i === 2 ? p.accent : p.ink, (i === 2 ? 0.6 : 0.22) * a), lw: 2 });
        T(ctx, env, v, x + 24, 372, { size: 44, weight: 700, color: alpha(i === 2 ? p.accent : p.ink, (0.25 + 0.7) * a), align: 'left' });
        T(ctx, env, d, x + 24, 434, { size: 28, color: alpha(p.ink, 0.55 * a), align: 'left' });
      });
      const la = ease(lt, 2.4, 2.9);
      if (la > 0) T(ctx, env, '缺回读 → 一律 UNVERIFIED · 不许默认成功', W / 2, 560, { size: 40, weight: 700, color: alpha(p.accent, la) });
      const ba = ease(lt, 4.2, 4.7);
      if (ba > 0) T(ctx, env, '没成 → 归到最深的失败 Span', W / 2, 660, { size: 32, weight: 600, color: alpha(p.ink, 0.8 * ba) });
      const ca = ease(lt, 4.8, 5.3);
      if (ca > 0) T(ctx, env, 'model · context · tool · exec · product', W / 2, 720, { size: 34, weight: 600, color: alpha(p.ink, 0.7 * ca) });
      const da = ease(lt, 5.8, 6.3);
      if (da > 0) T(ctx, env, '层未知 → next_probe · limited ≠ failed', W / 2, 800, { size: 30, weight: 500, color: alpha(p.ink, 0.45 * da) });
    } },
  ]);
}

// ── 幕 5 · 收（100–120）────────────────────────────────────────────
function buildA5(env, t0 = 100) {
  const { W, H } = env, p = env.cfg.palette;
  return mk(env, t0, 'a5', [
    { id: 'bound', dt: 10, draw(ctx, lt) {
      shell(ctx, env, -1);
      zoneHead(ctx, env, '边界', '控制面，不是自动化魔法');
      const a = ease(lt, 0.2, 0.7);
      if (a > 0) {
        rect(ctx, CX0, 296, CW, 200, { fill: 'rgba(0,0,0,0.35)', stroke: alpha(p.ink, 0.25 * a), lw: 2 });
        code(ctx, env, 'HTTP 503  TARGET_NOT_RUNNING', CX0 + 28, 380, { size: 52, weight: 700, color: alpha(p.accent, a) });
        code(ctx, env, 'launch: "…"  →  由人拉起。服务不代起。', CX0 + 28, 450, { size: 30, color: alpha(p.ink, 0.75 * a) });
      }
      const B = ['不代起', '不取凭据', '不跨机', '不碰私密面'];
      B.forEach((s, i) => {
        const b = ease(lt, 1.2 + i * 0.25, 1.7 + i * 0.25);
        if (b <= 0) return;
        const x = CX0 + i * 378;
        rect(ctx, x, 560, 360, 110, { fill: alpha(p.ink, 0.035 * b), stroke: alpha(p.ink, 0.25 * b), lw: 2 });
        T(ctx, env, s, x + 180, 626, { size: 40, weight: 700, color: alpha(p.ink, 0.25 + 0.7 * b) });
      });
      const sa = ease(lt, 4.0, 4.6);
      if (sa > 0) T(ctx, env, '最贵的不是代码 —— 每个目标都要有人把它拉起来', W / 2, 760, { size: 40, weight: 600, color: alpha(p.ink, 0.88 * sa) });
      const ta = ease(lt, 5.4, 6.0);
      if (ta > 0) T(ctx, env, '判形结论归人 · 面板只读为主', W / 2, 850, { size: 30, weight: 500, color: alpha(p.ink, 0.5 * ta) });
    } },
    { id: 'final', dt: 5, chrome: false, grain: false, draw(ctx, lt, gt) {
      whiteField(ctx, env);
      sweepDark(ctx, gt, W, H);
      hero(ctx, env, '回执不是证据，', lt, 5, { y: 470, size: 130, color: p.ground });
      hero(ctx, env, '回读才是。', lt, 5, { y: 640, size: 150, color: p.ground });
      const u = clamp(lt / 3.6);
      rect(ctx, W / 2 - 520 * u, 700, 1040 * u, 18, { fill: alpha(p.ground, 0.9) });
    } },
    { id: 'end', dt: 5, draw(ctx, lt) {
      shell(ctx, env, -1, 0.22);
      hero(ctx, env, 'ACS · 18590', lt, 5, { y: 400, size: 100 });
      const a1 = ease(lt, 0.6, 1.1);
      if (a1 > 0) T(ctx, env, 'Agent Control Surface · 127.0.0.1:18590/panel', W / 2, 470, { size: 30, weight: 500, color: alpha(p.ink, 0.6 * a1) });
      const a2 = ease(lt, 1.2, 1.7);
      if (a2 > 0) code(ctx, env, 'curl -s 127.0.0.1:18590/health', W / 2, 560, { size: 34, weight: 600, color: alpha(p.accent, a2), align: 'center' });
      const a3 = ease(lt, 1.8, 2.3);
      if (a3 > 0) T(ctx, env, 'github.com/Rushiera/Agent-Control-Surface', W / 2, 630, { size: 30, weight: 500, color: alpha(p.ink, 0.55 * a3) });
      const a4 = ease(lt, 2.4, 2.9);
      if (a4 > 0) T(ctx, env, '三十秒，自己试一次', W / 2, 710, { size: 30, weight: 500, color: alpha(p.ink, 0.4 * a4) });
    } },
  ]);
}

/** 字幕（逐字稿 · 单行优先；白场反色）—— 在 makeSeg 的 chrome / motion 之后画 */
function drawCaps(ctx, env, t) {
  const caps = env.captions;
  if (!Array.isArray(caps) || !caps.length) return;
  const c = activeCaption(caps, t);
  if (!c || !c.text) return;
  const p = env.cfg.palette;
  const white = t >= 110 && t < 115;     // 白场镜（a5-final）字幕用墨色
  let size = 30, lines;
  for (;;) {
    lines = wrapLines(ctx, c.text, env.W - 160, { fonts: env.cfg.fonts, size, weight: 500 });
    if (lines.length <= 1 || size <= 20) break;
    size -= 2;
  }
  const lh = Math.round(size * 1.25);
  ctx.save();
  ctx.font = fontOf(env.cfg.fonts, 500, size);
  ctx.fillStyle = white ? alpha(p.ground, 0.95) : alpha(p.ink, 0.92);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  let yy = env.H - 22 - (lines.length - 1) * lh;
  for (const ln of lines) {
    if (ln) ctx.fillText(ln, env.W / 2, yy);
    yy += lh;
  }
  ctx.restore();
}

export function buildAcs(env) {
  const shots = [
    ...buildA1(env, 0), ...buildA2(env, 27.5), ...buildA3(env, 42.5),
    ...buildA4(env, 82.5), ...buildA5(env, 100),
  ];
  if (Array.isArray(env.captions) && env.captions.length) {
    for (const s of shots) {
      const d = s.draw;
      s.draw = (ctx, t) => { const r = d(ctx, t); drawCaps(ctx, env, t); return r; };
    }
  }
  const total = shots.reduce((m, s) => Math.max(m, s.end), 0);
  return { shots, total };
}
