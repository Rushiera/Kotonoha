// src/scenes/acs/index.js — 「ACS」宣传片 v2（120 s · 16 段 · 30 fps）
// 主角：回执 vs 回读 —— 桌面程序的 CDP：把模型 / 脚本接到真实程序上，并证明每次操作真的落地。
// 形式：纯模拟的功能演示 —— 读源码后把真实运行结构（面板九区 / 判形总表六卡 / 27 目标档案 / 六部件 /
//       Run·Span·Event / /run 四子命令 / /exec / 三产物 / 四端口三态 / 五档五层 / 自检三 curl）用代码画进画面，不真跑项目。
// 事实来源：ccbp:templates/skill package/ACS.md · ccbp:L3/ACS/ · ccbp:Project/ACS/project.md（服务 0.77.0 · 项目 v0.93.0）
import { K, makeSeg, hero, T, rect, dot, rawText, MONO, corners } from '../shared.js';

export const SEGMENTS = [
  { id: 's1', n: 1, name: '回执与回读', start: 0, end: 6.5 },
  { id: 's2', n: 2, name: '三种假成功', start: 6.5, end: 12 },
  { id: 's3', n: 3, name: '它是什么', start: 12, end: 17.5 },
  { id: 's4', n: 4, name: '面板九区', start: 17.5, end: 26.5 },
  { id: 's5', n: 5, name: '判形总表', start: 26.5, end: 37 },
  { id: 's6', n: 6, name: '目标档案', start: 37, end: 45.5 },
  { id: 's7', n: 7, name: '六部件', start: 45.5, end: 55.5 },
  { id: 's8', n: 8, name: '一条 Run', start: 55.5, end: 64 },
  { id: 's9', n: 9, name: 'Run·Span·Event', start: 64, end: 72.5 },
  { id: 's10', n: 10, name: '四子命令', start: 72.5, end: 80 },
  { id: 's11', n: 11, name: '/exec 与 /op', start: 80, end: 88.5 },
  { id: 's12', n: 12, name: '三产物', start: 88.5, end: 95.5 },
  { id: 's13', n: 13, name: '四端口三态', start: 95.5, end: 102 },
  { id: 's14', n: 14, name: '五档与五层', start: 102, end: 110 },
  { id: 's15', n: 15, name: '自检', start: 110, end: 115 },
  { id: 's16', n: 16, name: '边界与收', start: 115, end: 120 },
];

const NAME = 'ACS';
const { clamp, easeOutCubic, alpha } = K;
const bg = (ctx, t, env, name, o = {}) => K.pack(name, ctx, t, { W: env.W, H: env.H, cfg: env.cfg }, o);
const ease = (lt, a, b) => easeOutCubic(clamp((lt - a) / Math.max(0.001, b - a)));

/** 框：hot 可用 0..1 权重（高亮淡入淡出，避免一帧大跳）；fill 为高亮时的底色 */
function frame(ctx, env, x, y, w, h, { hot = 0, fill = 0 } = {}) {
  const p = env.cfg.palette;
  const hk = typeof hot === 'number' ? clamp(hot) : (hot ? 1 : 0);
  if (fill && hk > 0.001) rect(ctx, x, y, w, h, { fill: alpha(p.accent, fill * hk) });
  rect(ctx, x, y, w, h, { stroke: alpha(p.ink, 0.26), lw: 2 });
  if (hk > 0.001) rect(ctx, x, y, w, h, { stroke: alpha(p.accent, 0.95 * hk), lw: 3 });
}

/** 轮换高亮权重：每 period 秒轮到下一个 → 返回 (i)=>0..1（前一个淡出、后一个淡入） */
function cycleW(lt, period, n) {
  const u = Math.max(0, lt) / period, k = Math.floor(u), f = clamp(u - k);
  const cur = ((k % n) + n) % n, prv = ((k - 1) % n + n) % n;
  return (i) => (i === cur ? f : (k > 0 && i === prv ? 1 - f : 0));
}

/** 终端窗：外框 + 标题栏 */
function term(ctx, env, x, y, w, h, { title = '', hot = false } = {}) {
  const p = env.cfg.palette;
  rect(ctx, x, y, w, h, { fill: 'rgba(0,0,0,0.38)' });
  rect(ctx, x, y, w, h, { stroke: alpha(hot ? p.accent : p.ink, hot ? 0.85 : 0.24), lw: hot ? 3 : 2 });
  rect(ctx, x, y, w, 46, { fill: alpha(p.ink, 0.06) });
  if (title) rawText(ctx, title, x + 22, y + 32, { fonts: MONO, size: 26, weight: 600, color: alpha(p.ink, 0.62), align: 'left' });
}

/** mono 行（不产生 pick record）：代码 / 路径 / 数字 */
function code(ctx, env, str, x, y, { size = 38, weight = 500, color, align = 'left' } = {}) {
  rawText(ctx, str, x, y, { fonts: MONO, size, weight, color: color || env.cfg.palette.ink, align });
}

