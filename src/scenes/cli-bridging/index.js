// src/scenes/cli-bridging/index.js — 「CLI-bridging」宣传片 v4（120 s · 6 幕 · 57 镜 · 30 fps）
// 主角：把没有 API 的黑盒对象，收成 agent 可调用的四段命令面（发现 / 观测 / 动作 / 验收）。
// v4（她评 v3「深度和张力不够 节奏感我也不满意」之后的重排）：
//   幕 1 病（静默开场 + 代价）→ 幕 2 四道防线（4×0.7 s 快切「四种谎」→ 四段挡谎）
//   → 幕 3 一条链（功能演示 · 中段真断一次 ERR|NOT_RUNNING）→ 幕 4 对账（260/260 → 自己拆掉）
//   → 幕 5 规模（九件 / 模板 / ACS Break）→ 幕 6 边界与落（别调 · 写面纪律 · 落名）
// 词汇：term（终端窗：逐字打）· pipe（四段链）· checks（对账格）· tree（节点树）+ 基础 pack。
// 事实来源：ccbp:templates/skill package/CLI-bridging.md · ccbp:L3/CLI-bridging/{readme,G-假信号与坑}.md
//           · workspace:tools/work/cli-bridging/（templates/bridgecli/main.go · products/hs2cli/{main,game,live}.go）
// 功能演示 = 纯模拟：读源码后把真实命令面 / 回执形状写成 DEMO 数据（agent 可读 · 可复用）。
import { K, makeSeg, hero, T, rect, dot, rawText, MONO, corners, cursor } from '../shared.js';

export const SEGMENTS = [
  { id: 's1', n: 1, name: '病', start: 0, end: 16.6 },
  { id: 's2', n: 2, name: '四道防线', start: 16.6, end: 33.4 },
  { id: 's3', n: 3, name: '一条链', start: 33.4, end: 58.2 },
  { id: 's4', n: 4, name: '对账', start: 58.2, end: 87.8 },
  { id: 's5', n: 5, name: '规模', start: 87.8, end: 106.7 },
  { id: 's6', n: 6, name: '边界与落', start: 106.7, end: 120 },
];

const NAME = 'CLI-bridging';
const { clamp, easeOutCubic, alpha } = K;
const RED = '#ff6a3d';   // 叙事状态色：断 / 假 —— 只在「链断」与「假绿」两处用
const bg = (ctx, t, env, name, o = {}) => K.pack(name, ctx, t, { W: env.W, H: env.H, cfg: env.cfg }, o);

// ── 功能演示数据（可声明 · 纯模拟）──────────────────────────────────────
// 读 hs2cli 源码后的真实命令面与回执形状：game --json（game.go）· live status / live shot / live wait（live.go）。
// lines = 终端里逐字打出的行（第 1 行是命令 · 其余是回执）；cps = 打字速度（字符/秒）。
export const DEMO = [
  { stage: 0, title: 'hs2cli · discover', cps: 44, lines: [
    '$ hs2cli game D:\\HS2 --json',
    '{"root":"D:\\\\HS2","exe":{"sha256":"6f3d…"},"unity":{"version":"2018.4.22f1"}}',
  ], cap: '发现 — 目标在不在 · 是什么 · 版本多少' },
  { stage: 1, title: 'hs2cli · observe', cps: 46, lines: [
    '$ hs2cli live status',
    'bridge 127.0.0.1:18530 · HS2Bridge 0.9.3 · pid=23116',
    'frame=48210 · scene=CharaStudio · recording=false',
  ], cap: '观测 — 桥在哪 · 现帧多少 · 在什么场景' },
  { stage: 2, title: 'hs2cli · act', cps: 44, lines: [
    '$ hs2cli live shot --out shots\\entry.png --json',
    '{"ok":true,"out":"shots\\\\entry.png","bytes":102400,"consumptive":true}',
  ], cap: '动作 — 写类必带 --out · 回执 consumptive:true' },
  { stage: 3, title: 'hs2cli · verify', cps: 42, lines: [
    '$ hs2cli live wait --until "scene=CharaStudio" --timeout 20',
    '条件成立 scene=CharaStudio · 第 3 次探测 · frame=48210',
  ], cap: '验收 — 等到条件成立，才回 0' },
];

export const DEMO_FAIL = {
  title: 'hs2cli · act', cps: 40, hl: [1], lines: [
    '$ hs2cli live shot --out shots\\entry.png',
    'ERR|NOT_RUNNING|桥不在场（127.0.0.1:18530 无响应）',
  ], cap: '叫不通也有形状 —— ERR|NOT_RUNNING · 退出码 3（链路失败）',
};

