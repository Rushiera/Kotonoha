// src/scenes/concurrency/index.js — 「并发协议」宣传片（60 s · 10 段 · 30 fps）
// 主角：被拿走的六件机械动作（数猫 / 投递 / 换相 / 收线 / 删猫 / 报警）与它们的判据。
// 事实来源：ccbp:templates/skill package/并发协议.md · ccbp:L3/并发协议/readme.md（2026-11-18 基线）
import { K, makeSeg, hero, T, rect, dot, cat, rawText, MONO, corners } from '../shared.js';

export const SEGMENTS = [
  { id: 'c1', n: 1, name: '48%', start: 0, end: 5 },
  { id: 'c2', n: 2, name: '六件事', start: 5, end: 10 },
  { id: 'c3', n: 3, name: '触发', start: 10, end: 17 },
  { id: 'c4', n: 4, name: '面板', start: 17, end: 24 },
  { id: 'c5', n: 5, name: '一轮', start: 24, end: 33 },
  { id: 'c6', n: 6, name: '三角色', start: 33, end: 40 },
  { id: 'c7', n: 7, name: '判据', start: 40, end: 47 },
  { id: 'c8', n: 8, name: '假信号', start: 47, end: 53 },
  { id: 'c9', n: 9, name: '边界', start: 53, end: 57 },
  { id: 'c10', n: 10, name: '收敛', start: 57, end: 60 },
];

const NAME = '并发协议';
const { clamp, easeOutCubic, alpha, hash1 } = K;

const bg = (ctx, t, env, name, o = {}) => K.pack(name, ctx, t, { W: env.W, H: env.H, cfg: env.cfg }, o);

// ── 段 1 · 48%（0–5）────────────────────────────────────────────
function buildC1(env, t0 = 0) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 'c1', NAME, [
    { id: 'open', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      rawText(ctx, '48%', W / 2, 640, { fonts: MONO, size: 330, weight: 700, color: p.accent });
      T(ctx, env, '一轮并发 · 725 次工具调用 · 2026-10-31 实测', W / 2, 300, { size: 40, weight: 600 });
      T(ctx, env, '其中约 350 次，花在确认已经做完的事上', W / 2, 790, { size: 42 });
    } },
    { id: 'bar', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      const on = easeOutCubic(clamp(lt / 0.45));
      rawText(ctx, '≈ 350 / 725', W / 2, 420, { fonts: MONO, size: 96, weight: 700, color: p.ink });
      rect(ctx, 260, 500, 1400, 48, { stroke: alpha(p.ink, 0.3), lw: 2 });
      rect(ctx, 260, 500, 1400 * 0.48 * on, 48, { fill: alpha(p.accent, 0.85) });
      T(ctx, env, '它们花在哪儿', 260, 610, { size: 36, align: 'left' });
      T(ctx, env, '数猫 · 比 N · 看 idle · 读 context', 260, 680, { size: 44, align: 'left' });
    } },
    { id: 'what', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.55 });
      const items = ['数猫', '比 N', '看 idle', '读 context'];
      for (let i = 0; i < 4; i++) {
        const x = 300 + i * 440;
        rect(ctx, x - 150, 420, 300, 150, { stroke: alpha(i === 0 ? p.accent : p.ink, 0.5), lw: 2 });
        T(ctx, env, items[i], x, 520, { size: 52, weight: 700, color: i === 0 ? p.accent : p.ink });
      }
      T(ctx, env, '—— 省的不是理解任务的成本', W / 2, 720, { size: 42 });
      T(ctx, env, '是这四件事。', W / 2, 790, { size: 42, color: alpha(p.ink, 0.7) });
    } },
    { id: 'recount', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      for (let i = 0; i < 5; i++) cat(ctx, 410 + i * 275, 470, 44, i % 2 ? alpha(p.ink, 0.7) : p.accent);
      rawText(ctx, `recount ×${2 + Math.round(lt * 3)}`, W - 120, 180, { fonts: MONO, size: 36, weight: 600, color: p.accent, align: 'right' });
      T(ctx, env, '数一遍。再数一遍。', W / 2, 680, { size: 70, weight: 700 });
      T(ctx, env, '确认已经做完的事 —— 又确认了一遍', W / 2, 770, { size: 38, color: alpha(p.ink, 0.65) });
    } },
    { id: 'quote', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      hero(ctx, env, '近一半的工具调用，', lt, 1.0, { y: 460, size: 76 });
      hero(ctx, env, '在确认已经做完的事。', lt, 1.0, { y: 590, size: 76, color: p.accent });
      rawText(ctx, '— 病根实测 · 725 次里约 350 次', W / 2, 720, { fonts: MONO, size: 30, color: alpha(p.ink, 0.5) });
    } },
    { id: 'name', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.6 });
      hero(ctx, env, '并发协议', lt, 1.0, { y: 480, size: 160, weight: 700 });
      hero(ctx, env, '把机械动作，从 LLM 手里拿走。', lt, 1.0, { y: 620, size: 46, weight: 600, color: alpha(p.ink, 0.85) });
      rawText(ctx, '127.0.0.1:8767', W / 2, 740, { fonts: MONO, size: 40, weight: 600, color: p.accent });
    } },
  ]);
}

