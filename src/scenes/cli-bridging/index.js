// src/scenes/cli-bridging/index.js — 「CLI-bridging」宣传片 v6（120 s · 25 镜 · 4 幕 · 30 fps）
// 故事（一个视角 · 一条命令的旅程）：屏幕上一个游戏窗口 → 人点一下就有 → agent 碰不到（没有 API / 状态 / 回执）
//   → 所以每一步，都得你坐在前面替它点 → 那就给它一条命令（CLI-bridging）→
//   四段真跑一次（发现 / 观测 → 叫不通 exit 3 → 起游戏是人做的事 → 人起好 → 通了 → 等到条件成立才回 0）→
//   难的不是跑通一条命令：五种接法五种代价 → 为什么是现在（agent 会写代码了）→
//   跑得通 ≠ 做对 → 退出码四态 → 一行回执 → 在它用的那一端真跑一次 →
//   → 落：把黑盒，接成命令 → 模板 templates/bridgecli（你的第一个对象，从这里开始）
// 幕 3 不写产品名：只写五种「形态」（静态文件 / 进程内插件 / 内存·管道 / 窗口 / 外部接口）+ 各自代价
// 逐字稿（口播）见 ccbp:Project/Kotonoha/notes/promo-cli-bridging-narrative.md（v6）——屏上字幕是关键词，不是口播全文
// 连续性：全片一块 grid 底（d 不变，不换 pack）· 幕 2 四段链位不动 · 每镜 1–2 行字 · 字 ≥36px · 镜均 4.8 s
// 事实来源：ccbp:templates/skill package/CLI-bridging.md · ccbp:L3/CLI-bridging/G-假信号与坑.md
//           · workspace:tools/work/cli-bridging/products/hs2cli/{game,live}.go · templates/bridgecli/main.go
// 功能演示 = 纯模拟：读源码后把真实命令面 / 回执形状写成 DEMO 数据（agent 可读 · 可复用）。
import { K, makeSeg, hero, text, rect, dot, rawText, MONO, corners, cursor } from '../shared.js';

export const SEGMENTS = [
  { id: 's1', n: 1, name: '卡住', start: 0, end: 30 },
  { id: 's2', n: 2, name: '四段', start: 30, end: 74 },
  { id: 's3', n: 3, name: '难在哪', start: 74, end: 110.4 },
  { id: 's4', n: 4, name: '落', start: 110.4, end: 120 },
];

const NAME = 'CLI-bridging';
const { clamp, easeOutCubic, alpha } = K;
const RED = '#ff6a3d';   // 叙事状态色：断 / 失败 —— 只用在「叫不通（fail）」与「exit 3（codes）」两处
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
  ], cap: '人起好游戏，同一条命令就通：ok:true' },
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

