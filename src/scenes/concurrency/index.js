// src/scenes/concurrency/index.js — 「并发协议」宣传片 v4（120 s · 12 段 · 30 fps）
// v4 = 按 8767 真实面板（workspace:并发协议/panel/Web/index.html）重画：配色 / 字体 / 字号 / 布局 / 边框
//      全部走 panelkit.js（:root 变量 + 组件 CSS 原值）；narrative 只说面板上的事。
// 母题：面板 —— 面板操作 · 画架构图 · 出方向（纯模拟的真实运行结构 · 读码后画出来）
import { K, makeSeg, hero, T, rect, dot, cat, rawText, MONO, corners, wall } from '../shared.js';
import * as D from './data.js';
import * as PK from './panelkit.js';

export const SEGMENTS = [
  { id: 'k1', n: 1, name: '面板', start: 0, end: 10 },
  { id: 'k2', n: 2, name: '工作页', start: 10, end: 20 },
  { id: 'k3', n: 3, name: '运行页', start: 20, end: 30 },
  { id: 'k4', n: 4, name: '项目页', start: 30, end: 40 },
  { id: 'k5', n: 5, name: '出方向', start: 40, end: 50 },
  { id: 'k6', n: 6, name: '拍板写回', start: 50, end: 60 },
  { id: 'k7', n: 7, name: '推荐序', start: 60, end: 70 },
  { id: 'k8', n: 8, name: '架构图', start: 70, end: 80 },
  { id: 'k9', n: 9, name: '星图', start: 80, end: 90 },
  { id: 'k10', n: 10, name: '见证者', start: 90, end: 100 },
  { id: 'k11', n: 11, name: '实体条', start: 100, end: 110 },
  { id: 'k12', n: 12, name: '收敛', start: 110, end: 120 },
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

// ── 段 1 · 面板（0–10）────────────────────────────────────────────
function buildK1(env, t0 = 0) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 'k1', NAME, [
    { id: 'port', dt: 1.2, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { bar: true }, () => PK.pageWork(ctx, { t: gt }));
      const a = easeOutCubic(clamp(lt / 0.5));
      rect(ctx, 24, H - 100, 560, 62, { fill: alpha('#06080b', 0.86 * a) });
      PK.tx(ctx, '并发协议面板', 46, H - 60, { size: 30, weight: 700, color: alpha(P.txt, a) });
      PK.tx(ctx, '127.0.0.1:8767', 270, H - 60, { size: 30, weight: 600, color: alpha(P.accent, a) });
    } },
    { id: 'four', dt: 1.6, chrome: false, draw(ctx, lt, gt) {
      const tabs = ['work', 'projects', 'sched', 'apps'];
      const idx = Math.min(3, Math.floor(lt / 0.36));
      cam(ctx, env, { x: 120, y: 0, s: 3.0 }, () => {
        PK.header(ctx, { tab: tabs[idx], schedText: PK.schedText(gt) });
        const rows = [
          ['工作', '项目区 · 分类块两列瀑布 · 点卡建猫'],
          ['项目', '索引卡 · 两套卡面（按路线 / 按 todo）'],
          ['调度', '委托单 · 相位 · 开关'],
          ['运行', '应用胶囊 · 挂载 · 健康探活'],
        ];
        rows.forEach(([k, v], i) => {
          const on = i === idx;
          PK.tx(ctx, k, 130, 140 + i * 44, { size: 20, weight: 700, color: on ? P.accent : P.dim });
          PK.tx(ctx, v, 200, 140 + i * 44, { size: 15, color: on ? P.txt : P.dim });
        });
        PK.tx(ctx, '四个页签 · 同一份 state/（同一次取数）', 130, 330, { size: 13, color: P.dim });
      });
    } },
    { id: 'topbar', dt: 1.4, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { x: 880, y: 0, s: 2.4 }, () => {
        PK.header(ctx, { tab: 'projects', schedText: PK.schedText(gt) });
        PK.tx(ctx, '两个开关归人 · 两个状态回显', 920, 122, { size: 19, weight: 600 });
        PK.tx(ctx, '调试模式 / 全局暂缓 —— 点一下就是状态', 920, 152, { size: 13, color: P.dim });
        PK.tx(ctx, '调度器 · 见证者 —— 读的是活值（lastTickAt / alive）', 920, 186, { size: 13, color: P.dim });
        PK.tx(ctx, '重启 ≠ 拉起 —— 判据看 lastTickAt 走不走', 920, 246, { size: 15, weight: 600, color: P.accent });
      });
    } },
    { id: 'ops', dt: 1.5, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '你在面板上做的事', 160, 200, { size: 46, weight: 700 });
      D.OPS.forEach((s, i) => {
        const y = 300 + i * 76;
        const k = easeOutCubic(clamp((lt - i * 0.06) / 0.3));
        PK.tx(ctx, String(i + 1).padStart(2, '0'), 300, y, { size: 30, weight: 700, color: alpha(P.accent, k), align: 'right' });
        PK.tx(ctx, s, 330, y, { size: 38, weight: 600, color: alpha(P.txt, k) });
      });
    } },
    { id: 'say', dt: 1.3, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.45 });
      hero(ctx, env, '不是后台服务。', lt, 1.3, { y: 470, size: 96 });
      T(ctx, env, '窗口就是观测面 —— 每个动作当场给回执', W / 2, 610, { size: 40 });
    } },
    { id: 'tick', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'tickrail', { d: 0.8, r: 760, y: 0.36 });
      hero(ctx, env, '30 秒一拍。', lt, 1.0, { y: 700, size: 96 });
      T(ctx, env, '调度器键：运行中 · Ns', W / 2, 800, { size: 38, color: alpha(p.ink, 0.72) });
    } },
    { id: 'name', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.55 });
      hero(ctx, env, '并发协议', lt, 1.0, { y: 460, size: 150, weight: 700 });
      T(ctx, env, '把机械动作拿走 · 把理解留给人', W / 2, 600, { size: 44 });
      rawText(ctx, D.PORT, W / 2, 720, { fonts: MONO, size: 40, weight: 600, color: p.accent });
    } },
    { id: 'same', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '每个数，命令行取得到同一个。', lt, 1.0, { y: 520, size: 66 });
    } },
  ]);
}