// ── 段 2 · 六件事（5–10）─────────────────────────────────────────
function buildC2(env, t0 = 5) {
  const { cfg, W, H } = env, p = cfg.palette;
  const VERBS = [
    ['数猫', '按 N 与猫名前缀数', 'radar'],
    ['投递', '补猫 + 投一句', 'columns'],
    ['换相', '相位推进 · 门与轮次', 'scanbar'],
    ['收线', 'AC 机检 · produced 判核销', 'ladder'],
    ['删猫', '删之前先归档', 'frame'],
    ['报警', '超阈 · 缺件 · 出声', 'pulse'],
  ];
  const dts = [0.85, 0.85, 0.85, 0.85, 0.8, 0.8];
  return makeSeg(env, t0, 'c2', NAME, VERBS.map(([verb, desc, pk], i) => ({
    id: `v${i + 1}`, dt: dts[i],
    draw(ctx, lt, gt) {
      bg(ctx, gt, env, pk, { d: 0.55 });
      for (let k = 0; k < 6; k++) {
        const x = 150 + k * 272;
        const on = k === i;
        rect(ctx, x, 250, 248, 96, { stroke: alpha(on ? p.accent : p.ink, on ? 0.9 : 0.22), lw: on ? 3 : 2 });
        if (on) rect(ctx, x, 250, 248, 96, { fill: alpha(p.accent, 0.16) });
        rawText(ctx, String(k + 1).padStart(2, '0'), x + 16, 292, { fonts: MONO, size: 28, weight: 600, color: alpha(on ? p.accent : p.ink, on ? 0.95 : 0.35), align: 'left' });
        rawText(ctx, VERBS[k][0], x + 124, 308, { fonts: cfg.fonts.sans, size: 34, weight: on ? 700 : 400, color: alpha(on ? p.ink : p.ink, on ? 0.95 : 0.4) });
      }
      T(ctx, env, verb, W / 2, 700, { size: 180, weight: 700, color: p.accent });
      T(ctx, env, desc, W / 2, 800, { size: 42, weight: 500 });
    },
  })));
}

// ── 段 3 · 触发（10–17）──────────────────────────────────────────
function buildC3(env, t0 = 10) {
  const { cfg, W, H } = env, p = cfg.palette;
  const trig = [
    ['待办 ≥2 条 · 互不依赖', '并发才值得开', '→ 才值得开一路'],
    ['单线 >10 步 · 含未知量', '未知量才需要拆线', '→ 拆成可判的几段'],
    ['要上机 · 跑真实进程', '真进程 = 真实消费点', '→ 上机跑一次才算数'],
  ];
  const items = [];
  items.push({ id: 'intro', dt: 1.0, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'grid', { d: 0.5 });
    hero(ctx, env, '什么时候调它？', lt, 1.0, { y: 520, size: 96 });
  } });
  trig.forEach(([main, sub, hint], i) => items.push({
    id: `trig${i + 1}`, dt: 1.25,
    draw(ctx, lt, gt) {
      bg(ctx, gt, env, ['radar', 'columns', 'scanbar'][i], { d: 0.5 });
      const ck = easeOutCubic(clamp((lt - 0.08) / 0.3));
      rect(ctx, 250, 420, 64, 64, { stroke: alpha(p.accent, 0.9), lw: 3 });
      if (ck > 0.2) {
        ctx.save(); ctx.strokeStyle = p.accent; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(264, 452); ctx.lineTo(282, 472); ctx.lineTo(264 + 40 * ck, 432); ctx.stroke(); ctx.restore();
      }
      T(ctx, env, main, 360, 480, { size: 74, weight: 700, align: 'left' });
      T(ctx, env, sub, 360, 590, { size: 44, align: 'left', color: alpha(p.ink, 0.75) });
      rawText(ctx, hint, 360, 660, { fonts: MONO, size: 30, color: alpha(p.accent, 0.9), align: 'left' });
      rawText(ctx, `0${i + 1} / 03`, W - 120, 180, { fonts: MONO, size: 44, weight: 600, color: alpha(p.accent, 0.8), align: 'right' });
    },
  }));
  items.push({ id: 'any', dt: 0.75, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'grid', { d: 0.45 });
    hero(ctx, env, '三条，任一。', lt, 0.75, { y: 540, size: 100 });
  } });
  items.push({ id: 'anti', dt: 1.5, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'columns', { d: 0.45 });
    T(ctx, env, '别调：', 160, 300, { size: 46, weight: 700, align: 'left', color: p.accent });
    const xs = ['单点小改 <5 步', '没有观测面', '需要人判断方向', 'push 永归人'];
    xs.forEach((s, i) => {
      dot(ctx, 186, 402 + i * 112, 8, alpha(p.accent, 0.9));
      T(ctx, env, s, 230, 418 + i * 112, { size: 52, weight: 600, align: 'left' });
    });
    rawText(ctx, '四条反判据', W - 150, 830, { fonts: MONO, size: 30, color: alpha(p.ink, 0.45), align: 'right' });
  } });
  return makeSeg(env, t0, 'c3', NAME, items);
}