export const STAGE_WORDS = ['discover', 'observe', 'act', 'verify'];
export const STAGE_CMDS = ['hs2cli game', 'hs2cli live status', 'hs2cli live shot', 'hs2cli live wait'];

// ── 幕 1 · 病（0–16.6）────────────────────────────────────────────
function buildS1(env, t0 = 0) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 's1', NAME, [
    // 冷开场 · 静默：只有提示符与闪块光标（无妆饰字）
    { id: 'boot', dt: 2.4, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.3 });
      rawText(ctx, 'C:\\>', 180, 566, { fonts: MONO, size: 72, weight: 600, color: alpha(p.ink, 0.82), align: 'left' });
      if (Math.floor(lt * 2) % 2 === 0) rect(ctx, 356, 500, 32, 78, { fill: alpha(p.accent, 0.85) });
    } },
    { id: 'see', dt: 1.2, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      const k = easeOutCubic(clamp(lt / 0.3));
      rect(ctx, 470, 280, 980, 380, { stroke: alpha(p.ink, 0.32 * k), lw: 2 });
      rect(ctx, 470, 280, 980, 42, { fill: alpha(p.ink, 0.06 * k) });
      dot(ctx, 496, 301, 7, alpha(p.accent, 0.9 * k));
      hero(ctx, env, '看得见。', lt, 1.2, { y: 800, size: 104 });
    } },
    { id: 'click', dt: 1.2, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'pulse', { d: 0.5 });
      K.sh.rings(ctx, 1120, 470, gt, { n: 3, r0: 20, r1: 250, period: 0.9, color: p.accent, lw: 3, a: 0.6 });
      cursor(ctx, 1120, 470, 1.3, alpha(p.ink, 0.95));
      hero(ctx, env, '点得动。', lt, 1.2, { y: 800, size: 104 });
    } },
    { id: 'blind', dt: 1.8, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.45 });
      hero(ctx, env, '但 agent 碰不到它。', lt, 1.8, { y: 540, size: 104, color: p.accent });
    } },
    { id: 'nothree', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.45 });
      ['没有 API', '没有状态', '没有回执'].forEach((s, i) => {
        const x = 330 + i * 450;
        const k = easeOutCubic(clamp((lt - i * 0.15) / 0.4));
        rect(ctx, x, 400, 390, 150, { stroke: alpha(p.ink, 0.3 * (0.35 + 0.65 * k)), lw: 2 });
        T(ctx, env, s, x + 195, 494, { size: 54, weight: 600, color: alpha(p.ink, 0.9) });
      });
      T(ctx, env, '黑盒：看得见，叫不动。', W / 2, 690, { size: 40, color: alpha(p.ink, 0.66) });
    } },
    { id: 'human', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'hourglass', { d: 0.42, x: 0.86, y: 0.4, r: 62 });
      hero(ctx, env, '每一次点击，都要人在场。', lt, 2.0, { x: 780, y: 470, size: 86 });
      T(ctx, env, '人不在，它停在原地。', 780, 610, { size: 44, color: alpha(p.ink, 0.68) });
    } },
    { id: 'cut', dt: 1.6, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'crack', { d: 0.5, x: 0.5, y: 0.46, grow: 0.4 + 0.6 * clamp(lt / 1.0), len: 78, n: 26, lw: 3, color: RED });
      hero(ctx, env, '人一走，链就断。', lt, 1.6, { y: 540, size: 104, color: p.accent });
    } },
    { id: 'name', dt: 2.2, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'netgraph', { d: 0.55 });
      hero(ctx, env, 'CLI-bridging', lt, 2.2, { y: 470, size: 156, weight: 700 });
      T(ctx, env, '把黑盒对象，收成 agent 可调用的 CLI。', W / 2, 620, { size: 46, weight: 600, color: alpha(p.ink, 0.86) });
      rawText(ctx, 'discover · observe · act · verify', W / 2, 720, { fonts: MONO, size: 34, color: alpha(p.accent, 0.85) });
    } },
    { id: 'thesis', dt: 2.2, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'blueprint', { d: 0.5 });
      hero(ctx, env, '四段命令面。', lt, 2.2, { y: 420, size: 116 });
      hero(ctx, env, '不是四个功能 —— 是四道防线。', lt, 2.2, { y: 600, size: 64, color: p.accent });
    } },
  ]);
}