// ── 段 2 · 工作页（10–20）· 项目区 · 点卡建猫 ──────────────────────
function buildK2(env, t0 = 10) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 'k2', NAME, [
    { id: 'intro', dt: 0.9, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '工作页 · 项目区', lt, 0.9, { y: 460, size: 100 });
      T(ctx, env, '两列瀑布 · 分类块占半行', W / 2, 600, { size: 42 });
    } },
    { id: 'blocks', dt: 1.7, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { bar: true }, () => PK.pageWork(ctx, { t: gt }));
    } },
    { id: 'row', dt: 1.4, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { x: 0, y: 0, s: 2.2 }, () => {
        const pos = wrow(ctx, 60, 120, {
          app: ['ComfyDock', 'online', ':8971'],
          cat: [['Kotonoha上工-11', 'busy', '85 次调用']],
          pid: 'Kotonoha',
        });
        PK.tx(ctx, '.wapps', 60, 110, { size: 11, color: P.accent });
        PK.tx(ctx, '.wlive', pos.cat[0][0], 110, { size: 11, color: P.accent });
        PK.tx(ctx, '.wbtn', pos.btn[0], 110, { size: 11, color: P.accent });
        PK.tx(ctx, '一个项目一行：挂载应用 → 活实体 → ＋ 按钮', 60, 230, { size: 17, weight: 600 });
        PK.tx(ctx, '行宽只由内容决定（一行一项目，不铺满）', 60, 262, { size: 13, color: P.dim });
        PK.tx(ctx, '块序 = 主排序：底层 → 工具·通用 → 工具·编辑 → 工具·KK → 工具·取证 → 应用 → 未分类', 60, 310, { size: 12, color: P.dim });
      });
    } },
    { id: 'click', dt: 1.8, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { x: 0, y: 0, s: 2.2 }, () => {
        const k = easeOutCubic(clamp((lt - 0.35) / 0.6));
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
        // 三步
        D.NEWCAT.forEach((s, i) => {
          const on = lt >= 0.25 + i * 0.42;
          const x = 60 + i * 190;
          PK.rr(ctx, x, 200, 170, 30, 6, { fill: on ? P.hovBg : null, stroke: on ? P.accent : P.line });
          PK.tx(ctx, s, x + 85, 220, { size: 14, weight: 600, color: on ? P.accent : P.dim, align: 'center' });
          if (i < 2) PK.tx(ctx, '→', x + 180, 220, { size: 14, color: P.accent });
        });
        PK.tx(ctx, '点项目卡 = 建猫（挂前文 + 开新会话）', 60, 285, { size: 17, weight: 600 });
        PK.tx(ctx, '猫卡长在按钮左侧 · 按钮右移继续可点', 60, 317, { size: 13, color: P.dim });
        PK.tx(ctx, '不投递 · 不自动开页 —— 点猫卡才进对话页', 60, 350, { size: 13, color: P.dim });
      });
    } },
    { id: 'shrink', dt: 1.2, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { x: 0, y: 0, s: 2.2 }, () => {
        const q = easeOutCubic(clamp(lt / 0.9));
        const a = 1 - q;
        if (a > 0.02) {
          ctx.save(); ctx.globalAlpha *= a;
          PK.cbarItem(ctx, 60, 120, { name: 'Kotonoha上工-1', state: 'idle', tag: '空闲', compact: true, task: true });
          ctx.restore();
        }
        const label = '＋ Kotonoha';
        const bw = PK.mw(ctx, label, 11.5) + 18;
        const bx = 60 + 250 * (1 - q);
        PK.rr(ctx, bx, 120, bw, 22, 5, { fill: null, stroke: P.line, dash: [3, 3] });
        PK.tx(ctx, label, bx + 9, 135.5, { size: 11.5, color: P.dim });
        PK.tx(ctx, '猫走了（删猫 / 新会话归档）→ 这一行收缩', 60, 220, { size: 17, weight: 600 });
        PK.tx(ctx, '按钮左移补位 · 行高不变 · 下面的行不动', 60, 252, { size: 13, color: P.dim });
      });
    } },
    { id: 'menu', dt: 1.3, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { x: 0, y: 0, s: 2.0 }, () => {
        const pos = wrow(ctx, 60, 70, { pid: 'Kotonoha', sel: true });
        PK.ctxMenu(ctx, pos.btn[0] + 30, 96, { head: 'Kotonoha · 上工', items: D.UP_MENU, w: 240, hot: 4 });
        PK.tx(ctx, '右键 = 上工挡位 · 项目卡 · 仓库页 · 整理轮', 60, 430, { size: 15, weight: 600 });
        PK.tx(ctx, '（动作与左键同源：点了就做）', 60, 460, { size: 12, color: P.dim });
      });
    } },
    { id: 'say', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '同一只猫，只有一个家。', lt, 1.0, { y: 500, size: 80 });
      T(ctx, env, '工作页实体条剔掉项目区已展示的猫', W / 2, 630, { size: 38 });
    } },
    { id: 'end', dt: 0.7, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '不投递 · 不自动开页。', lt, 0.7, { y: 500, size: 76 });
      T(ctx, env, '点猫卡才进对话页', W / 2, 630, { size: 38 });
    } },
  ]);
}

// ── 段 3 · 运行页（20–30）· 应用胶囊 · 挂载 ───────────────────────
const APP_MENU2 = ['打开页面', '关闭（停止）', '重启', null, '挂载到工作区…（已挂 1）', null, '取消自动启动', '改名', '复制 id', '复制启动路径', '移除登记'];

function buildK3(env, t0 = 20) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 'k3', NAME, [
    { id: 'intro', dt: 0.9, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '运行页 · 应用胶囊', lt, 0.9, { y: 460, size: 96 });
      T(ctx, env, '圆点 + 名称 + 端口 + 状态 + 自动 tag', W / 2, 600, { size: 40 });
    } },
    { id: 'chips', dt: 1.6, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { bar: true }, () => PK.pageApps(ctx, { t: gt }));
    } },
    { id: 'menu', dt: 1.5, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { x: 0, y: 0, s: 2.0 }, () => {
        PK.cbarItem(ctx, 60, 66, { name: 'ComfyDock', state: 'online', tag: ':8971', tag2: '在线' });
        PK.ctxMenu(ctx, 60, 104, { head: 'ComfyDock :8971', items: APP_MENU2, w: 250, hot: 0 });
        PK.tx(ctx, '左键 = 什么都不做', 380, 80, { size: 16, weight: 600 });
        PK.tx(ctx, '右键 = 启停 / 重启 / 挂载 / 自动启动', 380, 110, { size: 14, color: P.dim });
        PK.tx(ctx, '状态只由后端 status 决定（现探 · 不落盘）', 380, 140, { size: 14, color: P.dim });
      });
    } },
    { id: 'pick', dt: 1.5, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, {}, () => {
        ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.fillRect(0, 0, 1440, 810);
        const items = [
          { pid: 'ACS', meta: '底层 · 待办 9' },
          { pid: 'ClashVerge', meta: '工具·通用 · 待办 12' },
          { pid: 'ComfyDock', meta: '工具·编辑 · 待办 61', on: true },
          { pid: 'Kotonoha', meta: '未分类 · 待办 2' },
          { pid: 'Mau', meta: '底层 · 待办 36' },
          { pid: '并发协议', meta: '底层 · 待办 50' },
          { pid: 'CLI-bridging', meta: '工具·取证 · 待办 8' },
        ];
        PK.amCard(ctx, (1440 - 440) / 2, 110, { app: 'ComfyDock', items });
        PK.tx(ctx, '挂载 = 视图归属（不是启动）', 520, 760, { size: 12, color: P.dim, align: 'center' });
      });
    } },
    { id: 'api', dt: 1.2, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { x: 0, y: 40, s: 2.0 }, () => {
        PK.logBox(ctx, 60, 80, 620, [
          { t: 'POST /api/apps/mount', c: P.accent },
          { t: '{ "id": "comfydock", "pid": "ComfyDock", "on": 1 }' },
          { t: '→ { ok: true, projects: ["ComfyDock"] }', c: P.ok },
          '',
          { t: 'state/knobs/app-mounts.json', c: P.dim },
        ], { size: 13, lh: 22 });
        PK.tx(ctx, '读面：GET /api/apps 的 mounts 段', 60, 250, { size: 15, weight: 600 });
        PK.tx(ctx, '挂载是视图归属，不是启动配置', 60, 280, { size: 13, color: P.dim });
      });
    } },
    { id: 'appear', dt: 1.4, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { x: 0, y: 0, s: 2.2 }, () => {
        const k = easeOutCubic(clamp((lt - 0.2) / 0.5));
        // 行首胶囊（appear）+ 按钮右移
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
        PK.tx(ctx, '挂上 → 工作页项目行行首出现同一只胶囊', 60, 220, { size: 17, weight: 600 });
        PK.tx(ctx, '运行页那条不删 · 不建猫', 60, 252, { size: 13, color: P.dim });
        PK.tx(ctx, '空则 :empty 不占位', 60, 284, { size: 13, color: P.dim });
      });
    } },
    { id: 'say', dt: 0.9, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '运行页那条不删、不建猫。', lt, 0.9, { y: 500, size: 66 });
      T(ctx, env, '只为在工作区看见谁在跑', W / 2, 630, { size: 38 });
    } },
    { id: 'end', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.45 });
      hero(ctx, env, '挂载 = 视图归属。', lt, 1.0, { y: 500, size: 72 });
      T(ctx, env, '不启动进程 · 不打开页面 · 不弹窗', W / 2, 630, { size: 38 });
    } },
  ]);
}

