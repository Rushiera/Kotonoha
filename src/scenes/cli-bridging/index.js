// src/scenes/cli-bridging/index.js — 「CLI-bridging」宣传片 v5（120 s · 26 镜 · 4 幕 · 30 fps）
// 故事（一个视角 · 一条命令的旅程）：它就在屏幕上 → agent 碰不到 → 那就给它一条命令 →
//   四段真跑一次（中途真断一次 ERR|NOT_RUNNING / exit 3）→ 不止一条（九件 · 契约 31 · 门禁 260）→
//   门禁只证形态（读源码字符串，注释里写了也算过）→ 业务在消费点真跑 → 落。
// 连续性：全片一块 grid 底（d 不变，不换 pack）· 幕 2 四段链位不动 · 每镜 1–2 行字 · 镜均 4.6 s
// 事实来源：ccbp:templates/skill package/CLI-bridging.md · ccbp:L3/CLI-bridging/{G-假信号与坑,B-门禁与对账}.md
//           · workspace:tools/work/cli-bridging/products/hs2cli/{game,live}.go · templates/bridgecli/main.go
// 功能演示 = 纯模拟：读源码后把真实命令面 / 回执形状写成 DEMO 数据（agent 可读 · 可复用）。
import { K, makeSeg, hero, text, rect, dot, rawText, MONO, corners, cursor } from '../shared.js';

export const SEGMENTS = [
  { id: 's1', n: 1, name: '它在屏幕上', start: 0, end: 30 },
  { id: 's2', n: 2, name: '四段', start: 30, end: 74 },
  { id: 's3', n: 3, name: '九件与门禁', start: 74, end: 112 },
  { id: 's4', n: 4, name: '落', start: 112, end: 120 },
];

const NAME = 'CLI-bridging';
const { clamp, easeOutCubic, alpha } = K;
const RED = '#ff6a3d';   // 叙事状态色：断 / 假 —— 只用在「叫不通」与「注释里写了也算过」两处
const STAGES = ['发现', '观测', '动作', '验收'];

// ── 全片同一块底（d 不变 → 镜间切过去不跳）───────────────────────────
const stage = (ctx, t, env) => K.pack('grid', ctx, t, { W: env.W, H: env.H, cfg: env.cfg }, { d: 0.42 });

// 字幕：一行，居中；淡入 0.3，镜尾前 0.25 淡出（record 跨整镜 → 不触发 shortText）
function cap(ctx, env, str, lt, dur, o = {}) {
  const { W, cfg } = env, p = cfg.palette;
  return K.textFlow(ctx, str, o.x ?? W / 2, o.y ?? 940, lt, o.tIn ?? 0.25, o.tOut ?? dur - 0.25, {
    fonts: o.fonts ?? cfg.fonts, size: o.size ?? 52, weight: o.weight ?? 700,
    color: o.color ?? p.ink, align: o.align ?? 'center',
    inDir: o.inDir ?? 'up', outDir: o.outDir ?? 'up',
    dist: o.dist ?? 14, dIn: o.dIn ?? 0.3, dOut: o.dOut ?? 0.25,
  });
}

// 幕 2 的四段链：位置 / 大小固定（全幕不动）
function pipeTop(ctx, t, env, active) {
  K.pack('pipe', ctx, t, { W: env.W, H: env.H, cfg: env.cfg }, { x: 0.5, y: 0.2, w: 1600, stages: STAGES, active });
}