// ── 段 1 · 回执与回读（0–6.5）─────────────────────────────────────
function buildS1(env, t0 = 0) {
  const { W, H } = env, p = env.cfg.palette;
  return makeSeg(env, t0, 's1', NAME, [
    { id: 'receipt', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      term(ctx, env, 360, 210, 1200, 400, { title: 'POST /op  {op:"cmd.run"}  →  200' });
      code(ctx, env, 'HTTP/1.1 200 OK', 410, 320, { size: 32, color: alpha(p.ink, 0.55) });
      code(ctx, env, '{ "ok": true, "error": null }', 410, 420, { size: 54, weight: 700, color: p.accent });
      code(ctx, env, '"verdict": null', 410, 530, { size: 36, color: alpha(p.ink, 0.5) });
      T(ctx, env, '回执说：成了。', W / 2, 760, { size: 64, weight: 700 });
    } },
    { id: 'readback', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.45 });
      term(ctx, env, 360, 210, 1200, 400, { title: 'GET /trace?run_id=r-…  →  200', hot: true });
      code(ctx, env, '{ "verdict": "NO_CHANGE", "outcome": "ok" }', 410, 420, { size: 46, weight: 700, color: p.accent });
      code(ctx, env, '"evidence": { "sent": true }', 410, 520, { size: 34, color: alpha(p.ink, 0.55) });
      T(ctx, env, '回读说：没动。', W / 2, 760, { size: 64, weight: 700 });
    } },
    { id: 'claim', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      hero(ctx, env, '回执不是证据。', lt, 1.5, { y: 480, size: 120 });
      T(ctx, env, 'ok:true · 200 · pending —— 都只是过程信号', W / 2, 640, { size: 42, color: alpha(p.ink, 0.68) });
    } },
    { id: 'read', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scope', { d: 0.55 });
      hero(ctx, env, '回读才是。', lt, 2.0, { y: 500, size: 150, color: p.accent });
      T(ctx, env, '看的是读回的那一个数。', W / 2, 660, { size: 46, color: alpha(p.ink, 0.75) });
    } },
  ]);
}

// ── 段 2 · 三种假成功（6.5–12）────────────────────────────────────
function buildS2(env, t0 = 6.5) {
  const { W, H } = env, p = env.cfg.palette;
  const FS = [
    ['200', 'HTTP 回了', '回执回来了'],
    ['ok:true', '请求受理了', '不代表做成了'],
    ['pending', '票还没到终点', '不是失败，也不是成'],
  ];
  return makeSeg(env, t0, 's2', NAME, [
    { id: 'intro', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '三种假成功。', lt, 1.0, { y: 520, size: 104 });
    } },
    { id: 'three', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      const w = cycleW(lt, 0.66, 3);
      FS.forEach(([a, b, c], i) => {
        const x = 200 + i * 530;
        frame(ctx, env, x, 290, 480, 390, { hot: w(i), fill: 0.10 });
        code(ctx, env, a, x + 240, 430, { size: 64, weight: 700, align: 'center', color: alpha(p.ink, 0.88) });
        T(ctx, env, b, x + 240, 520, { size: 38, weight: 600, color: alpha(p.ink, 0.85) });
        T(ctx, env, c, x + 240, 600, { size: 32, color: alpha(p.ink, 0.55) });
      });
      T(ctx, env, '都只是过程信号 —— 不是结果。', W / 2, 800, { size: 44, color: alpha(p.ink, 0.7) });
    } },
    { id: 'verdict', dt: 1.25, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.45 });
      hero(ctx, env, '成没成，看 verdict 与 outcome。', lt, 1.25, { y: 500, size: 72 });
      T(ctx, env, '回执说「收到了」；回读说「真做了」。', W / 2, 640, { size: 42, color: alpha(p.ink, 0.7) });
    } },
    { id: 'look', dt: 1.25, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '看读回的那一个数。', lt, 1.25, { y: 520, size: 104, color: p.accent });
    } },
  ]);
}

// ── 段 3 · 它是什么（12–17.5）─────────────────────────────────────
function buildS3(env, t0 = 12) {
  const { W, H } = env, p = env.cfg.palette;
  return makeSeg(env, t0, 's3', NAME, [
    { id: 'name', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.6 });
      hero(ctx, env, 'ACS', lt, 1.5, { y: 440, size: 210, weight: 700 });
      T(ctx, env, '桌面程序的 CDP', W / 2, 590, { size: 60, weight: 700, color: alpha(p.ink, 0.9) });
      code(ctx, env, 'Agent Control Surface · 127.0.0.1:18590', W / 2, 715, { size: 34, align: 'center', color: alpha(p.accent, 0.9) });
    } },
    { id: 'three', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.45 });
      const xs = ['不绑宿主', '零窗口侵入', '必须自证'];
      xs.forEach((s, i) => {
        const x = 190 + i * 540;
        const hot = i === 2;
        frame(ctx, env, x, 380, 480, 190, { hot, fill: hot ? 0.12 : 0 });
        T(ctx, env, s, x + 240, 495, { size: 62, weight: 700, color: hot ? p.accent : p.ink });
      });
      T(ctx, env, '一个 Harness 的三条底线', W / 2, 680, { size: 44, color: alpha(p.ink, 0.68) });
    } },
    { id: 'what', dt: 1.25, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      hero(ctx, env, '把模型 / 脚本，接到真实桌面程序上。', lt, 1.25, { y: 460, size: 58 });
      hero(ctx, env, '并证明每次操作，真的落地。', lt, 1.25, { y: 600, size: 76, color: p.accent });
    } },
    { id: 'words', dt: 1.25, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      hero(ctx, env, '记住三个词：Harness · 自证 · 18590', lt, 1.25, { y: 520, size: 76 });
    } },
  ]);
}