// ── 段 4 · 项目页（30–40）· 两套卡面 ───────────────────────────────
function buildK4(env, t0 = 30) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 'k4', NAME, [
    { id: 'intro', dt: 0.9, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '项目页 · 两套卡面', lt, 0.9, { y: 460, size: 96 });
      T(ctx, env, '一个按钮翻面 · 同一批数', W / 2, 600, { size: 42 });
    } },
    { id: 'route', dt: 1.6, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { x: 0, y: 0, s: 2.2 }, () => {
        PK.pcard(ctx, 40, 60, 460, D.CARD_KOTONOHA);
        PK.tx(ctx, '按路线：整理 / 手工 / 路线 / 决策点 / 实测', 520, 120, { size: 15, weight: 600 });
        PK.tx(ctx, '整理卡条目 → 缩进挂出决策点（轨道线）', 540, 152, { size: 13, color: P.dim });
        PK.tx(ctx, '推荐档 = 金底 · 点开编提示词直接投递', 540, 184, { size: 13, color: P.dim });
      });
    } },
    { id: 'btn', dt: 1.4, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { x: 0, y: 0, s: 2.4 }, () => {
        const view = lt > 0.7 ? 'todo' : 'route';
        PK.pfilter(ctx, 60, 60, 1400, view);
        PK.tx(ctx, '单按钮 #pvsegBtn · 文字 = 当前卡面', 60, 150, { size: 17, weight: 600 });
        PK.tx(ctx, '点一下翻到另一面 —— 挡位跨刷新保留', 60, 182, { size: 13, color: P.dim });
        PK.tx(ctx, 'localStorage: concurrency.panel.projView', 60, 220, { size: 12, color: P.dim });
      });
    } },
    { id: 'todo', dt: 1.5, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { x: 0, y: 0, s: 2.2 }, () => {
        const c = { ...D.CARD_KOTONOHA, todoRows: D.TODO_ROWS };
        PK.pcardTodo(ctx, 40, 60, 460, c);
        PK.tx(ctx, '按 todo：todo 条目列表 + 徽标行', 540, 120, { size: 18, weight: 600 });
        PK.tx(ctx, '条目 / 🟡 / 🔵 / 异常 —— 四个数各有出处', 540, 152, { size: 13, color: P.dim });
        PK.tx(ctx, '同一张卡 · 同一份数据', 540, 196, { size: 13, color: P.accent });
      });
    } },
    { id: 'ovtodo', dt: 1.5, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, {}, () => {
        PK.rr(ctx, 60, 70, 1320, 700, 6, { fill: '#1e1e1e', stroke: P.line });
        PK.tx(ctx, '猫对话页 · Kotonoha上工-11 · 端口 8102', 96, 106, { size: 13, color: P.dim });
        PK.rr(ctx, 320, 160, 800, 400, 8, { fill: P.panel, stroke: P.accent });
        PK.tx(ctx, 'todo.md · 22 行 · 2.4 KB · mtime 18:02', 344, 196, { size: 11, color: P.dim });
        const lines = [
          '# Kotonoha — 待办', '',
          '| # | 事项 | 判据 |',
          '| 1 | 宣传片 v2.3（v2.54）她过稿 | she 过稿 |',
          '| 2 | 三支项目宣传片 她过稿 | she 过稿 |',
          '', '## 已核销（裁掉单列）',
          '| 5 | 两仓 push | 新 commit 短哈希 |',
        ];
        lines.forEach((s, i) => PK.tx(ctx, s, 344, 240 + i * 32, { size: 14, color: i === 6 ? P.dim : P.txt }));
        PK.tx(ctx, '纯视图 · 不进前文 · 会话一开始（contextCount ≥ 2）即隐藏', 640, 640, { size: 13, color: P.dim, align: 'center' });
      });
    } },
    { id: 'class', dt: 1.3, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '整理卡三类', 160, 230, { size: 46, weight: 700 });
      const cls = [
        ['待拍板', 'question', P.warn, P.warnBd, P.warnBg],
        ['开工', 'work', P.accent, P.accBd, P.hovBg],
        ['报告 · N 段（只读）', 'report', P.dim, P.line, P.panel2],
      ];
      cls.forEach(([label, code, c, bd, bgc], i) => {
        const x = 160 + i * 520;
        PK.rr(ctx, x, 330, 460, 120, 8, { fill: bgc, stroke: bd });
        PK.tx(ctx, label, x + 230, 392, { size: 30, weight: 700, color: c, align: 'center' });
        PK.tx(ctx, '决定', x + 230, 430, { size: 16, color: P.dim, align: 'center' });
      });
      PK.tx(ctx, '首行 / 段标题 → 条目切分（≥2 个起点才切）', 160, 560, { size: 26, color: P.txt });
      PK.tx(ctx, '报告卡 0 条目 · 只读「报告 · N 段」', 160, 610, { size: 20, color: P.dim });
    } },
    { id: 'say', dt: 0.9, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '一个按钮翻面。', lt, 0.9, { y: 480, size: 90 });
      T(ctx, env, '按路线 / 按 todo —— 同一批数', W / 2, 620, { size: 40 });
    } },
    { id: 'end', dt: 0.9, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      hero(ctx, env, '卡面是视图，数据只有一套。', lt, 0.9, { y: 520, size: 62 });
    } },
  ]);
}

