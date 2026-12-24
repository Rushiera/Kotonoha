// src/scenes/concurrency/index.js — 「并发协议」宣传片 v3（120 s · 12 段 · 30 fps）
// 母题：面板 —— 面板操作 · 画架构图 · 出方向（纯模拟的真实运行结构 · 读码后画出来）
// 事实来源：ccbp:L3/并发协议/（UI / ARCH / WIT / DATA / RUN 域）· 源码 workspace:并发协议/panel/ · 数据表 ./data.js
import { K, makeSeg, hero, T, rect, dot, cat, rawText, MONO, corners, wall } from '../shared.js';
import * as D from './data.js';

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
const { clamp, easeOutCubic, alpha, hash1 } = K;
const bg = (ctx, t, env, name, o = {}) => K.pack(name, ctx, t, { W: env.W, H: env.H, cfg: env.cfg }, o);

// 状态色（UI 01 子域六档 + 重证绿）
const SC = { ok: '#56c596', blue: '#5aa2e0', amber: '#e0a33c', warn: '#e0733c', purple: '#9a6fb5', gray: '#6b6472' };

// 描边卡 / 高亮
function box(ctx, env, x, y, w, h, { on = false, lw = 2, fillA = 0.1 } = {}) {
  const p = env.cfg.palette;
  rect(ctx, x, y, w, h, { stroke: alpha(on ? p.accent : p.ink, on ? 0.9 : 0.26), lw: on ? 3 : lw });
  if (on) rect(ctx, x, y, w, h, { fill: alpha(p.accent, fillA) });
}

// 小标签框（文字居中）
function chip(ctx, env, str, x, y, w, h, { on = false, size = 40, color, weight = 600 } = {}) {
  const p = env.cfg.palette;
  box(ctx, env, x, y, w, h, { on });
  T(ctx, env, str, x + w / 2, y + h / 2 + size * 0.36, { size, weight, color: color ?? (on ? p.ink : alpha(p.ink, 0.78)) });
}

// 面板窗（工作 / 运行 / 项目 页签）—— 返回内容区
function pwin(ctx, env, tab, { y = 130, h = 780 } = {}) {
  const { cfg, W } = env, p = cfg.palette;
  const x = 150, w = W - 300;
  rect(ctx, x, y, w, h, { stroke: alpha(p.ink, 0.3), lw: 2 });
  rect(ctx, x, y, w, 56, { fill: alpha(p.ink, 0.05) });
  dot(ctx, x + 30, y + 28, 7, alpha(p.accent, 0.9));
  rawText(ctx, D.PORT, x + 50, y + 38, { fonts: MONO, size: 26, weight: 600, color: alpha(p.ink, 0.7), align: 'left' });
  D.TABS.forEach((s, i) => {
    const tx = x + w - 520 + i * 124, on = s === tab;
    rawText(ctx, s, tx + 40, y + 38, { fonts: cfg.fonts.sans, size: 28, weight: on ? 700 : 500, color: on ? p.accent : alpha(p.ink, 0.45) });
    if (on) rect(ctx, tx + 8, y + 52, 66, 3, { fill: alpha(p.accent, 0.95) });
  });
  return { x: x + 40, y: y + 84, w: w - 80, h: h - 104 };
}

