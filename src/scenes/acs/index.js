// src/scenes/acs/index.js — 「ACS」宣传片（54 s · 8 段 · 30 fps）
// 主角：回执 vs 回读 —— 把模型 / 脚本接到真实桌面程序上，并证明每次操作真的落地的那一层。
// 事实来源：ccbp:templates/skill package/ACS.md · ccbp:L3/ACS/（服务 0.74.0 · 项目 v0.90.2）
import { K, makeSeg, hero, T, rect, dot, rawText, MONO, corners } from '../shared.js';

export const SEGMENTS = [
  { id: 'a1', n: 1, name: '一句话', start: 0, end: 6 },
  { id: 'a2', n: 2, name: '三问', start: 6, end: 14 },
  { id: 'a3', n: 3, name: '七句话', start: 14, end: 22 },
  { id: 'a4', n: 4, name: '六部件', start: 22, end: 30 },
  { id: 'a5', n: 5, name: '三段与五档', start: 30, end: 38 },
  { id: 'a6', n: 6, name: '三态', start: 38, end: 44 },
  { id: 'a7', n: 7, name: '自检', start: 44, end: 50 },
  { id: 'a8', n: 8, name: '边界', start: 50, end: 54 },
];

const NAME = 'ACS';
const { clamp, easeOutCubic, alpha } = K;
const bg = (ctx, t, env, name, o = {}) => K.pack(name, ctx, t, { W: env.W, H: env.H, cfg: env.cfg }, o);

// ── 段 1 · 一句话（0–6）──────────────────────────────────────────
function buildA1(env, t0 = 0) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 'a1', NAME, [
    { id: 'claim', dt: 1.25, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '回执不是证据。', lt, 1.25, { y: 520, size: 110 });
    } },
    { id: 'readback', dt: 1.25, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'radar', { d: 0.55 });
      hero(ctx, env, '回读才是。', lt, 1.25, { y: 520, size: 130, color: p.accent });
    } },
    { id: 'name', dt: 1.25, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.6 });
      hero(ctx, env, 'ACS', lt, 1.25, { y: 470, size: 200, weight: 700 });
      T(ctx, env, '桌面程序的 CDP', W / 2, 610, { size: 52, weight: 600, color: alpha(p.ink, 0.85) });
      rawText(ctx, 'Agent Control Surface', W / 2, 700, { fonts: MONO, size: 32, color: alpha(p.ink, 0.5) });
    } },
    { id: 'three', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.5 });
      const xs = ['不绑宿主', '零窗口侵入', '必须自证'];
      xs.forEach((s, i) => {
        const x = 260 + i * 490;
        rect(ctx, x, 400, 440, 170, { stroke: alpha(i === 2 ? p.accent : p.ink, i === 2 ? 0.9 : 0.35), lw: i === 2 ? 4 : 2 });
        if (i === 2) rect(ctx, x, 400, 440, 170, { fill: alpha(p.accent, 0.12) });
        T(ctx, env, s, x + 220, 505, { size: 60, weight: 700, color: i === 2 ? p.accent : p.ink });
      });
      T(ctx, env, '一个 Harness 的三条底线', W / 2, 680, { size: 40, color: alpha(p.ink, 0.65) });
    } },
    { id: 'what', dt: 1.25, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '把模型 / 脚本，接到真实桌面程序上。', lt, 1.25, { y: 470, size: 68 });
      hero(ctx, env, '并证明每一次操作，真的落地。', lt, 1.25, { y: 600, size: 72, color: p.accent });
    } },
  ]);
}