// ── 段 5 · 出方向（40–50）· 整理卡 ───────────────────────────────
function buildK5(env, t0 = 40) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 'k5', NAME, [
    { id: 'intro', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '出方向 · 整理卡', lt, 1.0, { y: 460, size: 96 });
      T(ctx, env, '#可直接开工 · #遗留项有疑问', W / 2, 600, { size: 40, color: alpha(p.ink, 0.72) });
    } },
    { id: 'head', dt: 1.1, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '#可直接开工', 180, 420, { size: 66, weight: 700, color: P.accent });
      PK.tx(ctx, '整理猫写的卡 —— 首行二选一', 180, 510, { size: 32, color: P.txt });
      PK.tx(ctx, '一条决定 = 一处记录', 180, 566, { size: 26, color: P.dim });
    } },
    { id: 'items', dt: 1.8, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '方向条目，写四件事', 180, 200, { size: 40, weight: 700 });
      D.DIRECTIONS.forEach((s, i) => {
        const y = 300 + i * 110;
        PK.tx(ctx, '0' + (i + 1), 280, y, { size: 28, weight: 700, color: P.accent, align: 'right' });
        PK.tx(ctx, s, 310, y, { size: i === 3 ? 30 : 36, weight: 600 });
      });
    } },
    { id: 'decision', dt: 1.8, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '决策点 · 编号系统重做', 180, 210, { size: 40, weight: 700 });
      const opts = [
        ['A', '保持 Q-nnn，只补分配与门禁', '治「撞号靠人记」一条', false],
        ['B', '<alias>-<round>', '与卡目录同构 · 三者互推', true],
        ['C', '编号退役，行键 = 卡路径', '唯一自然 · 人读代价大', false],
      ];
      opts.forEach(([k, name, note, rec], i) => {
        const x = 160 + i * 520;
        PK.rr(ctx, x, 280, 480, 260, 8, { fill: rec ? P.hovBg : P.panel, stroke: rec ? P.accent : P.line });
        PK.tx(ctx, k, x + 30, 340, { size: 38, weight: 700, color: rec ? P.accent : P.dim });
        PK.tx(ctx, name, x + 30, 410, { size: rec ? 24 : 22, weight: 700 });
        PK.tx(ctx, note, x + 30, 460, { size: 16, color: P.dim });
        if (rec) PK.tx(ctx, '推荐', x + 450, 340, { size: 20, weight: 700, color: P.accent, align: 'right' });
      });
      PK.tx(ctx, '选项 · 各解决什么 · 推荐', 160, 620, { size: 26, color: P.accent });
    } },
    { id: 'q', dt: 1.2, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '# 遗留项有疑问', 180, 400, { size: 58, weight: 700, color: P.accent });
      PK.tx(ctx, '逐条列哪条卡在哪 —— 可复跑才算写清', 180, 490, { size: 30 });
      PK.tx(ctx, '不清楚就写疑问卡 · 不猜', 180, 550, { size: 24, color: P.dim });
    } },
    { id: 'parse', dt: 1.4, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '段标题优先 · 解析成条目态', 180, 210, { size: 40, weight: 700 });
      const rows = [
        ['待拍板 / 疑问 / 需拍板 / 需人定', '疑问（question）', P.warn],
        ['可直接开工 / 可开工 / 路线', '开工（work）', P.accent],
        ['其余', '报告段 · 只读（report）', P.dim],
      ];
      rows.forEach(([a, b, c], i) => {
        const y = 330 + i * 100;
        PK.tx(ctx, a, 200, y, { size: 24, color: P.txt });
        PK.tx(ctx, '→', 760, y, { size: 24, color: P.accent });
        PK.tx(ctx, b, 800, y, { size: 24, weight: 700, color: c });
      });
      PK.tx(ctx, '条目：**Qn · / **Wn · / N. ** —— ≥2 个起点才切', 180, 700, { size: 18, color: P.dim });
    } },
    { id: 'say', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '方向写进卡里 —— 一处决策，一处记录。', lt, 1.0, { y: 520, size: 56 });
    } },
    { id: 'end', dt: 0.7, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      hero(ctx, env, '整理卡落 CatTemp，归档进 history/verify。', lt, 0.7, { y: 520, size: 42 });
    } },
  ]);
}

// ── 段 6 · 拍板写回（50–60）──────────────────────────────────────
function buildK6(env, t0 = 50) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 'k6', NAME, [
    { id: 'intro', dt: 0.9, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '拍板 · 写回卡里', lt, 0.9, { y: 480, size: 90 });
    } },
    { id: 'decide', dt: 1.8, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { x: 0, y: 0, s: 2.0 }, () => {
        PK.tx(ctx, '决策行「确认投递」成功后', 60, 80, { size: 15, color: P.dim });
        PK.logBox(ctx, 60, 100, 620, [
          { t: D.DECIDE_LINE, c: P.accent },
          '',
          { t: 'POST /api/work/verify/decide', c: P.txt },
          { t: '{ pid, title, choice, by, note }', c: P.dim },
        ], { size: 13, lh: 22 });
        PK.tx(ctx, '写在最后一条非空行之后 · 行尾保真', 60, 245, { size: 14, weight: 600 });
        PK.tx(ctx, '授权单零写 —— 卡是决策记录的唯一家', 60, 275, { size: 13, color: P.dim });
      });
    } },
    { id: 'modes', dt: 1.4, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '模式 = 前文挂载档位', 180, 250, { size: 40, weight: 700 });
      D.VERIFY_MODES.forEach((s, i) => {
        const on = i === 1, x = 180 + i * 380;
        PK.rr(ctx, x, 320, 340, 100, 0, { fill: '#1f1f1f', stroke: on ? '#dcdcaa' : '#2a2a2a' });
        PK.tx(ctx, s, x + 170, 380, { size: 30, weight: 600, color: on ? '#dcdcaa' : '#9a9a9a', align: 'center' });
      });
      PK.tx(ctx, '普通 = L3 仅 readme · 专家 = L3 整目录 · 精通 = + skill package', 180, 480, { size: 20, color: P.dim });
      PK.tx(ctx, '只服务整理轮 · 默认专家', 180, 550, { size: 22 });
    } },
    { id: 'effort', dt: 1.4, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '挡位 · 模板', 180, 230, { size: 40, weight: 700 });
      D.EFFORT.forEach((s, i) => {
        const on = i === 1, x = 180 + i * 240;
        PK.rr(ctx, x, 300, 200, 80, 0, { fill: '#1f1f1f', stroke: on ? '#dcdcaa' : '#2a2a2a' });
        PK.tx(ctx, s, x + 100, 350, { size: 26, weight: 600, color: on ? '#dcdcaa' : '#9a9a9a', align: 'center' });
      });
      PK.tx(ctx, '模板', 980, 350, { size: 22, weight: 600 });
      [1, 2].forEach((n, i) => {
        const on = i === 0, x = 1080 + i * 110;
        PK.rr(ctx, x, 300, 90, 80, 0, { fill: '#1f1f1f', stroke: on ? '#dcdcaa' : '#2a2a2a' });
        PK.tx(ctx, String(n), x + 45, 350, { size: 26, weight: 600, color: on ? '#dcdcaa' : '#9a9a9a', align: 'center' });
      });
      PK.tx(ctx, '挡位只影响这一只猫', 180, 470, { size: 22 });
      PK.tx(ctx, '模板多套 · state/flow/prompts.json · 保存即生效', 180, 520, { size: 18, color: P.dim });
    } },
    { id: 'gate', dt: 1.3, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.rr(ctx, 160, 220, 1600, 420, 8, { fill: P.panel, stroke: P.accent });
      PK.tx(ctx, '⚠ 门待确认 GATE1 · 方案', 200, 300, { size: 30, weight: 700, color: P.warn });
      PK.rr(ctx, 200, 340, 220, 56, 5, { fill: P.hovBg, stroke: P.accent });
      PK.tx(ctx, '确认拆线', 310, 376, { size: 22, weight: 600, color: P.accent, align: 'center' });
      PK.tx(ctx, 'POST /api/entrust/<pid>/gate-confirm', 460, 376, { size: 20, color: P.dim });
      PK.tx(ctx, '确认 → 写 gate-confirmed → 相位回 idle → 下一拍开轮', 200, 500, { size: 22 });
    } },
    { id: 'ac', dt: 1.3, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.rr(ctx, 160, 220, 1600, 420, 8, { fill: P.panel, stroke: P.line });
      PK.tx(ctx, 'AC 覆盖（Required 可机检）1 / 1 · 缺口 0 条', 200, 300, { size: 30, weight: 700 });
      PK.rr(ctx, 200, 340, 220, 56, 5, { fill: P.hovBg, stroke: P.accent });
      PK.tx(ctx, 'AC 机检', 310, 376, { size: 22, weight: 600, color: P.accent, align: 'center' });
      PK.tx(ctx, 'POST /api/entrust/<pid>/ac-check', 460, 376, { size: 20, color: P.dim });
      PK.tx(ctx, '逐条跑 pass_condition → 退出码 0 = pass', 200, 500, { size: 22 });
      PK.tx(ctx, '有条件的 AC 只认机检', 200, 545, { size: 18, color: P.dim });
    } },
    { id: 'say', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '拍板留在卡里，去向在回执里。', lt, 1.0, { y: 500, size: 60 });
      T(ctx, env, '卡是决策记录的唯一家', W / 2, 630, { size: 36, color: alpha(p.ink, 0.65) });
    } },
    { id: 'end', dt: 0.9, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      hero(ctx, env, '投递台账留痕。', lt, 0.9, { y: 480, size: 64 });
      T(ctx, env, 'live.runState = cat.gone → 不展示', W / 2, 620, { size: 34, color: alpha(p.ink, 0.65) });
    } },
  ]);
}

