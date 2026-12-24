// src/scenes/acs/index.js — 「ACS」宣传片 v3（120 s · 5 幕 · 63 镜 · 30 fps）
// 论点：回执不是证据，回读才是。
// 幕 = 一次情绪起伏：回执（冷开 → 撞点）→ 代价（三种假成功 → 三层验证）→ 机制（名册 / 计量 / 产物）
//                 → 边界（代价）→ 收（自检 → 回扣）。
// 节奏：快切 0.75 s 群（假成功 / 四子命令 / 两闸 / 五条不做 / 复读）对 长镜 2.5–4 s 的论断；
//       白场黑字 = 撞点（回执不是证据 / 回执不是证据，回读才是）。
// 形式：纯模拟的功能演示 —— 读源码后把真实运行结构（面板九区 / 判形总表六卡 / 27 目标档案 / 六部件 /
//       一条 Run 四步 / Run·Span·Event / /run 四子命令 / /exec / 两闸 / 三产物 / 四端口三态 / 五档五层 / 自检三 curl）
//       用代码画进画面，不真跑项目。
// 事实来源：ccbp:templates/skill package/ACS.md · ccbp:Project/ACS/project.md · ccbp:L3/ACS/
import { K, makeSeg, hero, T, rect, dot, rawText, MONO } from '../shared.js';

export const SEGMENTS = [
  { id: 'a1', n: 1, name: '回执', start: 0, end: 18 },
  { id: 'a2', n: 2, name: '代价', start: 18, end: 42 },
  { id: 'a3', n: 3, name: '机制', start: 42, end: 87.5 },
  { id: 'a4', n: 4, name: '边界', start: 87.5, end: 105 },
  { id: 'a5', n: 5, name: '收', start: 105, end: 120 },
];

const NAME = 'ACS';
const { clamp, easeOutCubic, alpha } = K;
const bg = (ctx, t, env, name, o = {}) => K.pack(name, ctx, t, { W: env.W, H: env.H, cfg: env.cfg }, o);
const ease = (lt, a, b) => easeOutCubic(clamp((lt - a) / Math.max(0.001, b - a)));

/** 幕内装配：item.id 写成完整 shot id（a1-200），makeSeg 的 prefix 只负责拼 —— 让 export-par 的 shot id 归属能对上 */
function mk(env, t0, prefix, items) {
  return makeSeg(env, t0, prefix, NAME, items.map((it) => ({ ...it, id: it.id.slice(prefix.length + 1) })));
}

/** 框：hot 可用 0..1 权重（高亮淡入淡出，避免一帧大跳） */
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

/** 白场（撞点）：整屏白底 —— 全片只用两次（a1-strike · a5-final） */
function whiteField(ctx, env) {
  rect(ctx, 0, 0, env.W, env.H, { fill: env.cfg.palette.ink });
}

/** 白场上的低熵动（motion() 的暗色版）：一条自上而下的柔光带 —— 白场 still 恒过，不靠 grain */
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