// ── 段 4 · 面板九区（17.5–26.5）──────────────────────────────────
function buildS4(env, t0 = 17.5) {
  const { W, H } = env, p = env.cfg.palette;
  const ZONES = ['概览', '目标', '判形总表', '命令台', '发现面', '台账', '反馈', '日志', '自检'];
  return makeSeg(env, t0, 's4', NAME, [
    { id: 'panel', dt: 3.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      term(ctx, env, 150, 150, 1620, 840, { title: 'GET /panel  —  ACS 面板 · 九区' });
      const hot = Math.floor(lt * 2.2) % 9;
      ZONES.forEach((z, i) => {
        const c = i % 3, r = Math.floor(i / 3);
        const x = 200 + c * 520, y = 216 + r * 212;
        frame(ctx, env, x, y, 470, 190, { hot: i === hot, fill: i === hot ? 0.12 : 0 });
        T(ctx, env, z, x + 235, y + 112, { size: 48, weight: 700, color: i === hot ? p.accent : alpha(p.ink, 0.85) });
      });
      T(ctx, env, '九区 · 只读为主 · 写面只在 控制 / 重载 / 候选表 / 回执 / mode', W / 2, 905, { size: 32, color: alpha(p.ink, 0.55) });
    } },
    { id: 'verdicttab', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.45 });
      hero(ctx, env, '判形总表。', lt, 1.5, { y: 420, size: 110 });
      T(ctx, env, '扫出来 → 逐条判形 → 六卡看全量', W / 2, 600, { size: 46, color: alpha(p.ink, 0.75) });
    } },
    { id: 'api', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.42 });
      term(ctx, env, 300, 240, 1320, 420, { title: 'GET /panel/api/verdicts', hot: true });
      code(ctx, env, '?type=A&state=settled&q=4301&bucket=rejected&limit=50', 340, 390, { size: 38, weight: 600 });
      code(ctx, env, 'counts 保持全局 · filter.matched 给命中数', 340, 480, { size: 34, color: alpha(p.ink, 0.66) });
      code(ctx, env, '导出 CCBP 片段 → Markdown 下载（由人粘贴）', 340, 570, { size: 34, color: alpha(p.accent, 0.85) });
      T(ctx, env, '面板不写 CCBP · 面板不写档案', W / 2, 760, { size: 42, color: alpha(p.ink, 0.62) });
    } },
    { id: 'forms', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      const xs = [
        ['目标', '27 份档案 · 能问什么'],
        ['判形', '425 条 · 六卡'],
        ['发现', '本机程序 · 快照差异'],
      ];
      xs.forEach(([a, b], i) => {
        const x = 210 + i * 530;
        frame(ctx, env, x, 380, 470, 230);
        T(ctx, env, a, x + 235, 480, { size: 56, weight: 700 });
        T(ctx, env, b, x + 235, 560, { size: 32, color: alpha(p.ink, 0.66) });
      });
      T(ctx, env, '面板 = 人类观测面 · 不进 21 端点编号', W / 2, 730, { size: 40, color: alpha(p.ink, 0.62) });
    } },
    { id: 'readonly', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '它给人看，不替人判。', lt, 1.5, { y: 520, size: 84, color: p.accent });
    } },
  ]);
}

// ── 段 5 · 判形总表（26.5–37）────────────────────────────────────
function buildS5(env, t0 = 26.5) {
  const { W, H } = env, p = env.cfg.palette;
  const CARDS = [
    { n: 425, cap: '本次扫描', note: '冻结基线' },
    { n: 27, cap: '已接入', note: '命中 35' },
    { n: 25, cap: '判不接', note: '名单 19' },
    { n: 5, cap: '判可接', note: '名单 4' },
    { n: 360, cap: '不在判形面', note: '11 类' },
    { n: null, cap: '判形面', note: '已扫尽' },
  ];
  return makeSeg(env, t0, 's5', NAME, [
    { id: 'intro', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '判形总表。', lt, 1.0, { y: 520, size: 100 });
    } },
    { id: 'six', dt: 4.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'matrix', { d: 0.45 });
      const k = ease(lt, 0.05, 1.1);
      CARDS.forEach((c, i) => {
        const col = i % 3, r = Math.floor(i / 3);
        const x = 170 + col * 530, y = 290 + r * 300;
        const hot = i === 1;
        frame(ctx, env, x, y, 480, 250, { hot, fill: hot ? 0.10 : 0 });
        T(ctx, env, c.cap, x + 240, y + 64, { size: 36, weight: 600, color: alpha(p.ink, 0.78) });
        if (c.n != null) code(ctx, env, String(Math.round(c.n * k)), x + 240, y + 170, { size: 88, weight: 700, align: 'center', color: hot ? p.accent : p.ink });
        else T(ctx, env, '已扫尽', x + 240, y + 165, { size: 60, weight: 700, color: p.accent });
        T(ctx, env, c.note, x + 240, y + 222, { size: 30, color: alpha(p.ink, 0.55) });
      });
      T(ctx, env, '六卡可点 · 本次扫描 425 条冻结基线', W / 2, 940, { size: 34, color: alpha(p.ink, 0.55) });
    } },
    { id: 'scan', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.42 });
      T(ctx, env, '发现本机程序 → 扫描 → 判形总表', W / 2, 300, { size: 48, weight: 700 });
      const xs = [
        ['425', '本次扫描（全量）'],
        ['added / removed', '快照差异'],
        ['bucket_changed', '桶变了 · 触发重勘'],
      ];
      xs.forEach(([a, b], i) => {
        const x = 190 + i * 520;
        frame(ctx, env, x, 400, 480, 250);
        code(ctx, env, a, x + 240, 520, { size: 46, weight: 700, align: 'center', color: p.accent });
        T(ctx, env, b, x + 240, 600, { size: 34, color: alpha(p.ink, 0.7) });
      });
      T(ctx, env, '同一目标，扫出就进总表 —— 判形不靠猜', W / 2, 760, { size: 42, color: alpha(p.ink, 0.62) });
    } },
    { id: 'rule', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.42 });
      hero(ctx, env, '判形条目必须带证据。', lt, 2.0, { y: 420, size: 92 });
      code(ctx, env, 'evidence · probed_at · verdict_state', W / 2, 600, { size: 44, weight: 600, align: 'center', color: alpha(p.accent, 0.9) });
      T(ctx, env, '无 evidence → 一律 UNVERIFIED，不采信声明', W / 2, 710, { size: 42, color: alpha(p.ink, 0.72) });
    } },
    { id: 'done', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '已扫尽 · 已取证 · 正文已写清。', lt, 1.5, { y: 520, size: 72 });
    } },
  ]);
}