// ── 段 7 · 推荐序（60–70）· 四区 + 热度 ───────────────────────────
function buildK7(env, t0 = 60) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 'k7', NAME, [
    { id: 'intro', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '四区推荐序', lt, 1.0, { y: 460, size: 96 });
      T(ctx, env, '把「先做哪个」折算成可核对的客观事实', W / 2, 600, { size: 40 });
    } },
    { id: 'zones', dt: 1.8, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, {}, () => {
        PK.rankBar(ctx, 20, 30, 1400, {});
        const rows = [
          ['焦点', '正在开发 / 显式 pin —— 不参与竞争排序'],
          ['待办 · 推荐序', '有欠活 且 7 天内有动静 —— 先做哪个看它'],
          ['沉寂', '7 天未动（含仍欠着活的）'],
          ['归档', '人工收口 —— 不参与推荐序计算'],
        ];
        rows.forEach(([k, v], i) => {
          const x = 20 + (i % 2) * 700, y = 300 + Math.floor(i / 2) * 60;
          PK.tx(ctx, k, x, y, { size: 15, weight: 700, color: P.accent });
          PK.tx(ctx, v, x + 130, y, { size: 13, color: P.txt });
        });
        PK.tx(ctx, '四区 · 焦点 0 / 待办 10 / 沉寂 33 / 归档 5 · 2026-12-22 08:31', 20, 440, { size: 13, color: P.dim });
      });
      PK.tx(ctx, '四区 · 比例 2 : 6 : 1 : 1', 40, 990, { size: 26, weight: 600, color: P.txt });
    } },
    { id: 'def', dt: 1.5, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '四区收谁', 180, 220, { size: 40, weight: 700 });
      const rows = [
        ['焦点', '正在开发 / 显式 pin —— 不进待办比较'],
        ['待办', '有欠活 且 3 天内动过（或近期提交 / 已委托）'],
        ['沉寂', '其余（含久未动仍欠活）· 带欠活分'],
        ['归档', '人工拖放 —— 不参与推荐序计算'],
      ];
      rows.forEach(([k, v], i) => {
        const y = 330 + i * 110;
        PK.tx(ctx, k, 200, y, { size: 30, weight: 700, color: i === 1 ? P.accent : P.txt });
        PK.tx(ctx, v, 380, y, { size: 24, color: i === 1 ? P.txt : P.dim });
      });
    } },
    { id: 'heat', dt: 1.8, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '一条的读法 · Kotonoha', 180, 220, { size: 40, weight: 700 });
      const cells = [['热度', '40.3'], ['近 50 次', '12'], ['近 7 天提交', '63'], ['档位', '可派']];
      cells.forEach(([k, v], i) => {
        const x = 160 + i * 390;
        PK.rr(ctx, x, 280, 350, 130, 7, { fill: P.panel, stroke: P.line });
        PK.tx(ctx, k, x + 24, 330, { size: 18, color: P.dim });
        PK.tx(ctx, v, x + 24, 386, { size: 34, weight: 700, color: i === 0 ? P.accent : P.txt });
      });
      PK.rr(ctx, 160, 470, 1560, 16, 2.5, { fill: '#242424' });
      PK.rr(ctx, 160, 470, 1560 * (40.3 / 50), 16, 2.5, { fill: P.accent });
      PK.tx(ctx, '热度条 = 本项 heat / 本区最高 heat', 160, 540, { size: 22 });
      PK.tx(ctx, '悬停：档位 / 八分项 / 最近变更 / 推进次数', 160, 580, { size: 18, color: P.dim });
    } },
    { id: 'keys', dt: 1.6, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '四区用四套键', 180, 220, { size: 40, weight: 700 });
      const rows = [
        '区内序 = 本区热度降序',
        '同热度 → 处置档 → 综合分 → pid',
        '每一分拆 reasons[] 回指原文',
        '归档项不进任何推荐序计算',
      ];
      rows.forEach((s, i) => {
        const y = 340 + i * 100;
        PK.tx(ctx, String(i + 1).padStart(2, '0'), 340, y, { size: 28, weight: 700, color: P.accent, align: 'right' });
        PK.tx(ctx, s, 380, y, { size: 32, weight: 600 });
      });
    } },
    { id: 'say', dt: 1.2, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '它回答「哪个欠得更急」，不回答「今天做哪个」。', lt, 1.2, { y: 510, size: 54 });
    } },
    { id: 'end', dt: 1.1, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      hero(ctx, env, '派不派，仍归人。', lt, 1.1, { y: 470, size: 66, color: p.accent });
      T(ctx, env, '排序器不写档案 · 不写队列 · 不起猫', W / 2, 620, { size: 34, color: alpha(p.ink, 0.65) });
    } },
  ]);
}

