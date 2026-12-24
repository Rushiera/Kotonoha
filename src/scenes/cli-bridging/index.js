// src/scenes/cli-bridging/index.js — 「CLI-bridging」宣传片（54 s · 8 段 · 30 fps）
// 主角：把没有 API 的黑盒对象，收成 agent 可调用的四段命令面（发现 / 观测 / 动作 / 验收）。
// 事实来源：ccbp:templates/skill package/CLI-bridging.md · ccbp:L3/CLI-bridging/ · 契约 v2（31 条）
import { K, makeSeg, hero, T, rect, dot, rawText, MONO, corners } from '../shared.js';

export const SEGMENTS = [
  { id: 'b1', n: 1, name: '黑盒', start: 0, end: 6 },
  { id: 'b2', n: 2, name: '四段', start: 6, end: 14 },
  { id: 'b3', n: 3, name: '九件', start: 14, end: 23 },
  { id: 'b4', n: 4, name: '契约与门禁', start: 23, end: 32 },
  { id: 'b5', n: 5, name: '模板', start: 32, end: 39 },
  { id: 'b6', n: 6, name: '纪律', start: 39, end: 45 },
  { id: 'b7', n: 7, name: 'ACS Break', start: 45, end: 50 },
  { id: 'b8', n: 8, name: '收', start: 50, end: 54 },
];

const NAME = 'CLI-bridging';
const { clamp, easeOutCubic, alpha } = K;
const bg = (ctx, t, env, name, o = {}) => K.pack(name, ctx, t, { W: env.W, H: env.H, cfg: env.cfg }, o);

// ── 段 1 · 黑盒（0–6）────────────────────────────────────────────
function buildB1(env, t0 = 0) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 'b1', NAME, [
    { id: 'run', dt: 1.25, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '它明明在跑。', lt, 1.25, { y: 520, size: 110 });
    } },
    { id: 'nocmd', dt: 1.25, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.5 });
      hero(ctx, env, '却没有一个命令。', lt, 1.25, { y: 520, size: 110, color: p.accent });
    } },
    { id: 'name', dt: 1.25, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.6 });
      hero(ctx, env, 'CLI-bridging', lt, 1.25, { y: 480, size: 150, weight: 700 });
      T(ctx, env, '把黑盒对象，收成 agent 可调用的 CLI。', W / 2, 620, { size: 46, weight: 600, color: alpha(p.ink, 0.85) });
    } },
    { id: 'pieces', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.48 });
      const xs = [['1', '契约'], ['1', '模板'], ['9', 'product'], ['1', '门禁']];
      xs.forEach(([n, s], i) => {
        const x = 170 + i * 420;
        rect(ctx, x, 390, 370, 200, { stroke: alpha(i === 0 ? p.accent : p.ink, i === 0 ? 0.9 : 0.3), lw: i === 0 ? 4 : 2 });
        rawText(ctx, n, x + 185, 500, { fonts: MONO, size: 110, weight: 700, color: i === 0 ? p.accent : p.ink });
        T(ctx, env, s, x + 185, 560, { size: 40, weight: 600, color: alpha(p.ink, 0.8) });
      });
      T(ctx, env, '四层：规范 · 模板 · 产品 · 门禁', W / 2, 700, { size: 40, color: alpha(p.ink, 0.66) });
    } },
    { id: 'four', dt: 1.25, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '黑盒对象的四段命令面。', lt, 1.25, { y: 440, size: 78 });
      const four = ['发现', '观测', '动作', '验收'];
      four.forEach((s, i) => {
        const x = 250 + i * 380;
        T(ctx, env, s, x + 130, 640, { size: 66, weight: 700, color: i === 0 ? p.accent : alpha(p.ink, 0.85) });
        if (i < 3) rawText(ctx, '→', x + 300, 640, { fonts: MONO, size: 52, color: alpha(p.ink, 0.4) });
      });
    } },
  ]);
}

