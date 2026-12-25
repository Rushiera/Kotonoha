// src/scenes/concurrency/index.js — 「并发协议」宣传片 v5（120 s · 5 幕 · 28 镜 · 30 fps）
// v5 = 按科普片标尺重写（先稿后镜）：发生 → 看得见 → 点得动 → 可对账 → 落
// 逐字稿全文与镜头表 → ccbp:Project/Kotonoha/notes/promo-concurrency-narrative.md（≈475 字 / 120 s）
// 视觉件沿用 v4：panelkit.js（8767 真实面板 CSS 原值）+ kit packs；不新画素材
import { K, makeSeg, hero, T, rect, dot, cat, rawText, MONO, corners, wall } from '../shared.js';
import * as D from './data.js';
import * as PK from './panelkit.js';

export const SEGMENTS = [
  { id: 'k1', n: 1, name: '发生', start: 0, end: 22 },
  { id: 'k2', n: 2, name: '看得见', start: 22, end: 48 },
  { id: 'k3', n: 3, name: '点得动', start: 48, end: 72 },
  { id: 'k4', n: 4, name: '可对账', start: 72, end: 96 },
  { id: 'k5', n: 5, name: '落', start: 96, end: 120 },
];

const NAME = '并发协议';
const { clamp, easeOutCubic, alpha } = K;
const P = PK.P;
const S = 4 / 3;   // 1440 CSS px → 1920（1440×810 = 1920×1080）
const bg = (ctx, t, env, name, o = {}) => K.pack(name, ctx, t, { W: env.W, H: env.H, cfg: env.cfg }, o);

// 镜头：在 CSS 像素坐标系里画 1440×810 的虚拟页
function cam(ctx, env, c, fn) {
  ctx.save();
  ctx.fillStyle = P.bg; ctx.fillRect(0, 0, env.W, env.H);
  const s = c.s ?? S;
  ctx.scale(s, s);
  ctx.translate(-(c.x || 0), -(c.y || 0));
  if (c.bar) { PK.browserBar(ctx, '127.0.0.1:8767'); ctx.translate(0, 27); }
  fn();
  ctx.restore();
}

// slide 底
function slide(ctx, env) { ctx.fillStyle = P.bg; ctx.fillRect(0, 0, env.W, env.H); }

// 一页工作页行：挂载应用（.wapps）+ 活实体（.wlive）+ 项目按钮（.wbtn）
function wrow(ctx, x, y, o) {
  let rx = x;
  const pos = {};
  if (o.app) {
    const w = PK.cbarItem(ctx, rx, y, { name: o.app[0], state: o.app[1], tag: o.app[2], compact: true });
    pos.app = [rx, w];
    rx += w + 3;
    ctx.save(); ctx.fillStyle = P.line; ctx.fillRect(rx, y + 4, 1, 16); ctx.restore();
    rx += 5;
  }
  if (o.cat) {
    pos.cat = [];
    for (const c of o.cat) {
      const w = PK.cbarItem(ctx, rx, y, { name: c[0], state: c[1], tag: c[2], compact: true });
      pos.cat.push([rx, w]);
      rx += w + 4;
    }
  }
  const label = '＋ ' + o.pid;
  const bw = PK.mw(ctx, label, 11.5) + 18;
  PK.rr(ctx, rx, y, bw, 22, 5, { fill: o.sel ? P.hovBg : null, stroke: o.sel ? P.accent : P.line, dash: [3, 3] });
  PK.tx(ctx, label, rx + 9, y + 15.5, { size: 11.5, color: o.sel ? P.txt : P.dim });
  pos.btn = [rx, bw];
  return pos;
}

// 三词路标：看得见 · 点得动 · 可对账（active = 0/1/2）
function triWord(ctx, env, active) {
  const { W, H } = env;
  slide(ctx, env);
  const words = ['看得见', '点得动', '可对账'];
  const xs = [W / 2 - 480, W / 2, W / 2 + 480];
  words.forEach((w, i) => {
    const on = i === active;
    PK.tx(ctx, w, xs[i], H / 2 + 10, { size: on ? 124 : 54, weight: 700, color: on ? P.accent : alpha(P.dim, 0.55), align: 'center' });
  });
  for (let i = 0; i < 3; i++) PK.dot(ctx, W / 2 - 34 + i * 34, H - 150, 7, i === active ? P.accent : P.line);
  PK.tx(ctx, '看得见 · 点得动 · 可对账', W / 2, H - 90, { size: 30, color: alpha(P.txt, 0.4), align: 'center' });
}