// ── 段 8 · 架构图（70–80）· 三视图 ────────────────────────────────
function buildK8(env, t0 = 70) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 'k8', NAME, [
    { id: 'intro', dt: 0.9, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '画架构图 · 三视图', lt, 0.9, { y: 460, size: 92 });
      T(ctx, env, '一个项目一份 · history/arch/<pid>.js', W / 2, 600, { size: 38, color: alpha(p.ink, 0.7) });
    } },
    { id: 'three', dt: 1.4, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      D.ARCH_VIEWS.forEach(([name, desc], i) => {
        const x = 180 + i * 520, y = 300;
        PK.rr(ctx, x, y, 480, 280, 8, { fill: i === 1 ? P.hovBg : P.panel, stroke: i === 1 ? P.accent : P.line });
        PK.tx(ctx, name, x + 240, 420, { size: 44, weight: 700, color: i === 1 ? P.accent : P.txt, align: 'center' });
        PK.tx(ctx, desc, x + 240, 500, { size: 22, color: P.dim, align: 'center' });
      });
      PK.tx(ctx, '每视图一页 · 不混', 180, 650, { size: 26 });
    } },
    { id: 'tree', dt: 1.7, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '画出来：一棵结构树', 160, 200, { size: 40, weight: 700 });
      PK.rr(ctx, 760, 250, 400, 68, 7, { fill: P.hovBg, stroke: P.accent });
      PK.tx(ctx, '并发协议', 960, 292, { size: 28, weight: 700, color: P.accent, align: 'center' });
      const cols = [360, 740, 1140, 1540];
      const names = ['面板', '调度器', '索引器', '见证者'];
      const leaves = [
        ['四页签 · 项目区', '整理卡 · 拍板'],
        ['委托单 · 相位', '收线 · 删猫'],
        ['索引卡 · 排序', '缺件骨架'],
        ['11 能力', '站点 · 对账'],
      ];
      ctx.save(); ctx.strokeStyle = P.line; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(960, 318); ctx.lineTo(960, 356); ctx.moveTo(cols[0], 356); ctx.lineTo(cols[3], 356);
      for (const cx of cols) { ctx.moveTo(cx, 356); ctx.lineTo(cx, 396); }
      ctx.stroke(); ctx.restore();
      cols.forEach((cx, i) => {
        PK.rr(ctx, cx - 150, 396, 300, 60, 7, { fill: P.panel, stroke: P.line });
        PK.tx(ctx, names[i], cx, 433, { size: 26, weight: 700, align: 'center' });
        leaves[i].forEach((s, k) => PK.tx(ctx, s, cx, 510 + k * 40, { size: 18, color: P.dim, align: 'center' }));
      });
      PK.tx(ctx, '节点 = 一个能独立失败的单元', 160, 700, { size: 24 });
    } },
    { id: 'gap', dt: 1.3, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '缺口页 —— 与 todo.md 一条一格', 180, 200, { size: 40, weight: 700 });
      D.GAP_ITEMS.forEach((s, i) => {
        const y = 300 + i * 76;
        PK.rr(ctx, 200, y - 22, 24, 24, 4, { fill: null, stroke: P.dim });
        PK.tx(ctx, s, 250, y, { size: 26 });
      });
      PK.tx(ctx, '核销即删格 · check.mjs <pid> --gen --write', 180, 760, { size: 20, color: P.dim });
    } },
    { id: 'evolve', dt: 1.3, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '演进：版本时间轴', 180, 200, { size: 40, weight: 700 });
      const y = 480;
      ctx.save(); ctx.strokeStyle = P.line; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(200, y); ctx.lineTo(1720, y); ctx.stroke(); ctx.restore();
      const phases = ['架构落地', '数据链', '整理轮', '结构层', '现在'];
      D.EVOLVE_NODES.forEach((v, i) => {
        const x = 280 + i * 340;
        PK.dot(ctx, x, y, 8, P.accent);
        PK.tx(ctx, v, x, y + 56, { size: 24, weight: 600, color: P.txt, align: 'center' });
        PK.tx(ctx, phases[i], x, y - 34, { size: 20, color: P.dim, align: 'center' });
      });
      PK.tx(ctx, '版本 × 结构事件 + 结构快照', 180, 660, { size: 24 });
    } },
    { id: 'check', dt: 1.4, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.logBox(ctx, 160, 200, 1600, [
        { t: '$ node witness/archkit/tools/check.mjs <pid>', c: P.accent },
        { t: 'PASS', c: P.ok },
        ...D.ARCH_CHECKS.map((s) => ({ t: '  ok  ' + s, c: P.txt })),
      ], { size: 22, lh: 44 });
      PK.tx(ctx, '重跑应幂等 · --gen 只补机械层', 160, 700, { size: 20, color: P.dim });
    } },
    { id: 'say', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '每张图，都能对账。', lt, 1.0, { y: 520, size: 80 });
    } },
    { id: 'end', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      hero(ctx, env, '状态只有一条判据 —— 在真实链路跑过。', lt, 1.0, { y: 520, size: 46 });
    } },
  ]);
}