// ── 幕 2 · 四道防线（16.6–33.4）────────────────────────────────────
const LIES = [
  ['lie1', '以为是它。', 'grid'],
  ['lie2', '以为还在。', 'columns'],
  ['lie3', '以为按下了。', 'scanbar'],
  ['lie4', '以为做成了。', 'pulse'],
];

const DEF = [
  { cn: '发现', en: 'discover', pk: 'radar',
    lie: '谎 · 以为是它 —— 驱动的是另一份拷贝、另一个版本。',
    cmd: '$ hs2cli game D:\\HS2 --json',
    out: '{"root":"D:\\\\HS2","exe":{"sha256":"6f3d…"},"unity":{"version":"2018.4.22f1"}}',
    def: '先证明：目标在不在 · 是不是它 · 哪一版。' },
  { cn: '观测', en: 'observe', pk: 'scanbar',
    lie: '谎 · 以为它还在那儿 —— 那一帧早就过去了。',
    cmd: '$ hs2cli live status',
    out: 'bridge 127.0.0.1:18530 · pid=23116 · frame=48210 · scene=CharaStudio',
    def: '先读：桥在哪 · 现帧多少 · 在什么场景。' },
  { cn: '动作', en: 'act', pk: 'pulse',
    lie: '谎 · 以为按下了 —— 其实什么都没留下。',
    cmd: '$ hs2cli live shot --out shots\\entry.png --json',
    out: '{"ok":true,"out":"shots\\\\entry.png","bytes":102400,"consumptive":true}',
    def: '每一刀都留痕：写到哪 · 花了什么。' },
  { cn: '验收', en: 'verify', pk: 'scope',
    lie: '谎 · 以为成了 —— 其实只是没报错。',
    cmd: '$ hs2cli live wait --until "scene=CharaStudio" --timeout 20',
    out: '条件成立 scene=CharaStudio · 第 3 次探测 · frame=48210',
    def: '等它真的成立 —— 才回 0。' },
];

function buildS2(env, t0 = 16.6) {
  const { cfg, W, H } = env, p = cfg.palette;
  const items = LIES.map(([id, str, pk]) => ({
    id, dt: 0.7,
    draw(ctx, lt, gt) {
      bg(ctx, gt, env, pk, { d: 0.55 });
      K.textSlam(ctx, str, W / 2, 560, lt, 0.02, { fonts: cfg.fonts, size: 148, weight: 700, color: p.ink, align: 'center' });
    },
  }));
  items.push({ id: 'four', dt: 1.6, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'grid', { d: 0.45 });
    hero(ctx, env, '四段，挡四种谎。', lt, 1.6, { y: 300, size: 92 });
    bg(ctx, gt, env, 'pipe', { x: 0.5, y: 0.66, w: 1500, period: 1.6 });
  } });
  DEF.forEach((d, i) => items.push({
    id: `d${i + 1}`, dt: 2.7,
    draw(ctx, lt, gt) {
      bg(ctx, gt, env, d.pk, { d: 0.42 });
      rawText(ctx, `0${i + 1} / 04`, W - 140, 210, { fonts: MONO, size: 34, weight: 600, color: alpha(p.accent, 0.7), align: 'right' });
      T(ctx, env, d.cn, 150, 330, { size: 112, weight: 700, align: 'left', color: p.accent });
      rawText(ctx, d.en, 480, 322, { fonts: MONO, size: 50, weight: 600, color: alpha(p.ink, 0.8), align: 'left' });
      T(ctx, env, d.lie, 150, 442, { size: 40, weight: 600, align: 'left', color: alpha(p.ink, 0.5) });
      rawText(ctx, d.cmd, 150, 530, { fonts: MONO, size: 36, weight: 600, color: alpha(p.accent, 0.95), align: 'left' });
      rawText(ctx, d.out, 150, 596, { fonts: MONO, size: 30, weight: 500, color: alpha(p.ink, 0.86), align: 'left' });
      rect(ctx, 150, 640, W - 300, 2, { fill: alpha(p.ink, 0.18) });
      T(ctx, env, d.def, 150, 716, { size: 46, weight: 700, align: 'left', color: p.ink });
      bg(ctx, gt, env, 'pipe', { x: 0.5, y: 0.87, w: 1500, active: i });
    },
  }));
  items.push({ id: 'motto', dt: 1.6, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'grid', { d: 0.45 });
    hero(ctx, env, '找不到 ≠ 看不到 ≠ 动不了 ≠ 没做到', lt, 1.6, { y: 520, size: 80 });
  } });
  return makeSeg(env, t0, 's2', NAME, items);
}