// ── 幕 1 · 发生（0–22）────────────────────────────────────────────
function buildK1(env, t0 = 0) {
  return makeSeg(env, t0, 'k1', NAME, [
    // 「48 项目 · 26 只猫 · 20 应用」
    { id: 'hook', dt: 4.0, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { bar: true }, () => PK.pageWork(ctx, { t: gt }));
      ctx.save(); ctx.fillStyle = 'rgba(5,7,10,0.64)'; ctx.fillRect(0, 0, env.W, env.H); ctx.restore();
      const nums = [['48', '项目'], ['26', '只猫'], ['20', '应用']];
      const xs = [env.W / 2 - 500, env.W / 2, env.W / 2 + 500];
      nums.forEach(([n, l], i) => {
        const k = easeOutCubic(clamp((lt - i * 0.12) / 0.45));
        PK.tx(ctx, n, xs[i], 520, { size: 190, weight: 700, color: alpha(i === 0 ? P.accent : P.txt, k), align: 'center' });
        PK.tx(ctx, l, xs[i], 600, { size: 44, color: alpha(P.dim, k), align: 'center' });
      });
    } },
    // 「哪只卡了？哪个该先做？—— 没人记得住」
    { id: 'q', dt: 5.0, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { bar: true }, () => PK.pageWork(ctx, { t: gt }));
      ctx.save(); ctx.fillStyle = 'rgba(5,7,10,0.7)'; ctx.fillRect(0, 0, env.W, env.H); ctx.restore();
      const k = easeOutCubic(clamp(lt / 0.5));
      PK.tx(ctx, '哪只卡了？', env.W / 2 - 30, 450, { size: 112, weight: 700, color: alpha(P.txt, k), align: 'right' });
      PK.tx(ctx, '哪个该先做？', env.W / 2 + 30, 450, { size: 112, weight: 700, color: alpha(P.accent, k), align: 'left' });
      PK.tx(ctx, '—— 没人记得住', env.W / 2, 560, { size: 48, color: alpha(P.dim, k), align: 'center' });
      const stalls = D.CATS.filter((c) => c[1] === 'stalled');
      ctx.save();
      ctx.translate(env.W / 2 - 300, 700); ctx.scale(2.4, 2.4);
      let x = 0;
      for (const [nm, st, tg] of stalls) x += PK.cbarItem(ctx, x, 0, { name: nm, state: st, tag: tg }) + 18;
      ctx.restore();
    } },
    // 「每 30 秒重算：0 焦点 · 10 待办 · 33 沉寂 · 5 归档」
    { id: 'recount', dt: 7.5, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { bar: true }, () => PK.pageWork(ctx, { t: gt }));
      ctx.save(); ctx.fillStyle = 'rgba(6,8,12,0.86)'; ctx.fillRect(0, env.H - 190, env.W, 190); ctx.restore();
      const zones = [['焦点', '0'], ['待办', '10'], ['沉寂', '33'], ['归档', '5']];
      const zx = [300, 740, 1180, 1620];
      zones.forEach(([l, n], i) => {
        const on = lt > 0.8 + i * 0.6;
        PK.tx(ctx, n, zx[i], env.H - 86, { size: 112, weight: 700, color: on ? P.accent : alpha(P.dim, 0.4), align: 'center' });
        PK.tx(ctx, l, zx[i], env.H - 30, { size: 34, color: P.dim, align: 'center' });
      });
      PK.tx(ctx, '每 30 秒重算一遍', 60, 96, { size: 36, weight: 700, color: P.txt });
    } },
    // 「并发协议 · 不是后台服务，是一块能点得动的调度屏」
    { id: 'name', dt: 5.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.55 });
      hero(ctx, env, '并发协议', lt, 5.5, { y: 420, size: 172, weight: 700 });
      T(ctx, env, '不是后台服务，是一块能点得动的调度屏', env.W / 2, 560, { size: 46 });
      T(ctx, env, '看得见 · 点得动 · 可对账', env.W / 2, 650, { size: 38, color: env.cfg.palette.accent });
      rawText(ctx, D.PORT, env.W / 2, 770, { fonts: MONO, size: 40, weight: 600, color: env.cfg.palette.accent });
    } },
  ]);
}