// ── 段 4 · 面板（17–24）──────────────────────────────────────────
function buildC4(env, t0 = 17) {
  const { cfg, W, H } = env, p = cfg.palette;
  const endpoints = [
    '/api/health', '/api/sched', '/api/witness', '/api/entrust',
    '/api/projects', '/api/snapshot', '/api/trends', '/api/tools',
  ];
  const checks = [
    'GET /api/health   → ok:true · rootExists:true',
    'GET /api/sched    → autoRun:true · lastTickAt < 60 s',
    'GET /api/witness  → alive:true · capabilities:11',
  ];
  return makeSeg(env, t0, 'c4', NAME, [
    { id: 'addr', dt: 1.25, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.55 });
      rawText(ctx, '127.0.0.1:8767', W / 2, 520, { fonts: MONO, size: 130, weight: 700, color: p.ink });
      T(ctx, env, '本地调度面板 · 只绑回环', W / 2, 640, { size: 44, color: alpha(p.ink, 0.75) });
      T(ctx, env, '一个 .NET 8 单进程：面板 + 调度器 + 索引器 + 见证者', W / 2, 720, { size: 34, color: alpha(p.ink, 0.55) });
    } },
    { id: 'tabs', dt: 1.25, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.5 });
      const tabs = ['调度', '运行', '项目', '工作'];
      tabs.forEach((s, i) => {
        const x = 190 + i * 400;
        const hot = i === Math.min(3, Math.floor(lt / 0.3));
        rect(ctx, x, 400, 350, 240, { stroke: alpha(hot ? p.accent : p.ink, hot ? 0.95 : 0.3), lw: hot ? 4 : 2 });
        if (hot) rect(ctx, x, 400, 350, 240, { fill: alpha(p.accent, 0.14) });
        T(ctx, env, s, x + 175, 550, { size: 76, weight: 700, color: hot ? p.accent : alpha(p.ink, 0.8) });
      });
      T(ctx, env, '四页签', W / 2, 740, { size: 40, color: alpha(p.ink, 0.6) });
    } },
    { id: 'apis', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.55 });
      T(ctx, env, '接口，就是观测面。', W / 2, 250, { size: 56, weight: 700 });
      endpoints.forEach((s, i) => {
        const c = i % 2, r = Math.floor(i / 2);
        const x = 430 + c * 700, y = 380 + r * 100;
        dot(ctx, x - 22, y - 10, 7, alpha(p.accent, 0.85));
        rawText(ctx, s, x, y, { fonts: MONO, size: 38, weight: 500, color: alpha(p.ink, 0.9), align: 'left' });
      });
    } },
    { id: 'three', dt: 1.25, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.45 });
      T(ctx, env, '三件就位 —— 三条命令', W / 2, 280, { size: 52, weight: 700 });
      checks.forEach((s, i) => {
        const y = 420 + i * 130;
        dot(ctx, 200, y - 14, 14, p.accent);
        rawText(ctx, s, 250, y, { fonts: MONO, size: 36, weight: 500, color: alpha(p.ink, 0.92), align: 'left' });
      });
      T(ctx, env, '取到数才算在', W / 2, 830, { size: 36, color: alpha(p.ink, 0.55) });
    } },
    { id: 'tick', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'pulse', { d: 0.5 });
      hero(ctx, env, '调度器 30 s 一拍', lt, 1.0, { y: 480, size: 90 });
      T(ctx, env, '重启 ≠ 拉起 —— 判据看 lastTickAt 走不走', W / 2, 620, { size: 40, color: alpha(p.ink, 0.75) });
    } },
    { id: 'knobs', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      hero(ctx, env, '开关权归人。', lt, 0.75, { y: 500, size: 100 });
      rawText(ctx, 'debug · global-pause · archive · sched-auto', W / 2, 630, { fonts: MONO, size: 32, color: alpha(p.accent, 0.9) });
    } },
  ]);
}