// ── 段 6 · 目标档案（37–45.5）─────────────────────────────────────
function buildS6(env, t0 = 37) {
  const { W, H } = env, p = env.cfg.palette;
  const CLI = [
    ['koikatu', 'kkcli'],
    ['cgss', 'cgsscli'],
    ['blender', 'blendercli'],
    ['starlitseason', 'starlitcli'],
  ];
  return makeSeg(env, t0, 's6', NAME, [
    { id: 'count', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      const k = ease(lt, 0.05, 0.9);
      code(ctx, env, String(Math.round(27 * k)), W / 2, 470, { size: 260, weight: 700, align: 'center', color: p.accent });
      T(ctx, env, '份目标档案 —— targets/*.json', W / 2, 600, { size: 48, weight: 600 });
      T(ctx, env, '「能问什么」的唯一持久面', W / 2, 700, { size: 40, color: alpha(p.ink, 0.66) });
    } },
    { id: 'split', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      const xs = [
        ['22', 'Contract 主模式', '自带 API / 调试接口 · 磁盘零改动'],
        ['5', 'Break 主模式', '取证方式接 · starlitseason 双模式'],
      ];
      xs.forEach(([n, a, b], i) => {
        const x = 240 + i * 760;
        frame(ctx, env, x, 300, 680, 380, { hot: i === 1 });
        code(ctx, env, n, x + 340, 470, { size: 130, weight: 700, align: 'center', color: i === 1 ? p.accent : p.ink });
        T(ctx, env, a, x + 340, 570, { size: 44, weight: 700 });
        T(ctx, env, b, x + 340, 645, { size: 30, color: alpha(p.ink, 0.62) });
      });
      T(ctx, env, '同一套协议 —— 差别只在入口怎么取得', W / 2, 760, { size: 42, color: alpha(p.ink, 0.65) });
    } },
    { id: 'cli', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.42 });
      T(ctx, env, 'CLI 中转 break · 已接 4 个', W / 2, 270, { size: 52, weight: 700 });
      CLI.forEach(([id, cli], i) => {
        const x = 140 + i * 415;
        const hot = i === Math.floor(lt * 2) % 4;
        frame(ctx, env, x, 400, 380, 230, { hot, fill: hot ? 0.12 : 0 });
        T(ctx, env, id, x + 190, 500, { size: 44, weight: 700, color: hot ? p.accent : p.ink });
        code(ctx, env, cli + '.exe', x + 190, 575, { size: 34, align: 'center', color: alpha(p.ink, 0.7) });
      });
      T(ctx, env, 'entry.cli 驱动四端口 · 生成器只产骨架，不假装业务', W / 2, 740, { size: 38, color: alpha(p.ink, 0.62) });
    } },
    { id: 'entry', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.42 });
      term(ctx, env, 260, 220, 1400, 380, { title: 'targets/blender.json', hot: true });
      code(ctx, env, '{ "id": "blender", "modes": ["contract", "break"],', 300, 350, { size: 38, weight: 600 });
      code(ctx, env, '  "entry": { "cli": { "path": "blendercli.exe" } } }', 300, 440, { size: 38, weight: 600 });
      T(ctx, env, '接入 = 一份档案 + 适配器一行 + 组装点一行', W / 2, 680, { size: 44, weight: 600, color: alpha(p.ink, 0.82) });
      T(ctx, env, 'core/ 与 ports/ 实现面零 diff', W / 2, 770, { size: 38, color: alpha(p.accent, 0.9) });
    } },
    { id: 'truth', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '新增目标：只改档案与适配器。', lt, 1.5, { y: 500, size: 76 });
      T(ctx, env, '判定权在 core/，不在翻译层。', W / 2, 630, { size: 46, color: alpha(p.ink, 0.7) });
    } },
  ]);
}

// ── 段 7 · 六部件（45.5–55.5）────────────────────────────────────
function buildS7(env, t0 = 45.5) {
  const { W, H } = env, p = env.cfg.palette;
  const PARTS = [
    ['serve.mjs', '常驻服务 · 18590', '一进程持有全部目标'],
    ['server.mjs', '端点表面', '路由冻结表 14 条'],
    ['core/', '判定核心', '纯逻辑零 I/O · 判定权在这'],
    ['ports/', '四端口契约', '发现 / 观测 / 驱动 / 日志'],
    ['adapters/', '适配器', '只翻译不判定 · 文件面共用件'],
    ['targets/*.json', '目标档案', '「能问什么」的唯一持久面'],
  ];
  const ROUTES = ['POST /session', 'GET /session', 'DELETE /session/<id>', 'POST /run', 'POST /exec', 'GET /trace', 'GET /capability', 'GET /feedback', 'GET /baseline', 'GET /health', 'GET /version', 'GET /log', 'POST /op', 'GET /ops'];
  return makeSeg(env, t0, 's7', NAME, [
    { id: 'intro', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '六个部件。', lt, 1.0, { y: 520, size: 100 });
    } },
    { id: 'boxes', dt: 4.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'wiring', { d: 0.42 });
      const hot = Math.floor(lt / 0.75) % 6;
      PARTS.forEach(([path, name, desc], i) => {
        const c = i % 3, r = Math.floor(i / 3);
        const x = 170 + c * 530, y = 280 + r * 280;
        frame(ctx, env, x, y, 480, 230, { hot: i === hot, fill: i === hot ? 0.12 : 0 });
        code(ctx, env, path, x + 24, y + 60, { size: 34, weight: 700, color: i === hot ? p.accent : alpha(p.accent, 0.85) });
        T(ctx, env, name, x + 24, y + 128, { size: 40, weight: 700, align: 'left' });
        T(ctx, env, desc, x + 24, y + 192, { size: 28, color: alpha(p.ink, 0.62), align: 'left' });
      });
      T(ctx, env, '一个常驻进程 · 一套契约 · 一层翻译', W / 2, 900, { size: 40, color: alpha(p.ink, 0.55) });
    } },
    { id: 'routes', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.42 });
      T(ctx, env, '路由冻结表 · 14 条', W / 2, 230, { size: 52, weight: 700 });
      ROUTES.forEach((r, i) => {
        const c = i % 5, rr = Math.floor(i / 5);
        const x = 190 + c * 320, y = 360 + rr * 110;
        code(ctx, env, r, x, y, { size: 28, weight: 500, color: alpha(p.ink, 0.82) });
      });
      T(ctx, env, '错误码单点映射 · 未命中 → 404 原样列出全部路由', W / 2, 780, { size: 36, color: alpha(p.ink, 0.6) });
    } },
    { id: 'verdict', dt: 2.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '判定权在 core/，不在适配器。', lt, 2.5, { y: 480, size: 84, color: p.accent });
      T(ctx, env, '适配器只翻译：discover / observe / drive / log', W / 2, 630, { size: 42, color: alpha(p.ink, 0.72) });
    } },
  ]);
}