// ── 功能演示数据（可声明 · 纯模拟）───────────────────────────────────
// 读 hs2cli 源码后的真实命令面与回执形状：game --json（game.go）· live status / live shot / live wait（live.go）。
export const DEMO = [
  { title: 'hs2cli · discover', cps: 40, lines: [
    '$ hs2cli game D:\\HS2 --json',
    '{"root":"D:\\\\HS2",…,"unity":{"version":"2018.4.22f1"}}',
  ], cap: '先证明：它是谁。' },
  { title: 'hs2cli · observe', cps: 40, lines: [
    '$ hs2cli live status',
    'bridge 127.0.0.1:18530 · pid=23116',
    'frame=48210 · scene=CharaStudio · recording=false',
  ], cap: '再读：它在哪一帧。' },
  { title: 'hs2cli · act', cps: 38, lines: [
    '$ hs2cli live shot --out shots\\entry.png --json',
    '{"ok":true,"out":"shots\\\\entry.png","bytes":102400,"consumptive":true}',
  ], cap: '每一刀，都留痕。' },
  { title: 'hs2cli · act', cps: 36, hl: [1], color: RED, lines: [
    '$ hs2cli live shot --out shots\\entry.png',
    'ERR|NOT_RUNNING|桥不在场（127.0.0.1:18530 无响应）',
  ], cap: '叫不通，也报得清楚：exit 3' },
  { title: 'hs2cli · verify', cps: 36, lines: [
    '$ hs2cli live wait --until "scene=CharaStudio" --timeout 20',
    '条件成立 scene=CharaStudio · 第 3 次探测 · frame=48210',
  ], cap: '等到条件成立，才回 0。' },
];

export const STAGE_WORDS = ['discover', 'observe', 'act', 'verify'];

// ── 幕 1 · 它在屏幕上（0–30）────────────────────────────────────────
const WX = { x0: 360, y0: 170, x1: 1560, y1: 760 };

// 屏幕上那个窗口：位置固定（镜间不动）· 内部有活的东西（扫描线 / 柔光）
function gameWindow(ctx, t, env, o = {}) {
  const { cfg } = env, p = cfg.palette;
  const a = o.a ?? 1;
  if (a <= 0.001) return;
  const { x0, y0, x1, y1 } = WX, w = x1 - x0, h = y1 - y0;
  ctx.save();
  ctx.globalAlpha *= a;
  // 窗口底 + 框（dash = 「碰不到」的框）
  ctx.fillStyle = alpha(p.ink, 0.035);
  ctx.fillRect(x0, y0, w, h);
  ctx.strokeStyle = alpha(p.ink, 0.26);
  ctx.lineWidth = 2;
  if (o.dash) ctx.setLineDash([14, 12]);
  ctx.strokeRect(x0, y0, w, h);
  ctx.setLineDash([]);
  // 标题栏
  ctx.fillStyle = alpha(p.ink, 0.055);
  ctx.fillRect(x0 + 1, y0 + 1, w - 2, 60);
  ctx.strokeStyle = alpha(p.ink, 0.14);
  ctx.beginPath(); ctx.moveTo(x0, y0 + 61); ctx.lineTo(x1, y0 + 61); ctx.stroke();
  for (let i = 0; i < 3; i++) dot(ctx, x0 + 30 + i * 24, y0 + 31, 6, alpha(p.ink, 0.28));
  rawText(ctx, 'HS2 · CharaStudio', x0 + 116, y0 + 41, { fonts: cfg.fonts, size: 28, weight: 600, color: alpha(p.ink, 0.82), align: 'left' });
  rawText(ctx, '1920×1080', x1 - 22, y0 + 40, { fonts: MONO, size: 24, weight: 500, color: alpha(p.ink, 0.42), align: 'right' });
  // 视口（活的内容）
  ctx.save();
  ctx.beginPath(); ctx.rect(x0 + 1, y0 + 62, w - 2, h - 63); ctx.clip();
  const gcx = x0 + w * 0.5, gcy = y0 + h * 0.56;
  const gr = ctx.createRadialGradient(gcx, gcy, 20, gcx, gcy, 430);
  gr.addColorStop(0, alpha(p.accent, 0.13));
  gr.addColorStop(1, alpha(p.accent, 0));
  ctx.fillStyle = gr;
  ctx.fillRect(x0, y0 + 62, w, h - 63);
  ctx.strokeStyle = alpha(p.ink, 0.11);
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x0, y0 + 396); ctx.lineTo(x1, y0 + 396); ctx.stroke();
  ctx.strokeStyle = alpha(p.ink, 0.17);
  ctx.strokeRect(x0 + 130, y0 + 300, 220, 96);
  ctx.strokeRect(x1 - 390, y0 + 268, 260, 128);
  ctx.strokeRect(gcx - 90, y0 + 206, 180, 190);
  const span = h - 63;
  const sy = y0 + 62 + (((t * 110) % span) + span) % span;
  ctx.fillStyle = alpha(p.accent, 0.09);
  ctx.fillRect(x0 + 1, sy, w - 2, 2);
  ctx.restore();
  // 角落读数
  rawText(ctx, 'scene=CharaStudio', x0 + 24, y1 - 22, { fonts: MONO, size: 26, weight: 500, color: alpha(p.ink, 0.5), align: 'left' });
  rawText(ctx, 'frame 48210', x1 - 24, y1 - 22, { fonts: MONO, size: 26, weight: 500, color: alpha(p.ink, 0.5), align: 'right' });
  ctx.restore();
}