// ── 幕 1 · 回执（0–18）────────────────────────────────────────────
function buildA1(env, t0 = 0) {
  const { W, H } = env, p = env.cfg.palette;
  const FALSE3 = [
    ['200', 'HTTP 回了', '回执回来了'],
    ['ok:true', '请求受理了', '不代表做成了'],
    ['pending', '票还没到终点', '不是失败，也不是成'],
  ];
  return mk(env, t0, 'a1', [
    { id: 'a1-200', dt: 3.0, chrome: false, grain: false, draw(ctx, lt) {
      // 冷开：黑场 · 打字机 —— 一条「成了」的回执
      const l1 = 'POST /op   { "op": "cmd.run" }';
      const l2 = 'HTTP/1.1 200 OK';
      const l3 = '{ "ok": true, "error": null }';
      const p1 = clamp(lt / 0.9), p2 = clamp((lt - 0.95) / 0.55), p3 = clamp((lt - 1.55) / 0.55);
      code(ctx, env, l1.slice(0, Math.floor(l1.length * p1)), 230, 420, { size: 36, color: alpha(p.ink, 0.5) });
      code(ctx, env, l2.slice(0, Math.floor(l2.length * p2)), 230, 540, { size: 84, weight: 700, color: alpha(p.ink, 0.96) });
      code(ctx, env, l3.slice(0, Math.floor(l3.length * p3)), 230, 660, { size: 46, weight: 600, color: p.accent });
      const blink = (Math.floor(lt / 0.42) % 2 === 0) ? 1 : 0.12;
      rect(ctx, 234, 690, 30, 46, { fill: alpha(p.accent, blink * 0.9) });
    } },
    { id: 'a1-claim', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      hero(ctx, env, '回执说：成了。', lt, 1.5, { y: 470, size: 100 });
      T(ctx, env, '200 · ok:true · error:null', W / 2, 610, { size: 34, color: alpha(p.ink, 0.6) });
    } },
    { id: 'a1-read', dt: 2.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.5 });
      term(ctx, env, 300, 170, 1320, 470, { title: 'GET /trace?run_id=r-20261122-0004', hot: true });
      code(ctx, env, '{ "outcome": "ok", "verdict": "NO_CHANGE" }', 350, 380, { size: 44, weight: 700, color: p.accent });
      code(ctx, env, '"evidence": { "sent": true, "verdict": "NO_CHANGE" }', 350, 470, { size: 32, color: alpha(p.ink, 0.55) });
      T(ctx, env, '回读说：没动。', W / 2, 800, { size: 84, weight: 700 });
    } },
    { id: 'a1-strike', dt: 2.0, chrome: false, grain: false, draw(ctx, lt, gt) {
      whiteField(ctx, env);
      sweepDark(ctx, gt, W, H);
      hero(ctx, env, '回执不是证据。', lt, 2.0, { y: 520, size: 150, color: p.ground });
      const u = clamp(lt / 1.8);
      rect(ctx, W / 2 - 500 * u, 640, 1000 * u, 18, { fill: alpha(p.ground, 0.9) });
    } },
    { id: 'a1-truth', dt: 2.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.55 });
      hero(ctx, env, '回读才是。', lt, 2.5, { y: 500, size: 180, color: p.accent });
      T(ctx, env, '看的是读回的那一个数。', W / 2, 660, { size: 44, color: alpha(p.ink, 0.7) });
    } },
    { id: 'a1-f1', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '200', lt, 0.75, { y: 520, size: 210, weight: 700 });
    } },
    { id: 'a1-f2', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, 'ok:true', lt, 0.75, { y: 520, size: 180, weight: 700 });
    } },
    { id: 'a1-f3', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, 'pending', lt, 0.75, { y: 520, size: 180, weight: 700 });
    } },
    { id: 'a1-fake', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      const w = cycleW(lt, 0.66, 3);
      FALSE3.forEach(([a, b, c], i) => {
        const x = 200 + i * 530;
        frame(ctx, env, x, 290, 480, 390, { hot: w(i), fill: 0.10 });
        code(ctx, env, a, x + 240, 430, { size: 60, weight: 700, align: 'center', color: alpha(p.ink, 0.88) });
        T(ctx, env, b, x + 240, 520, { size: 38, weight: 600, color: alpha(p.ink, 0.86) });
        T(ctx, env, c, x + 240, 600, { size: 30, color: alpha(p.ink, 0.55) });
      });
      T(ctx, env, '三种假成功 —— 都只是过程信号。', W / 2, 790, { size: 44, color: alpha(p.ink, 0.72) });
    } },
    { id: 'a1-verdict', dt: 2.25, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.42 });
      T(ctx, env, '成没成，只看两个词', W / 2, 330, { size: 48, color: alpha(p.ink, 0.8) });
      code(ctx, env, 'verdict', 600, 560, { size: 100, weight: 700, align: 'center', color: p.accent });
      code(ctx, env, 'outcome', 1320, 560, { size: 100, weight: 700, align: 'center', color: p.accent });
      T(ctx, env, '回执说「收到了」 · 回读说「真做了」', W / 2, 720, { size: 40, color: alpha(p.ink, 0.66) });
    } },
  ]);
}