// ── 幕 2 · 看得见（22–48）──────────────────────────────────────────
function buildK2(env, t0 = 22) {
  return makeSeg(env, t0, 'k2', NAME, [
    { id: 'see', dt: 1.4, chrome: false, draw(ctx) { triWord(ctx, env, 0); } },
    // 工作页 · 48 张卡 · 7 类
    { id: 'work', dt: 6.0, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { bar: true }, () => PK.pageWork(ctx, { t: gt }));
      ctx.save(); ctx.fillStyle = 'rgba(6,8,12,0.86)'; ctx.fillRect(0, env.H - 84, env.W, 84); ctx.restore();
      PK.tx(ctx, '工作页 · 48 张卡 · 7 类（5 / 6 / 6 / 2 / 13 / 15 / 1）', 40, env.H - 32, { size: 34, weight: 700, color: P.txt });
    } },
    // 一行 = 一个项目：挂载应用 → 活实体 → ＋
    { id: 'row', dt: 6.0, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { x: 0, y: 0, s: 2.2 }, () => {
        const pos = wrow(ctx, 60, 120, {
          app: ['ComfyDock', 'online', ':8971'],
          cat: [['Kotonoha上工-11', 'busy', '85 次调用']],
          pid: 'Kotonoha',
        });
        PK.tx(ctx, '.wapps', 60, 108, { size: 11, color: P.accent });
        PK.tx(ctx, '.wlive', pos.cat[0][0], 108, { size: 11, color: P.accent });
        PK.tx(ctx, '.wbtn', pos.btn[0], 108, { size: 11, color: P.accent });
        PK.tx(ctx, '一行 = 一个项目', 60, 230, { size: 30, weight: 700 });
        PK.tx(ctx, '挂载的应用 → 活的猫 → ＋ 一个加号', 60, 300, { size: 22, color: P.dim });
      });
    } },
    // 运行页 · 20 个应用：在线 8 / 离线 9 / 不可判 3
    { id: 'apps', dt: 8.0, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { bar: true }, () => PK.pageApps(ctx, { t: gt }));
      ctx.save(); ctx.fillStyle = 'rgba(6,8,12,0.86)'; ctx.fillRect(0, env.H - 130, env.W, 130); ctx.restore();
      PK.tx(ctx, '20 应用', 50, env.H - 52, { size: 44, weight: 700, color: P.txt });
      PK.tx(ctx, '在线 8', 380, env.H - 52, { size: 44, weight: 700, color: P.ok });
      PK.tx(ctx, '离线 9', 660, env.H - 52, { size: 44, weight: 700, color: P.dim });
      PK.tx(ctx, '不可判 3', 950, env.H - 52, { size: 44, weight: 700, color: P.warn });
      PK.tx(ctx, '状态现探 · 不靠人填', 1350, env.H - 52, { size: 32, color: P.dim });
    } },
    // 项目页 · 按路线
    { id: 'projA', dt: 2.3, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { x: 0, y: 0, s: 2.2 }, () => {
        PK.btn(ctx, 60, 44, '按路线', { kind: 'on', size: 12, h: 26 });
        PK.pcard(ctx, 60, 100, 460, D.CARD_KOTONOHA);
        PK.tx(ctx, '同一张卡 · 同一批数', 580, 140, { size: 20, weight: 700 });
      });
    } },
    // 项目页 · 一个按钮翻到按 todo
    { id: 'projB', dt: 2.3, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { x: 0, y: 0, s: 2.2 }, () => {
        PK.btn(ctx, 60, 44, '按 todo', { kind: 'on', size: 12, h: 26 });
        PK.pcardTodo(ctx, 60, 100, 460, { ...D.CARD_KOTONOHA, todoRows: D.TODO_ROWS });
        PK.tx(ctx, '一个按钮翻面', 580, 140, { size: 20, weight: 700 });
      });
    } },
  ]);
}