// ── 段 2 · 四段（6–14）───────────────────────────────────────────
function buildB2(env, t0 = 6) {
  const { cfg, W, H } = env, p = cfg.palette;
  const ST = [
    ['discover', '发现', '对象在哪 · 有什么 · 版本多少', 'radar'],
    ['observe', '观测', '读状态 · 读运行态 · 回读', 'scanbar'],
    ['act', '动作', '写类必带 --out · 回执 consumptive=true', 'pulse'],
    ['verify', '验收', '回读判据 · 退出码载语义', 'frame'],
  ];
  const items = [{ id: 'intro', dt: 1.0, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'grid', { d: 0.5 });
    hero(ctx, env, '四段，缺一段就不适合 CLI 化。', lt, 1.0, { y: 520, size: 80 });
  } }];
  ST.forEach(([en, cn, desc, pk], i) => items.push({
    id: en, dt: 1.5,
    draw(ctx, lt, gt) {
      bg(ctx, gt, env, pk, { d: 0.45 });
      rawText(ctx, `0${i + 1} / 04`, W - 130, 190, { fonts: MONO, size: 32, weight: 600, color: alpha(p.accent, 0.7), align: 'right' });
      T(ctx, env, cn, 160, 470, { size: 150, weight: 700, align: 'left', color: p.accent });
      rawText(ctx, en, 560, 460, { fonts: MONO, size: 56, weight: 600, color: alpha(p.ink, 0.8), align: 'left' });
      rect(ctx, 160, 520, W - 320, 2, { fill: alpha(p.ink, 0.22) });
      T(ctx, env, desc, 160, 610, { size: 48, weight: 600, align: 'left', color: alpha(p.ink, 0.86) });
    },
  }));
  items.push({ id: 'motto', dt: 1.0, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'eclipse', { d: 0.5 });
    hero(ctx, env, '找不到 ≠ 看不到 ≠ 动不了 ≠ 没做到', lt, 1.0, { y: 520, size: 76 });
  } });
  return makeSeg(env, t0, 'b2', NAME, items);
}

// ── 段 3 · 九件（14–23）──────────────────────────────────────────
function buildB3(env, t0 = 14) {
  const { cfg, W, H } = env, p = cfg.palette;
  const PRODS = [
    ['kkcli', 'KK 静态资产 + 运行态桥 + 自研原生窗口面板'],
    ['hs2cli', 'HS2 静态资产 + 卡 + 清单 + live 运行态'],
    ['starlitcli', 'StarlitSeason 运行态（UE4 窗口 + 壳 HTTP）'],
    ['cgsscli', 'CGSS 数据通道（Go 直读共享内存）'],
    ['blendercli', 'Blender 常驻场景（:18760 · 帧设置 + 对象树回读）'],
    ['ecloudcli', '天翼云盘 7.4.0（登录态 / 云盘文件 / 在场）'],
    ['fiddlercli', 'Fiddler Everywhere 8.4.0 内置 CLI（命名管道 IPC）'],
    ['unitycli', 'Unity 5.6.2f1 工程驱动（batchmode + 日志 marker）'],
    ['azurprocli', 'Azur Promilia 日服（Win32 + 探针 JSONL）'],
  ];
  const items = [{ id: 'intro', dt: 1.0, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'grid', { d: 0.5 });
    hero(ctx, env, '九个现役 product。', lt, 1.0, { y: 470, size: 96 });
    T(ctx, env, '独立二进制 · 不互相调用', W / 2, 610, { size: 42, color: alpha(p.ink, 0.7) });
  } }];
  for (let g = 0; g < 3; g++) {
    items.push({
      id: `grp${g + 1}`, dt: 2.0,
      draw(ctx, lt, gt) {
        bg(ctx, gt, env, ['columns', 'scanbar', 'grid'][g], { d: 0.42 });
        PRODS.slice(g * 3, g * 3 + 3).forEach(([name, desc], i) => {
          const y = 300 + i * 210;
          rawText(ctx, String(g * 3 + i + 1).padStart(2, '0'), 150, y - 4, { fonts: MONO, size: 34, weight: 600, color: alpha(p.accent, 0.75), align: 'left' });
          T(ctx, env, name, 230, y, { size: 76, weight: 700, align: 'left' });
          T(ctx, env, desc, 230, y + 62, { size: 34, color: alpha(p.ink, 0.66), align: 'left' });
        });
      },
    });
  }
  items.push({ id: 'indep', dt: 1.0, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'grid', { d: 0.45 });
    hero(ctx, env, '九件，各自独立 —— 跨件编排写在调用方。', lt, 1.0, { y: 520, size: 64 });
  } });
  items.push({ id: 'four2', dt: 1.0, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'eclipse', { d: 0.5 });
    hero(ctx, env, '四段判据齐，才算能跑。', lt, 1.0, { y: 520, size: 84, color: p.accent });
  } });
  return makeSeg(env, t0, 'b3', NAME, items);
}