// ── 幕 2 · 代价（18–42）───────────────────────────────────────────
function buildA2(env, t0 = 18) {
  const { W, H } = env, p = env.cfg.palette;
  const L3 = [
    ['过程', '日志有行 · exit 0 · 单测 PASS', '只说明「跑过」'],
    ['产物', '文件在盘 · pid 变了 · 端点 200', '只说明「在」'],
    ['语义', '目标行为真的出现了', '这才是「成了」'],
  ];
  return mk(env, t0, 'a2', [
    { id: 'a2-ask', dt: 1.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      hero(ctx, env, '信了回执，会怎样？', lt, 1.75, { y: 520, size: 96 });
    } },
    { id: 'a2-c1', dt: 2.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.42 });
      code(ctx, env, '① 200 · ok:true', 190, 300, { size: 56, weight: 700, color: p.accent });
      T(ctx, env, '消息投递到 UI 线程，请求进了队列。', W / 2, 480, { size: 46 });
      T(ctx, env, '目标没动 —— 下一步，踩在错的状态上继续跑。', W / 2, 640, { size: 46, weight: 700, color: alpha(p.ink, 0.92) });
    } },
    { id: 'a2-c2', dt: 2.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.42 });
      code(ctx, env, '② 进程在 · 端口通', 190, 300, { size: 56, weight: 700, color: p.accent });
      T(ctx, env, '壳在，游戏没在；端口 LISTEN，HTTP 8 s 超时。', W / 2, 480, { size: 46 });
      T(ctx, env, '判活判错 —— 验收基线，整批作废。', W / 2, 640, { size: 46, weight: 700, color: alpha(p.ink, 0.92) });
    } },
    { id: 'a2-c3', dt: 2.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.42 });
      code(ctx, env, '③ 目录里有报告', 190, 300, { size: 56, weight: 700, color: p.accent });
      T(ctx, env, '回执正常，落盘失败只记 issue。', W / 2, 480, { size: 46 });
      T(ctx, env, '「跑过」被当成「做成了」。', W / 2, 640, { size: 46, weight: 700, color: alpha(p.ink, 0.92) });
    } },
    { id: 'a2-rule', dt: 2.25, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      hero(ctx, env, '三层都绿，才算完。', lt, 2.25, { y: 460, size: 104 });
      T(ctx, env, '只有过程绿 → 继续验。', W / 2, 600, { size: 42, color: alpha(p.ink, 0.7) });
    } },
    { id: 'a2-three', dt: 4.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'matrix', { d: 0.25 });
      const w = cycleW(lt, 1.15, 3);
      L3.forEach(([name, ex, tag], i) => {
        const y = 280 + i * 190;
        frame(ctx, env, 190, y, 1540, 140, { hot: w(i), fill: 0.10 });
        T(ctx, env, name, 340, y + 88, { size: 50, weight: 700, color: w(i) > 0.5 ? p.accent : p.ink });
        code(ctx, env, ex, 520, y + 84, { size: 34, weight: 600, color: alpha(p.ink, 0.9) });
        T(ctx, env, tag, 1480, y + 86, { size: 32, color: alpha(p.ink, 0.62), align: 'right' });
      });
      T(ctx, env, '验收判据，只能是语义目标的正面陈述。', W / 2, 930, { size: 40, color: alpha(p.ink, 0.66) });
    } },
    { id: 'a2-ev', dt: 3.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.42 });
      term(ctx, env, 250, 150, 1420, 470, { title: 'event.evidence — 写类必带', hot: true });
      code(ctx, env, 'sent:     { "line": "live state", "args": { … } }', 300, 330, { size: 34, weight: 600 });
      code(ctx, env, 'verdict:  "EFFECTIVE"', 300, 420, { size: 34, weight: 600, color: p.accent });
      code(ctx, env, 'verified: { "read": "…", "same": true }', 300, 510, { size: 34, weight: 600 });
      T(ctx, env, 'sent 是发了什么 · verdict 是读回来的结论', W / 2, 700, { size: 42, color: alpha(p.ink, 0.72) });
    } },
    { id: 'a2-unverified', dt: 1.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.45 });
      hero(ctx, env, '缺回读 → 只能判 UNVERIFIED。', lt, 1.75, { y: 480, size: 68 });
      T(ctx, env, '不许默认成功。', W / 2, 620, { size: 44, color: alpha(p.ink, 0.7) });
    } },
    { id: 'a2-hit', dt: 3.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '没有证据的操作，', lt, 3.75, { y: 430, size: 96 });
      hero(ctx, env, '不算做过。', lt, 3.75, { y: 600, size: 120, color: p.accent });
    } },
  ]);
}