function buildS1(env, t0 = 0) {
  const { cfg, W } = env, p = cfg.palette;
  return makeSeg(env, t0, 's1', NAME, [
    // 冷开场：只有提示符与闪的光标
    { id: 'boot', dt: 3.8, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      rawText(ctx, 'C:\\>', 160, 620, { fonts: MONO, size: 84, weight: 600, color: alpha(p.ink, 0.86), align: 'left' });
      if (Math.floor(lt * 2) % 2 === 0) rect(ctx, 352, 538, 34, 94, { fill: alpha(p.accent, 0.85) });
    } },
    { id: 'window', dt: 4.6, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      gameWindow(ctx, gt, env);
      cap(ctx, env, '它就开在屏幕上。', lt, 4.6, { y: 880, size: 70 });
    } },
    { id: 'click', dt: 4.8, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      gameWindow(ctx, gt, env);
      const p1 = easeOutCubic(clamp(lt / 1.1));
      const cx = 1700 + (960 - 1700) * p1;
      const cy = 820 + (430 - 820) * p1;
      if (lt < 1.35) cursor(ctx, cx, cy, 1.3, alpha(p.ink, 0.95));
      if (lt >= 1.18) K.sh.rings(ctx, 960, 430, lt - 1.18, { n: 3, r0: 16, r1: 200, period: 1.05, color: p.accent, lw: 3, a: 0.6 });
      const k = easeOutCubic(clamp((lt - 1.45) / 0.5));
      if (k > 0) {
        corners(ctx, 740, 250, 1180, 610, { color: alpha(p.accent, 0.8 * k), lw: 3, c: 20 });
        text(ctx, 'shots\\entry.png', 740, 660, { fonts: MONO, size: 30, weight: 600, color: alpha(p.accent, 0.9 * k), align: 'left' });
        text(ctx, '102400 B', 1180, 660, { fonts: MONO, size: 30, weight: 600, color: alpha(p.ink, 0.62 * k), align: 'right' });
      }
      cap(ctx, env, '人点一下，就有。', lt, 4.8, { y: 880, size: 70 });
    } },
    { id: 'blind', dt: 4.6, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      gameWindow(ctx, gt, env, { dash: true });
      cap(ctx, env, 'agent 碰不到它。', lt, 4.6, { y: 880, size: 70 });
    } },
    { id: 'missing', dt: 4.4, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      gameWindow(ctx, gt, env, { a: 0.18 });
      cap(ctx, env, '没有 API · 没有状态 · 没有回执', lt, 4.4, { y: 500, size: 78 });
    } },
    { id: 'answer', dt: 3.8, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      gameWindow(ctx, gt, env, { a: 0.1 });
      hero(ctx, env, '那就给它一条命令。', lt, 3.8, { y: 500, size: 96 });
    } },
    { id: 'name', dt: 4.0, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      hero(ctx, env, 'CLI-bridging', lt, 4.0, { y: 430, size: 150 });
      cap(ctx, env, '把黑盒对象，收成 agent 可调用的 CLI。', lt, 4.0, { y: 610, size: 46, weight: 600 });
    } },
  ]);
}