// ── 段 8 · 一条 Run 四步（55.5–64）──────────────────────────────
function buildS8(env, t0 = 55.5) {
  const { W, H } = env, p = env.cfg.palette;
  const STEPS = [
    ['1', 'POST /session', '建会话 · access'],
    ['2', 'POST /run', '台账 begin → end'],
    ['3', '/op  /exec', '驱动 · 一次动作'],
    ['4', 'GET /trace', '读投影 · 逐字段同'],
  ];
  return makeSeg(env, t0, 's8', NAME, [
    { id: 'intro', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '一条 Run，怎么跑？', lt, 1.0, { y: 520, size: 92 });
    } },
    { id: 'steps', dt: 4.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      const hot = Math.floor(lt / 0.9) % 4;
      STEPS.forEach(([n, a, b], i) => {
        const x = 110 + i * 440;
        frame(ctx, env, x, 360, 390, 300, { hot: i === hot, fill: i === hot ? 0.10 : 0 });
        code(ctx, env, n, x + 30, 440, { size: 44, weight: 700, color: alpha(p.accent, 0.8) });
        T(ctx, env, a, x + 195, 520, { size: 38, weight: 700, color: i === hot ? p.accent : p.ink });
        T(ctx, env, b, x + 195, 590, { size: 28, color: alpha(p.ink, 0.62) });
      });
      T(ctx, env, '四步，一条可回读的证据链', W / 2, 800, { size: 44, color: alpha(p.ink, 0.68) });
    } },
    { id: 'session', dt: 1.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.42 });
      term(ctx, env, 300, 200, 1320, 420, { title: 'POST /session  —  建会话', hot: true });
      code(ctx, env, '{ "client": "…", "target": "blender", "access": "write" }', 340, 350, { size: 38, weight: 600 });
      code(ctx, env, 'X-ACS-Session: <id>  →  写入必带', 340, 450, { size: 36, color: alpha(p.accent, 0.9) });
      T(ctx, env, '只读会话可并存 · 写模式同目标独占（409 TARGET_BUSY）', W / 2, 720, { size: 40, color: alpha(p.ink, 0.72) });
    } },
    { id: 'trace', dt: 1.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.42 });
      term(ctx, env, 300, 220, 1320, 380, { title: 'GET /trace?run_id=r-20261122-0006', hot: true });
      code(ctx, env, '{ "run_id": "…", "spans": [ … ], "events": [ … ] }', 340, 380, { size: 38, weight: 600 });
      T(ctx, env, 'GET /trace 与磁盘逐字段相同', W / 2, 690, { size: 46, weight: 600, color: alpha(p.ink, 0.85) });
      T(ctx, env, '同一份投影 —— 不是第二套账', W / 2, 780, { size: 36, color: alpha(p.ink, 0.58) });
    } },
  ]);
}

// ── 段 9 · Run·Span·Event（64–72.5）─────────────────────────────
function buildS9(env, t0 = 64) {
  const { W, H } = env, p = env.cfg.palette;
  const LAYERS = [
    ['Run', '一次端到端任务 · id 服务签发', 1260],
    ['Span', '按层切 · 串行 open/close', 1040],
    ['Event', '原子事实 · 写类必带 evidence', 820],
  ];
  return makeSeg(env, t0, 's9', NAME, [
    { id: 'run', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'pulse', { d: 0.45 });
      code(ctx, env, 'r-20261122-0006', W / 2, 430, { size: 96, weight: 700, align: 'center', color: p.accent });
      T(ctx, env, 'blender · CLI 中转', W / 2, 570, { size: 48, weight: 600 });
      T(ctx, env, 'outcome=ok · verdict=EFFECTIVE', W / 2, 660, { size: 42, color: alpha(p.ink, 0.68) });
    } },
    { id: 'layers', dt: 3.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.42 });
      LAYERS.forEach(([name, desc, w], i) => {
        const y = 330 + i * 155;
        const grow = ease(lt, i * 0.35, i * 0.35 + 0.8);
        T(ctx, env, name, 190, y + 70, { size: 52, weight: 700, align: 'left', color: i === 2 ? p.accent : p.ink });
        frame(ctx, env, 460, y, Math.max(120, w * grow), 110, { hot: i === 2 });
        T(ctx, env, desc, 460 + Math.max(120, w * grow) / 2, y + 68, { size: 34, color: alpha(p.ink, 0.82) });
      });
      T(ctx, env, '一层套一层：计量单位是 Run', W / 2, 900, { size: 40, color: alpha(p.ink, 0.58) });
    } },
    { id: 'tracebg', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'trace', { d: 0.55 });
      hero(ctx, env, 'Run → Span → Event', lt, 2.0, { y: 470, size: 108 });
      T(ctx, env, '三段，一条证据链', W / 2, 610, { size: 46, color: alpha(p.ink, 0.7) });
    } },
    { id: 'note', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '写类必带 evidence。', lt, 1.5, { y: 460, size: 96 });
      T(ctx, env, 'sent / verdict（+ verified）', W / 2, 610, { size: 46, color: alpha(p.accent, 0.9) });
      T(ctx, env, '没有证据的操作，不算做过。', W / 2, 700, { size: 40, color: alpha(p.ink, 0.66) });
    } },
  ]);
}