// ── 幕 3 · 机制（42–87.5）─────────────────────────────────────────
function buildA3(env, t0 = 42) {
  const { W, H } = env, p = env.cfg.palette;
  const PARTS = [
    ['serve.mjs', '常驻服务 · 18590', '一进程持有全部目标'],
    ['server.mjs', '端点表面', '路由冻结表 14 条'],
    ['core/', '判定核心', '纯逻辑零 I/O · 判定权在这'],
    ['ports/', '四端口契约', '发现 / 观测 / 驱动 / 日志'],
    ['adapters/', '适配器', '只翻译不判定 · 文件面共用件'],
    ['targets/*.json', '目标档案', '「能问什么」的唯一持久面'],
  ];
  const ZONES = ['概览', '目标', '判形总表', '命令台', '发现面', '台账', '反馈', '日志', '自检'];
  const CARDS = [
    { n: 425, cap: '本次扫描', note: '冻结基线' },
    { n: 27, cap: '已接入', note: '命中 35' },
    { n: 25, cap: '判不接', note: '名单 19' },
    { n: 5, cap: '判可接', note: '名单 4' },
    { n: 360, cap: '不在判形面', note: '11 类' },
    { n: null, cap: '判形面', note: '已扫尽' },
  ];
  const CLI = [['koikatu', 'kkcli'], ['cgss', 'cgsscli'], ['blender', 'blendercli'], ['starlitseason', 'starlitcli']];
  const STEPS = [
    ['1', 'POST /session', '建会话 · access'],
    ['2', 'POST /run', '台账 begin → end'],
    ['3', '/op  /exec', '驱动 · 一次动作'],
    ['4', 'GET /trace', '读投影 · 逐字段同'],
  ];
  const LAYERS = [
    ['Run', '一次端到端任务 · id 服务签发', 1260],
    ['Span', '按层切 · 串行 open/close', 1040],
    ['Event', '原子事实 · 写类必带 evidence', 820],
  ];
  const TRIPLE = [
    ['runs', '164', 'r-* Run 产物'],
    ['feedback', '164', 'FeedbackRecord · 六类摩擦'],
    ['gaps', '153', 'GapCandidate · trace_id + 复跑'],
  ];
  return mk(env, t0, 'a3', [
    { id: 'a3-name', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.6 });
      hero(ctx, env, 'ACS', lt, 2.0, { y: 420, size: 220 });
      T(ctx, env, '桌面程序的 CDP', W / 2, 570, { size: 56, weight: 700, color: alpha(p.ink, 0.9) });
      code(ctx, env, 'Agent Control Surface  ·  127.0.0.1:18590', W / 2, 690, { size: 32, align: 'center', color: alpha(p.accent, 0.9) });
    } },
    { id: 'a3-what', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      hero(ctx, env, '把模型 / 脚本，接到真实桌面程序上。', lt, 2.0, { y: 420, size: 62 });
      hero(ctx, env, '并证明每次操作，真的落地。', lt, 2.0, { y: 570, size: 78, color: p.accent });
    } },
    { id: 'a3-corner', dt: 2.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.45 });
      const xs = ['不绑宿主', '零窗口侵入', '必须自证'];
      const hw = ease(lt, 0.4, 1.2);
      xs.forEach((s, i) => {
        const x = 190 + i * 540;
        const hot = i === 2 ? hw : 0;
        frame(ctx, env, x, 380, 480, 190, { hot, fill: hot * 0.12 });
        T(ctx, env, s, x + 240, 495, { size: 58, weight: 700, color: i === 2 && hw > 0.5 ? p.accent : p.ink });
      });
      T(ctx, env, '一个 Harness 的三条底线', W / 2, 680, { size: 44, color: alpha(p.ink, 0.68) });
    } },
    { id: 'a3-six', dt: 3.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'wiring', { d: 0.42 });
      const w = cycleW(lt, 0.55, 6);
      PARTS.forEach(([path, name, desc], i) => {
        const c = i % 3, r = Math.floor(i / 3);
        const x = 170 + c * 530, y = 280 + r * 280;
        frame(ctx, env, x, y, 480, 230, { hot: w(i), fill: w(i) * 0.12 });
        code(ctx, env, path, x + 24, y + 60, { size: 32, weight: 700, color: alpha(p.accent, 0.85) });
        T(ctx, env, name, x + 24, y + 128, { size: 40, weight: 700, align: 'left' });
        T(ctx, env, desc, x + 24, y + 192, { size: 28, color: alpha(p.ink, 0.62), align: 'left' });
      });
      T(ctx, env, '一个常驻进程 · 一套契约 · 一层翻译', W / 2, 900, { size: 40, color: alpha(p.ink, 0.55) });
    } },
    { id: 'a3-core', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '判定权在 core/，不在适配器。', lt, 1.5, { y: 470, size: 82, color: p.accent });
      T(ctx, env, '适配器只翻译：discover / observe / drive / log', W / 2, 620, { size: 42, color: alpha(p.ink, 0.72) });
    } },
    { id: 'a3-panel', dt: 3.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      term(ctx, env, 150, 150, 1620, 840, { title: 'GET /panel — ACS 面板 · 九区' });
      const w = cycleW(lt, 0.33, 9);
      ZONES.forEach((z, i) => {
        const c = i % 3, r = Math.floor(i / 3);
        const x = 200 + c * 520, y = 216 + r * 212;
        frame(ctx, env, x, y, 470, 190, { hot: w(i), fill: w(i) * 0.12 });
        T(ctx, env, z, x + 235, y + 112, { size: 48, weight: 700, color: w(i) > 0.5 ? p.accent : alpha(p.ink, 0.85) });
      });
      T(ctx, env, '九区 · 命令台 21 op · 只读为主 —— 它给人看，不替人判。', W / 2, 905, { size: 34, color: alpha(p.ink, 0.58) });
    } },
    { id: 'a3-judge', dt: 2.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'matrix', { d: 0.2 });
      const k = ease(lt, 0.05, 1.1);
      CARDS.forEach((c, i) => {
        const col = i % 3, r = Math.floor(i / 3);
        const x = 170 + col * 530, y = 250 + r * 285;
        const hot = i === 1;
        frame(ctx, env, x, y, 480, 245, { hot, fill: hot ? 0.10 : 0 });
        T(ctx, env, c.cap, x + 240, y + 58, { size: 34, weight: 600, color: alpha(p.ink, 0.78) });
        if (c.n != null) code(ctx, env, String(Math.round(c.n * k)), x + 240, y + 165, { size: 84, weight: 700, align: 'center', color: hot ? p.accent : p.ink });
        else T(ctx, env, '已扫尽', x + 240, y + 160, { size: 56, weight: 700, color: p.accent });
        T(ctx, env, c.note, x + 240, y + 215, { size: 30, color: alpha(p.ink, 0.55) });
      });
      T(ctx, env, '425 条扫出来 → 27 份接入 · 25 判不接 · 5 判可接 · 360 不在判形面', W / 2, 880, { size: 30, color: alpha(p.ink, 0.55) });
      T(ctx, env, '判形条目必须带 evidence —— 无证据，一律 UNVERIFIED', W / 2, 930, { size: 30, color: alpha(p.accent, 0.8) });
    } },
    { id: 'a3-targets', dt: 2.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      const k = ease(lt, 0.05, 0.9);
      code(ctx, env, String(Math.round(27 * k)), 420, 520, { size: 220, weight: 700, align: 'center', color: p.accent });
      T(ctx, env, '份目标档案', 420, 620, { size: 42, weight: 600 });
      const xs = [
        ['22', 'Contract 主模式', '自带 API / 调试接口 · 磁盘零改动'],
        ['5', 'Break 主模式', '取证方式接 · starlitseason 双模式'],
      ];
      xs.forEach(([n, a, b], i) => {
        const x = 760 + i * 520;
        frame(ctx, env, x, 300, 470, 360, { hot: i === 1, fill: i === 1 ? 0.10 : 0 });
        code(ctx, env, n, x + 235, 460, { size: 110, weight: 700, align: 'center', color: i === 1 ? p.accent : p.ink });
        T(ctx, env, a, x + 235, 550, { size: 38, weight: 700 });
        T(ctx, env, b, x + 235, 610, { size: 28, color: alpha(p.ink, 0.62) });
      });
      T(ctx, env, '「能问什么」的唯一持久面 —— 同一套协议，差别只在入口怎么取得', W / 2, 760, { size: 36, color: alpha(p.ink, 0.65) });
    } },
    { id: 'a3-cli', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.42 });
      T(ctx, env, 'CLI 中转 break · 已接 4 个', W / 2, 270, { size: 50, weight: 700 });
      const w = cycleW(lt, 0.5, 4);
      CLI.forEach(([id, cli], i) => {
        const x = 140 + i * 415;
        frame(ctx, env, x, 400, 380, 230, { hot: w(i), fill: w(i) * 0.12 });
        T(ctx, env, id, x + 190, 500, { size: 42, weight: 700, color: w(i) > 0.5 ? p.accent : p.ink });
        code(ctx, env, cli + '.exe', x + 190, 575, { size: 32, align: 'center', color: alpha(p.ink, 0.7) });
      });
      T(ctx, env, 'entry.cli 驱动四端口 —— 生成器只产骨架，不假装业务', W / 2, 730, { size: 34, color: alpha(p.ink, 0.62) });
    } },
    { id: 'a3-entry', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.42 });
      term(ctx, env, 260, 210, 1400, 390, { title: 'targets/blender.json', hot: true });
      code(ctx, env, '{ "id": "blender", "modes": ["contract", "break"],', 300, 345, { size: 36, weight: 600 });
      code(ctx, env, '  "entry": { "cli": { "path": "blendercli.exe" } } }', 300, 435, { size: 36, weight: 600 });
      T(ctx, env, '接入 = 一份档案 + 适配器一行', W / 2, 680, { size: 46, weight: 700, color: alpha(p.ink, 0.85) });
      T(ctx, env, 'core/ 与 ports/ 实现面零 diff', W / 2, 770, { size: 38, color: alpha(p.accent, 0.9) });
    } },
    { id: 'a3-run', dt: 2.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      const w = cycleW(lt, 0.58, 4);
      STEPS.forEach(([n, a, b], i) => {
        const x = 110 + i * 440;
        frame(ctx, env, x, 360, 390, 300, { hot: w(i), fill: w(i) * 0.10 });
        code(ctx, env, n, x + 30, 440, { size: 44, weight: 700, color: alpha(p.accent, 0.8) });
        T(ctx, env, a, x + 195, 520, { size: 36, weight: 700 });
        T(ctx, env, b, x + 195, 590, { size: 28, color: alpha(p.ink, 0.62) });
      });
      T(ctx, env, '四步，一条可回读的证据链', W / 2, 800, { size: 44, color: alpha(p.ink, 0.68) });
    } },
    { id: 'a3-rse', dt: 2.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'pulse', { d: 0.45 });
      LAYERS.forEach(([name, desc, w], i) => {
        const y = 330 + i * 155;
        const grow = ease(lt, i * 0.3, i * 0.3 + 0.7);
        T(ctx, env, name, 190, y + 70, { size: 52, weight: 700, align: 'left', color: i === 2 ? p.accent : p.ink });
        frame(ctx, env, 460, y, Math.max(120, w * grow), 110, { hot: i === 2 ? 1 : 0 });
        T(ctx, env, desc, 460 + Math.max(120, w * grow) / 2, y + 68, { size: 32, color: alpha(p.ink, 0.82) });
      });
      T(ctx, env, '一层套一层 —— 计量单位是 Run', W / 2, 900, { size: 40, color: alpha(p.ink, 0.58) });
    } },
    { id: 'a3-sub1', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      T(ctx, env, 'begin', W / 2, 380, { size: 110, weight: 700, color: p.accent });
      code(ctx, env, '{ "op": "begin", "expects": { … } }', W / 2, 540, { size: 32, weight: 500, align: 'center', color: alpha(p.ink, 0.85) });
      T(ctx, env, '开账 · 声明期望', W / 2, 660, { size: 34, color: alpha(p.ink, 0.6) });
    } },
    { id: 'a3-sub2', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      T(ctx, env, 'span', W / 2, 380, { size: 110, weight: 700, color: p.accent });
      code(ctx, env, '{ "op": "span", "layer": "exec", "phase": "open" }', W / 2, 540, { size: 32, weight: 500, align: 'center', color: alpha(p.ink, 0.85) });
      T(ctx, env, '按层切 · 串行 open/close', W / 2, 660, { size: 34, color: alpha(p.ink, 0.6) });
    } },
    { id: 'a3-sub3', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      T(ctx, env, 'event', W / 2, 380, { size: 110, weight: 700, color: p.accent });
      code(ctx, env, '{ "op": "event", "kind": "observed", "evidence": { "sent": true, "verdict": "EFFECTIVE" } }', W / 2, 540, { size: 32, weight: 500, align: 'center', color: alpha(p.ink, 0.85) });
      T(ctx, env, '原子事实 · 写类必带 evidence', W / 2, 660, { size: 34, color: alpha(p.ink, 0.6) });
    } },
    { id: 'a3-sub4', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      T(ctx, env, 'end', W / 2, 380, { size: 110, weight: 700, color: p.accent });
      code(ctx, env, '{ "op": "end", "run_id": "r-…", "outcome": "ok" }', W / 2, 540, { size: 32, weight: 500, align: 'center', color: alpha(p.ink, 0.85) });
      T(ctx, env, '收账 · 定 outcome', W / 2, 660, { size: 34, color: alpha(p.ink, 0.6) });
    } },
    { id: 'a3-exec', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.42 });
      term(ctx, env, 200, 170, 1520, 470, { title: 'POST /exec — 一次性执行', hot: true });
      code(ctx, env, '{ "command": "…", "args": [...], "cwd": "…", "timeout_ms": 30000,', 250, 330, { size: 34, weight: 600 });
      code(ctx, env, '  "artifacts": [...], "run_id": "r-…", "idempotency_key": "…" }', 250, 410, { size: 34, weight: 600 });
      code(ctx, env, '→ { "exit_code": 0, "derived": {…}, "verdict": "…", "archive": {…} }', 250, 520, { size: 34, weight: 600, color: p.accent });
      T(ctx, env, 'cwd 锁目标 root —— 解析后必须在 root 内 · 裸名查拒绝清单', W / 2, 720, { size: 38, color: alpha(p.ink, 0.72) });
    } },
    { id: 'a3-op', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.42 });
      term(ctx, env, 200, 170, 1520, 470, { title: 'POST /op — 指令集单入口', hot: true });
      code(ctx, env, '{ "op": "cmd.run", "args": { "line": "live state", "consumptive": false },', 250, 330, { size: 32, weight: 600 });
      code(ctx, env, '  "idempotency_key": "…" }   →   action.status { "ticket": "t-…" }', 250, 415, { size: 32, weight: 600 });
      T(ctx, env, 'thread=ui → pending + ticket · 不是失败（busy 才是未受理）', W / 2, 720, { size: 38, color: alpha(p.ink, 0.72) });
    } },
    { id: 'a3-g1', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      T(ctx, env, 'consumptive:true', W / 2, 420, { size: 88, weight: 700 });
      T(ctx, env, '消耗性动作 · 未确认 → 400', W / 2, 560, { size: 44, color: p.accent });
    } },
    { id: 'a3-g2', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      T(ctx, env, 'idempotency_key', W / 2, 420, { size: 88, weight: 700 });
      T(ctx, env, '缺幂等键 → 400', W / 2, 560, { size: 44, color: p.accent });
    } },
    { id: 'a3-gates', dt: 1.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      const G = [
        ['consumptive:true', '消耗性动作 · 未确认', '400 CONSUMPTIVE_REQUIRED'],
        ['idempotency_key', '无幂等键', '400 IDEMPOTENCY_KEY_REQUIRED'],
      ];
      const w = cycleW(lt, 0.85, 2);
      G.forEach(([a, b, c], i) => {
        const x = 210 + i * 770;
        frame(ctx, env, x, 330, 720, 300, { hot: w(i), fill: w(i) * 0.10 });
        code(ctx, env, a, x + 360, 450, { size: 42, weight: 700, align: 'center', color: alpha(p.ink, 0.92) });
        T(ctx, env, b, x + 360, 530, { size: 36, color: alpha(p.ink, 0.72) });
        code(ctx, env, c, x + 360, 600, { size: 28, align: 'center', color: alpha(p.accent, 0.85) });
      });
      T(ctx, env, '未确认 → 零副作用', W / 2, 760, { size: 44, weight: 700, color: alpha(p.ink, 0.8) });
    } },
    { id: 'a3-noretry', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '超时 / 断线：先回读，不自动重试。', lt, 1.5, { y: 480, size: 68 });
      T(ctx, env, '消耗性动作：双向重试禁令', W / 2, 620, { size: 42, color: alpha(p.ink, 0.68) });
    } },
    { id: 'a3-three', dt: 2.25, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'ledger', { d: 0.45 });
      const w = cycleW(lt, 0.75, 3);
      TRIPLE.forEach(([name, n, desc], i) => {
        const cx = 500 + i * 460;
        frame(ctx, env, cx - 190, 340, 380, 360, { hot: w(i), fill: w(i) * 0.10 });
        T(ctx, env, name, cx, 430, { size: 46, weight: 700, color: w(i) > 0.5 ? p.accent : p.ink });
        code(ctx, env, n, cx, 570, { size: 96, weight: 700, align: 'center', color: alpha(p.ink, 0.9) });
        T(ctx, env, desc, cx, 640, { size: 26, color: alpha(p.ink, 0.6) });
      });
      code(ctx, env, 'reports/{runs, feedback, gaps} · 2026-11-22 实测', W / 2, 790, { size: 30, align: 'center', color: alpha(p.ink, 0.55) });
    } },
    { id: 'a3-fb', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'feedback', { d: 0.5 });
      T(ctx, env, 'gaps：有 expects 才推导 —— 没声明 → 不产 gap，不是丢件', W / 2, 400, { size: 42, weight: 700 });
      T(ctx, env, 'feedback：零分母给 0 · 损坏报告出声，不静默当空', W / 2, 540, { size: 42, weight: 700 });
      T(ctx, env, '三产物逐 Run 对称 —— 一份 Run，三份账', W / 2, 700, { size: 36, color: alpha(p.ink, 0.62) });
    } },
    { id: 'a3-note', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '三产物齐，才叫有账。', lt, 2.0, { y: 520, size: 96, color: p.accent });
    } },
  ]);
}