// ── 段 5 · 一轮（24–33）──────────────────────────────────────────
function buildC5(env, t0 = 24) {
  const { cfg, W, H } = env, p = cfg.palette;
  const STEPS = [
    ['T0', '项目猫写卡', '任务 / 判据 / 写面 / 回执要求'],
    ['T1', '补猫 · 投递', '新猫独立会话 · 独立前文'],
    ['T2', '执行猫干活', '按卡做事 · 写自己的报告'],
    ['T3', '交报告 · 起验证猫', '每线一份回执 · 逐线验证'],
    ['T4', '写汇总位', '结论位只在验证猫手里'],
    ['T5', '判定卡在盘', '判定卡 + 汇总位 = 收线判据'],
    ['T6', '收轮', '核销 todo · CHANGELOG 一行'],
  ];
  const nodeX = (i) => 260 + i * 233;
  const drawLine = (ctx, cur, on) => {
    ctx.save();
    ctx.strokeStyle = alpha(p.ink, 0.25); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(nodeX(0), 330); ctx.lineTo(nodeX(6), 330); ctx.stroke();
    for (let k = 0; k < 7; k++) {
      const done = k <= cur;
      dot(ctx, nodeX(k), 330, k === cur ? 22 : 12, done ? alpha(p.accent, k === cur ? 0.95 : 0.7) : alpha(p.ink, 0.25));
      rawText(ctx, STEPS[k][0], nodeX(k), 390, { fonts: MONO, size: 28, weight: 600, color: alpha(k === cur ? p.accent : p.ink, k === cur ? 1 : 0.45) });
    }
    ctx.restore();
  };
  const dtIntro = 0.75;
  const dtStep = [1.0, 0.75, 0.75, 1.0, 0.75, 1.0, 1.0];
  const items = [];
  items.push({ id: 'intro', dt: dtIntro, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'grid', { d: 0.5 });
    hero(ctx, env, '一轮，怎么走？', lt, dtIntro, { y: 520, size: 96 });
  } });
  STEPS.forEach(([tag, title, desc], i) => items.push({
    id: tag.toLowerCase(), dt: dtStep[i],
    draw(ctx, lt, gt) {
      bg(ctx, gt, env, i % 2 ? 'columns' : 'grid', { d: 0.45 });
      drawLine(ctx, i, 1);
      rawText(ctx, tag, 250, 600, { fonts: MONO, size: 84, weight: 700, color: p.accent, align: 'left' });
      T(ctx, env, title, 420, 590, { size: 76, weight: 700, align: 'left' });
      T(ctx, env, desc, 420, 690, { size: 40, align: 'left', color: alpha(p.ink, 0.72) });
    },
  }));
  items.push({ id: 'split', dt: 1.0, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'grid', { d: 0.45 });
    hero(ctx, env, '验证猫不执行。执行猫不写档案。', lt, 1.0, { y: 480, size: 70 });
    T(ctx, env, '三角色 + 一机械件 —— 各管各的写入面', W / 2, 610, { size: 40, color: alpha(p.ink, 0.68) });
  } });
  items.push({ id: 'close', dt: 1.0, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'eclipse', { d: 0.5 });
    hero(ctx, env, '产物是判据，回执不是。', lt, 1.0, { y: 520, size: 80, color: p.accent });
  } });
  return makeSeg(env, t0, 'c5', NAME, items);
}