// ── 段 10 · 四子命令（72.5–80）───────────────────────────────────
function buildS10(env, t0 = 72.5) {
  const { W, H } = env, p = env.cfg.palette;
  const ROWS = [
    ['begin', '{ "op": "begin",  "run_id": "r-…", "expects": { "…": ["…"] } }'],
    ['span', '{ "op": "span",   "span_id": "s1", "layer": "exec", "phase": "open" }'],
    ['event', '{ "op": "event",  "kind": "observed", "evidence": { "sent": true, "verdict": "EFFECTIVE" } }'],
    ['end', '{ "op": "end",    "run_id": "r-…", "outcome": "ok" }'],
  ];
  return makeSeg(env, t0, 's10', NAME, [
    { id: 'intro', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, 'POST /run，四个子命令。', lt, 1.0, { y: 520, size: 88 });
    } },
    { id: 'rows', dt: 4.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.4 });
      const hot = Math.floor(lt / 0.95) % 4;
      ROWS.forEach(([op, line], i) => {
        const y = 300 + i * 150;
        if (i === hot) rect(ctx, 130, y - 52, W - 260, 106, { fill: alpha(p.accent, 0.08) });
        T(ctx, env, op, 170, y + 6, { size: 44, weight: 700, align: 'left', color: i === hot ? p.accent : alpha(p.ink, 0.8) });
        code(ctx, env, line, 360, y + 2, { size: 28, weight: 500, color: alpha(p.ink, i === hot ? 0.96 : 0.66) });
      });
      T(ctx, env, '台账只有一个写面：/run', W / 2, 930, { size: 36, color: alpha(p.ink, 0.55) });
    } },
    { id: 'expects', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.42 });
      T(ctx, env, 'expects：对象 · 键限端点 / 层 / 手段', W / 2, 380, { size: 46, weight: 700 });
      T(ctx, env, '非对象 / 未知键 / 非数组 / 空元素 → begin 即 400', W / 2, 500, { size: 36, color: alpha(p.ink, 0.68) });
      T(ctx, env, '事件体走白名单；seq / ms / run_id / span_id 由台账补', W / 2, 610, { size: 34, color: alpha(p.ink, 0.58) });
    } },
    { id: 'end', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '四子命令，一条台账。', lt, 1.0, { y: 520, size: 96, color: p.accent });
    } },
  ]);
}

// ── 段 11 · /exec 与 /op（80–88.5）───────────────────────────────
function buildS11(env, t0 = 80) {
  const { W, H } = env, p = env.cfg.palette;
  return makeSeg(env, t0, 's11', NAME, [
    { id: 'exec', dt: 2.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.42 });
      term(ctx, env, 200, 170, 1520, 500, { title: 'POST /exec  —  一次性执行', hot: true });
      code(ctx, env, '{ "command": "…", "args": [...], "cwd": "…", "timeout_ms": 30000,', 250, 300, { size: 34, weight: 600 });
      code(ctx, env, '  "artifacts": [...], "run_id": "r-…", "idempotency_key": "…" }', 250, 380, { size: 34, weight: 600 });
      code(ctx, env, '→ { "exit_code": 0, "derived": {…}, "verdict": "…", "archive": {…} }', 250, 480, { size: 34, weight: 600, color: p.accent });
      T(ctx, env, 'cwd 锁目标 root —— 解析后必须在 root 内 · 裸名查拒绝清单', W / 2, 760, { size: 40, color: alpha(p.ink, 0.72) });
    } },
    { id: 'op', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.42 });
      term(ctx, env, 200, 180, 1520, 470, { title: 'POST /op  —  指令集单入口', hot: true });
      code(ctx, env, '{ "op": "cmd.run", "args": { "line": "live state", "consumptive": false },', 250, 310, { size: 32, weight: 600 });
      code(ctx, env, '  "idempotency_key": "…" }   →   action.status { "ticket": "t-…" }', 250, 390, { size: 32, weight: 600 });
      T(ctx, env, 'thread=ui → pending + ticket · 不是失败（busy 才是未受理）', W / 2, 730, { size: 40, color: alpha(p.ink, 0.72) });
    } },
    { id: 'gates', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      const G = [
        ['consumptive:true', '消耗性动作 · 未确认', '400 CONSUMPTIVE_REQUIRED'],
        ['idempotency_key', '无幂等键', '400 IDEMPOTENCY_KEY_REQUIRED'],
      ];
      const w = cycleW(lt, 1.0, 2);
      G.forEach(([a, b, c], i) => {
        const x = 210 + i * 770;
        frame(ctx, env, x, 330, 720, 300, { hot: w(i), fill: 0.10 });
        code(ctx, env, a, x + 360, 450, { size: 44, weight: 700, align: 'center', color: alpha(p.ink, 0.92) });
        T(ctx, env, b, x + 360, 530, { size: 36, color: alpha(p.ink, 0.72) });
        code(ctx, env, c, x + 360, 600, { size: 30, align: 'center', color: alpha(p.accent, 0.85) });
      });
      T(ctx, env, '未确认 → 零副作用', W / 2, 760, { size: 44, weight: 700, color: alpha(p.ink, 0.8) });
    } },
    { id: 'retry', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '超时 / 断线：先回读，不自动重试。', lt, 2.0, { y: 480, size: 68 });
      T(ctx, env, '消耗性动作：双向重试禁令', W / 2, 630, { size: 42, color: alpha(p.ink, 0.68) });
    } },
  ]);
}