// ── 幕 2 · 四段（30–74）· 一条链真跑一次（功能演示 · 纯模拟）──────────
function buildS2(env, t0 = 30) {
  const { cfg, W, H } = env, p = cfg.palette;
  const demoShot = (id, dt, k, d) => ({
    id, dt,
    draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      pipeTop(ctx, gt, env, k);
      K.pack('term', ctx, lt, { W, H, cfg }, {
        x: 0.5, y: 0.56, w: 1700, title: d.title, lines: d.lines,
        cps: d.cps ?? 40, t0: 0.3, size: 46, hl: d.hl,
      });
      cap(ctx, env, d.cap, lt, dt, { y: 930, size: 52, color: d.color });
    },
  });
  return makeSeg(env, t0, 's2', NAME, [
    { id: 'four', dt: 4.8, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      pipeTop(ctx, gt, env, undefined);
      cap(ctx, env, '四段：缺一段，就不算能调。', lt, 4.8, { y: 520, size: 68 });
    } },
    demoShot('discover', 5.4, 0, DEMO[0]),
    demoShot('observe', 5.4, 1, DEMO[1]),
    demoShot('act', 5.8, 2, DEMO[2]),
    demoShot('fail', 6.2, 2, DEMO[3]),
    { id: 'notmine', dt: 4.8, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      hero(ctx, env, '它不替你起目标。', lt, 4.8, { y: 460, size: 92 });
      cap(ctx, env, '--launch 只给人用。', lt, 4.8, { y: 620, size: 48, weight: 600, color: p.accent, fonts: MONO });
    } },
    demoShot('verify', 5.6, 3, DEMO[4]),
    { id: 'chain', dt: 6.0, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      K.textFade(ctx, '一条链，四条命令。', W / 2, 230, lt, 0.15, 5.8, { fonts: cfg.fonts, size: 46, weight: 700, color: alpha(p.ink, 0.8), dIn: 0.3, dOut: 0.2 });
      const rows = [
        ['发现', 'hs2cli game D:\\HS2 --json'],
        ['观测', 'hs2cli live status'],
        ['动作', 'hs2cli live shot --out shots\\entry.png'],
        ['验收', 'hs2cli live wait --until scene=CharaStudio'],
      ];
      rows.forEach(([k, c], i) => {
        const y = 372 + i * 122;
        const tIn = 0.35 + i * 0.42;
        K.textFade(ctx, k, 300, y, lt, tIn, 5.8, { fonts: cfg.fonts, size: 46, weight: 700, color: p.accent, align: 'left', dIn: 0.3, dOut: 0.2 });
        K.textFade(ctx, c, 560, y, lt, tIn, 5.8, { fonts: MONO, size: 36, weight: 600, color: alpha(p.ink, 0.92), align: 'left', dIn: 0.3, dOut: 0.2 });
        K.textFade(ctx, 'exit 0', 1700, y, lt, tIn, 5.8, { fonts: MONO, size: 36, weight: 600, color: p.accent, align: 'right', dIn: 0.3, dOut: 0.2 });
        rect(ctx, 300, y + 34, 1400, 1.5, { fill: alpha(p.ink, 0.14) });
      });
    } },
  ]);
}