// ── 段 2 · 三问（6–14）──────────────────────────────────────────
function buildA2(env, t0 = 6) {
  const { cfg, W, H } = env, p = cfg.palette;
  const QS = [
    ['01', '目标，现在什么状态？', 'status', 'radar'],
    ['02', '这一下，到底成没成？', 'verify', 'pulse'],
    ['03', '没成，断在哪一层？', 'attribute', 'frame'],
  ];
  const items = QS.map(([n, q, tag, pk], i) => ({
    id: `q${i + 1}`, dt: 2.0,
    draw(ctx, lt, gt) {
      bg(ctx, gt, env, pk, { d: 0.5 });
      rawText(ctx, n, 260, 640, { fonts: MONO, size: 280, weight: 700, color: alpha(p.accent, 0.16), align: 'left' });
      rawText(ctx, tag, W - 130, 190, { fonts: MONO, size: 34, weight: 600, color: alpha(p.ink, 0.35), align: 'right' });
      hero(ctx, env, q, lt, 2.0, { x: W / 2 + 60, y: 520, size: 96 });
    },
  }));
  items.push({ id: 'all', dt: 1.0, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'grid', { d: 0.45 });
    hero(ctx, env, '三个问题，一次答清。', lt, 1.0, { y: 520, size: 90 });
  } });
  items.push({ id: 'only', dt: 1.0, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'eclipse', { d: 0.5 });
    hero(ctx, env, '它不生产「命令回了 ok」。', lt, 1.0, { y: 470, size: 78 });
    hero(ctx, env, '只生产可回读的证据。', lt, 1.0, { y: 600, size: 82, color: p.accent });
  } });
  return makeSeg(env, t0, 'a2', NAME, items);
}

// ── 段 3 · 七句话（14–22）────────────────────────────────────────
function buildA3(env, t0 = 14) {
  const { cfg, W, H } = env, p = cfg.palette;
  const TRIG = [
    '「帮我点一下那个按钮」',
    '「点了没反应为什么」',
    '「怎么证明这一步真做了」',
    '「这软件能不能自动化，有没有接口」',
    '「把这几个程序接进同一个口」',
    '「它到底在不在跑」',
    '「上次那轮结果在哪」',
  ];
  const NOT = ['改代码', '看网页', '读文件', '验算法'];
  return makeSeg(env, t0, 'a3', NAME, [
    { id: 'intro', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '七句话，听到任一句 ——', lt, 1.0, { y: 470, size: 76 });
      hero(ctx, env, '先想起 18590。', lt, 1.0, { y: 580, size: 90, color: p.accent });
    } },
    { id: 'seven', dt: 2.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      const hi = Math.floor(lt * 3.5) % TRIG.length;
      TRIG.forEach((s, i) => {
        const y = 290 + i * 90;
        rawText(ctx, String(i + 1).padStart(2, '0'), 210, y, { fonts: MONO, size: 30, weight: 600, color: alpha(i === hi ? p.accent : p.ink, i === hi ? 1 : 0.35), align: 'left' });
        T(ctx, env, s, 290, y, { size: 48, weight: i === hi ? 700 : 500, align: 'left', color: alpha(p.ink, i === hi ? 0.96 : 0.66) });
      });
    } },
    { id: 'not', dt: 2.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.42 });
      T(ctx, env, '别找它：', 200, 300, { size: 48, weight: 700, align: 'left', color: alpha(p.accent, 0.95) });
      NOT.forEach((s, i) => {
        const x = 260 + i * 360;
        rect(ctx, x, 390, 300, 150, { stroke: alpha(p.ink, 0.28), lw: 2 });
        T(ctx, env, s, x + 150, 480, { size: 52, weight: 600, color: alpha(p.ink, 0.75) });
      });
      T(ctx, env, '这些工具本就在手上，上 Harness 只多一层台账。', W / 2, 640, { size: 42, color: alpha(p.ink, 0.7) });
      T(ctx, env, '也别给无观测面的目标硬上。', W / 2, 720, { size: 38, color: alpha(p.ink, 0.5) });
    } },
    { id: 'words', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, 'Harness · 自证 · 18590', lt, 2.0, { y: 510, size: 96 });
      T(ctx, env, '记不住名字，就记这三个词。', W / 2, 630, { size: 42, color: alpha(p.ink, 0.7) });
    } },
  ]);
}