// ── 幕 1 · 卡住（0–30）──────────────────────────────────────────────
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
  const { cfg, W, H } = env, p = cfg.palette;
  return makeSeg(env, t0, 's1', NAME, [
    // 冷开场：只有提示符与闪的光标 + 第一句口播（前 15 秒就要有信息）
    { id: 'boot', dt: 2.4, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      rawText(ctx, 'C:\\>', 160, 620, { fonts: MONO, size: 84, weight: 600, color: alpha(p.ink, 0.86), align: 'left' });
      if (Math.floor(lt * 2) % 2 === 0) rect(ctx, 352, 538, 34, 94, { fill: alpha(p.accent, 0.85) });
      cap(ctx, env, '屏幕上这个游戏，', lt, 2.4, { y: 880, size: 70 });
    } },
    { id: 'window', dt: 4.2, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      gameWindow(ctx, gt, env);
      cap(ctx, env, '它就开在屏幕上。', lt, 4.2, { y: 880, size: 70 });
    } },
    { id: 'click', dt: 4.4, draw(ctx, lt, gt) {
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
        text(ctx, 'shots\\entry.png · 102400 B', 960, 664, { fonts: MONO, size: 36, weight: 600, color: alpha(p.accent, 0.9 * k), align: 'center' });
      }
      cap(ctx, env, '人点一下，就有。', lt, 4.4, { y: 880, size: 70 });
    } },
    { id: 'blind', dt: 4.0, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      gameWindow(ctx, gt, env, { dash: true });
      cap(ctx, env, '换 agent，它碰不到这个窗口。', lt, 4.0, { y: 880, size: 70 });
    } },
    { id: 'missing', dt: 3.8, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      gameWindow(ctx, gt, env, { a: 0.18 });
      cap(ctx, env, '没有 API · 没有状态 · 没有回执', lt, 3.8, { y: 500, size: 78 });
    } },
    // 代价：每一步都得人坐着替它点（跟谁有关）
    { id: 'price', dt: 4.6, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      gameWindow(ctx, gt, env, { a: 0.16 });
      hero(ctx, env, '所以每一步，都得你坐在前面替它点。', lt, 4.6, { y: 500, size: 72 });
      if (lt < 2.4) {
        const k = (lt % 0.8) / 0.8;
        cursor(ctx, 1400 - k * 90, 690 - k * 60, 1.15, alpha(p.ink, 0.75));
      }
    } },
    { id: 'answer', dt: 2.6, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      gameWindow(ctx, gt, env, { a: 0.1 });
      hero(ctx, env, '那就给它一条命令。', lt, 2.6, { y: 500, size: 96 });
    } },
    { id: 'name', dt: 4.0, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      hero(ctx, env, 'CLI-bridging', lt, 4.0, { y: 430, size: 150 });
      cap(ctx, env, '给没有 API 的程序，接一层命令。', lt, 4.0, { y: 610, size: 46, weight: 600 });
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
        cps: d.cps ?? 40, t0: 0.3, size: 46, hl: d.hl, color: d.color,
      });
      cap(ctx, env, d.cap, lt, dt, { y: 930, size: 52, color: d.color });
    },
  });
  return makeSeg(env, t0, 's2', NAME, [
    { id: 'four', dt: 4.6, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      pipeTop(ctx, gt, env, undefined);
      cap(ctx, env, '四段：缺一段，就不算能调。', lt, 4.6, { y: 520, size: 68 });
    } },
    demoShot('discover', 5.4, 0, DEMO[0]),
    demoShot('observe', 5.4, 1, DEMO[1]),
    // 受阻 → 原因 → 出路 → 通了（先 fail 再 act）
    demoShot('fail', 6.0, 2, DEMO[3]),
    { id: 'notmine', dt: 4.6, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      hero(ctx, env, '它不替你起目标。', lt, 4.6, { y: 460, size: 92 });
      cap(ctx, env, '--launch 只给人用。', lt, 4.6, { y: 620, size: 48, weight: 600, color: p.accent, fonts: MONO });
    } },
    demoShot('act', 5.4, 2, DEMO[2]),
    demoShot('verify', 5.4, 3, DEMO[4]),
    { id: 'chain', dt: 7.2, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      K.textFade(ctx, '一条链，四条命令。', W / 2, 170, lt, 0.15, 7.0, { fonts: cfg.fonts, size: 46, weight: 700, color: alpha(p.ink, 0.8), dIn: 0.3, dOut: 0.2 });
      const rows = [
        ['发现', 'hs2cli game D:\\HS2 --json'],
        ['观测', 'hs2cli live status'],
        ['动作', 'hs2cli live shot --out shots\\entry.png --json'],
        ['验收', 'hs2cli live wait --until "scene=CharaStudio" --timeout 20'],
      ];
      rows.forEach(([k, c], i) => {
        const y = 290 + i * 98;
        const tIn = 0.35 + i * 0.35;
        K.textFade(ctx, k, 230, y, lt, tIn, 7.0, { fonts: cfg.fonts, size: 40, weight: 700, color: p.accent, align: 'left', dIn: 0.3, dOut: 0.2 });
        K.textFade(ctx, c, 470, y, lt, tIn, 7.0, { fonts: MONO, size: 32, weight: 600, color: alpha(p.ink, 0.92), align: 'left', dIn: 0.3, dOut: 0.2 });
        K.textFade(ctx, 'exit 0', 1700, y, lt, tIn, 7.0, { fonts: MONO, size: 32, weight: 600, color: p.accent, align: 'right', dIn: 0.3, dOut: 0.2 });
        rect(ctx, 230, y + 30, 1470, 1.5, { fill: alpha(p.ink, 0.14) });
      });
      // 脚注：那一次 exit 3 也在链上（真料，不抹掉）
      K.textFade(ctx, '动作 第一次：exit 3（桥不在场）→ 起好目标 → 0', 470, 290 + 4 * 98 + 2, lt, 2.0, 7.0, { fonts: cfg.fonts, size: 32, weight: 600, color: RED, align: 'left', dIn: 0.3, dOut: 0.2 });
    } },
  ]);
}