// ── 段 4 · 契约与门禁（23–32）────────────────────────────────────
function buildB4(env, t0 = 23) {
  const { cfg, W, H } = env, p = cfg.palette;
  const CLUSTERS = [
    ['A', '命令面'], ['B', '输出'], ['C', '退出码'], ['D', '判据'],
    ['E', '写面'], ['F', '版本构建'], ['G', '产品化'],
  ];
  const GATE_N = 26;
  return makeSeg(env, t0, 'b4', NAME, [
    { id: 'clauses', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      T(ctx, env, '契约 v2 · A–G 七簇 · 31 条', W / 2, 300, { size: 56, weight: 700 });
      CLUSTERS.forEach(([l, s], i) => {
        const x = 130 + i * 240;
        rect(ctx, x, 400, 218, 260, { stroke: alpha(l === 'A' ? p.accent : p.ink, l === 'A' ? 0.9 : 0.28), lw: l === 'A' ? 4 : 2 });
        rawText(ctx, l, x + 109, 490, { fonts: MONO, size: 64, weight: 700, color: l === 'A' ? p.accent : alpha(p.ink, 0.8) });
        T(ctx, env, s, x + 109, 590, { size: 32, weight: 600, color: alpha(p.ink, 0.78) });
      });
      T(ctx, env, '自动 27 · 人工 4 · 未机械化 0', W / 2, 770, { size: 40, color: alpha(p.ink, 0.7) });
    } },
    { id: 'gate', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.42 });
      T(ctx, env, '形态门禁：26 项 × 10 目标', W / 2, 280, { size: 56, weight: 700 });
      const shown = Math.min(GATE_N, Math.floor(lt / 2.0 * GATE_N * 1.15));
      for (let i = 0; i < GATE_N; i++) {
        const c = i % 13, r = Math.floor(i / 13);
        const x = 212 + c * 58, y = 380 + r * 76;
        rect(ctx, x, y, 46, 46, { stroke: alpha(p.ink, 0.22), lw: 2 });
        if (i < shown) rect(ctx, x + 6, y + 6, 34, 34, { fill: alpha(p.accent, 0.85) });
      }
      rawText(ctx, `PASS ${String(shown).padStart(2, '0')} / 26`, W / 2, 640, { fonts: MONO, size: 56, weight: 700, color: p.accent });
      T(ctx, env, '260 / 260 PASS · 26 项 × 10 目标', W / 2, 740, { size: 44, weight: 600 });
    } },
    { id: 'codes', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.42 });
      T(ctx, env, '退出码 100 例，全符合', W / 2, 290, { size: 56, weight: 700 });
      const rows = [['usage → 2', '用法错误'], ['missing → 3', '目标缺失'], ['parse → 1', '参数解析失败'], ['live 族 7 例', '运行态判活']];
      rows.forEach(([a, b], i) => {
        const x = 300 + (i % 2) * 760, y = 430 + Math.floor(i / 2) * 180;
        rect(ctx, x, y - 70, 680, 130, { stroke: alpha(p.ink, 0.28), lw: 2 });
        rawText(ctx, a, x + 34, y, { fonts: MONO, size: 44, weight: 600, color: p.accent, align: 'left' });
        T(ctx, env, b, x + 34, y + 42, { size: 30, color: alpha(p.ink, 0.6), align: 'left' });
      });
    } },
    { id: 'semantic', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '退出码载语义 —— 不是 0 / 1 二值。', lt, 1.5, { y: 520, size: 76 });
    } },
    { id: 'honest', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      hero(ctx, env, '门禁全绿只证形态。', lt, 1.5, { y: 450, size: 84 });
      hero(ctx, env, '业务正确性，要在消费点真跑一次。', lt, 1.5, { y: 580, size: 60, color: p.accent });
    } },
  ]);
}

// ── 段 5 · 模板（32–39）──────────────────────────────────────────
function buildB5(env, t0 = 32) {
  const { cfg, W, H } = env, p = cfg.palette;
  const STEPS = ['复制模板', '改 module / 产物名', '替换四段函数', '自检 → 门禁', '建档 → 矩阵登记'];
  return makeSeg(env, t0, 'b5', NAME, [
    { id: 'tpl', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '复制即用的模板。', lt, 1.0, { y: 470, size: 96 });
      rawText(ctx, 'templates/bridgecli · Go 单二进制 · 零依赖', W / 2, 620, { fonts: MONO, size: 34, color: alpha(p.accent, 0.9) });
    } },
    { id: 'build', dt: 1.25, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.5 });
      rawText(ctx, 'go build .', W / 2, 520, { fonts: MONO, size: 150, weight: 700, color: p.ink });
      T(ctx, env, '一条命令，出单二进制', W / 2, 640, { size: 44, color: alpha(p.ink, 0.72) });
    } },
    { id: 'steps', dt: 3.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.4 });
      const cur = Math.min(STEPS.length - 1, Math.floor((lt / 3.0) * STEPS.length));
      STEPS.forEach((s, i) => {
        const y = 300 + i * 128;
        const done = i <= cur;
        dot(ctx, 220, y - 14, i === cur ? 18 : 11, done ? alpha(p.accent, i === cur ? 1 : 0.65) : alpha(p.ink, 0.25));
        rawText(ctx, `0${i + 1}`, 270, y, { fonts: MONO, size: 34, weight: 600, color: alpha(i === cur ? p.accent : p.ink, i === cur ? 1 : 0.4), align: 'left' });
        T(ctx, env, s, 360, y, { size: 54, weight: i === cur ? 700 : 500, align: 'left', color: alpha(p.ink, i === cur ? 0.96 : 0.62) });
      });
      T(ctx, env, '接新对象：五步', W - 140, 250, { size: 32, align: 'right', color: alpha(p.ink, 0.55) });
    } },
    { id: 'ninth', dt: 1.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '第 9 件 azurprocli，已按此路径建档。', lt, 1.75, { y: 510, size: 70 });
      T(ctx, env, '26 / 26 · 门禁通过', W / 2, 640, { size: 42, color: p.accent });
    } },
  ]);
}