// ── 段 4 · 六部件（22–30）────────────────────────────────────────
function buildA4(env, t0 = 22) {
  const { cfg, W, H } = env, p = cfg.palette;
  const PARTS = [
    ['常驻服务', 'ext/probe/serve.mjs · 18590', '一进程持有全部目标：会话 / Run 台账 / 端点', 'radar'],
    ['端点表面', 'app/surfaces/server.mjs', '路由冻结表 14 条 · 错误码单点映射', 'columns'],
    ['判定核心', 'core/', '纯逻辑零 I/O —— 判定权在这，不在适配器', 'pulse'],
    ['四端口契约', 'ports/', '发现 / 观测 / 驱动 / 日志 · 三态 ok / limited / failed', 'ladder'],
    ['适配器', 'adapters/', '只翻译不判定 · 文件面共用件覆盖 15 目标', 'frame'],
    ['目标档案', 'targets/*.json', '24 份 —— 「能问什么」的唯一持久面', 'scanbar'],
  ];
  const items = [{ id: 'intro', dt: 0.75, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'grid', { d: 0.5 });
    hero(ctx, env, '六个部件。', lt, 0.75, { y: 520, size: 96 });
  } }];
  PARTS.forEach(([name, pathStr, desc, pk], i) => items.push({
    id: `part${i + 1}`, dt: 1.0,
    draw(ctx, lt, gt) {
      bg(ctx, gt, env, pk, { d: 0.45 });
      rawText(ctx, `0${i + 1} / 06`, W - 130, 190, { fonts: MONO, size: 32, weight: 600, color: alpha(p.accent, 0.7), align: 'right' });
      T(ctx, env, name, 90, 350, { size: 96, weight: 700, align: 'left' });
      rawText(ctx, pathStr, 90, 440, { fonts: MONO, size: 36, weight: 600, color: alpha(p.accent, 0.9), align: 'left' });
      rect(ctx, 90, 480, W - 180, 2, { fill: alpha(p.ink, 0.2) });
      T(ctx, env, desc, 90, 580, { size: 48, weight: 600, align: 'left', color: alpha(p.ink, 0.86) });
    },
  }));
  items.push({ id: 'verdict', dt: 1.25, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'eclipse', { d: 0.5 });
    hero(ctx, env, '判定权在 core/，不在适配器。', lt, 1.25, { y: 520, size: 80, color: p.accent });
  } });
  return makeSeg(env, t0, 'a4', NAME, items);
}