// ── 幕 3 · 一条链（33.4–58.2）· 功能演示（纯模拟）────────────────────
function buildS3(env, t0 = 33.4) {
  const { cfg, W, H } = env, p = cfg.palette;
  const items = [{ id: 'q', dt: 1.6, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'grid', { d: 0.45 });
    hero(ctx, env, '一条链，长什么样？', lt, 1.6, { y: 500, size: 104 });
  } }];
  DEMO.forEach((d) => items.push({
    id: d.title.split(' · ')[1], dt: 3.8,
    draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      bg(ctx, gt, env, 'pipe', { x: 0.5, y: 0.16, w: 1560, active: d.stage, subs: STAGE_CMDS });
      bg(ctx, lt, env, 'term', { x: 0.5, y: 0.6, w: 1560, title: d.title, lines: d.lines, cps: d.cps, t0: 0.25 });
      T(ctx, env, d.cap, W / 2, 930, { size: 42, weight: 600, color: alpha(p.ink, 0.88) });
    },
  }));
  items.push({ id: 'fail', dt: 3.2, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'grid', { d: 0.4 });
    bg(ctx, gt, env, 'pipe', { x: 0.5, y: 0.16, w: 1560, active: 2, subs: STAGE_CMDS });
    bg(ctx, lt, env, 'term', { x: 0.5, y: 0.6, w: 1560, title: DEMO_FAIL.title, lines: DEMO_FAIL.lines, cps: DEMO_FAIL.cps, t0: 0.25, hl: DEMO_FAIL.hl });
    T(ctx, env, DEMO_FAIL.cap, W / 2, 930, { size: 42, weight: 600, color: alpha(RED, 0.95) });
  } });
  items.push({ id: 'notmine', dt: 2.4, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'columns', { d: 0.4 });
    hero(ctx, env, '桥不在场，就报 NOT_RUNNING。', lt, 2.4, { y: 420, size: 84 });
    T(ctx, env, '它不替你起目标 —— --launch 只给人用。', W / 2, 570, { size: 46, weight: 600, color: p.accent });
    rawText(ctx, 'ERR|NOT_RUNNING  ·  exit 3', W / 2, 660, { fonts: MONO, size: 32, color: alpha(p.ink, 0.6) });
  } });
  items.push({ id: 'close', dt: 2.4, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'netgraph', { d: 0.5 });
    hero(ctx, env, '一条可复跑的命令链。', lt, 2.4, { y: 470, size: 86 });
    hero(ctx, env, '换一台机器，也还是它。', lt, 2.4, { y: 600, size: 60, color: p.accent });
  } });
  return makeSeg(env, t0, 's3', NAME, items);
}