// ── 段 6 · 三角色 + 调度器（33–40）────────────────────────────────
function buildC6(env, t0 = 33) {
  const { cfg, W, H } = env, p = cfg.palette;
  const ROLES = [
    ['项目猫', '写卡 · 收轮', '不执行具体任务', 'cat'],
    ['执行猫', '按卡干活 · 写自己的报告', '不写项目档案', 'cat'],
    ['验证猫', '读卡验收 · 写汇总位', '不执行 · 不改卡', 'cat'],
    ['调度器', '补猫 · 投递 · 换相 · 收线', '只做机械动作', 'gear'],
  ];
  const items = [{ id: 'intro', dt: 1.0, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'grid', { d: 0.5 });
    hero(ctx, env, '四个角色。', lt, 1.0, { y: 500, size: 100 });
    T(ctx, env, '一人一面 —— 一个事实，一个写入面', W / 2, 620, { size: 40, color: alpha(p.ink, 0.7) });
  } }];
  ROLES.forEach(([role, duty, neg, glyph], i) => items.push({
    id: `role${i + 1}`, dt: 1.25,
    draw(ctx, lt, gt) {
      bg(ctx, gt, env, ['grid', 'columns', 'scanbar', 'grid'][i], { d: 0.45 });
      rect(ctx, 260, 270, 1400, 470, { stroke: alpha(p.ink, 0.28), lw: 2 });
      corners(ctx, 260, 270, 1660, 740, { color: alpha(p.accent, 0.8), lw: 3, c: 26 });
      if (glyph === 'cat') cat(ctx, 380, 400, 42, alpha(p.accent, 0.95));
      else {
        dot(ctx, 380, 400, 18, alpha(p.accent, 0.95));
        dot(ctx, 380, 400, 8, p.ground);
      }
      T(ctx, env, role, 520, 430, { size: 96, weight: 700, align: 'left' });
      T(ctx, env, duty, 520, 560, { size: 54, weight: 600, align: 'left' });
      T(ctx, env, neg, 520, 660, { size: 44, weight: 600, align: 'left', color: p.accent });
    },
  }));
  items.push({ id: 'close', dt: 1.0, draw(ctx, lt, gt) {
    bg(ctx, gt, env, 'eclipse', { d: 0.5 });
    hero(ctx, env, '一个事实，一个写入面。', lt, 1.0, { y: 520, size: 84 });
  } });
  return makeSeg(env, t0, 'c6', NAME, items);
}

// ── 段 7 · 判据（40–47）──────────────────────────────────────────
function buildC7(env, t0 = 40) {
  const { cfg, W, H } = env, p = cfg.palette;
  const Q = [
    ['产物是判据，回执不是。', 'ok:true 只说明指令被受理', 88],
    ['语义层没验，就等于没验。', '编译 0 错 / 单测全绿 / 端点回 200 —— 只是过程信号', 84],
    ['开关权归人，push 永归人。', '四档自主度最高也只做本地提交', 84],
    ['同一环节三次不通过 → 停手', '汇总四件：已试 / 现状 / 卡点 / 建议', 74],
    ['标不出证据的结论 → 写「未取证」', '不确定不是缺陷，假装确定才是', 70],
    ['加东西前先问——它让哪条判据，从「写了」变成「拦得住」？', '', 54],
  ];
  const dts = [1.4, 1.4, 1.3, 1.0, 0.95, 0.95];
  return makeSeg(env, t0, 'c7', NAME, Q.map(([main, sub, size], i) => ({
    id: `q${i + 1}`, dt: dts[i],
    draw(ctx, lt, gt) {
      bg(ctx, gt, env, i % 2 ? 'columns' : 'grid', { d: 0.45 });
      hero(ctx, env, main, lt, dts[i], { y: sub ? 490 : 540, size, color: i === 2 ? p.accent : p.ink });
      if (sub) T(ctx, env, sub, W / 2, 650, { size: 38, color: alpha(p.ink, 0.7) });
    },
  })));
}