// ── 幕 3 · 点得动（48–72）──────────────────────────────────────────
function buildK3(env, t0 = 48) {
  return makeSeg(env, t0, 'k3', NAME, [
    { id: 'act', dt: 1.4, chrome: false, draw(ctx) { triWord(ctx, env, 1); } },
    // 点项目卡 → 建猫三步
    { id: 'newcat', dt: 7.0, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { x: 0, y: 0, s: 2.2 }, () => {
        const k = easeOutCubic(clamp((lt - 0.4) / 0.7));
        const bx = 60 + 250 * k;
        if (k > 0.02) {
          ctx.save(); ctx.globalAlpha *= Math.min(1, k * 2.2);
          PK.cbarItem(ctx, 60, 120, { name: 'Kotonoha上工-1', state: 'idle', tag: '空闲', compact: true, task: true });
          ctx.restore();
        }
        const label = '＋ Kotonoha';
        const bw = PK.mw(ctx, label, 11.5) + 18;
        const sel = lt < 0.5;
        PK.rr(ctx, bx, 120, bw, 22, 5, { fill: sel ? P.hovBg : null, stroke: sel ? P.accent : P.line, dash: [3, 3] });
        PK.tx(ctx, label, bx + 9, 135.5, { size: 11.5, color: sel ? P.txt : P.dim });
        D.NEWCAT.forEach((s, i) => {
          const on = lt >= 0.3 + i * 0.45;
          const x = 60 + i * 190;
          PK.rr(ctx, x, 200, 170, 30, 6, { fill: on ? P.hovBg : null, stroke: on ? P.accent : P.line });
          PK.tx(ctx, s, x + 85, 220, { size: 14, weight: 600, color: on ? P.accent : P.dim, align: 'center' });
          if (i < 2) PK.tx(ctx, '→', x + 180, 220, { size: 14, color: P.accent });
        });
        PK.tx(ctx, '点项目卡 = 建猫', 60, 285, { size: 22, weight: 700 });
        PK.tx(ctx, '挂前文 → 开新会话 · 猫卡长在按钮左侧', 60, 322, { size: 13, color: P.dim });
      });
    } },
    // 挂载不是启动：胶囊出现在工作页行首
    { id: 'mount', dt: 5.0, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { x: 0, y: 0, s: 2.2 }, () => {
        const k = easeOutCubic(clamp((lt - 0.3) / 0.6));
        const wApp = PK.cbarW(ctx, { name: 'ComfyDock', state: 'online', tag: ':8971', compact: true });
        const bx = 60 + (wApp + 8) * k;
        if (k > 0.02) {
          ctx.save(); ctx.globalAlpha *= k;
          PK.cbarItem(ctx, 60, 120, { name: 'ComfyDock', state: 'online', tag: ':8971', compact: true });
          ctx.restore();
          ctx.save(); ctx.fillStyle = alpha(P.line, k); ctx.fillRect(60 + wApp + 3, 124, 1, 16); ctx.restore();
        }
        const label = '＋ Kotonoha';
        const bw = PK.mw(ctx, label, 11.5) + 18;
        PK.rr(ctx, bx, 120, bw, 22, 5, { fill: null, stroke: P.line, dash: [3, 3] });
        PK.tx(ctx, label, bx + 9, 135.5, { size: 11.5, color: P.dim });
        PK.tx(ctx, '挂载 = 视图归属，不是启动', 60, 220, { size: 22, weight: 700 });
        PK.tx(ctx, '挂上 → 工作页行首出现同一个胶囊', 60, 262, { size: 13, color: P.dim });
      });
    } },
    // 整理卡 → 出方向：决策点 A / B / C
    { id: 'dopt', dt: 3.6, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '整理卡 · 决策点（编号系统重做）', 160, 200, { size: 34, weight: 700 });
      const opts = [
        ['A', '保持 Q-nnn，只补分配与门禁', '治「撞号靠人记」一条', false],
        ['B', '<alias>-<round>', '与卡目录同构 · 三者互推', true],
        ['C', '编号退役，行键 = 卡路径', '唯一自然 · 人读代价大', false],
      ];
      opts.forEach(([k, name, note, rec], i) => {
        const x = 160 + i * 520;
        PK.rr(ctx, x, 270, 480, 260, 8, { fill: rec ? P.hovBg : P.panel, stroke: rec ? P.accent : P.line });
        PK.tx(ctx, k, x + 30, 330, { size: 38, weight: 700, color: rec ? P.accent : P.dim });
        PK.tx(ctx, name, x + 30, 400, { size: rec ? 24 : 22, weight: 700 });
        PK.tx(ctx, note, x + 30, 450, { size: 16, color: P.dim });
        if (rec) PK.tx(ctx, '推荐', x + 450, 330, { size: 20, weight: 700, color: P.accent, align: 'right' });
      });
      PK.tx(ctx, '选项 · 各解决什么 · 推荐', 160, 590, { size: 24, color: P.accent });
      PK.tx(ctx, '读一张整理卡，就能出方向', 160, 670, { size: 28, weight: 600 });
    } },
    // 确认投递 → 拍板写回卡里
    { id: 'dwrite', dt: 4.4, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { x: 0, y: 0, s: 2.0 }, () => {
        PK.tx(ctx, '决策行「确认投递」成功后', 60, 70, { size: 15, color: P.dim });
        PK.logBox(ctx, 60, 96, 680, [
          { t: D.DECIDE_LINE, c: P.accent },
          '',
          { t: 'POST /api/work/verify/decide', c: P.txt },
          { t: '{ pid, title, choice, by, note }', c: P.dim },
        ], { size: 13, lh: 22 });
        PK.tx(ctx, '写在最后一条非空行之后 · 行尾保真', 60, 250, { size: 14, weight: 600 });
        PK.tx(ctx, '一处决策，一处记录', 60, 292, { size: 18, weight: 700, color: P.accent });
      });
    } },
    // AC 机检
    { id: 'ac', dt: 2.6, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.rr(ctx, 160, 220, 1600, 420, 8, { fill: P.panel, stroke: P.line });
      PK.tx(ctx, 'AC 覆盖（Required 可机检）1 / 1 · 缺口 0 条', 200, 300, { size: 30, weight: 700 });
      PK.rr(ctx, 200, 340, 220, 56, 5, { fill: P.hovBg, stroke: P.accent });
      PK.tx(ctx, 'AC 机检', 310, 376, { size: 22, weight: 600, color: P.accent, align: 'center' });
      PK.tx(ctx, 'POST /api/entrust/<pid>/ac-check', 460, 376, { size: 20, color: P.dim });
      PK.tx(ctx, '逐条跑 pass_condition → 退出码 0 = pass', 200, 500, { size: 22 });
      PK.tx(ctx, 'AC 机检过了，才算数', 200, 570, { size: 26, weight: 700, color: P.accent });
    } },
  ]);
}