// ── 幕 4 · 对账（58.2–87.8）────────────────────────────────────────
function buildS4(env, t0 = 58.2) {
  const { cfg, W, H } = env, p = cfg.palette;
  const CL = [['A', '命令面'], ['B', '输出'], ['C', '退出码'], ['D', '判据'], ['E', '写面'], ['F', '版本构建'], ['G', '产品化']];
  return makeSeg(env, t0, 's4', NAME, [
    { id: 'intro', dt: 1.2, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '每条命令，都说同一种话。', lt, 1.2, { y: 520, size: 88 });
    } },
    { id: 'receipt', dt: 3.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.42 });
      rawText(ctx, '{"ok":true,"consumptive":true,"idem":"t-001","bytes":102400}', W / 2, 430, { fonts: MONO, size: 48, weight: 600, color: p.ink });
      corners(ctx, W / 2 - 820, 360, W / 2 + 820, 470, { color: alpha(p.accent, 0.6), lw: 3, c: 18 });
      const notes = [
        ['ok', '成没成', 300],
        ['consumptive', '这一刀花了东西', 620],
        ['idem', '幂等键 · 调用方去重', 1000],
        ['bytes', '回读的数', 1500],
      ];
      notes.forEach(([k, v, x], i) => {
        const tIn = 0.35 + i * 0.28;
        K.textFade(ctx, k, x, 566, lt, tIn, 3.0, { fonts: MONO, size: 40, weight: 700, color: p.accent, align: 'left' });
        K.textFade(ctx, v, x, 622, lt, tIn, 3.0, { fonts: cfg.fonts, size: 32, weight: 600, color: alpha(p.ink, 0.8), align: 'left' });
      });
      T(ctx, env, '单行 JSON · 字段即判据', W / 2, 760, { size: 40, weight: 600, color: alpha(p.ink, 0.75) });
    } },
    { id: 'codes', dt: 2.6, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.4 });
      T(ctx, env, '退出码四态：数字载语义', W / 2, 250, { size: 52, weight: 700 });
      const codes = [['0', '成功'], ['1', '语义失败'], ['2', '用法错'], ['3', '链路失败']];
      codes.forEach(([n, s], i) => {
        const x = 140 + i * 420;
        const k = easeOutCubic(clamp((lt - 0.15 - i * 0.18) / 0.45));
        rect(ctx, x, 340, 380, 200, { stroke: alpha(i === 0 ? p.accent : (i === 3 ? RED : p.ink), (i === 0 ? 0.9 : 0.3) * (0.4 + 0.6 * k)), lw: i === 0 ? 4 : 2 });
        rawText(ctx, n, x + 70, 462, { fonts: MONO, size: 96, weight: 700, color: i === 0 ? p.accent : alpha(p.ink, 0.9) });
        T(ctx, env, s, x + 130, 462, { size: 40, weight: 600, align: 'left', color: alpha(p.ink, 0.85) });
      });
      rawText(ctx, 'NOT_FOUND · NOT_RUNNING · NOT_AVAILABLE · FAILED', W / 2, 640, { fonts: MONO, size: 36, color: alpha(p.accent, 0.85) });
      T(ctx, env, '错误码四分层 · 失败逐条可见，不静默跳过', W / 2, 706, { size: 34, color: alpha(p.ink, 0.62) });
    } },
    { id: 'semantic', dt: 1.6, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      hero(ctx, env, '退出码不是布尔值 —— 它载语义。', lt, 1.6, { y: 520, size: 80, color: p.accent });
    } },
    { id: 'contract', dt: 2.8, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'blueprint', { d: 0.45 });
      T(ctx, env, '契约 v2 · 31 条 · A–G 七簇', W / 2, 230, { size: 54, weight: 700 });
      CL.forEach(([l, s], i) => {
        const x = 90 + i * 252;
        const k = easeOutCubic(clamp((lt - i * 0.08) / 0.4));
        rect(ctx, x, 290, 230, 220, { stroke: alpha(i === 0 ? p.accent : p.ink, (i === 0 ? 0.9 : 0.28) * (0.35 + 0.65 * k)), lw: i === 0 ? 4 : 2 });
        rawText(ctx, l, x + 115, 390, { fonts: MONO, size: 62, weight: 700, color: i === 0 ? p.accent : alpha(p.ink, 0.82) });
        T(ctx, env, s, x + 115, 470, { size: 30, weight: 600, color: alpha(p.ink, 0.78) });
      });
      const k = easeOutCubic(clamp((lt - 1.0) / 1.0));
      rawText(ctx, '自动 27 · 人工 4 · 未机械化 0', W / 2, 610, { fonts: MONO, size: 46, weight: 700, color: p.ink });
      rect(ctx, 260, 640, 1400, 28, { stroke: alpha(p.ink, 0.25), lw: 2 });
      rect(ctx, 260, 640, 1400 * (27 / 31) * k, 28, { fill: alpha(p.accent, 0.85) });
      T(ctx, env, '人工 4：B2 · D4 · E3 · E4', W / 2, 740, { size: 34, color: alpha(p.ink, 0.66) });
    } },
    { id: 'id', dt: 1.4, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      hero(ctx, env, '条款编号 = 门禁检查项 ID', lt, 1.4, { y: 470, size: 84 });
      rawText(ctx, 'A1  ⇄  A1', W / 2, 640, { fonts: MONO, size: 76, weight: 700, color: p.accent });
    } },
    { id: 'gate', dt: 4.4, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      const f = clamp((lt - 0.25) / 3.4);
      bg(ctx, lt, env, 'checks', { x: 0.3, y: 0.55, cols: 10, rows: 26, cell: 30, fill: f });
      rawText(ctx, `PASS ${String(Math.round(f * 260)).padStart(3, '0')} / 260`, 1210, 500, { fonts: MONO, size: 88, weight: 700, color: p.accent });
      T(ctx, env, '形态门禁 · 26 项 × 10 目标', 1210, 580, { size: 42, weight: 600 });
      T(ctx, env, '条款编号 = 检查项编号 · 逐项 PASS / FAIL', 1210, 660, { size: 32, color: alpha(p.ink, 0.66) });
    } },
    { id: 'c1', dt: 2.2, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.4 });
      const f = clamp((lt - 0.2) / 1.6);
      bg(ctx, lt, env, 'checks', { x: 0.28, y: 0.55, cols: 10, rows: 10, cell: 56, fill: f });
      rawText(ctx, `${Math.round(f * 100)} / 100`, 1330, 540, { fonts: MONO, size: 96, weight: 700, color: p.accent });
      T(ctx, env, '退出码负例：100 例全符合', 1330, 630, { size: 42, weight: 600 });
      T(ctx, env, 'usage → 2 · missing → 3 · parse → 1 · live 族 7 例', 1330, 710, { size: 30, color: alpha(p.ink, 0.68) });
    } },
    // 静默拍：全片唯一的 1 s 空拍 —— 在拆自己之前
    { id: 'beat', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.28 });
      const a = 0.2 + 0.45 * Math.sin(Math.PI * clamp(lt / 1.0));
      dot(ctx, W / 2, H / 2, 6, alpha(p.accent, a));
    } },
    { id: 'honest', dt: 2.4, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      hero(ctx, env, '门禁全绿，只证形态。', lt, 2.4, { y: 520, size: 96 });
    } },
    { id: 'hole', dt: 2.8, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.42 });
      hero(ctx, env, '它读的是源码字符串。', lt, 2.8, { y: 390, size: 92 });
      T(ctx, env, '注释里写了，也算过。', W / 2, 530, { size: 68, weight: 700, color: RED });
      rawText(ctx, 'B3 · B5 · C3 · E2  —— PASS 不等于真跑过', W / 2, 650, { fonts: MONO, size: 34, color: alpha(p.ink, 0.66) });
    } },
    { id: 'realrun', dt: 2.2, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'blueprint', { d: 0.45 });
      hero(ctx, env, '业务正确性 —— 在消费点真跑一次。', lt, 2.2, { y: 520, size: 76, color: p.accent });
    } },
    { id: 'fake', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      T(ctx, env, '假绿四查', W / 2, 330, { size: 64, weight: 700, color: p.accent });
      const xs = ['覆盖', '分母', '时点', '语义'];
      xs.forEach((s, i) => {
        const x = 250 + i * 380;
        rawText(ctx, `0${i + 1}`, x, 420, { fonts: MONO, size: 34, color: alpha(p.accent, 0.7) });
        T(ctx, env, s, x, 510, { size: 60, weight: 700 });
      });
      T(ctx, env, '扫到目标了吗 · PASS 0/0 是不是没跑 · 新产物吗 · 断言是行为吗', W / 2, 660, { size: 30, color: alpha(p.ink, 0.66) });
    } },
  ]);
}