// ── 幕 3 · 难在哪（74–110.4）────────────────────────────────────────
function buildS3(env, t0 = 74) {
  const { cfg, W, H } = env, p = cfg.palette;
  const SHAPES = [
    ['静态文件', '读文件 · 解析', '不用它开着 · 只读原件'],
    ['进程内插件', '插件 + 本机 HTTP', '得先放进去 · 要它在线'],
    ['内存 / 管道', '共享内存 · 命名管道', '最快 · 只在它活着的时候'],
    ['窗口', '枚举窗口 · 截屏 · 合成输入', '最通用，也最脆'],
    ['外部接口', 'HTTPS · 命令行', '有接口就用 · 没有才造'],
  ];
  return makeSeg(env, t0, 's3', NAME, [
    { id: 'whyhard', dt: 4.4, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      hero(ctx, env, '难的不是跑通一条命令。', lt, 4.4, { y: 470, size: 92 });
    } },
    { id: 'shapes', dt: 9.6, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      K.textFade(ctx, '接法不同 —— 五种形态', W / 2, 196, lt, 0.15, 9.4, { fonts: cfg.fonts, size: 46, weight: 700, color: alpha(p.ink, 0.85), dIn: 0.3, dOut: 0.6 });
      K.textFade(ctx, '形态', 260, 296, lt, 0.3, 9.4, { fonts: cfg.fonts, size: 36, weight: 600, color: alpha(p.ink, 0.5), align: 'left', dIn: 0.3, dOut: 0.6 });
      K.textFade(ctx, '怎么接', 640, 296, lt, 0.3, 9.4, { fonts: cfg.fonts, size: 36, weight: 600, color: alpha(p.ink, 0.5), align: 'left', dIn: 0.3, dOut: 0.6 });
      K.textFade(ctx, '代价', 1200, 296, lt, 0.3, 9.4, { fonts: cfg.fonts, size: 36, weight: 600, color: alpha(p.ink, 0.5), align: 'left', dIn: 0.3, dOut: 0.6 });
      SHAPES.forEach(([name, how, trait], i) => {
        const y = 392 + i * 118;
        const tIn = 0.5 + i * 0.35;
        K.textFade(ctx, name, 260, y, lt, tIn, 9.4, { fonts: cfg.fonts, size: 46, weight: 700, color: p.accent, align: 'left', dIn: 0.3, dOut: 0.6 });
        K.textFade(ctx, how, 640, y, lt, tIn, 9.4, { fonts: cfg.fonts, size: 38, weight: 600, color: alpha(p.ink, 0.92), align: 'left', dIn: 0.3, dOut: 0.6 });
        K.textFade(ctx, trait, 1200, y, lt, tIn, 9.4, { fonts: cfg.fonts, size: 36, weight: 600, color: alpha(p.ink, 0.78), align: 'left', dIn: 0.3, dOut: 0.6 });
        rect(ctx, 260, y + 32, 1400, 1.5, { fill: alpha(p.ink, 0.12) });
      });
    } },
    { id: 'now', dt: 5.0, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      hero(ctx, env, '为什么是现在？', lt, 5.0, { y: 430, size: 96 });
      cap(ctx, env, 'agent 会写代码了 —— 卡住它的，是够得着黑盒的这一层。', lt, 5.0, { y: 600, size: 44, weight: 600 });
    } },
    { id: 'honest', dt: 3.8, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      hero(ctx, env, '跑得通，不等于做对了。', lt, 3.8, { y: 520, size: 96 });
    } },
    { id: 'codes', dt: 5.2, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      cap(ctx, env, '退出码不是布尔值 —— 它载语义。', lt, 5.2, { y: 250, size: 54 });
      const codes = [['0', '成功'], ['1', '语义失败'], ['2', '用法错'], ['3', '链路失败']];
      codes.forEach(([n, s], i) => {
        const x = 150 + i * 420;
        const k = easeOutCubic(clamp((lt - 0.2 - i * 0.2) / 0.45));
        rect(ctx, x, 360, 380, 190, { stroke: alpha(i === 3 ? RED : (i === 0 ? p.accent : p.ink), (i === 0 || i === 3 ? 0.85 : 0.3) * (0.4 + 0.6 * k)), lw: i === 0 || i === 3 ? 4 : 2 });
        text(ctx, n, x + 56, 484, { fonts: MONO, size: 92, weight: 700, color: i === 3 ? RED : (i === 0 ? p.accent : alpha(p.ink, 0.9)), align: 'left' });
        text(ctx, s, x + 176, 482, { fonts: cfg.fonts, size: 38, weight: 600, color: alpha(p.ink, 0.85), align: 'left' });
      });
    } },
    { id: 'receipt', dt: 4.4, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      corners(ctx, 150, 350, W - 150, 480, { color: alpha(p.accent, 0.55), lw: 3, c: 18 });
      K.textFade(ctx, DEMO[2].lines[1], W / 2, 432, lt, 0.2, 4.2, { fonts: MONO, size: 36, weight: 600, color: p.ink, dIn: 0.3, dOut: 0.2 });
      cap(ctx, env, '一行回执：成没成 · 写到哪 · 花多少。', lt, 4.4, { y: 560, size: 50, weight: 600 });
    } },
    { id: 'realrun', dt: 4.0, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      hero(ctx, env, '对不对 —— 在它用的那一端真跑一次。', lt, 4.0, { y: 520, size: 76 });
    } },
  ]);
}