// ── 幕 3 · 九件与门禁（74–112）─────────────────────────────────────
function buildS3(env, t0 = 74) {
  const { cfg, W, H } = env, p = cfg.palette;
  const NODES = [
    { d: 0, t: 'products/  ·  9' },
    { d: 1, t: 'kkcli      KK 静态资产 + 运行态面板' },
    { d: 1, t: 'hs2cli     HS2 静态资产 + live 运行态' },
    { d: 1, t: 'starlitcli StarlitSeason 运行态' },
    { d: 1, t: 'cgsscli    CGSS 共享内存通道' },
    { d: 1, t: 'blendercli Blender 常驻场景' },
    { d: 1, t: 'ecloudcli  天翼云盘' },
    { d: 1, t: 'fiddlercli Fiddler 抓包' },
    { d: 1, t: 'unitycli   Unity 5.6 工程构建' },
    { d: 1, t: 'azurprocli Azur Promilia 登录界面' },
  ];
  return makeSeg(env, t0, 's3', NAME, [
    { id: 'nine', dt: 3.6, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      hero(ctx, env, '九个对象，同一个形。', lt, 3.6, { y: 470, size: 88 });
      cap(ctx, env, '九件独立二进制，不互相调用。', lt, 3.6, { y: 610, size: 44, weight: 600 });
    } },
    { id: 'names', dt: 4.4, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      K.pack('tree', ctx, lt, { W, H, cfg }, { x: 0.5, y: 0.52, size: 38, nodes: NODES, t0: 0.15, dur: 1.8 });
    } },
    { id: 'template', dt: 4.6, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      cap(ctx, env, 'templates/bridgecli', lt, 4.6, { y: 360, size: 76, weight: 700, fonts: MONO });
      cap(ctx, env, '复制 → 改名 → 填四段 → 过门禁', lt, 4.6, { y: 510, size: 48, weight: 600 });
      rawText(ctx, 'go build .  →  单二进制 · 零依赖', W / 2, 600, { fonts: MONO, size: 34, weight: 600, color: alpha(p.accent, 0.85) });
    } },
    { id: 'codes', dt: 4.8, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      cap(ctx, env, '退出码不是布尔值 —— 它载语义。', lt, 4.8, { y: 250, size: 54 });
      const codes = [['0', '成功'], ['1', '语义失败'], ['2', '用法错'], ['3', '链路失败']];
      codes.forEach(([n, s], i) => {
        const x = 150 + i * 420;
        const k = easeOutCubic(clamp((lt - 0.2 - i * 0.2) / 0.45));
        rect(ctx, x, 360, 380, 190, { stroke: alpha(i === 3 ? RED : (i === 0 ? p.accent : p.ink), (i === 0 || i === 3 ? 0.85 : 0.3) * (0.4 + 0.6 * k)), lw: i === 0 || i === 3 ? 4 : 2 });
        text(ctx, n, x + 56, 484, { fonts: MONO, size: 92, weight: 700, color: i === 3 ? RED : (i === 0 ? p.accent : alpha(p.ink, 0.9)), align: 'left' });
        text(ctx, s, x + 176, 482, { fonts: cfg.fonts, size: 38, weight: 600, color: alpha(p.ink, 0.85), align: 'left' });
      });
      rawText(ctx, 'NOT_FOUND · NOT_RUNNING · NOT_AVAILABLE · FAILED', W / 2, 650, { fonts: MONO, size: 34, weight: 600, color: alpha(p.accent, 0.8) });
    } },
    { id: 'contract', dt: 4.8, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      cap(ctx, env, '契约 v2 · 31 条 · A–G 七簇', lt, 4.8, { y: 220, size: 54 });
      const CL = [['A', '命令面'], ['B', '输出'], ['C', '退出码'], ['D', '判据'], ['E', '写面'], ['F', '版本构建'], ['G', '产品化']];
      CL.forEach(([l, s], i) => {
        const x = 90 + i * 252;
        const k = easeOutCubic(clamp((lt - i * 0.07) / 0.4));
        rect(ctx, x, 300, 230, 200, { stroke: alpha(i === 0 ? p.accent : p.ink, (i === 0 ? 0.9 : 0.26) * (0.35 + 0.65 * k)), lw: i === 0 ? 4 : 2 });
        text(ctx, l, x + 115, 392, { fonts: MONO, size: 58, weight: 700, color: i === 0 ? p.accent : alpha(p.ink, 0.82), align: 'center' });
        text(ctx, s, x + 115, 466, { fonts: cfg.fonts, size: 33, weight: 600, color: alpha(p.ink, 0.82), align: 'center' });
      });
      const k2 = easeOutCubic(clamp((lt - 1.0) / 1.0));
      rawText(ctx, '自动 27 · 人工 4 · 未机械化 0', W / 2, 600, { fonts: MONO, size: 44, weight: 700, color: p.ink });
      rect(ctx, 260, 632, 1400, 26, { stroke: alpha(p.ink, 0.25), lw: 2 });
      rect(ctx, 260, 632, 1400 * (27 / 31) * k2, 26, { fill: alpha(p.accent, 0.85) });
      rawText(ctx, '人工 4：B2 · D4 · E3 · E4', W / 2, 712, { fonts: MONO, size: 32, weight: 600, color: alpha(p.ink, 0.66) });
    } },
    { id: 'gate', dt: 4.8, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      const f = clamp((lt - 0.25) / 3.4);
      K.pack('checks', ctx, lt, { W, H, cfg }, { x: 0.3, y: 0.54, cols: 10, rows: 26, cell: 30, fill: f });
      rawText(ctx, `PASS ${String(Math.round(f * 260)).padStart(3, ' ')} / 260`, 1210, 470, { fonts: MONO, size: 80, weight: 700, color: p.accent });
      text(ctx, '门禁：26 项 × 10 目标', 1210, 560, { fonts: cfg.fonts, size: 46, weight: 700, color: p.ink, align: 'center' });
      text(ctx, '逐项 PASS / FAIL · 条款编号 = 检查项编号', 1210, 636, { fonts: cfg.fonts, size: 32, weight: 600, color: alpha(p.ink, 0.66), align: 'center' });
    } },
    { id: 'honest', dt: 3.6, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      hero(ctx, env, '门禁全绿，只证形态。', lt, 3.6, { y: 520, size: 96 });
    } },
    { id: 'source', dt: 4.0, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      hero(ctx, env, '它读的是源码字符串。', lt, 4.0, { y: 388, size: 78 });
      hero(ctx, env, '注释里写了，也算过。', lt, 4.0, { y: 540, size: 94, color: RED });
      rawText(ctx, 'B3 · B5 · C3 · E2', W / 2, 660, { fonts: MONO, size: 34, weight: 600, color: alpha(p.ink, 0.6) });
    } },
    { id: 'realrun', dt: 3.4, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      hero(ctx, env, '业务对不对 —— 在消费点真跑一次。', lt, 3.4, { y: 520, size: 80 });
    } },
  ]);
}