// ── 段 12 · 三产物（88.5–95.5）────────────────────────────────────
function buildS12(env, t0 = 88.5) {
  const { W, H } = env, p = env.cfg.palette;
  const TRIPLE = [
    ['runs', '164', 'r-* Run 产物'],
    ['feedback', '164', 'FeedbackRecord · 六类摩擦'],
    ['gaps', '153', 'GapCandidate · trace_id + 复跑'],
  ];
  return makeSeg(env, t0, 's12', NAME, [
    { id: 'three', dt: 3.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'ledger', { d: 0.45 });
      T(ctx, env, '同一 Run，三产物逐 Run 对称', W / 2, 300, { size: 48, weight: 700 });
      TRIPLE.forEach(([name, n, desc], i) => {
        const cx = 500 + i * 460;
        const hot = i === Math.floor(lt * 1.3) % 3;
        frame(ctx, env, cx - 190, 370, 380, 360, { hot, fill: hot ? 0.10 : 0 });
        T(ctx, env, name, cx, 450, { size: 46, weight: 700, color: hot ? p.accent : p.ink });
        code(ctx, env, n, cx, 585, { size: 96, weight: 700, align: 'center', color: hot ? p.accent : alpha(p.ink, 0.9) });
        T(ctx, env, desc, cx, 660, { size: 26, color: alpha(p.ink, 0.6) });
      });
      code(ctx, env, 'reports/{runs, feedback, gaps} · 2026-11-22 实测', W / 2, 810, { size: 32, align: 'center', color: alpha(p.ink, 0.55) });
    } },
    { id: 'gap', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.42 });
      T(ctx, env, 'gaps：有 expects 才推导', W / 2, 430, { size: 52, weight: 700 });
      T(ctx, env, '没声明 → 不产 gap，不是丢件', W / 2, 560, { size: 42, color: alpha(p.ink, 0.68) });
    } },
    { id: 'feedback', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'feedback', { d: 0.5 });
      T(ctx, env, 'feedback：未证率 / 未知率 / 消化率', W / 2, 430, { size: 48, weight: 700 });
      T(ctx, env, '零分母给 0 · 损坏报告出声，不静默当空', W / 2, 560, { size: 38, color: alpha(p.ink, 0.66) });
    } },
    { id: 'close', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '三产物齐，才叫有账。', lt, 1.0, { y: 520, size: 88, color: p.accent });
    } },
  ]);
}

// ── 段 13 · 四端口三态（95.5–102）────────────────────────────────
function buildS13(env, t0 = 95.5) {
  const { W, H } = env, p = env.cfg.palette;
  const PORTS = [
    ['discover', '发现'],
    ['observe', '观测'],
    ['drive', '驱动'],
    ['log', '日志'],
  ];
  const STATES = [
    ['ok', '成功', 'evidence 已验'],
    ['limited', '缺件', 'limited:<code>'],
    ['failed', '失败', '带 error.code'],
  ];
  return makeSeg(env, t0, 's13', NAME, [
    { id: 'ports', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      T(ctx, env, '四端口契约', W / 2, 280, { size: 52, weight: 700 });
      PORTS.forEach(([en, zh], i) => {
        const x = 150 + i * 426;
        const hot = i === Math.floor(lt * 2) % 4;
        frame(ctx, env, x, 400, 386, 250, { hot, fill: hot ? 0.10 : 0 });
        code(ctx, env, en, x + 193, 510, { size: 42, weight: 700, align: 'center', color: hot ? p.accent : p.ink });
        T(ctx, env, zh, x + 193, 590, { size: 44, weight: 600, color: alpha(p.ink, 0.8) });
      });
    } },
    { id: 'trio', dt: 2.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.42 });
      T(ctx, env, '回执三态', W / 2, 270, { size: 52, weight: 700 });
      STATES.forEach(([s, zh, desc], i) => {
        const x = 220 + i * 500;
        const hot = i === Math.floor(lt / 0.8) % 3;
        frame(ctx, env, x, 380, 460, 280, { hot, fill: hot ? 0.12 : 0 });
        code(ctx, env, s, x + 230, 520, { size: 84, weight: 700, align: 'center', color: hot ? p.accent : alpha(p.ink, 0.88) });
        T(ctx, env, zh, x + 230, 590, { size: 40, weight: 600 });
        T(ctx, env, desc, x + 230, 640, { size: 28, color: alpha(p.ink, 0.58) });
      });
      T(ctx, env, '三态，不留「差不多」', W / 2, 760, { size: 44, color: alpha(p.ink, 0.68) });
    } },
    { id: 'noswap', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.42 });
      hero(ctx, env, '抓不到 → 503 + code', lt, 1.5, { y: 460, size: 80 });
      T(ctx, env, '缺通道 → limited:<code> · 两者不互借', W / 2, 610, { size: 44, color: alpha(p.ink, 0.72) });
    } },
    { id: 'attest', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '写操作先自证：sent + verdict', lt, 1.0, { y: 520, size: 72, color: p.accent });
    } },
  ]);
}