// ── 段 5 · 三段与五档（30–38）────────────────────────────────────
function buildA5(env, t0 = 30) {
  const { cfg, W, H } = env, p = cfg.palette;
  const TIERS = [
    ['L0', '能看'],
    ['L1', '能操作'],
    ['L2', '自证 · 门槛'],
    ['L3', '能对比'],
    ['L4', '能归因 partial'],
  ];
  const STACK = ['model', 'context', 'tool', 'exec', 'product'];
  return makeSeg(env, t0, 'a5', NAME, [
    { id: 'units', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      const xs = [
        ['Run', '一次端到端任务 · id 服务签发'],
        ['Span', '按层切 · 串行 open/close'],
        ['Event', '原子事实 · 写类必带 evidence'],
      ];
      xs.forEach(([a, b], i) => {
        const x = 150 + i * 560;
        rect(ctx, x, 380, 500, 260, { stroke: alpha(i === 2 ? p.accent : p.ink, i === 2 ? 0.95 : 0.3), lw: i === 2 ? 4 : 2 });
        if (i === 2) rect(ctx, x, 380, 500, 260, { fill: alpha(p.accent, 0.12) });
        T(ctx, env, a, x + 250, 490, { size: 80, weight: 700, color: i === 2 ? p.accent : p.ink });
        T(ctx, env, b, x + 250, 575, { size: 30, color: alpha(p.ink, 0.72) });
      });
      T(ctx, env, '计量三段', W / 2, 290, { size: 44, weight: 700 });
    } },
    { id: 'evidence', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.5 });
      hero(ctx, env, '写类，必带 evidence。', lt, 1.5, { y: 500, size: 100 });
      T(ctx, env, '没有证据的操作，不算做过。', W / 2, 640, { size: 42, color: alpha(p.ink, 0.7) });
    } },
    { id: 'tiers', dt: 2.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'ladder', { d: 0.42 });
      T(ctx, env, '能力五档', 150, 250, { size: 44, weight: 700, align: 'left' });
      TIERS.forEach(([lv, what], i) => {
        const y = 900 - i * 140;
        const w = 420 + i * 210;
        const gate = i === 2;
        rect(ctx, 150, y - 70, w, 108, { stroke: alpha(gate ? p.accent : p.ink, gate ? 0.95 : 0.3), lw: gate ? 4 : 2 });
        if (gate) rect(ctx, 150, y - 70, w, 108, { fill: alpha(p.accent, 0.14) });
        rawText(ctx, lv, 190, y, { fonts: MONO, size: 46, weight: 700, color: gate ? p.accent : alpha(p.ink, 0.7), align: 'left' });
        T(ctx, env, what, 300, y, { size: 42, weight: gate ? 700 : 500, align: 'left', color: gate ? p.accent : alpha(p.ink, 0.8) });
      });
      rawText(ctx, 'L2 自证 = 门槛', W - 140, 260, { fonts: MONO, size: 30, color: alpha(p.accent, 0.8), align: 'right' });
    } },
    { id: 'stack', dt: 2.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      T(ctx, env, '归因五层栈', 150, 250, { size: 44, weight: 700, align: 'left' });
      STACK.forEach((s, i) => {
        const y = 330 + i * 112;
        const hot = i === Math.min(4, Math.floor(lt / 0.45));
        rect(ctx, 150, y, 1620, 84, { stroke: alpha(hot ? p.accent : p.ink, hot ? 0.9 : 0.22), lw: hot ? 3 : 2 });
        if (hot) rect(ctx, 150, y, 1620, 84, { fill: alpha(p.accent, 0.12) });
        rawText(ctx, String(i + 1), 190, y + 56, { fonts: MONO, size: 34, weight: 600, color: alpha(p.ink, 0.45), align: 'left' });
        T(ctx, env, s, 280, y + 56, { size: 44, weight: hot ? 700 : 500, align: 'left', color: hot ? p.accent : alpha(p.ink, 0.8) });
      });
      T(ctx, env, '没成 → 断在哪一层，说得出。', W - 140, 250, { size: 32, align: 'right', color: alpha(p.ink, 0.6) });
    } },
  ]);
}

// ── 段 6 · 三态与假成功（38–44）──────────────────────────────────
function buildA6(env, t0 = 38) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 'a6', NAME, [
    { id: 'state', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.48 });
      T(ctx, env, '四端口，三态', W / 2, 290, { size: 46, weight: 700 });
      const st = [['ok', 0.95], ['limited', 0.85], ['failed', 0.85]];
      st.forEach(([s], i) => {
        const x = 240 + i * 500;
        const hot = i === Math.floor((lt / 2.0) * 3) % 3;
        rect(ctx, x, 420, 460, 200, { stroke: alpha(i === 0 ? p.accent : i === 1 ? p.ink : p.accent, hot ? 0.95 : 0.35), lw: hot ? 4 : 2 });
        if (hot) rect(ctx, x, 420, 460, 200, { fill: alpha(p.accent, 0.12) });
        T(ctx, env, s, x + 230, 545, { size: 84, weight: 700, color: hot ? p.accent : alpha(p.ink, 0.8) });
      });
      T(ctx, env, 'ok / limited / failed —— 三态，不留「差不多」。', W / 2, 730, { size: 40, color: alpha(p.ink, 0.7) });
    } },
    { id: 'fake', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      T(ctx, env, '三种假成功', 170, 290, { size: 46, weight: 700, align: 'left', color: p.accent });
      const fs = ['200 回执', 'ok:true 回执', 'pending 状态'];
      fs.forEach((s, i) => {
        const x = 220 + i * 540;
        rect(ctx, x, 400, 480, 210, { stroke: alpha(p.ink, 0.3), lw: 2 });
        T(ctx, env, s, x + 240, 520, { size: 56, weight: 700, color: alpha(p.ink, 0.8) });
      });
      T(ctx, env, '都只是过程信号 —— 不是结果。', W / 2, 700, { size: 44, color: alpha(p.ink, 0.75) });
    } },
    { id: 'again', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '回执不是证据，回读才是。', lt, 1.0, { y: 520, size: 86, color: p.accent });
    } },
    { id: 'look', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      hero(ctx, env, '看的是读回的那一个数。', lt, 1.0, { y: 520, size: 86 });
    } },
  ]);
}