// ── 段 8 · 假信号（47–53）────────────────────────────────────────
function buildC8(env, t0 = 47) {
  const { cfg, W, H } = env, p = cfg.palette;
  const WALL = [
    'ok:true → 只说明指令被受理',
    '状态行「调度器运行中」→ 看 /api/sched',
    'events.jsonl 中文零命中 → \\uXXXX',
    'linesOpen 说 0 线 → 跨轮会抵消',
    'produced=0 但卡里有产出 → 看 fsFaces',
    '骨架文件在盘 → 不等于档案齐了',
    'git-status 干净 → 命令行复核',
    'sync-html 退出 0 → 看 mtime',
    'round-close 回执绿 → 看判定卡',
    '台账有记录 → 猫可能已不在',
    'debug.noDelete 抑制删猫 → 不报错',
    '推送成功 → 看 last.ok',
  ];
  const EX = [
    ['「调度器运行中」状态行', '/api/sched 的 lastTickAt'],
    ['sync-html 退出码 0', '产物 mtime 变没变'],
    ['骨架文件在盘', '不算档案齐了'],
  ];
  return makeSeg(env, t0, 'c8', NAME, [
    { id: 'intro', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '16 条假信号。', lt, 1.0, { y: 470, size: 100 });
      T(ctx, env, '有值，但不算事实。', W / 2, 600, { size: 46, color: alpha(p.ink, 0.75) });
    } },
    { id: 'wall', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.4 });
      const hi = Math.floor(lt * 3) % WALL.length;
      WALL.forEach((s, i) => {
        const c = i % 2, r = Math.floor(i / 2);
        const x = 150 + c * 860, y = 300 + r * 92;
        if (i === hi) rawText(ctx, '▍', x - 34, y, { fonts: MONO, size: 34, color: p.accent, align: 'left' });
        T(ctx, env, s, x, y, { size: 34, weight: i === hi ? 700 : 500, align: 'left', color: alpha(p.ink, i === hi ? 0.95 : 0.72) });
      });
    } },
    { id: 'ex', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      T(ctx, env, '假信号  →  取真值', W / 2, 270, { size: 52, weight: 700 });
      EX.forEach(([a, b], i) => {
        const y = 420 + i * 130;
        T(ctx, env, a, 460, y, { size: 44, align: 'left', color: alpha(p.ink, 0.72) });
        rawText(ctx, '→', 1000, y, { fonts: MONO, size: 44, color: p.accent });
        T(ctx, env, b, 1080, y, { size: 44, weight: 700, align: 'left' });
      });
    } },
    { id: 'each', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      hero(ctx, env, '每一条，都给了取真值。', lt, 0.75, { y: 520, size: 80 });
    } },
    { id: 'ask', dt: 0.75, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '看到数值，先问：这是不是视图？', lt, 0.75, { y: 520, size: 70 });
    } },
  ]);
}

// ── 段 9 · 边界（53–57）──────────────────────────────────────────
function buildC9(env, t0 = 53) {
  const { cfg, W, H } = env, p = cfg.palette;
  const rows = [
    ['不写项目档案', '唯一例外：打开派活卡的缺件骨架'],
    ['不判断内容', '它只数 N 与猫名前缀'],
    ['push 永归人 · 开关权归人', 'agent 不代点授权、不代翻开关'],
    ['它不思考。', '只把机械动作拿走'],
  ];
  return makeSeg(env, t0, 'c9', NAME, rows.map(([main, sub], i) => ({
    id: `b${i + 1}`, dt: 1.0,
    draw(ctx, lt, gt) {
      bg(ctx, gt, env, i % 2 ? 'columns' : 'grid', { d: 0.45 });
      hero(ctx, env, main, lt, 1.0, { y: 490, size: main.length > 10 ? 78 : 104, color: i === 3 ? p.accent : p.ink });
      T(ctx, env, sub, W / 2, 640, { size: 40, color: alpha(p.ink, 0.68) });
    },
  })));
}

// ── 段 10 · 收敛（57–60）─────────────────────────────────────────
function buildC10(env, t0 = 57) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 'c10', NAME, [
    { id: 'name', dt: 1.3, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.55 });
      hero(ctx, env, '并发协议', lt, 1.3, { y: 460, size: 170 });
      hero(ctx, env, '把机械动作，从 LLM 手里拿走。', lt, 1.3, { y: 610, size: 48, weight: 600, color: alpha(p.ink, 0.85) });
    } },
    { id: 'end', dt: 1.7, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.55 });
      hero(ctx, env, '把六件事交给机器。', lt, 1.7, { y: 450, size: 92 });
      hero(ctx, env, '剩下的，是你的事。', lt, 1.7, { y: 580, size: 64, color: p.accent });
      rawText(ctx, '127.0.0.1:8767', W / 2, 720, { fonts: MONO, size: 42, weight: 600, color: alpha(p.ink, 0.6) });
    } },
  ]);
}

export function buildConcurrency(env) {
  const shots = [
    ...buildC1(env, 0), ...buildC2(env, 5), ...buildC3(env, 10), ...buildC4(env, 17),
    ...buildC5(env, 24), ...buildC6(env, 33), ...buildC7(env, 40), ...buildC8(env, 47),
    ...buildC9(env, 53), ...buildC10(env, 57),
  ];
  const total = shots.reduce((m, s) => Math.max(m, s.end), 0);
  return { shots, total };
}