// ── 段 14 · 五档与五层（102–110）─────────────────────────────────
function buildS14(env, t0 = 102) {
  const { W, H } = env, p = env.cfg.palette;
  const TIERS = [
    ['L0', '能看'],
    ['L1', '能操作'],
    ['L2', '自证 · 门槛'],
    ['L3', '能对比'],
    ['L4', '能归因'],
  ];
  const STACK = [
    ['model', '决定做什么'],
    ['context', '手里有什么'],
    ['tool', '用什么动作'],
    ['exec', '真的落地吗'],
    ['product', '任务成立吗'],
  ];
  return makeSeg(env, t0, 's14', NAME, [
    { id: 'tiers', dt: 3.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'ladder', { d: 0.42 });
      const base = 800;
      TIERS.forEach(([lv, name], i) => {
        const x = 190 + i * 320;
        const grow = ease(lt, i * 0.18, i * 0.18 + 0.7);
        const h = (150 + i * 90) * grow;
        const gate = i === 2;
        rect(ctx, x, base - h, 250, h, { fill: alpha(gate ? p.accent : p.ink, gate ? 0.26 : 0.10) });
        rect(ctx, x, base - h, 250, h, { stroke: alpha(gate ? p.accent : p.ink, gate ? 0.95 : 0.35), lw: gate ? 4 : 2 });
        code(ctx, env, lv, x + 125, base + 50, { size: 44, weight: 700, align: 'center', color: gate ? p.accent : alpha(p.ink, 0.85) });
        T(ctx, env, name, x + 125, base + 115, { size: 32, weight: 600, color: gate ? p.accent : alpha(p.ink, 0.75) });
      });
      T(ctx, env, '能力五档 · L2 = 门槛', W / 2, 250, { size: 48, weight: 700 });
    } },
    { id: 'stack', dt: 2.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      T(ctx, env, '归因五层栈', W / 2, 240, { size: 48, weight: 700 });
      const w = cycleW(lt, 0.42, 5);
      STACK.forEach(([name, desc], i) => {
        const y = 320 + i * 128;
        frame(ctx, env, 260, y, 1400, 96, { hot: w(i), fill: 0.10 });
        code(ctx, env, name, 310, y + 62, { size: 42, weight: 700, color: alpha(p.ink, 0.94) });
        T(ctx, env, desc, 760, y + 62, { size: 36, weight: 600, align: 'left', color: alpha(p.ink, 0.78) });
      });
      T(ctx, env, '五层栈，各有失败形态 —— 没成，断在哪层说得出', W / 2, 990, { size: 34, color: alpha(p.ink, 0.56) });
    } },
    { id: 'who', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '判定权在核心，不在翻译层。', lt, 1.5, { y: 520, size: 76, color: p.accent });
    } },
    { id: 'five', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      hero(ctx, env, '五层栈 · 五档 · 三段 —— 一套坐标系。', lt, 1.0, { y: 520, size: 64 });
    } },
  ]);
}

// ── 段 15 · 自检（110–115）───────────────────────────────────────
function buildS15(env, t0 = 110) {
  const { W, H } = env, p = env.cfg.palette;
  const CURLS = [
    'curl http://127.0.0.1:18590/health      → ok:true · targets.count=27',
    'curl http://127.0.0.1:18590/capability  → tiers[] + limitations[]',
    'curl http://127.0.0.1:18590/ops         → count=21 · coverage.missing=[]',
  ];
  return makeSeg(env, t0, 's15', NAME, [
    { id: 'intro', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '三十秒自检。', lt, 1.0, { y: 520, size: 100 });
    } },
    { id: 'curls', dt: 3.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.42 });
      const hot = Math.floor(lt / 0.9) % 3;
      CURLS.forEach((s, i) => {
        const y = 380 + i * 140;
        dot(ctx, 190, y - 12, i === hot ? 12 : 8, alpha(p.accent, i === hot ? 1 : 0.55));
        code(ctx, env, s, 230, y, { size: 32, weight: 500, color: alpha(p.ink, i === hot ? 0.96 : 0.62) });
      });
      T(ctx, env, '三条都过 = 活着且面齐', W / 2, 780, { size: 44, color: alpha(p.ink, 0.68) });
    } },
    { id: 'panel', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '面板 /panel · 只绑回环 127.0.0.1', lt, 1.0, { y: 520, size: 64 });
    } },
  ]);
}

// ── 段 16 · 边界与收（115–120）───────────────────────────────────
function buildS16(env, t0 = 115) {
  const { W, H } = env, p = env.cfg.palette;
  return makeSeg(env, t0, 's16', NAME, [
    { id: 'bound', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      T(ctx, env, '不代起目标 · 不取凭据 · 不跨机 · 不碰私密面', W / 2, 430, { size: 54, weight: 700 });
      T(ctx, env, '不做反作弊 / DRM / 未授权账号', W / 2, 560, { size: 44, color: p.accent });
      T(ctx, env, '不自动接入判形候选 · 判形结论归人', W / 2, 660, { size: 38, color: alpha(p.ink, 0.62) });
    } },
    { id: 'expensive', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '最贵的不是代码 ——', lt, 1.5, { y: 460, size: 84 });
      hero(ctx, env, '每个目标，都要有人把它拉起来。', lt, 1.5, { y: 590, size: 64, color: alpha(p.ink, 0.85) });
    } },
    { id: 'end', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.55 });
      hero(ctx, env, 'ACS · 18590', lt, 2.0, { y: 460, size: 150 });
      hero(ctx, env, '回执不是证据，回读才是。', lt, 2.0, { y: 620, size: 60, color: p.accent });
    } },
  ]);
}

export function buildAcs(env) {
  const shots = [
    ...buildS1(env, 0), ...buildS2(env, 6.5), ...buildS3(env, 12), ...buildS4(env, 17.5),
    ...buildS5(env, 26.5), ...buildS6(env, 37), ...buildS7(env, 45.5), ...buildS8(env, 55.5),
    ...buildS9(env, 64), ...buildS10(env, 72.5), ...buildS11(env, 80), ...buildS12(env, 88.5),
    ...buildS13(env, 95.5), ...buildS14(env, 102), ...buildS15(env, 110), ...buildS16(env, 115),
  ];
  const total = shots.reduce((m, s) => Math.max(m, s.end), 0);
  return { shots, total };
}