// ── 段 6 · 纪律（39–45）──────────────────────────────────────────
function buildB6(env, t0 = 39) {
  const { cfg, W, H } = env, p = cfg.palette;
  const RULES = ['写类命令必须显式 --out', '回执 consumptive=true', '--idem 由调用方去重', '不代起目标 · 不改资产原件'];
  return makeSeg(env, t0, 'b6', NAME, [
    { id: 'intro', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '写面纪律：', lt, 1.0, { y: 520, size: 100, color: p.accent });
    } },
    { id: 'rules', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      RULES.forEach((s, i) => {
        const y = 330 + i * 140;
        rect(ctx, 200, y - 62, W - 400, 100, { stroke: alpha(p.ink, 0.25), lw: 2 });
        T(ctx, env, s, 260, y, { size: 48, weight: 600, align: 'left' });
      });
    } },
    { id: 'no', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      hero(ctx, env, '不代起目标 · 不改资产原件', lt, 1.5, { y: 500, size: 84, color: p.accent });
    } },
    { id: 'whennot', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.42 });
      T(ctx, env, '何时别调：', 200, 300, { size: 48, weight: 700, align: 'left', color: p.accent });
      const xs = ['目标自带 CLI / API / CDP', '一次性探索', '想搞统一入口'];
      xs.forEach((s, i) => T(ctx, env, s, 260, 440 + i * 110, { size: 50, weight: 600, align: 'left', color: alpha(p.ink, 0.82) }));
    } },
  ]);
}

// ── 段 7 · ACS Break（45–50）─────────────────────────────────────
function buildB7(env, t0 = 45) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 'b7', NAME, [
    { id: 'break', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '接 ACS Break。', lt, 1.0, { y: 520, size: 100 });
    } },
    { id: 'ports', dt: 2.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.42 });
      T(ctx, env, 'CLI 四段  →  ACS 四端口', W / 2, 280, { size: 52, weight: 700 });
      const four = ['discover', 'observe', 'act', 'verify'];
      four.forEach((s, i) => {
        const x = 220 + i * 380;
        rect(ctx, x, 360, 340, 120, { stroke: alpha(i === 0 ? p.accent : p.ink, i === 0 ? 0.9 : 0.3), lw: i === 0 ? 4 : 2 });
        rawText(ctx, s, x + 170, 436, { fonts: MONO, size: 44, weight: 600, color: i === 0 ? p.accent : alpha(p.ink, 0.85) });
      });
      T(ctx, env, '已接：koikatu · cgss · blender · starlitseason', W / 2, 600, { size: 42, weight: 600, color: alpha(p.ink, 0.82) });
      T(ctx, env, '一条 Run outcome=ok + 三产物', W / 2, 680, { size: 40, color: alpha(p.ink, 0.62) });
    } },
    { id: 'goal', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '四段齐的 CLI，才接得住 ACS 的 Run。', lt, 1.5, { y: 520, size: 66 });
    } },
  ]);
}

// ── 段 8 · 收（50–54）────────────────────────────────────────────
function buildB8(env, t0 = 50) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 'b8', NAME, [
    { id: 'vision', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '第 10 个不同对象，也能半天接成。', lt, 2.0, { y: 470, size: 80 });
      hero(ctx, env, '判据：门禁全绿。', lt, 2.0, { y: 610, size: 60, color: p.accent });
    } },
    { id: 'end', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.55 });
      hero(ctx, env, 'CLI-bridging', lt, 2.0, { y: 460, size: 170 });
      hero(ctx, env, '黑盒对象 → 四段命令面', lt, 2.0, { y: 600, size: 52, weight: 600, color: alpha(p.ink, 0.85) });
      rawText(ctx, 'discover · observe · act · verify', W / 2, 720, { fonts: MONO, size: 38, color: alpha(p.accent, 0.9) });
    } },
  ]);
}

export function buildCliBridging(env) {
  const shots = [
    ...buildB1(env, 0), ...buildB2(env, 6), ...buildB3(env, 14), ...buildB4(env, 23),
    ...buildB5(env, 32), ...buildB6(env, 39), ...buildB7(env, 45), ...buildB8(env, 50),
  ];
  const total = shots.reduce((m, s) => Math.max(m, s.end), 0);
  return { shots, total };
}