// ── 幕 4 · 边界（87.5–105）────────────────────────────────────────
function buildA4(env, t0 = 87.5) {
  const { W, H } = env, p = env.cfg.palette;
  const TIERS = [
    ['L0', '能看'], ['L1', '能操作'], ['L2', '自证 · 门槛'], ['L3', '能对比'], ['L4', '能归因'],
  ];
  const STACK = [
    ['model', '决定做什么'], ['context', '手里有什么'], ['tool', '用什么动作'],
    ['exec', '真的落地吗'], ['product', '任务成立吗'],
  ];
  const STATES = [
    ['ok', '成功', 'evidence 已验'],
    ['limited', '缺件', 'limited:<code>'],
    ['failed', '失败', '带 error.code'],
  ];
  return mk(env, t0, 'a4', [
    { id: 'a4-exp1', dt: 2.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.45 });
      hero(ctx, env, '最贵的不是代码 ——', lt, 2.5, { y: 500, size: 92 });
    } },
    { id: 'a4-exp2', dt: 2.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.45 });
      hero(ctx, env, '每个目标，都要有人把它拉起来。', lt, 2.5, { y: 520, size: 78, color: p.accent });
    } },
    { id: 'a4-b1', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '不代起目标进程。', lt, 0.75, { y: 520, size: 92 });
    } },
    { id: 'a4-b2', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '不取凭据，不代登录。', lt, 0.75, { y: 520, size: 92 });
    } },
    { id: 'a4-b3', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '不跨机 —— 只绑回环。', lt, 0.75, { y: 520, size: 92 });
    } },
    { id: 'a4-b4', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '不碰私密面。', lt, 0.75, { y: 520, size: 92 });
    } },
    { id: 'a4-b5', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '判形结论归人。', lt, 0.75, { y: 520, size: 92 });
    } },
    { id: 'a4-tiers', dt: 2.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'ladder', { d: 0.42 });
      const base = 780;
      TIERS.forEach(([lv, name], i) => {
        const x = 190 + i * 320;
        const grow = ease(lt, i * 0.16, i * 0.16 + 0.6);
        const h = (150 + i * 90) * grow;
        const gate = i === 2;
        rect(ctx, x, base - h, 250, h, { fill: alpha(gate ? p.accent : p.ink, gate ? 0.26 : 0.10) });
        rect(ctx, x, base - h, 250, h, { stroke: alpha(gate ? p.accent : p.ink, gate ? 0.95 : 0.35), lw: gate ? 4 : 2 });
        code(ctx, env, lv, x + 125, base + 50, { size: 44, weight: 700, align: 'center', color: gate ? p.accent : alpha(p.ink, 0.85) });
        T(ctx, env, name, x + 125, base + 115, { size: 30, weight: 600, color: gate ? p.accent : alpha(p.ink, 0.75) });
      });
      T(ctx, env, '能力五档 —— L0 / L1 是 RPA 也有的。分界线在 L2：能自证。', W / 2, 250, { size: 42, weight: 700 });
    } },
    { id: 'a4-stack', dt: 2.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.42 });
      T(ctx, env, '归因五层栈', W / 2, 240, { size: 48, weight: 700 });
      const w = cycleW(lt, 0.5, 5);
      STACK.forEach(([name, desc], i) => {
        const y = 320 + i * 128;
        frame(ctx, env, 260, y, 1400, 96, { hot: w(i), fill: w(i) * 0.10 });
        code(ctx, env, name, 310, y + 62, { size: 42, weight: 700, color: alpha(p.ink, 0.94) });
        T(ctx, env, desc, 760, y + 62, { size: 36, weight: 600, align: 'left', color: alpha(p.ink, 0.78) });
      });
      T(ctx, env, '失败时，归到最深的失败 Span —— 不在上层重复记账', W / 2, 990, { size: 34, color: alpha(p.ink, 0.56) });
    } },
    { id: 'a4-trio', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.42 });
      T(ctx, env, '四端口 · 三态 —— 回执只有三种', W / 2, 250, { size: 48, weight: 700 });
      const w = cycleW(lt, 0.65, 3);
      STATES.forEach(([s, zh, desc], i) => {
        const x = 220 + i * 500;
        frame(ctx, env, x, 360, 460, 280, { hot: w(i), fill: w(i) * 0.12 });
        code(ctx, env, s, x + 230, 500, { size: 80, weight: 700, align: 'center', color: w(i) > 0.5 ? p.accent : alpha(p.ink, 0.88) });
        T(ctx, env, zh, x + 230, 570, { size: 38, weight: 600 });
        T(ctx, env, desc, x + 230, 620, { size: 28, color: alpha(p.ink, 0.58) });
      });
      T(ctx, env, '三态，不留「差不多」', W / 2, 740, { size: 40, color: alpha(p.ink, 0.68) });
    } },
    { id: 'a4-noswap', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.42 });
      hero(ctx, env, '缺通道 ≠ 失败。', lt, 1.5, { y: 470, size: 100, color: p.accent });
      T(ctx, env, '记成失败 → 归因永远错层 —— 两者不许互借。', W / 2, 620, { size: 42, color: alpha(p.ink, 0.72) });
    } },
  ]);
}