// ── 段 7 · 自检（44–50）──────────────────────────────────────────
function buildA7(env, t0 = 44) {
  const { cfg, W, H } = env, p = cfg.palette;
  const checks = [
    'curl 127.0.0.1:18590/health      → ok:true + targets.count',
    'curl 127.0.0.1:18590/capability  → tiers[] + limitations[]',
    'curl 127.0.0.1:18590/ops         → count=21 · coverage.missing=[]',
  ];
  return makeSeg(env, t0, 'a7', NAME, [
    { id: 'intro', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '三十秒自检。', lt, 1.0, { y: 480, size: 100 });
      T(ctx, env, '三条都过 = 活着且面齐', W / 2, 620, { size: 44, color: alpha(p.ink, 0.72) });
    } },
    { id: 'curls', dt: 3.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.42 });
      checks.forEach((s, i) => {
        const y = 380 + i * 140;
        dot(ctx, 170, y - 14, 12, alpha(p.accent, 0.9));
        rawText(ctx, s, 220, y, { fonts: MONO, size: 36, weight: 500, color: alpha(p.ink, 0.92), align: 'left' });
      });
      T(ctx, env, '18590 · 只绑回环', W - 140, 260, { size: 34, align: 'right', color: alpha(p.accent, 0.8) });
    } },
    { id: 'panel', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      hero(ctx, env, '面板 /panel · 九区 · 只读为主', lt, 1.5, { y: 520, size: 76 });
    } },
  ]);
}

// ── 段 8 · 边界与收（50–54）──────────────────────────────────────
function buildA8(env, t0 = 50) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 'a8', NAME, [
    { id: 'bound', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      T(ctx, env, '反作弊 / DRM / 未授权账号 —— 不做。', W / 2, 440, { size: 56, weight: 700, color: p.accent });
      T(ctx, env, '改代码 / 看网页 / 读文件 / 验算法 —— 用本来就有的工具。', W / 2, 560, { size: 42, color: alpha(p.ink, 0.75) });
    } },
    { id: 'honest', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '最贵的不是代码 ——', lt, 1.5, { y: 470, size: 84 });
      hero(ctx, env, '每个目标，都要有人把它拉起来。', lt, 1.5, { y: 590, size: 64, color: alpha(p.ink, 0.85) });
    } },
    { id: 'end', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.55 });
      hero(ctx, env, 'ACS · 18590', lt, 1.0, { y: 470, size: 130 });
      hero(ctx, env, '回读才是证据。', lt, 1.0, { y: 610, size: 58, color: p.accent });
    } },
  ]);
}

export function buildAcs(env) {
  const shots = [
    ...buildA1(env, 0), ...buildA2(env, 6), ...buildA3(env, 14), ...buildA4(env, 22),
    ...buildA5(env, 30), ...buildA6(env, 38), ...buildA7(env, 44), ...buildA8(env, 50),
  ];
  const total = shots.reduce((m, s) => Math.max(m, s.end), 0);
  return { shots, total };
}