// ── 幕 5 · 规模（87.8–106.7）──────────────────────────────────────
function buildS5(env, t0 = 87.8) {
  const { cfg, W, H } = env, p = cfg.palette;
  const PRODS = [
    ['kkcli', 'KK 静态资产 + 运行态桥 + 自研原生窗口面板', 'file · http · webview2'],
    ['hs2cli', 'HS2 静态资产 / 卡 / 清单 + live 运行态', 'file · http'],
    ['starlitcli', 'StarlitSeason 运行态：导航 / 点击 / 截图 / 屏证', 'win32 · http'],
    ['cgsscli', 'CGSS 数据通道：status / cmd / snapshot / goto / verify', 'shm · Local\\cgss_parasite'],
    ['blendercli', 'Blender 常驻场景：status / state / frame / load / exec', 'http · 127.0.0.1:18760'],
    ['ecloudcli', '天翼云盘 eCloud：登录态 / 云盘文件 / 在场', 'https · file'],
    ['fiddlercli', 'Fiddler Everywhere 8.4.0 内置 CLI：命名管道 IPC', 'pipe · ipc'],
    ['unitycli', 'Unity 5.6.2f1 工程驱动：构建 / 日志 / license', 'batchmode · log'],
    ['azurprocli', 'Azur Promilia 日服：登录界面驱动 + 截图验收', 'win32 · probe'],
  ];
  const STEPS = ['复制模板', '改名三处', '填四段函数', '自检 → 门禁', '建档 → 矩阵登记'];
  const items = [
    { id: 'nine', dt: 1.2, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '九件现役 product。', lt, 1.2, { y: 470, size: 96 });
      T(ctx, env, '一个黑盒一件 · 各自独立二进制', W / 2, 610, { size: 44, color: alpha(p.ink, 0.75) });
    } },
  ];
  for (let g = 0; g < 3; g++) {
    items.push({
      id: `g${g + 1}`, dt: 1.9,
      draw(ctx, lt, gt) {
        bg(ctx, gt, env, ['grid', 'scanbar', 'blueprint'][g], { d: 0.4 });
        PRODS.slice(g * 3, g * 3 + 3).forEach(([name, desc, ch], i) => {
          const y = 330 + i * 215;
          rawText(ctx, String(g * 3 + i + 1).padStart(2, '0'), 150, y, { fonts: MONO, size: 36, weight: 600, color: alpha(p.accent, 0.75), align: 'left' });
          T(ctx, env, name, 240, y, { size: 68, weight: 700, align: 'left' });
          T(ctx, env, desc, 240, y + 62, { size: 32, color: alpha(p.ink, 0.68), align: 'left' });
          rawText(ctx, ch, W - 150, y, { fonts: MONO, size: 32, weight: 600, color: alpha(p.accent, 0.8), align: 'right' });
        });
      },
    });
  }
  items.push({ id: 'indep', dt: 1.6, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'grid', { d: 0.45 });
    hero(ctx, env, '独立二进制 · 不互相调用', lt, 1.6, { y: 470, size: 80 });
    T(ctx, env, '跨件编排，写在调用方。', W / 2, 610, { size: 52, weight: 600, color: p.accent });
  } });
  items.push({ id: 'tpl', dt: 1.4, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'grid', { d: 0.5 });
    rawText(ctx, 'templates/bridgecli', W / 2, 500, { fonts: MONO, size: 104, weight: 700, color: p.ink });
    T(ctx, env, '复制即用：Go 单二进制 · 零依赖骨架', W / 2, 630, { size: 46, weight: 600, color: alpha(p.ink, 0.82) });
  } });
  items.push({ id: 'build', dt: 1.2, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'scanbar', { d: 0.5 });
    rawText(ctx, 'go build .', W / 2, 520, { fonts: MONO, size: 150, weight: 700, color: p.ink });
    T(ctx, env, '一条命令，出单二进制', W / 2, 650, { size: 46, color: alpha(p.ink, 0.75) });
  } });
  items.push({ id: 'steps', dt: 2.8, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'columns', { d: 0.4 });
    const cur = Math.min(STEPS.length - 1, Math.floor((lt / 2.8) * STEPS.length));
    STEPS.forEach((s, i) => {
      const y = 280 + i * 128;
      const done = i <= cur;
      dot(ctx, 220, y - 14, i === cur ? 18 : 11, done ? alpha(p.accent, i === cur ? 1 : 0.65) : alpha(p.ink, 0.25));
      rawText(ctx, `0${i + 1}`, 270, y, { fonts: MONO, size: 34, weight: 600, color: alpha(i === cur ? p.accent : p.ink, i === cur ? 1 : 0.4), align: 'left' });
      T(ctx, env, s, 360, y, { size: 54, weight: i === cur ? 700 : 500, align: 'left', color: alpha(p.ink, i === cur ? 0.96 : 0.62) });
    });
    T(ctx, env, '接新对象的五步', W - 140, 230, { size: 32, align: 'right', color: alpha(p.ink, 0.55) });
  } });
  items.push({ id: 'ninth', dt: 1.4, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'blueprint', { d: 0.5 });
    hero(ctx, env, '第 9 件 azurprocli，按此路径建档。', lt, 1.4, { y: 500, size: 70 });
    T(ctx, env, '门禁 26 / 26 通过', W / 2, 630, { size: 44, color: p.accent });
  } });
  items.push({ id: 'break', dt: 1.2, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'grid', { d: 0.5 });
    hero(ctx, env, '四段，接 ACS 四端口。', lt, 1.2, { y: 460, size: 92 });
    rawText(ctx, 'new-bridge.mjs · 目标 → product 骨架 + 四段待填 + ACS 档案草案', W / 2, 640, { fonts: MONO, size: 30, color: alpha(p.accent, 0.8) });
  } });
  items.push({ id: 'ports', dt: 2.4, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'wiring', { d: 0.45 });
    T(ctx, env, 'CLI 四段 → ACS 四端口', W / 2, 280, { size: 52, weight: 700 });
    STAGE_WORDS.forEach((s, i) => {
      const x = 190 + i * 390;
      rect(ctx, x, 350, 350, 120, { stroke: alpha(i === 0 ? p.accent : p.ink, i === 0 ? 0.9 : 0.3), lw: i === 0 ? 4 : 2 });
      rawText(ctx, s, x + 175, 426, { fonts: MONO, size: 44, weight: 600, color: i === 0 ? p.accent : alpha(p.ink, 0.85) });
    });
    T(ctx, env, '已接 4 件：koikatu (0003) · cgss (0005) · blender (0006) · starlitseason', W / 2, 620, { size: 42, weight: 600, color: alpha(p.ink, 0.84) });
    T(ctx, env, '一条 Run outcome=ok + 三产物', W / 2, 700, { size: 40, color: alpha(p.ink, 0.64) });
  } });
  return makeSeg(env, t0, 's5', NAME, items);
}