// ── 段 9 · 星图（80–90）· 层 × 角色 ──────────────────────────────
function buildK9(env, t0 = 80) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 'k9', NAME, [
    { id: 'intro', dt: 0.9, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '项目星图 · 层 × 角色', lt, 0.9, { y: 460, size: 88 });
      T(ctx, env, '37 个项目 · 两层定义（2026-11-14 · v0.4）', W / 2, 600, { size: 38, color: alpha(p.ink, 0.7) });
    } },
    { id: 'bands', dt: 1.5, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      D.STAR_BANDS.forEach(([name, n, sub], i) => {
        const y = 220 + i * 180;
        PK.rr(ctx, 160, y, 1600, 150, 8, { fill: i === 2 ? P.hovBg : P.panel, stroke: i === 2 ? P.accent : P.line });
        PK.tx(ctx, name + ' · ' + n + ' 项', 200, y + 88, { size: 34, weight: 700 });
        PK.tx(ctx, sub, 700, y + 88, { size: 22, color: P.dim });
      });
      PK.tx(ctx, '分层的判据：换掉它，上层是重写还是改适配', 160, 760, { size: 22 });
    } },
    { id: 'cards', dt: 1.7, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      D.STAR_CARDS.forEach(([label, status, tag], i) => {
        const c = i % 3, r = Math.floor(i / 3);
        const x = 100 + c * 570, y = 180 + r * 250, w = 540, h = 220;
        PK.rr(ctx, x, y, w, h, 8, { fill: P.panel, stroke: P.line });
        PK.tx(ctx, label, x + 24, y + 64, { size: 24, weight: 700 });
        PK.tx(ctx, 'status: ' + status + ' · 角色 ' + tag, x + 24, y + 120, { size: 18, color: P.dim });
        PK.dot(ctx, x + w - 30, y + 46, 8, status === 'done' ? P.ok : status === 'partial' ? P.warn : P.idle);
      });
      PK.tx(ctx, 'done / partial / plan · 归档卡淡灰斜纹', 100, 760, { size: 20, color: P.dim });
    } },
    { id: 'roles', dt: 1.4, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '角色 —— 同角色同色', 160, 200, { size: 40, weight: 700 });
      D.STAR_ROLES.forEach((s, i) => {
        const row = i < 5 ? 0 : 1, col = i < 5 ? i : i - 5;
        const x = row === 0 ? 120 + col * 340 : 290 + col * 340;
        const y = 300 + row * 130;
        PK.rr(ctx, x, y, 300, 84, 7, { fill: i === 0 ? P.hovBg : P.panel, stroke: i === 0 ? P.accent : P.line });
        PK.tx(ctx, s, x + 150, y + 52, { size: 26, weight: 600, color: i === 0 ? P.accent : P.txt, align: 'center' });
      });
      PK.tx(ctx, '一张卡可叠多个角色 · 主标签在左上', 160, 620, { size: 22 });
      PK.tx(ctx, '层定位置 · 角色定职能 —— 两个轴', 160, 660, { size: 20, color: P.dim });
    } },
    { id: 'mapcheck', dt: 1.3, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.logBox(ctx, 160, 220, 1600, [
        { t: '$ node witness/tools/check-map.mjs', c: P.accent },
        { t: 'PASS 42 / 42 · 漏画 0 · 僵尸 0', c: P.ok },
        { t: '结构 / 布局 / 证据 / 集合 / 计数 —— 五面脚本判', c: P.txt },
        { t: '层位 / 角色 / status 人工判', c: P.dim },
      ], { size: 24, lh: 48 });
    } },
    { id: 'say', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '先知道有什么活，再决定派谁干。', lt, 1.0, { y: 520, size: 66 });
    } },
    { id: 'l3', dt: 1.2, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.logBox(ctx, 160, 280, 1600, [
        { t: '$ node witness/tools/check-l3.mjs --all', c: P.accent },
        { t: 'PASS · FAIL 0 · WARN 0', c: P.ok },
        { t: 'L3 对账 —— 域索引 / 节号 / 路径 / 基线', c: P.txt },
      ], { size: 24, lh: 48 });
      PK.tx(ctx, '归本项目承接', 160, 640, { size: 20, color: P.dim });
    } },
    { id: 'end', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '画图一律「上工并发协议」。', lt, 1.0, { y: 470, size: 64 });
      T(ctx, env, '不散进各项目档案 · 数据集落 history/arch/<pid>.js', W / 2, 630, { size: 34, color: alpha(p.ink, 0.68) });
    } },
  ]);
}

// ── 段 10 · 见证者（90–100）· 11 能力 ────────────────────────────
function buildK10(env, t0 = 90) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 'k10', NAME, [
    { id: 'intro', dt: 0.9, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '见证者 · 11 能力', lt, 0.9, { y: 460, size: 92 });
      T(ctx, env, '没有独立进程 —— 挂调度器的一组只读判据', W / 2, 600, { size: 38 });
    } },
    { id: 'caps', dt: 1.8, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      D.WITNESS_CAPS.forEach((s, i) => {
        const row = i < 6 ? 0 : 1, col = i < 6 ? i : i - 6;
        const x = row === 0 ? 100 + col * 290 : 245 + col * 290;
        const y = 300 + row * 130;
        const on = i === 7 || i === 8;
        PK.rr(ctx, x, y, 270, 84, 7, { fill: on ? P.hovBg : P.panel, stroke: on ? P.accent : P.line });
        PK.tx(ctx, s, x + 135, y + 52, { size: 26, weight: 600, color: on ? P.accent : P.txt, align: 'center' });
      });
      PK.tx(ctx, '产物陈旧度 6 项 · 事件 / 对账 / 事实 5 项', 100, 600, { size: 22 });
      PK.tx(ctx, '十一能力按 GET 现算 —— 不落盘 · 不定时器', 100, 640, { size: 18, color: P.dim });
    } },
    { id: 'stale', dt: 1.3, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '陈旧度 —— 两档阈值', 180, 220, { size: 40, weight: 700 });
      D.STALE_TIERS.forEach(([k, v], i) => {
        const y = 320 + i * 120;
        PK.rr(ctx, 160, y, 1600, 90, 7, { fill: P.panel, stroke: P.line });
        PK.tx(ctx, k, 200, y + 56, { size: 28, weight: 600 });
        PK.tx(ctx, v, 1720, y + 56, { size: 30, weight: 700, color: P.accent, align: 'right' });
      });
      PK.tx(ctx, '按产物 mtime 每次 GET 现算', 160, 620, { size: 24 });
      PK.tx(ctx, '不落盘 · 不定时器 · 不缓存判定', 160, 660, { size: 20, color: P.dim });
    } },
    { id: 'instant', dt: 1.2, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '即时判据（不看陈旧度）', 180, 220, { size: 40, weight: 700 });
      D.INSTANT.forEach((s, i) => {
        const x = 160 + i * 520;
        PK.rr(ctx, x, 320, 460, 100, 7, { fill: i === 0 ? P.hovBg : P.panel, stroke: i === 0 ? P.accent : P.line });
        PK.tx(ctx, s, x + 230, 382, { size: 26, weight: 600, color: i === 0 ? P.accent : P.txt, align: 'center' });
      });
      PK.tx(ctx, '脚本子进程 · 缓存 60 s', 160, 510, { size: 24 });
      PK.tx(ctx, '脚本失败 → 「未跑：原因」，不当全绿', 160, 550, { size: 20, color: P.dim });
    } },
    { id: 'alive', dt: 1.2, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.logBox(ctx, 160, 240, 1600, [
        { t: 'GET /api/witness → { alive: true, poke: { ageSeconds: 22 } }', c: P.txt },
        { t: 'GET /api/health  → { witness: { alive: true, capabilities: 11 } }', c: P.dim },
      ], { size: 20, lh: 46 });
      PK.tx(ctx, 'alive:true 且 poke.ageSeconds < 90', 160, 520, { size: 26 });
      PK.tx(ctx, 'poke 由 tick / 派活 / 收线 三个挂点推', 160, 560, { size: 20, color: P.dim });
    } },
    { id: 'page', dt: 1.3, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '18 section · 897 元素可点', 180, 360, { size: 52, weight: 700 });
      PK.tx(ctx, '14 KPI · 11 能力卡 · 674 表行 · 189 feed / chip', 180, 440, { size: 22, color: P.dim });
      PK.tx(ctx, '全站条目点开悬浮窗看详情', 180, 530, { size: 26 });
      PK.tx(ctx, '见证者页（full 独有）', 180, 580, { size: 20, color: P.dim });
    } },
    { id: 'say', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '见证者只看得见产物。', lt, 1.0, { y: 500, size: 80 });
      T(ctx, env, '只读产物，不替代产物', W / 2, 630, { size: 38 });
    } },
    { id: 'site', dt: 1.3, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '站点两档 —— 一份源，两份构建', 180, 220, { size: 40, weight: 700 });
      D.SITE_TIERS.forEach(([name, n], i) => {
        const x = 300 + i * 620;
        PK.rr(ctx, x, 340, 560, 240, 8, { fill: i === 1 ? P.hovBg : P.panel, stroke: i === 1 ? P.accent : P.line });
        PK.tx(ctx, name, x + 280, 440, { size: 36, weight: 700, color: i === 1 ? P.accent : P.txt, align: 'center' });
        PK.tx(ctx, n + ' 项目', x + 280, 520, { size: 34, weight: 600, align: 'center' });
      });
      PK.tx(ctx, 'public 写仓根 data/ · full 写 full/（本地预览）', 180, 680, { size: 20, color: P.dim });
    } },
  ]);
}