// ── 幕 4 · 落（112–120）───────────────────────────────────────────
function buildS4(env, t0 = 112) {
  const { palette: p } = env.cfg;
  return makeSeg(env, t0, 's4', NAME, [
    { id: 'end', dt: 4.4, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      hero(ctx, env, '把黑盒，接成命令。', lt, 4.4, { y: 470, size: 104 });
      if (lt > 1.0) {
        rawText(ctx, 'C:\\>', 160, 880, { fonts: MONO, size: 64, weight: 600, color: alpha(p.ink, 0.78), align: 'left' });
        if (Math.floor(lt * 2) % 2 === 0) rect(ctx, 310, 822, 26, 68, { fill: alpha(p.accent, 0.85) });
      }
    } },
    { id: 'card', dt: 3.6, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      hero(ctx, env, 'CLI-bridging', lt, 3.6, { y: 430, size: 118 });
      cap(ctx, env, '1 契约 · 1 模板 · 9 product · 1 门禁', lt, 3.6, { y: 590, size: 44, weight: 600, fonts: MONO });
    } },
  ]);
}

// 幕界叠化：前一镜尾延 x（fadeOut）· 后一镜头 x（fadeIn）→ 两镜重叠 = crossfade
function soften(shots, at, x) {
  const i = shots.findIndex((s) => Math.abs(s.start - at) < 1e-6);
  if (i <= 0) return;
  const a = shots[i - 1], b = shots[i];
  a.end = Math.round((a.end + x) * 1000) / 1000;
  a.fadeOut = x; a.fadeEase = 'linear';
  b.fadeIn = x; b.fadeEase = 'linear';
}

export function buildCliBridging(env) {
  const shots = [
    ...buildS1(env, 0),
    ...buildS2(env, 30),
    ...buildS3(env, 74),
    ...buildS4(env, 112),
  ];
  // 边界落 3 位小数归一：累加浮点会让 prev.end 与 next.start 差 1e-14 → 采样点正好落在边界上时两镜同帧同画
  const r3 = (x) => Math.round(x * 1000) / 1000;
  for (const s of shots) { s.start = r3(s.start); s.end = r3(s.end); }
  soften(shots, 30, 0.8);
  soften(shots, 74, 0.8);
  soften(shots, 112, 0.8);
  const total = shots.reduce((m, s) => Math.max(m, s.end), 0);
  return { shots, total };
}