// ── 幕 5 · 收（105–120）───────────────────────────────────────────
function buildA5(env, t0 = 105) {
  const { W, H } = env, p = env.cfg.palette;
  const CURLS = [
    'curl http://127.0.0.1:18590/health      → ok:true · targets.count=27',
    'curl http://127.0.0.1:18590/capability  → tiers[] + limitations[]',
    'curl http://127.0.0.1:18590/ops         → count=21 · coverage.missing=[]',
  ];
  return mk(env, t0, 'a5', [
    { id: 'a5-check', dt: 2.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.42 });
      hero(ctx, env, '三十秒自检。', lt, 2.75, { y: 310, size: 92 });
      CURLS.forEach((s, i) => {
        const y = 480 + i * 130;
        const on = ease(lt, 0.5 + i * 0.55, 0.7 + i * 0.55);
        dot(ctx, 170, y - 10, 10, alpha(p.accent, 0.4 + 0.6 * on));
        code(ctx, env, s, 220, y, { size: 30, weight: 500, color: alpha(p.ink, 0.55 + 0.4 * on) });
      });
      T(ctx, env, '三条都过 = 活着，且面齐', W / 2, 900, { size: 40, color: alpha(p.ink, 0.66) });
    } },
    { id: 'a5-panel', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '面板 /panel · 只读 · 只绑 127.0.0.1', lt, 1.5, { y: 520, size: 66 });
    } },
    { id: 'a5-r1', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '回执不是证据。', lt, 0.75, { y: 520, size: 104 });
    } },
    { id: 'a5-r2', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '回读才是。', lt, 0.75, { y: 520, size: 104, color: p.accent });
    } },
    { id: 'a5-r3', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '写类必带 evidence。', lt, 0.75, { y: 520, size: 84 });
    } },
    { id: 'a5-r4', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '失败，归到层。', lt, 0.75, { y: 520, size: 104 });
    } },
    { id: 'a5-final', dt: 3.75, chrome: false, grain: false, draw(ctx, lt, gt) {
      whiteField(ctx, env);
      sweepDark(ctx, gt, W, H);
      hero(ctx, env, '回执不是证据，', lt, 3.75, { y: 470, size: 130, color: p.ground });
      hero(ctx, env, '回读才是。', lt, 3.75, { y: 640, size: 150, color: p.ground });
      const u = clamp(lt / 3.6);
      rect(ctx, W / 2 - 520 * u, 700, 1040 * u, 18, { fill: alpha(p.ground, 0.9) });
    } },
    { id: 'a5-end', dt: 4.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.55 });
      hero(ctx, env, 'ACS · 18590', lt, 4.0, { y: 470, size: 150 });
      T(ctx, env, '回执不是证据，回读才是。', W / 2, 620, { size: 46, color: p.accent });
      code(ctx, env, 'Agent Control Surface · 127.0.0.1:18590', W / 2, 720, { size: 30, align: 'center', color: alpha(p.ink, 0.55) });
    } },
  ]);
}

export function buildAcs(env) {
  const shots = [
    ...buildA1(env, 0), ...buildA2(env, 18), ...buildA3(env, 42),
    ...buildA4(env, 87.5), ...buildA5(env, 105),
  ];
  const total = shots.reduce((m, s) => Math.max(m, s.end), 0);
  return { shots, total };
}