// ── 段 1 · 面板（0–10）────────────────────────────────────────────
function buildK1(env, t0 = 0) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 'k1', NAME, [
    { id: 'port', dt: 1.2, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.55 });
      rawText(ctx, D.PORT, W / 2, 520, { fonts: MONO, size: 170, weight: 700, color: p.ink });
      T(ctx, env, '并发协议 · 本地面板', W / 2, 620, { size: 46, weight: 600 });
      T(ctx, env, '本地 · 回环 · 四个页签', W / 2, 700, { size: 36, color: alpha(p.ink, 0.65) });
    } },
    { id: 'four', dt: 1.6, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.5 });
      T(ctx, env, '四个页签', W / 2, 230, { size: 44, weight: 700 });
      D.TAB_USE.forEach(([name, a, b], i) => {
        const x = 180 + i * 395, y = 300, w = 350, h = 360;
        box(ctx, env, x, y, w, h, { on: i === 0 });
        T(ctx, env, name, x + w / 2, y + 105, { size: 64, weight: 700, color: i === 0 ? p.accent : p.ink });
        rawText(ctx, a, x + w / 2, y + 205, { fonts: cfg.fonts.sans, size: 30, weight: 500, color: alpha(p.ink, 0.72) });
        rawText(ctx, b, x + w / 2, y + 255, { fonts: cfg.fonts.sans, size: 28, weight: 500, color: alpha(p.ink, 0.5) });
      });
      T(ctx, env, '一个面板 · 四种视角', W / 2, 750, { size: 38, color: alpha(p.ink, 0.7) });
    } },
    { id: 'topbar', dt: 1.4, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      T(ctx, env, '顶栏四键', W / 2, 250, { size: 46, weight: 700 });
      D.TOPBAR.forEach(([k, v, on], i) => {
        const x = 180 + i * 395, y = 360;
        box(ctx, env, x, y, 350, 140, { on });
        T(ctx, env, k, x + 175, y + 56, { size: 36, weight: 700 });
        T(ctx, env, v, x + 175, y + 106, { size: 30, weight: 600, color: on ? p.accent : alpha(p.ink, 0.55) });
      });
      T(ctx, env, '两个开关归人 · 两个状态回显', W / 2, 600, { size: 42, weight: 600 });
      T(ctx, env, '重启 ≠ 拉起 —— 判据看 lastTickAt 走不走', W / 2, 690, { size: 36, color: alpha(p.ink, 0.62) });
    } },
    { id: 'ops', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      T(ctx, env, '你在面板上做的事', W / 2, 250, { size: 48, weight: 700 });
      D.OPS.forEach((s, i) => {
        const y = 370 + i * 74;
        rawText(ctx, String(i + 1).padStart(2, '0'), 370, y, { fonts: MONO, size: 32, weight: 700, color: p.accent, align: 'right' });
        T(ctx, env, s, 400, y, { size: 42, weight: 600, align: 'left' });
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
  const blockH = (count) => 44 + count * 16 + 10;
  return makeSeg(env, t0, 'k2', NAME, [
    { id: 'intro', dt: 0.9, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '工作页 · 项目区', lt, 0.9, { y: 460, size: 100 });
      T(ctx, env, '两列瀑布 · 分类块占半行', W / 2, 600, { size: 42 });
    } },
    { id: 'blocks', dt: 1.7, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.35 });
      const b = pwin(ctx, env, '工作', { y: 130, h: 780 });
      const colX = [b.x + 6, b.x + b.w / 2 + 10];
      const colW = b.w / 2 - 16;
      let ly = b.y + 20, ry = b.y + 20;
      D.WORK_BLOCKS.forEach(([kind, count], i) => {
        const left = i < 3;
        const x = left ? colX[0] : colX[1];
        const y = left ? ly : ry;
        box(ctx, env, x, y, colW, blockH(count));
        T(ctx, env, kind, x + 18, y + 32, { size: 30, weight: 700, align: 'left', color: p.accent });
        rawText(ctx, String(count), x + colW - 16, y + 32, { fonts: MONO, size: 26, weight: 600, color: alpha(p.ink, 0.6), align: 'right' });
        for (let k = 0; k < count; k++) rect(ctx, x + 16, y + 50 + k * 16, colW - 32, 5, { fill: alpha(p.ink, 0.14) });
        if (left) ly += blockH(count) + 12; else ry += blockH(count) + 12;
      });
      T(ctx, env, '块序 = 主排序 · 块内 = 猫数 → 提交', W / 2, 960, { size: 30, color: alpha(p.ink, 0.6) });
    } },
    { id: 'row', dt: 1.4, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      T(ctx, env, '一个项目一行', W / 2, 250, { size: 46, weight: 700 });
      const y = 430;
      chip(ctx, env, 'ComfyDock :8971', 300, y, 300, 84, { size: 30 });
      box(ctx, env, 620, y, 300, 84);
      cat(ctx, 660, y + 44, 22, alpha(p.accent, 0.95));
      rawText(ctx, 'Kotonoha上工-1', 698, y + 52, { fonts: cfg.fonts.sans, size: 28, weight: 600, color: alpha(p.ink, 0.9), align: 'left' });
      box(ctx, env, 940, y, 230, 84);
      T(ctx, env, '＋ Kotonoha', 1055, y + 52, { size: 30, weight: 600, color: alpha(p.ink, 0.6) });
      rawText(ctx, '.wapps', 450, y - 20, { fonts: MONO, size: 26, weight: 600, color: alpha(p.ink, 0.5) });
      rawText(ctx, '.wlive', 770, y - 20, { fonts: MONO, size: 26, weight: 600, color: alpha(p.ink, 0.5) });
      rawText(ctx, '.wbtn', 1055, y - 20, { fonts: MONO, size: 26, weight: 600, color: alpha(p.ink, 0.5) });
      T(ctx, env, '挂载胶囊 → 活实体猫卡 → ＋ 按钮', W / 2, 640, { size: 40 });
      T(ctx, env, '行宽只由内容决定', W / 2, 730, { size: 36, color: alpha(p.ink, 0.65) });
    } },
    { id: 'click', dt: 1.8, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.35 });
      T(ctx, env, '点项目卡 = 建猫', W / 2, 240, { size: 46, weight: 700 });
      D.NEWCAT.forEach((s, i) => {
        const on = lt >= 0.2 + i * 0.45;
        chip(ctx, env, s, 400 + i * 400, 330, 340, 96, { on, size: 44 });
        if (i < 2) rawText(ctx, '→', 760 + i * 400, 395, { fonts: MONO, size: 44, color: p.accent });
      });
      const k = easeOutCubic(clamp((lt - 0.3) / 0.7));
      const bx = 700 + 300 * k;
      const cw = 280 * k;
      if (cw > 2) {
        rect(ctx, 700, 560, cw, 88, { fill: alpha(p.accent, 0.1), stroke: alpha(p.accent, 0.85), lw: 2 });
        if (k > 0.5) {
          cat(ctx, 738, 604, 22, alpha(p.accent, 0.95));
          rawText(ctx, 'Kotonoha上工-1', 774, 612, { fonts: cfg.fonts.sans, size: 28, weight: 600, color: alpha(p.ink, 0.9), align: 'left' });
        }
      }
      box(ctx, env, bx, 560, 280, 88);
      T(ctx, env, '＋ Kotonoha', bx + 140, 612, { size: 30, weight: 600, color: alpha(p.ink, 0.6) });
      T(ctx, env, '猫卡长在按钮左侧 · 按钮右移继续可点', W / 2, 760, { size: 38 });
      T(ctx, env, '不投递 · 不自动开页 —— 点猫卡才进对话页', W / 2, 840, { size: 34, color: alpha(p.ink, 0.62) });
    } },
    { id: 'shrink', dt: 1.2, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.35 });
      T(ctx, env, '猫来了，行变宽；猫走了，行收缩', W / 2, 250, { size: 42, weight: 700 });
      const q = easeOutCubic(clamp(lt / 0.8));
      const cw = 280 * (1 - q);
      const bx = 1000 - 300 * q;
      if (cw > 2) rect(ctx, 700, 470, cw, 88, { fill: alpha(p.accent, 0.1), stroke: alpha(p.accent, 0.85), lw: 2 });
      box(ctx, env, bx, 470, 280, 88);
      T(ctx, env, '＋ Kotonoha', bx + 140, 522, { size: 30, weight: 600, color: alpha(p.ink, 0.6) });
      T(ctx, env, '猫已不在不展示 · 行按内容重算', W / 2, 680, { size: 40 });
    } },
    { id: 'menu', dt: 1.3, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.45 });
      const x = 300, y = 260, w = 560, h = 470;
      box(ctx, env, x, y, w, h);
      D.CARD_MENU.forEach((s, i) => {
        const yy = y + 54 + i * 82;
        if (i === 3) rect(ctx, x + 12, yy - 42, w - 24, 68, { fill: alpha(p.accent, 0.14) });
        rawText(ctx, s, x + 40, yy, { fonts: cfg.fonts.sans, size: 32, weight: i === 3 ? 700 : 500, color: i === 3 ? p.accent : alpha(p.ink, 0.82), align: 'left' });
      });
      T(ctx, env, '项目卡右键', 1080, 360, { size: 44, weight: 700, align: 'left' });
      T(ctx, env, '登记整理（整理轮）· 手工投递', 1080, 450, { size: 32, align: 'left', color: alpha(p.ink, 0.7) });
      T(ctx, env, '打开仓库页 · 打开架构图', 1080, 510, { size: 32, align: 'left', color: alpha(p.ink, 0.7) });
      T(ctx, env, '复制项目名', 1080, 570, { size: 32, align: 'left', color: alpha(p.ink, 0.7) });
      T(ctx, env, '与左键入口同源', 1080, 680, { size: 36, align: 'left', color: alpha(p.ink, 0.62) });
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
function buildK3(env, t0 = 20) {
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 'k3', NAME, [
    { id: 'intro', dt: 0.9, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.5 });
      hero(ctx, env, '运行页 · 应用胶囊', lt, 0.9, { y: 460, size: 96 });
      T(ctx, env, '圆点 + 名称 + 端口 + 状态 + 自动 tag', W / 2, 600, { size: 40 });
    } },
    { id: 'chips', dt: 1.6, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.35 });
      const b = pwin(ctx, env, '运行', { y: 130, h: 780 });
      D.APPS.forEach(([name, port, status, ok], i) => {
        const y = b.y + 26 + i * 86;
        rect(ctx, b.x, y, b.w, 66, { stroke: alpha(p.ink, 0.22), lw: 1.5 });
        dot(ctx, b.x + 34, y + 33, 9, ok ? SC.ok : SC.gray);
        rawText(ctx, name, b.x + 62, y + 42, { fonts: cfg.fonts.sans, size: 30, weight: 600, color: alpha(p.ink, 0.9), align: 'left' });
        rawText(ctx, port ? ':' + port : '—', b.x + 640, y + 42, { fonts: MONO, size: 28, weight: 500, color: alpha(p.ink, 0.55), align: 'left' });
        rawText(ctx, status, b.x + b.w - 24, y + 42, { fonts: cfg.fonts.sans, size: 28, weight: 600, color: ok ? SC.ok : alpha(p.ink, 0.5), align: 'right' });
      });
      T(ctx, env, '状态词只由后端 status 决定', W / 2, 960, { size: 30, color: alpha(p.ink, 0.6) });
    } },
    { id: 'menu', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.45 });
      const x = 340, y = 230, w = 620, h = 540;
      box(ctx, env, x, y, w, h);
      D.APP_MENU.forEach((s, i) => {
        const yy = y + 68 + i * 92;
        if (i === D.APP_MENU.length - 1) rect(ctx, x + 12, yy - 48, w - 24, 76, { fill: alpha(p.accent, 0.14) });
        rawText(ctx, s, x + 40, yy, { fonts: cfg.fonts.sans, size: 34, weight: i === D.APP_MENU.length - 1 ? 700 : 500, color: i === D.APP_MENU.length - 1 ? p.accent : alpha(p.ink, 0.82), align: 'left' });
      });
      T(ctx, env, '右键 = 全菜单', 1330, 360, { size: 42, weight: 700 });
      T(ctx, env, '左键 = 什么都不做', 1330, 460, { size: 36, color: alpha(p.ink, 0.65) });
    } },
    { id: 'pick', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      T(ctx, env, '挂载到工作区…', W / 2, 240, { size: 44, weight: 700 });
      const x = 560, y = 320, w = 800, h = 420;
      box(ctx, env, x, y, w, h);
      D.MOUNT_PICK.forEach(([name, on], i) => {
        const yy = y + 56 + i * 58;
        if (i === 1) rect(ctx, x + 16, yy - 32, w - 32, 48, { fill: alpha(p.accent, 0.12) });
        dot(ctx, x + 44, yy - 8, 8, on ? p.accent : alpha(p.ink, 0.25));
        rawText(ctx, name, x + 78, yy, { fonts: cfg.fonts.sans, size: 30, weight: on ? 700 : 500, color: on ? p.ink : alpha(p.ink, 0.7), align: 'left' });
        rawText(ctx, on ? '已挂' : '', x + w - 30, yy, { fonts: cfg.fonts.sans, size: 26, color: p.accent, align: 'right' });
      });
      T(ctx, env, '点一项即挂 · 再点取消 · 可挂多个', W / 2, 820, { size: 34, color: alpha(p.ink, 0.65) });
    } },
    { id: 'api', dt: 1.2, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.45 });
      rawText(ctx, 'POST /api/apps/mount', 360, 360, { fonts: MONO, size: 44, weight: 700, color: p.accent, align: 'left' });
      rawText(ctx, '{ "id": "<appId>", "pid": "<项目>", "on": 1 }', 360, 438, { fonts: MONO, size: 36, color: alpha(p.ink, 0.88), align: 'left' });
      rawText(ctx, 'state/knobs/app-mounts.json', 360, 560, { fonts: MONO, size: 36, color: alpha(p.ink, 0.85), align: 'left' });
      T(ctx, env, '读面：GET /api/apps 的 mounts 段', W / 2, 680, { size: 40 });
      T(ctx, env, '挂载是视图归属，不是启动配置', W / 2, 760, { size: 36, color: alpha(p.ink, 0.65) });
    } },
    { id: 'appear', dt: 1.4, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.35 });
      T(ctx, env, '工作页 · 项目行', W / 2, 230, { size: 44, weight: 700 });
      const y = 430;
      box(ctx, env, 240, y, 320, 84, { on: true });
      dot(ctx, 274, y + 42, 8, SC.ok);
      rawText(ctx, 'ComfyDock :8971', 296, y + 52, { fonts: cfg.fonts.sans, size: 28, weight: 600, color: alpha(p.ink, 0.9), align: 'left' });
      box(ctx, env, 590, y, 290, 84);
      cat(ctx, 630, y + 44, 22, alpha(p.accent, 0.95));
      rawText(ctx, 'Kotonoha上工-1', 666, y + 52, { fonts: cfg.fonts.sans, size: 28, weight: 600, color: alpha(p.ink, 0.85), align: 'left' });
      box(ctx, env, 910, y, 230, 84);
      T(ctx, env, '＋ Kotonoha', 1025, y + 52, { size: 30, weight: 600, color: alpha(p.ink, 0.6) });
      rawText(ctx, '行首 · 最左', 400, y - 22, { fonts: cfg.fonts.sans, size: 26, weight: 600, color: alpha(p.ink, 0.5) });
      T(ctx, env, '同一只 appChipEl · 空则 :empty 不占位', W / 2, 640, { size: 38 });
      T(ctx, env, '运行页那条不删 · 不建猫', W / 2, 730, { size: 36, color: alpha(p.ink, 0.65) });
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
    { id: 'route', dt: 1.6, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.35 });
      const b = pwin(ctx, env, '项目', { y: 120, h: 800 });
      box(ctx, env, b.x + 10, b.y + 10, b.w - 20, 600);
      T(ctx, env, 'Kotonoha', b.x + 44, b.y + 70, { size: 44, weight: 700, align: 'left' });
      rawText(ctx, '按路线', b.x + b.w - 40, b.y + 70, { fonts: cfg.fonts.sans, size: 30, weight: 700, color: p.accent, align: 'right' });
      const rows = [
        ['整理行', '整理卡已归档 · 3 s 前刷新'],
        ['路线', 'L1 · 线名 / 判据 / 写面'],
        ['决策点', 'Q1 · 待拍板（可点开）'],
        ['实测', '回执 / AC 机检逐条'],
        ['投递实体行', '猫卡 · 状态色 · N 次调用'],
      ];
      rows.forEach(([k, v], i) => {
        const y = b.y + 150 + i * 88;
        rect(ctx, b.x + 30, y - 44, b.w - 60, 66, { stroke: alpha(p.ink, 0.18), lw: 1.5 });
        T(ctx, env, k, b.x + 54, y, { size: 32, weight: 700, align: 'left', color: i === 2 ? p.accent : p.ink });
        rawText(ctx, v, b.x + 340, y, { fonts: cfg.fonts.sans, size: 28, weight: 500, color: alpha(p.ink, 0.68), align: 'left' });
      });
    } },
    { id: 'btn', dt: 1.4, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      T(ctx, env, '筛选行最左 · 单按钮 #pvsegBtn', W / 2, 250, { size: 42, weight: 700 });
      const flipped = lt > 0.7;
      const cur = flipped ? '按 todo' : '按路线';
      const x = 960 - 220, y = 400, w = 440, h = 140;
      box(ctx, env, x, y, w, h, { on: true });
      T(ctx, env, cur, 960, y + 86, { size: 58, weight: 700, color: p.accent });
      T(ctx, env, '文字 = 当前卡面 · 点一下翻到另一个', W / 2, 640, { size: 38 });
      rawText(ctx, 'localStorage: concurrency.panel.projView', W / 2, 720, { fonts: MONO, size: 28, color: alpha(p.ink, 0.5) });
      T(ctx, env, '挡位跨刷新保留', W / 2, 800, { size: 34, color: alpha(p.ink, 0.6) });
    } },
    { id: 'todo', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.35 });
      const b = pwin(ctx, env, '项目', { y: 120, h: 800 });
      box(ctx, env, b.x + 10, b.y + 10, b.w - 20, 600);
      T(ctx, env, 'Kotonoha', b.x + 44, b.y + 70, { size: 44, weight: 700, align: 'left' });
      rawText(ctx, '按 todo', b.x + b.w - 40, b.y + 70, { fonts: cfg.fonts.sans, size: 30, weight: 700, color: p.accent, align: 'right' });
      const items = ['☐ 宣传片 v2.3 她过稿', '☐ 三支项目宣传片 她过稿', '☐ 文档偏移复核', '☑ 已核销不显示', '☐ 素材包补两个'];
      items.forEach((s, i) => {
        const y = b.y + 150 + i * 82;
        T(ctx, env, s, b.x + 54, y, { size: 32, weight: 500, align: 'left', color: i === 3 ? alpha(p.ink, 0.35) : alpha(p.ink, 0.85) });
      });
      rawText(ctx, '「条目」= todoCount（含已完成 / 跳过）· 「可派」= source=todo', b.x + b.w - 40, b.y + 640, { fonts: cfg.fonts.sans, size: 28, color: alpha(p.ink, 0.6), align: 'right' });
      T(ctx, env, '两个数不同源 · 不合并', W / 2, 810, { size: 36, color: alpha(p.ink, 0.65) });
    } },
    { id: 'ovtodo', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.35 });
      rect(ctx, 180, 170, 1560, 740, { stroke: alpha(p.ink, 0.16), lw: 1.5 });
      rawText(ctx, '对话页', 230, 230, { fonts: cfg.fonts.sans, size: 28, weight: 500, color: alpha(p.ink, 0.3), align: 'left' });
      const x = 490, y = 300, w = 940, h = 380;
      rect(ctx, x, y, w, h, { fill: alpha(p.ground, 0.92), stroke: alpha(p.accent, 0.65), lw: 2 });
      rawText(ctx, 'todo.md · 84 行 · 4.1 KB · mtime 18:02', x + 26, y + 42, { fonts: MONO, size: 26, weight: 600, color: alpha(p.ink, 0.55), align: 'left' });
      const lines = ['# Kotonoha — 待办', '| 1 | 宣传片 v2.3 她过稿 | preview 过 |', '| 2 | 三支项目宣传片 她过稿 | preview 过 |', '## 已核销（裁掉单列）', '| 5 | 两仓 push | 新 commit 短哈希 |'];
      lines.forEach((s, i) => rawText(ctx, s, x + 26, y + 100 + i * 42, { fonts: MONO, size: 26, weight: 500, color: i === 3 ? alpha(p.ink, 0.45) : alpha(p.ink, 0.86), align: 'left' }));
      T(ctx, env, '进入对话 →', x + w - 60, y + h - 26, { size: 30, weight: 600, align: 'right', color: p.accent });
      T(ctx, env, '项目卡 todo 正文面 · 前文 < 2 才显示 · 不进前文', W / 2, 780, { size: 34, color: alpha(p.ink, 0.7) });
    } },
    { id: 'class', dt: 1.3, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.45 });
      T(ctx, env, '整理卡三类', W / 2, 230, { size: 44, weight: 700 });
      D.CARD_CLASS.forEach((s, i) => {
        const x = 280 + i * 470;
        box(ctx, env, x, 360, 420, 160, { on: i === 0 });
        T(ctx, env, s, x + 210, 455, { size: s.length > 6 ? 32 : 42, weight: 700 });
        rawText(ctx, ['question', 'work', 'report'][i], x + 210, 500, { fonts: MONO, size: 26, color: alpha(p.ink, 0.45) });
      });
      T(ctx, env, '首行 / 段标题 → 条目切分（≥2 个起点才切）', W / 2, 640, { size: 36 });
      T(ctx, env, '报告卡 0 条目 · 只读「报告 · N 段」', W / 2, 720, { size: 34, color: alpha(p.ink, 0.62) });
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
    { id: 'head', dt: 1.1, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      rawText(ctx, '# 可直接开工', W / 2, 430, { fonts: MONO, size: 82, weight: 700, color: p.accent });
      T(ctx, env, '整理猫写的卡 —— 首行二选一', W / 2, 560, { size: 42 });
      T(ctx, env, '一条决定 = 一处记录', W / 2, 650, { size: 36, color: alpha(p.ink, 0.65) });
    } },
    { id: 'items', dt: 1.8, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.4 });
      T(ctx, env, '方向条目，写四件事', W / 2, 230, { size: 42, weight: 700 });
      D.DIRECTIONS.forEach((s, i) => {
        const y = 350 + i * 120;
        rawText(ctx, '0' + (i + 1), 290, y, { fonts: MONO, size: 32, weight: 700, color: p.accent, align: 'right' });
        T(ctx, env, s, 330, y, { size: i === 3 ? 40 : 46, weight: 600, align: 'left' });
      });
    } },
    { id: 'decision', dt: 1.8, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.35 });
      T(ctx, env, '决策点 · 台账放在哪儿？', W / 2, 240, { size: 44, weight: 700 });
      const opts = [
        ['A', '放 state/flow/', '现读 · 不落副本', true],
        ['B', '放项目档案', '与 todo 同处 · 会双写', false],
        ['C', '不动', '保留现状', false],
      ];
      opts.forEach(([k, name, note, rec], i) => {
        const x = 180 + i * 520, y = 340, w = 480, h = 300;
        box(ctx, env, x, y, w, h, { on: rec });
        T(ctx, env, k, x + 40, y + 70, { size: 52, weight: 700, align: 'left', color: rec ? p.accent : alpha(p.ink, 0.6) });
        T(ctx, env, name, x + w / 2, y + 160, { size: 38, weight: 700 });
        rawText(ctx, note, x + w / 2, y + 220, { fonts: cfg.fonts.sans, size: 28, weight: 500, color: alpha(p.ink, 0.65) });
        if (rec) T(ctx, env, '推荐', x + w - 40, y + 70, { size: 30, weight: 700, align: 'right', color: p.accent });
      });
      T(ctx, env, '选项 · 各解决什么 · 推荐', W / 2, 800, { size: 38, color: p.accent });
    } },
    { id: 'q', dt: 1.2, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.4 });
      rawText(ctx, '# 遗留项有疑问', W / 2, 400, { fonts: MONO, size: 70, weight: 700, color: p.accent });
      T(ctx, env, '逐条列哪条卡在哪 —— 可复跑才算写清', W / 2, 560, { size: 40 });
      T(ctx, env, '不清楚就写疑问卡 · 不猜', W / 2, 650, { size: 36, color: alpha(p.ink, 0.65) });
    } },
    { id: 'parse', dt: 1.4, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      T(ctx, env, '段标题优先', W / 2, 240, { size: 44, weight: 700 });
      D.VERIFY_PARSER.forEach(([a, b], i) => {
        const y = 380 + i * 120;
        T(ctx, env, a, 260, y, { size: 34, weight: 500, align: 'left', color: alpha(p.ink, 0.82) });
        T(ctx, env, '→', 1010, y, { size: 34, color: p.accent });
        T(ctx, env, b, 1080, y, { size: 34, weight: 700, align: 'left', color: p.accent });
      });
      T(ctx, env, '条目：**Qn · / **Wn · / N. ** —— ≥2 个起点才切', W / 2, 800, { size: 32, color: alpha(p.ink, 0.62) });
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
    { id: 'decide', dt: 1.8, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      T(ctx, env, '决策行「确认投递」成功后', W / 2, 220, { size: 40 });
      rawText(ctx, D.DECIDE_LINE, W / 2, 360, { fonts: MONO, size: 46, weight: 700, color: p.accent });
      T(ctx, env, '写在最后一条非空行之后 · 行尾保真', W / 2, 470, { size: 36 });
      rawText(ctx, 'POST /api/work/verify/decide', W / 2, 600, { fonts: MONO, size: 38, color: alpha(p.ink, 0.88) });
      rawText(ctx, '{ pid, title, choice, by, note }', W / 2, 670, { fonts: MONO, size: 32, color: alpha(p.ink, 0.7) });
      T(ctx, env, '授权单零写 —— 卡是决策记录的唯一家', W / 2, 780, { size: 34, color: alpha(p.ink, 0.62) });
    } },
    { id: 'modes', dt: 1.4, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      T(ctx, env, '模式 = 前文挂载档位', W / 2, 240, { size: 44, weight: 700 });
      D.VERIFY_MODES.forEach((s, i) => chip(ctx, env, s, 360 + i * 400, 340, 360, 120, { on: i === 1, size: 44 }));
      rawText(ctx, '普通 = L3 仅 readme · 专家 = L3 整目录 · 精通 = + skill package', W / 2, 570, { fonts: cfg.fonts.sans, size: 30, weight: 500, color: alpha(p.ink, 0.72) });
      T(ctx, env, '只服务整理轮 · 默认专家', W / 2, 700, { size: 36 });
      T(ctx, env, '点一次写 localStorage', W / 2, 780, { size: 32, color: alpha(p.ink, 0.55) });
    } },
    { id: 'effort', dt: 1.4, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      T(ctx, env, '挡位 · 模板', W / 2, 230, { size: 42, weight: 700 });
      D.EFFORT.forEach((s, i) => chip(ctx, env, s, 240 + i * 300, 330, 260, 110, { on: i === 1, size: 40 }));
      T(ctx, env, '模板', 1030, 396, { size: 36, weight: 600 });
      chip(ctx, env, '1', 1130, 330, 100, 110, { on: true, size: 40 });
      chip(ctx, env, '2', 1250, 330, 100, 110, { on: false, size: 40 });
      T(ctx, env, '挡位只影响这一只猫', W / 2, 600, { size: 38 });
      T(ctx, env, '模板多套 · state/flow/prompts.json · 保存即生效', W / 2, 690, { size: 34, color: alpha(p.ink, 0.62) });
    } },
    { id: 'gate', dt: 1.3, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      box(ctx, env, 260, 260, 1400, 420, { on: true });
      T(ctx, env, '⚠ 门待确认 GATE1 · 方案', 300, 360, { size: 42, weight: 700, align: 'left' });
      chip(ctx, env, '确认拆线', 300, 460, 320, 96, { on: true, size: 40 });
      rawText(ctx, 'POST /api/entrust/<pid>/gate-confirm', 660, 520, { fonts: MONO, size: 34, weight: 600, color: p.accent, align: 'left' });
      T(ctx, env, '确认 → 写 gate-confirmed → 相位回 idle → 下一拍开轮', W / 2, 760, { size: 36 });
    } },
    { id: 'ac', dt: 1.3, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      box(ctx, env, 260, 260, 1400, 420);
      T(ctx, env, 'AC 覆盖（Required 可机检）1 / 1 · 缺口 0 条', 300, 360, { size: 40, weight: 700, align: 'left' });
      chip(ctx, env, 'AC 机检', 300, 460, 300, 96, { on: true, size: 40 });
      rawText(ctx, 'POST /api/entrust/<pid>/ac-check', 640, 520, { fonts: MONO, size: 34, weight: 600, color: p.accent, align: 'left' });
      T(ctx, env, '逐条跑 pass_condition → 退出码 0 = pass', W / 2, 740, { size: 36 });
      T(ctx, env, '有条件的 AC 只认机检', W / 2, 820, { size: 34, color: alpha(p.ink, 0.62) });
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
    { id: 'zones', dt: 1.8, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.35 });
      T(ctx, env, '四区 · 比例 2 : 6 : 1 : 1', W / 2, 300, { size: 44, weight: 700 });
      const widths = [300, 900, 150, 150];
      let zx = 210;
      D.ZONES.forEach(([name, n], i) => {
        const w = widths[i];
        box(ctx, env, zx, 400, w, 230, { on: i === 1 });
        T(ctx, env, String(n), zx + w / 2, 510, { size: i < 2 ? 64 : 48, weight: 700, color: i === 1 ? p.accent : p.ink });
        rawText(ctx, name, zx + w / 2, 590, { fonts: cfg.fonts.sans, size: 30, weight: 600, color: alpha(p.ink, 0.85) });
        zx += w + 24;
      });
      rawText(ctx, `projects ${D.ORDER_READ.projects} · scored ${D.ORDER_READ.scored} · anomalies ${D.ORDER_READ.anomalies} · ${D.ORDER_READ.at}`, W / 2, 780, { fonts: MONO, size: 30, color: alpha(p.ink, 0.55) });
      T(ctx, env, '区序 · 从「在看」到「放了」', W / 2, 860, { size: 32, color: alpha(p.ink, 0.55) });
    } },
    { id: 'def', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      T(ctx, env, '四区收谁', W / 2, 220, { size: 42, weight: 700 });
      const rows = [
        ['焦点', '正在开发 / 显式 pin —— 不进待办比较'],
        ['待办', '有欠活 且 3 天内动过（或近期提交 / 已委托）'],
        ['沉寂', '其余（含久未动仍欠活）· 带欠活分'],
        ['归档', '人工拖放 —— 不参与推荐序计算'],
      ];
      rows.forEach(([k, v], i) => {
        const y = 340 + i * 120;
        T(ctx, env, k, 280, y, { size: 40, weight: 700, align: 'left', color: i === 1 ? p.accent : p.ink });
        T(ctx, env, v, 480, y, { size: 34, weight: 500, align: 'left', color: alpha(p.ink, 0.8) });
      });
    } },
    { id: 'heat', dt: 1.8, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.35 });
      T(ctx, env, '一条的读法 · Kotonoha', W / 2, 220, { size: 42, weight: 700 });
      const cells = [
        ['热度', '40.3'],
        ['近 50 次', '12'],
        ['近 7 天提交', '63'],
        ['档位', '可派'],
      ];
      cells.forEach(([k, v], i) => {
        const x = 180 + i * 390, y = 320;
        box(ctx, env, x, y, 350, 140);
        rawText(ctx, k, x + 175, y + 50, { fonts: cfg.fonts.sans, size: 27, weight: 500, color: alpha(p.ink, 0.6) });
        T(ctx, env, v, x + 175, y + 110, { size: 42, weight: 700, color: i === 0 ? p.accent : p.ink });
      });
      rect(ctx, 180, 540, 1560, 16, { stroke: alpha(p.ink, 0.28), lw: 1.5 });
      rect(ctx, 180, 540, 1560 * (40.3 / 50), 16, { fill: alpha(p.accent, 0.85) });
      T(ctx, env, '热度条 = 本项 heat / 本区最高 heat', W / 2, 660, { size: 36 });
      T(ctx, env, '悬停：档位 / 八分项 / 最近变更 / 推进次数', W / 2, 740, { size: 32, color: alpha(p.ink, 0.6) });
    } },
    { id: 'keys', dt: 1.6, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      T(ctx, env, '四区用四套键', W / 2, 240, { size: 44, weight: 700 });
      const rows = [
        '区内序 = 本区热度降序',
        '同热度 → 处置档 → 综合分 → pid',
        '每一分拆 reasons[] 回指原文',
        '归档项不进任何推荐序计算',
      ];
      rows.forEach((s, i) => {
        const y = 370 + i * 110;
        rawText(ctx, String(i + 1).padStart(2, '0'), 380, y, { fonts: MONO, size: 32, weight: 700, color: p.accent, align: 'right' });
        T(ctx, env, s, 420, y, { size: 40, weight: 600, align: 'left' });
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
    { id: 'three', dt: 1.4, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.45 });
      D.ARCH_VIEWS.forEach(([name, desc], i) => {
        const x = 220 + i * 500, y = 320, w = 460, h = 300;
        box(ctx, env, x, y, w, h, { on: i === 1 });
        T(ctx, env, name, x + w / 2, y + 120, { size: 64, weight: 700, color: i === 1 ? p.accent : p.ink });
        rawText(ctx, desc, x + w / 2, y + 200, { fonts: cfg.fonts.sans, size: 30, weight: 500, color: alpha(p.ink, 0.72) });
      });
      T(ctx, env, '每视图一页 · 不混', W / 2, 720, { size: 38 });
    } },
    { id: 'tree', dt: 1.7, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.3 });
      T(ctx, env, '画出来：一棵结构树', W / 2, 200, { size: 42, weight: 700 });
      box(ctx, env, 780, 260, 360, 76, { on: true });
      T(ctx, env, '并发协议', 960, 310, { size: 34, weight: 700 });
      const cols = [380, 760, 1160, 1560];
      const names = ['面板', '调度器', '索引器', '见证者'];
      const leaves = [
        ['四页签 · 项目区', '整理卡 · 拍板'],
        ['委托单 · 相位', '收线 · 删猫'],
        ['索引卡 · 排序', '缺件骨架'],
        ['11 能力', '站点 · 对账'],
      ];
      ctx.save();
      ctx.strokeStyle = alpha(p.ink, 0.32); ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(960, 336); ctx.lineTo(960, 380); ctx.moveTo(cols[0], 380); ctx.lineTo(cols[3], 380);
      for (const cx of cols) { ctx.moveTo(cx, 380); ctx.lineTo(cx, 420); }
      ctx.stroke();
      ctx.restore();
      cols.forEach((cx, i) => {
        box(ctx, env, cx - 160, 420, 320, 68);
        T(ctx, env, names[i], cx, 466, { size: 34, weight: 700 });
        leaves[i].forEach((s, k) => rawText(ctx, s, cx, 550 + k * 42, { fonts: cfg.fonts.sans, size: 26, weight: 500, color: alpha(p.ink, 0.62) }));
      });
      T(ctx, env, '节点 = 一个能独立失败的单元', W / 2, 760, { size: 38 });
      T(ctx, env, '结构 / status / 断言 / 泳道仍是手写', W / 2, 830, { size: 32, color: alpha(p.ink, 0.6) });
    } },
    { id: 'gap', dt: 1.3, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.35 });
      T(ctx, env, '缺口页 —— 与 todo.md 一条一格', W / 2, 220, { size: 42, weight: 700 });
      D.GAP_ITEMS.forEach((s, i) => {
        const y = 330 + i * 88;
        rect(ctx, 360, y - 30, 26, 26, { stroke: alpha(p.ink, 0.45), lw: 2 });
        T(ctx, env, s, 410, y, { size: 34, weight: 500, align: 'left', color: alpha(p.ink, 0.85) });
      });
      T(ctx, env, '核销即删格 · check.mjs <pid> --gen --write', W / 2, 850, { size: 34, color: alpha(p.ink, 0.62) });
    } },
    { id: 'evolve', dt: 1.3, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.4 });
      T(ctx, env, '演进：版本时间轴', W / 2, 230, { size: 42, weight: 700 });
      const y = 520;
      ctx.save(); ctx.strokeStyle = alpha(p.ink, 0.3); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(220, y); ctx.lineTo(1700, y); ctx.stroke(); ctx.restore();
      const phases = ['架构落地', '数据链', '整理轮', '结构层', '现在'];
      D.EVOLVE_NODES.forEach((v, i) => {
        const x = 300 + i * 330;
        dot(ctx, x, y, 10, alpha(p.accent, 0.9));
        rawText(ctx, v, x, y + 64, { fonts: MONO, size: 30, weight: 600, color: alpha(p.ink, 0.85) });
        rawText(ctx, phases[i], x, y - 40, { fonts: cfg.fonts.sans, size: 26, color: alpha(p.ink, 0.55) });
      });
      T(ctx, env, '版本 × 结构事件 + 结构快照', W / 2, 760, { size: 36 });
      T(ctx, env, '素材来自 CHANGELOG 逐版照抄', W / 2, 830, { size: 32, color: alpha(p.ink, 0.6) });
    } },
    { id: 'check', dt: 1.4, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.35 });
      rect(ctx, 260, 220, 1400, 580, { stroke: alpha(p.ink, 0.3), lw: 2 });
      rawText(ctx, '$ node witness/archkit/tools/check.mjs <pid>', 300, 300, { fonts: MONO, size: 34, weight: 600, color: p.accent, align: 'left' });
      T(ctx, env, 'PASS', 300, 400, { size: 64, weight: 700, align: 'left', color: SC.ok });
      D.ARCH_CHECKS.forEach((s, i) => {
        T(ctx, env, s, 320, 470 + i * 54, { size: 30, weight: 500, align: 'left', color: alpha(p.ink, 0.82) });
      });
      T(ctx, env, '重跑应幂等 · --gen 只补机械层', W / 2, 850, { size: 32, color: alpha(p.ink, 0.6) });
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
    { id: 'bands', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.3 });
      D.STAR_BANDS.forEach(([name, n, sub], i) => {
        const y = 240 + i * 200;
        box(ctx, env, 160, y, 1600, 160, { on: i === 2 });
        T(ctx, env, `${name} · ${n} 项`, 300, y + 90, { size: 46, weight: 700, align: 'left' });
        rawText(ctx, sub, 720, y + 96, { fonts: cfg.fonts.sans, size: 30, weight: 500, color: alpha(p.ink, 0.7), align: 'left' });
      });
      T(ctx, env, '分层的判据：换掉它，上层是重写还是改适配', W / 2, 900, { size: 34 });
    } },
    { id: 'cards', dt: 1.7, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.35 });
      D.STAR_CARDS.forEach(([label, status, tag], i) => {
        const c = i % 3, r = Math.floor(i / 3);
        const x = 130 + c * 570, y = 220 + r * 250, w = 530, h = 210;
        box(ctx, env, x, y, w, h);
        rect(ctx, x, y, 6, h, { fill: alpha(status === 'plan' ? SC.gray : p.accent, 0.85) });
        rawText(ctx, label, x + 26, y + 58, { fonts: cfg.fonts.sans, size: 30, weight: 700, color: alpha(p.ink, 0.92), align: 'left' });
        rawText(ctx, `status: ${status} · 角色 ${tag}`, x + 26, y + 110, { fonts: MONO, size: 24, weight: 500, color: alpha(p.ink, 0.6), align: 'left' });
        dot(ctx, x + w - 36, y + 50, 10, status === 'done' ? SC.ok : status === 'partial' ? SC.amber : SC.gray);
      });
      T(ctx, env, 'done / partial / plan · 归档卡淡灰斜纹', W / 2, 780, { size: 32, color: alpha(p.ink, 0.62) });
    } },
    { id: 'roles', dt: 1.4, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.35 });
      T(ctx, env, '角色 —— 同角色同色', W / 2, 240, { size: 44, weight: 700 });
      D.STAR_ROLES.forEach((s, i) => {
        const row = i < 5 ? 0 : 1, col = i < 5 ? i : i - 5;
        const x = row === 0 ? 120 + col * 340 : 290 + col * 340;
        chip(ctx, env, s, x, 360 + row * 140, 320, 96, { on: i === 0, size: 38 });
      });
      T(ctx, env, '一张卡可叠多个角色 · 主标签在左上', W / 2, 720, { size: 36 });
      T(ctx, env, '层定位置 · 角色定职能 —— 两个轴', W / 2, 800, { size: 34, color: alpha(p.ink, 0.62) });
    } },
    { id: 'mapcheck', dt: 1.3, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.35 });
      rect(ctx, 260, 240, 1400, 460, { stroke: alpha(p.ink, 0.3), lw: 2 });
      rawText(ctx, '$ node witness/tools/check-map.mjs', 300, 330, { fonts: MONO, size: 36, weight: 600, color: p.accent, align: 'left' });
      T(ctx, env, 'PASS 42 / 42', 300, 470, { size: 60, weight: 700, align: 'left', color: SC.ok });
      T(ctx, env, '漏画 0 · 僵尸 0', 760, 470, { size: 44, weight: 600, align: 'left' });
      T(ctx, env, '结构 / 布局 / 证据 / 集合 / 计数 —— 五面脚本判', W / 2, 590, { size: 34 });
      T(ctx, env, '层位 / 角色 / status 人工判', W / 2, 650, { size: 32, color: alpha(p.ink, 0.6) });
    } },
    { id: 'say', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '先知道有什么活，再决定派谁干。', lt, 1.0, { y: 520, size: 66 });
    } },
    { id: 'l3', dt: 1.2, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.35 });
      rect(ctx, 260, 300, 1400, 360, { stroke: alpha(p.ink, 0.3), lw: 2 });
      rawText(ctx, '$ node witness/tools/check-l3.mjs --all', 300, 390, { fonts: MONO, size: 36, weight: 600, color: p.accent, align: 'left' });
      T(ctx, env, 'PASS · FAIL 0 · WARN 0', 300, 500, { size: 52, weight: 700, align: 'left', color: SC.ok });
      T(ctx, env, 'L3 对账 —— 域索引 / 节号 / 路径 / 基线', W / 2, 740, { size: 36 });
      T(ctx, env, '归本项目承接', W / 2, 810, { size: 32, color: alpha(p.ink, 0.6) });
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
    { id: 'caps', dt: 1.8, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.35 });
      D.WITNESS_CAPS.forEach((s, i) => {
        const row = i < 6 ? 0 : 1, col = i < 6 ? i : i - 6;
        const x = row === 0 ? 110 + col * 288 : 254 + col * 288;
        chip(ctx, env, s, x, 320 + row * 150, 260, 90, { on: i === 7 || i === 8, size: 32 });
      });
      T(ctx, env, '产物陈旧度 6 项 · 事件 / 对账 / 事实 5 项', W / 2, 660, { size: 36 });
      T(ctx, env, '十一能力按 GET 现算 —— 不落盘 · 不定时器', W / 2, 740, { size: 32, color: alpha(p.ink, 0.6) });
    } },
    { id: 'stale', dt: 1.3, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      T(ctx, env, '陈旧度 —— 两档阈值', W / 2, 230, { size: 42, weight: 700 });
      D.STALE_TIERS.forEach(([k, v], i) => {
        const y = 360 + i * 130;
        box(ctx, env, 300, y, 1320, 100);
        T(ctx, env, k, 360, y + 64, { size: 38, weight: 600, align: 'left' });
        T(ctx, env, v, 1520, y + 64, { size: 40, weight: 700, align: 'right', color: p.accent });
      });
      T(ctx, env, '按产物 mtime 每次 GET 现算', W / 2, 700, { size: 38 });
      T(ctx, env, '不落盘 · 不定时器 · 不缓存判定', W / 2, 780, { size: 34, color: alpha(p.ink, 0.62) });
    } },
    { id: 'instant', dt: 1.2, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      T(ctx, env, '即时判据（不看陈旧度）', W / 2, 240, { size: 42, weight: 700 });
      D.INSTANT.forEach((s, i) => chip(ctx, env, s, 260 + i * 480, 380, 420, 120, { on: i === 0, size: 42 }));
      T(ctx, env, '脚本子进程 · 缓存 60 s', W / 2, 620, { size: 38 });
      T(ctx, env, '脚本失败 → 「未跑：原因」，不当全绿', W / 2, 710, { size: 34, color: alpha(p.ink, 0.62) });
    } },
    { id: 'alive', dt: 1.2, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      rect(ctx, 260, 300, 1400, 260, { stroke: alpha(p.ink, 0.3), lw: 2 });
      rawText(ctx, 'GET /api/witness → { alive: true, poke: { ageSeconds: 22 } }', W / 2, 400, { fonts: MONO, size: 34, weight: 600, color: alpha(p.ink, 0.92) });
      rawText(ctx, 'GET /api/health  → { witness: { alive: true, capabilities: 11 } }', W / 2, 480, { fonts: MONO, size: 30, color: alpha(p.ink, 0.65) });
      T(ctx, env, 'alive:true 且 poke.ageSeconds < 90', W / 2, 640, { size: 38 });
      T(ctx, env, 'poke 由 tick / 派活 / 收线 三个挂点推', W / 2, 720, { size: 34, color: alpha(p.ink, 0.62) });
    } },
    { id: 'page', dt: 1.3, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.4 });
      T(ctx, env, '18 section · 897 元素可点', W / 2, 340, { size: 56, weight: 700 });
      rawText(ctx, '14 KPI · 11 能力卡 · 674 表行 · 189 feed / chip', W / 2, 440, { fonts: MONO, size: 30, color: alpha(p.ink, 0.7) });
      T(ctx, env, '全站条目点开悬浮窗看详情', W / 2, 580, { size: 40 });
      T(ctx, env, '见证者页（full 独有）', W / 2, 670, { size: 34, color: alpha(p.ink, 0.6) });
    } },
    { id: 'say', dt: 1.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '见证者只看得见产物。', lt, 1.0, { y: 500, size: 80 });
      T(ctx, env, '只读产物，不替代产物', W / 2, 630, { size: 38 });
    } },
    { id: 'site', dt: 1.3, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      T(ctx, env, '站点两档 —— 一份源，两份构建', W / 2, 240, { size: 42, weight: 700 });
      D.SITE_TIERS.forEach(([name, n], i) => {
        const x = 360 + i * 640;
        box(ctx, env, x, 380, 560, 260, { on: i === 1 });
        T(ctx, env, name, x + 280, 480, { size: 46, weight: 700, color: i === 1 ? p.accent : p.ink });
        T(ctx, env, `${n} 项目`, x + 280, 560, { size: 44, weight: 600 });
      });
      T(ctx, env, 'public 写仓根 data/ · full 写 full/（本地预览）', W / 2, 760, { size: 34, color: alpha(p.ink, 0.62) });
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
    { id: 'six', dt: 1.9, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.3 });
      D.CAT_STATES.forEach(([name, ck, note], i) => {
        const c = i % 3, r = Math.floor(i / 3);
        const x = 110 + c * 580, y = 220 + r * 250, w = 540, h = 200;
        box(ctx, env, x, y, w, h);
        rect(ctx, x, y, 6, h, { fill: alpha(SC[ck], 0.9) });
        dot(ctx, x + 46, y + 62, 12, SC[ck]);
        T(ctx, env, name, x + 76, y + 76, { size: 42, weight: 700, align: 'left' });
        rawText(ctx, note, x + 26, y + 140, { fonts: cfg.fonts.sans, size: 26, weight: 500, color: alpha(p.ink, 0.68), align: 'left' });
      });
      T(ctx, env, '六档状态色 —— 判据都是算出来的', W / 2, 790, { size: 36 });
    } },
    { id: 'order', dt: 1.3, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      T(ctx, env, '实体条排序', W / 2, 240, { size: 44, weight: 700 });
      const ws = [200, 340, 560, 220];
      let x = 170;
      D.CAT_SORT.forEach((s, i) => {
        box(ctx, env, x, 400, ws[i], 100, { on: i === 2 });
        T(ctx, env, s, x + ws[i] / 2, 460, { size: i === 2 ? 26 : 30, weight: 600 });
        x += ws[i] + 40;
        if (i < 3) rawText(ctx, '→', x - 20, 460, { fonts: MONO, size: 34, color: p.accent });
      });
      T(ctx, env, '主干 → 常驻 → 尾档 → 任务猫', W / 2, 620, { size: 36 });
      T(ctx, env, '整理猫显示名 = <项目>+整理 · 未运行灰显不可点', W / 2, 700, { size: 34, color: alpha(p.ink, 0.62) });
    } },
    { id: 'menu', dt: 1.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'columns', { d: 0.4 });
      T(ctx, env, '猫条右键 —— 全部动作收在一处', W / 2, 200, { size: 42, weight: 700 });
      const x = 520, y = 250, w = 880, h = 620;
      box(ctx, env, x, y, w, h);
      D.CAT_MENU.forEach((s, i) => {
        const yy = y + 62 + i * 62;
        if (i === 5) rect(ctx, x + 14, yy - 36, w - 28, 50, { fill: alpha(p.accent, 0.12) });
        rawText(ctx, s, x + 40, yy, { fonts: cfg.fonts.sans, size: 32, weight: i === 5 ? 700 : 500, color: i === 5 ? p.accent : alpha(p.ink, 0.82), align: 'left' });
      });
    } },
    { id: 'stale', dt: 1.2, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      box(ctx, env, 360, 340, 1200, 140, { on: true });
      T(ctx, env, '宿主未连上 · 显示 X 的清单', 960, 428, { size: 44, weight: 700 });
      rawText(ctx, 'stale: true · cachedAt = 上一次成功时刻', 960, 540, { fonts: MONO, size: 30, color: alpha(p.ink, 0.7) });
      T(ctx, env, '点开仍可用 —— 猫端口可能还活', 960, 650, { size: 34 });
      T(ctx, env, '从未取到 → 才写「猫清单未取到」', 960, 730, { size: 34, color: alpha(p.ink, 0.62) });
    } },
    { id: 'abnormal', dt: 1.1, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.4 });
      rawText(ctx, 'running && idle && speaker ≠ cat && contextCount > 1', 960, 360, { fonts: MONO, size: 36, weight: 600, color: p.accent });
      T(ctx, env, '有前文，却没在忙，也没回复', W / 2, 500, { size: 44, weight: 700 });
      T(ctx, env, '这一档不许报绿 —— 异常橙红闪', W / 2, 600, { size: 40, color: SC.warn });
      T(ctx, env, '跑动琥珀 · 有回复蓝 · 空闲绿 · 收工紫', W / 2, 700, { size: 32, color: alpha(p.ink, 0.62) });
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
    { id: 'recap', dt: 2.2, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'grid', { d: 0.35 });
      T(ctx, env, '十二段 · 一张面板', W / 2, 200, { size: 44, weight: 700 });
      D.RECAP.forEach((s, i) => {
        const c = i % 3, r = Math.floor(i / 3);
        const x = 380 + c * 500, y = 350 + r * 140;
        dot(ctx, x - 26, y - 12, 8, alpha(p.accent, 0.9));
        T(ctx, env, s, x, y, { size: 32, weight: 600, align: 'left', color: i === 11 ? p.accent : alpha(p.ink, 0.86) });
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