// ── 幕 4 · 落（110.4–120）─────────────────────────────────────────
function buildS4(env, t0 = 110.4) {
  const { palette: p } = env.cfg;
  return makeSeg(env, t0, 's4', NAME, [
    { id: 'end', dt: 4.8, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      hero(ctx, env, '把黑盒，接成命令。', lt, 4.8, { y: 470, size: 104 });
      if (lt > 1.0) {
        rawText(ctx, 'C:\\>', 160, 880, { fonts: MONO, size: 64, weight: 600, color: alpha(p.ink, 0.78), align: 'left' });
        if (Math.floor(lt * 2) % 2 === 0) rect(ctx, 310, 822, 26, 68, { fill: alpha(p.accent, 0.85) });
      }
    } },
    { id: 'cta', dt: 4.8, draw(ctx, lt, gt) {
      stage(ctx, gt, env);
      cap(ctx, env, 'templates/bridgecli', lt, 4.8, { y: 350, size: 78, fonts: MONO });
      cap(ctx, env, '复制 → 改名 → 填四段 → 跑一遍', lt, 4.8, { y: 480, size: 50, weight: 600 });
      cap(ctx, env, '你的第一个对象，从这里开始。', lt, 4.8, { y: 590, size: 50, weight: 600, color: p.accent, tIn: 0.8 });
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
    ...buildS4(env, 110.4),
  ];
  // 边界落 3 位小数归一：累加浮点会让 prev.end 与 next.start 差 1e-14 → 采样点正好落在边界上时两镜同帧同画
  const r3 = (x) => Math.round(x * 1000) / 1000;
  for (const s of shots) { s.start = r3(s.start); s.end = r3(s.end); }
  soften(shots, 30, 0.8);
  soften(shots, 74, 0.8);
  soften(shots, 110.4, 0.8);
  const total = shots.reduce((m, s) => Math.max(m, s.end), 0);
  return { shots, total };
}