// ── 幕 4 · 可对账（72–96）──────────────────────────────────────────
function buildK4(env, t0 = 72) {
  return makeSeg(env, t0, 'k4', NAME, [
    { id: 'audit', dt: 1.4, chrome: false, draw(ctx) { triWord(ctx, env, 2); } },
    // 四区推荐序 0 / 10 / 33 / 5
    { id: 'zones', dt: 8.2, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, {}, () => {
        PK.rankBar(ctx, 20, 26, 1400, {});
        const big = [['0', '焦点'], ['10', '待办'], ['33', '沉寂'], ['5', '归档']];
        const bx = [130, 520, 1000, 1340];
        big.forEach(([n, l], i) => {
          PK.tx(ctx, n, bx[i], 430, { size: 88, weight: 700, align: 'center', color: i === 1 ? P.accent : P.txt });
          PK.tx(ctx, l, bx[i], 476, { size: 22, color: P.dim, align: 'center' });
        });
        PK.tx(ctx, '快照 2026-12-22 08:31', 20, 640, { size: 14, color: P.dim });
      });
      PK.tx(ctx, '哪个欠得更急，≠ 今天做哪个', env.W / 2, env.H - 90, { size: 44, weight: 700, color: P.accent, align: 'center' });
    } },
    // 架构图 · 三视图
    { id: 'views', dt: 3.2, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '画架构图 · 三视图', 180, 210, { size: 34, weight: 700 });
      D.ARCH_VIEWS.forEach(([name, desc], i) => {
        const x = 180 + i * 520, y = 300;
        PK.rr(ctx, x, y, 480, 280, 8, { fill: i === 1 ? P.hovBg : P.panel, stroke: i === 1 ? P.accent : P.line });
        PK.tx(ctx, name, x + 240, 420, { size: 44, weight: 700, color: i === 1 ? P.accent : P.txt, align: 'center' });
        PK.tx(ctx, desc, x + 240, 500, { size: 22, color: P.dim, align: 'center' });
      });
      PK.tx(ctx, '每视图一页 · 不混', 180, 650, { size: 24, color: P.dim });
    } },
    // 星图 · 层 × 角色（v0.4）
    { id: 'star', dt: 3.0, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '项目星图 · 按层 · 按角色', 160, 170, { size: 34, weight: 700 });
      D.STAR_BANDS.forEach(([name, n, sub], i) => {
        const y = 220 + i * 180;
        PK.rr(ctx, 160, y, 1600, 150, 8, { fill: i === 2 ? P.hovBg : P.panel, stroke: i === 2 ? P.accent : P.line });
        PK.tx(ctx, name + ' · ' + n + ' 项', 200, y + 88, { size: 34, weight: 700 });
        PK.tx(ctx, sub, 700, y + 88, { size: 22, color: P.dim });
      });
      PK.tx(ctx, '星图 v0.4 · 2026-11-14 · 37 项（旧快照）', 160, 770, { size: 16, color: P.dim });
    } },
    // 见证者 · 11 能力
    { id: 'caps', dt: 2.6, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '见证者 · 11 项判据', 160, 220, { size: 34, weight: 700 });
      D.WITNESS_CAPS.forEach((s, i) => {
        const row = i < 6 ? 0 : 1, col = i < 6 ? i : i - 6;
        const x = row === 0 ? 100 + col * 290 : 245 + col * 290;
        const y = 300 + row * 130;
        const on = i === 7 || i === 8;
        PK.rr(ctx, x, y, 270, 84, 7, { fill: on ? P.hovBg : P.panel, stroke: on ? P.accent : P.line });
        PK.tx(ctx, s, x + 135, y + 52, { size: 26, weight: 600, color: on ? P.accent : P.txt, align: 'center' });
      });
      PK.tx(ctx, '按 GET 现算 · 不落盘 · 不定时器', 160, 620, { size: 22, color: P.dim });
    } },
    // 六档状态
    { id: 'states', dt: 2.8, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { s: 1.5 }, () => {
        const SIX = [
          ['Kotonoha上工-11', 'idle', '空闲', '空闲 · contextCount ≤ 1'],
          ['Kotonoha上工-10', 'news', '有回复', '有回复 · 末条猫说且已收口'],
          ['Kotonoha上工-15', 'busy', '21 次调用', '跑动 · 统一显示「N 次调用」'],
          ['R喵4', 'stalled', '异常', '异常 · 有前文却没在忙也没回复'],
          ['并发协议+整理', 'overdone', '已收工核销', '收工 · 已收工核销 / 有未尽事宜'],
          ['R喵喵', 'off', '未运行', '未运行 · 灰显不可点'],
        ];
        SIX.forEach(([name, state, tag, note], i) => {
          const c = i % 3, r = Math.floor(i / 3);
          const x = 24 + c * 412, y = 24 + r * 220;
          PK.rr(ctx, x, y, 400, 200, 8, { fill: P.panel, stroke: P.line });
          PK.cbarItem(ctx, x + 20, y + 20, { name, state, tag });
          PK.tx(ctx, note, x + 20, y + 96, { size: 13, color: P.dim });
          PK.tx(ctx, 'ct-' + state, x + 20, y + 150, { size: 13, color: P.accent });
        });
        PK.tx(ctx, '六档状态 —— 判据都是算出来的', 24, 500, { size: 20, weight: 600 });
      });
    } },
    // 同一个数，命令行取得到
    { id: 'same', dt: 2.8, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.logBox(ctx, 120, 210, 1680, [
        { t: '$ curl -s http://127.0.0.1:8767/api/projects/order', c: P.accent },
        { t: '"totals": { "projects": 48, "scored": 42, "focus": 0, "todo": 10,', c: P.txt },
        { t: '            "quiet": 33, "archive": 5, "anomalies": 81 }', c: P.txt },
        { t: '→ 面板上四区，同一条数', c: P.ok },
      ], { size: 26, lh: 56 });
      PK.tx(ctx, '同一个数，命令行取得到', 120, 590, { size: 40, weight: 700 });
    } },
  ]);
}