// ── 幕 6 · 边界与落（106.7–120）──────────────────────────────────
function buildS6(env, t0 = 106.7) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 's6', NAME, [
    { id: 'goal', dt: 1.4, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      hero(ctx, env, '四段齐的 CLI，才接得住 ACS 的 Run。', lt, 1.4, { y: 520, size: 70 });
    } },
    { id: 'whennot', dt: 2.2, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      T(ctx, env, '何时别调：', 200, 300, { size: 48, weight: 700, align: 'left', color: p.accent });
      const xs = ['目标自带 CLI / API / CDP', '一次性探索', '想搞统一入口', '目标不许起'];
      xs.forEach((s, i) => T(ctx, env, s, 260, 440 + i * 110, { size: 50, weight: 600, align: 'left', color: alpha(p.ink, 0.82) }));
    } },
    { id: 'disc', dt: 2.4, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      T(ctx, env, '写面纪律', 200, 270, { size: 52, weight: 700, align: 'left', color: p.accent });
      const R = ['写类命令必须显式 --out', '回执 consumptive=true', '--idem 由调用方去重', '不代起目标 · 不改资产原件'];
      R.forEach((s, i) => {
        const y = 390 + i * 118;
        rect(ctx, 200, y - 58, W - 400, 96, { stroke: alpha(p.ink, 0.25), lw: 2 });
        T(ctx, env, s, 260, y, { size: 46, weight: 600, align: 'left' });
      });
    } },
    { id: 'vision', dt: 1.8, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      hero(ctx, env, '第 10 个对象，也能半天接成。', lt, 1.8, { y: 460, size: 84 });
      hero(ctx, env, '判据：门禁全绿。', lt, 1.8, { y: 600, size: 62, color: p.accent });
    } },
    { id: 'name', dt: 2.4, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'netgraph', { d: 0.55 });
      hero(ctx, env, 'CLI-bridging', lt, 2.4, { y: 450, size: 170, weight: 700 });
      hero(ctx, env, '黑盒对象 → 四段命令面', lt, 2.4, { y: 600, size: 54, weight: 600, color: alpha(p.ink, 0.85) });
      rawText(ctx, 'discover · observe · act · verify', W / 2, 710, { fonts: MONO, size: 38, color: alpha(p.accent, 0.9) });
    } },
    { id: 'end', dt: 3.1, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      hero(ctx, env, '把黑盒，接成命令。', lt, 3.1, { y: 500, size: 108 });
      rawText(ctx, '1 契约 · 1 模板 · 9 product · 1 门禁 · 260 / 260', W / 2, 640, { fonts: MONO, size: 34, color: alpha(p.accent, 0.85) });
      // 回到开场那个提示符 —— 这一次，它有命令了
      if (lt > 1.5) {
        rawText(ctx, 'C:\\>', 180, 880, { fonts: MONO, size: 52, weight: 600, color: alpha(p.ink, 0.72), align: 'left' });
        if (Math.floor(lt * 2) % 2 === 0) rect(ctx, 304, 832, 22, 56, { fill: alpha(p.accent, 0.8) });
      }
    } },
  ]);
}

export function buildCliBridging(env) {
  const shots = [
    ...buildS1(env, 0),
    ...buildS2(env, 16.6),
    ...buildS3(env, 33.4),
    ...buildS4(env, 58.2),
    ...buildS5(env, 87.8),
    ...buildS6(env, 106.7),
  ];
  // 边界落 3 位小数归一：累加浮点会让 prev.end 与 next.start 差 1e-14 → 采样点正好落在边界上时两镜同帧同画（pick ordinal 抖动）
  const r3 = (x) => Math.round(x * 1000) / 1000;
  for (const s of shots) { s.start = r3(s.start); s.end = r3(s.end); }
  const total = shots.reduce((m, s) => Math.max(m, s.end), 0);
  return { shots, total };
}