// ── 段 11 · 实体条（100–110）· 六档状态色 ─────────────────────────
function buildK11(env, t0 = 100) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 'k11', NAME, [
    { id: 'intro', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '实体条 · 六档状态色', lt, 1.0, { y: 480, size: 84 });
      T(ctx, env, '每一档的判据都是算出来的', W / 2, 610, { size: 38, color: alpha(p.ink, 0.72) });
    } },
    { id: 'six', dt: 1.9, chrome: false, draw(ctx, lt, gt) {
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
        PK.tx(ctx, '六档状态色 —— 判据都是算出来的', 24, 500, { size: 20, weight: 600 });
      });
    } },
    { id: 'order', dt: 1.3, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '实体条排序', 180, 230, { size: 40, weight: 700 });
      const parts = ['主干', '常驻（端口序）', '常驻尾档 · Akasha → 领航员', '任务猫'];
      const ws = [180, 300, 520, 220];
      let x = 140;
      parts.forEach((s, i) => {
        PK.rr(ctx, x, 340, ws[i], 84, 7, { fill: i === 2 ? P.hovBg : P.panel, stroke: i === 2 ? P.accent : P.line });
        PK.tx(ctx, s, x + ws[i] / 2, 390, { size: i === 2 ? 18 : 22, weight: 600, align: 'center' });
        x += ws[i] + 30;
        if (i < 3) PK.tx(ctx, '→', x - 22, 390, { size: 26, color: P.accent });
      });
      PK.tx(ctx, '主干 → 常驻 → 尾档 → 任务猫', 180, 500, { size: 24 });
      PK.tx(ctx, '整理猫显示名 = <项目>+整理 · 未运行灰显不可点', 180, 550, { size: 18, color: P.dim });
    } },
    { id: 'menu', dt: 1.5, chrome: false, draw(ctx, lt, gt) {
      cam(ctx, env, { s: 1.6 }, () => {
        PK.tx(ctx, '猫条右键 —— 全部动作收在一处', 30, 34, { size: 22, weight: 700 });
        PK.cMenu(ctx, 30, 60, { head: 'Kotonoha上工-11 · 8102 · 跑动', items: D.CAT_MENU2, w: 320 });
      });
    } },
    { id: 'stale', dt: 1.2, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      // cb-stale 条
      PK.rr(ctx, 420, 320, 700, 46, 6, { fill: P.warnBg, stroke: P.warnBd, dash: [3, 3] });
      PK.tx(ctx, '宿主未连上 · 显示 18:42 的清单', 444, 348, { size: 22, color: P.warn });
      PK.tx(ctx, 'stale: true · cachedAt = 上一次成功时刻', 420, 430, { size: 24, color: P.dim });
      PK.tx(ctx, '点开仍可用 —— 猫端口可能还活', 420, 500, { size: 28 });
      PK.tx(ctx, '从未取到 → 才写「猫清单未取到」', 420, 560, { size: 22, color: P.dim });
    } },
    { id: 'abnormal', dt: 1.1, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, 'running && idle && speaker ≠ cat && contextCount > 1', 180, 360, { size: 30, color: P.accent });
      PK.tx(ctx, '有前文，却没在忙，也没回复', 180, 470, { size: 44, weight: 700 });
      PK.tx(ctx, '这一档不许报绿 —— 异常橙红闪', 180, 550, { size: 30, color: '#e0733c' });
      PK.tx(ctx, '跑动琥珀 · 有回复蓝 · 空闲绿 · 收工紫', 180, 620, { size: 24, color: P.dim });
    } },
    { id: 'say', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '状态是算出来的，不靠自述。', lt, 1.0, { y: 500, size: 68 });
      T(ctx, env, '两处状态同源 —— 一处不一致即假信号', W / 2, 630, { size: 34, color: alpha(p.ink, 0.65) });
    } },
    { id: 'end', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      hero(ctx, env, '两处实体条，同一份状态。', lt, 1.0, { y: 480, size: 58 });
      T(ctx, env, '签名不变不重建 DOM', W / 2, 620, { size: 34, color: alpha(p.ink, 0.65) });
    } },
  ]);
}

// ── 段 12 · 收敛（110–120）───────────────────────────────────────
function buildK12(env, t0 = 110) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 'k12', NAME, [
    { id: 'recap', dt: 2.2, chrome: false, draw(ctx, lt, gt) {
      slide(ctx, env);
      PK.tx(ctx, '十二段 · 一张面板', 140, 150, { size: 36, weight: 700 });
      D.RECAP.forEach((s, i) => {
        const c = i % 3, r = Math.floor(i / 3);
        const x = 200 + c * 560, y = 250 + r * 110;
        PK.dot(ctx, x - 24, y - 8, 5, P.accent);
        PK.tx(ctx, s, x, y, { size: 24, weight: 600, color: i === 11 ? P.accent : P.txt });
      });
    } },
    { id: 'line', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '面板上的每一个数，命令行都取得到同一个。', lt, 2.0, { y: 520, size: 54 });
    } },
    { id: 'say', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.45 });
      hero(ctx, env, '看得见 · 点得动 · 可对账。', lt, 1.5, { y: 500, size: 82 });
    } },
    { id: 'name', dt: 2.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.55 });
      hero(ctx, env, '并发协议', lt, 2.0, { y: 460, size: 160, weight: 700 });
      T(ctx, env, '面板 · 本地 · 回环', W / 2, 600, { size: 44 });
      rawText(ctx, D.PORT, W / 2, 720, { fonts: MONO, size: 40, weight: 600, color: p.accent });
    } },
    { id: 'end', dt: 2.3, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '把机械动作拿走。', lt, 2.3, { y: 440, size: 88 });
      hero(ctx, env, '把方向留给人。', lt, 2.3, { y: 590, size: 72, color: p.accent });
      rawText(ctx, '127.0.0.1:8767 · 本地 · 回环', W / 2, 730, { fonts: MONO, size: 30, color: alpha(p.ink, 0.5) });
    } },
  ]);
}

export function buildConcurrency(env) {
  const shots = [
    ...buildK1(env, 0), ...buildK2(env, 10), ...buildK3(env, 20), ...buildK4(env, 30),
    ...buildK5(env, 40), ...buildK6(env, 50), ...buildK7(env, 60), ...buildK8(env, 70),
    ...buildK9(env, 80), ...buildK10(env, 90), ...buildK11(env, 100), ...buildK12(env, 110),
  ];
  const total = shots.reduce((m, s) => Math.max(m, s.end), 0);
  return { shots, total };
}