// ── 幕 5 · 落（96–120）────────────────────────────────────────────
function buildK5(env, t0 = 96) {
  return makeSeg(env, t0, 'k5', NAME, [
    // 为什么难
    { id: 'hard', dt: 5.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.45 });
      hero(ctx, env, '一处算错，整屏就是假绿。', lt, 5.5, { y: 470, size: 88 });
      T(ctx, env, '难在：东西每一秒都在变。', env.W / 2, 620, { size: 46 });
    } },
    // 为什么是现在
    { id: 'now', dt: 5.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      const names = D.WORK_GROUPS.flatMap((g) => g[1]);
      names.forEach((n, i) => {
        const c = i % 8, r = Math.floor(i / 8);
        PK.tx(ctx, n, 160 + c * 205, 240 + r * 42, { size: 24, color: alpha(P.dim, 0.8) });
      });
      hero(ctx, env, '四十八个，记不住了。', lt, 5.0, { y: 700, size: 88 });
      T(ctx, env, '项目少的时候，你还记得住。', env.W / 2, 820, { size: 42 });
    } },
    // 留白：今天做哪个，仍归人
    { id: 'blank', dt: 5.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      PK.tx(ctx, '它把最急的摆到你面前：', 200, 300, { size: 42, color: P.dim });
      PK.rr(ctx, 200, 350, 1520, 120, 12, { fill: P.panel, stroke: P.accent });
      PK.tx(ctx, 'Kotonoha', 240, 430, { size: 48, weight: 700 });
      PK.tx(ctx, '40.3', 700, 430, { size: 52, weight: 700, color: P.accent });
      PK.tx(ctx, '近 50 次 12', 940, 430, { size: 36, color: P.dim });
      PK.tx(ctx, '#1', 1660, 430, { size: 44, weight: 700, color: P.accent, align: 'right' });
      hero(ctx, env, '今天做哪个，仍归人。', lt, 5.5, { y: 640, size: 88 });
      T(ctx, env, '排序器不写档案 · 不写队列 · 不起猫', env.W / 2, 780, { size: 42 });
    } },
    // 落点
    { id: 'end', dt: 3.8, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.55 });
      hero(ctx, env, '把机械动作拿走，', lt, 3.8, { y: 450, size: 96 });
      hero(ctx, env, '把方向留给人。', lt, 3.8, { y: 600, size: 96, color: env.cfg.palette.accent });
    } },
    // 下一步：打开 8767（+ 仓库）
    { id: 'cta', dt: 4.2, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      PK.tx(ctx, '127.0.0.1:8767', env.W / 2, 430, { size: 112, weight: 700, color: P.accent, align: 'center' });
      T(ctx, env, '打开，看你的项目排第几', env.W / 2, 540, { size: 46 });
      T(ctx, env, 'github.com/Rushiera/Consensus-Agreement', env.W / 2, 620, { size: 32, color: '#8b95a5' });
      hero(ctx, env, '并发协议', lt, 4.2, { y: 760, size: 84 });
    } },
  ]);
}

export function buildConcurrency(env) {
  const shots = [
    ...buildK1(env, 0), ...buildK2(env, 22), ...buildK3(env, 48),
    ...buildK4(env, 72), ...buildK5(env, 96),
  ];
  const total = shots.reduce((m, s) => Math.max(m, s.end), 0);
  return { shots, total };
}
