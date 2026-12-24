// src/scenes/acs/index.js — 「ACS」宣传片 v4（120 s · 5 幕 · 29 镜 · 30 fps）
// 故事线：一次操作 → 回执说成了 → 回读说没动 → 三种假成功 → 三层验证 → 那怎么每次回读？
//        → ACS（Run → Span → Event / evidence / verdict / 两闸 / 归因 / 缺通道）→ 代价与边界 → 收。
// 纪律：一屏一句 · 长镜为主（3.0–6.5 s · 无快切群）· 同一画面演进不换卡 · 数字只当证据用一次。
// 素材：kit.js PACKS 科技感新包（hudframe / statusled / datastream / circuit / globe / ringmeter / panelgrid / sparkline）。
// 形式：纯模拟的功能演示 —— 读源码后把真实运行结构画进画面，不真跑项目。
// 事实来源：ccbp:templates/skill package/ACS.md · ACS/01 · ACS/04 · ccbp:Project/ACS/project.md
import { K, makeSeg, hero, T, rect, dot, rawText, MONO } from '../shared.js';

export const SEGMENTS = [
  { id: 'a1', n: 1, name: '回执', start: 0, end: 25 },
  { id: 'a2', n: 2, name: '假成功', start: 25, end: 50 },
  { id: 'a3', n: 3, name: '机制', start: 50, end: 90 },
  { id: 'a4', n: 4, name: '边界', start: 90, end: 105 },
  { id: 'a5', n: 5, name: '收', start: 105, end: 120 },
];

const NAME = 'ACS';
const { clamp, easeOutCubic, alpha } = K;
const bg = (ctx, t, env, name, o = {}) => K.pack(name, ctx, t, { W: env.W, H: env.H, cfg: env.cfg }, o);
const ease = (lt, a, b) => easeOutCubic(clamp((lt - a) / Math.max(0.001, b - a)));

/** 幕内装配：item.id 写成完整 shot id（a1-receipt），makeSeg 的 prefix 只负责拼 —— 让 export-par 的 shot id 归属能对上 */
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

// ── 幕 1 · 回执（0–25）────────────────────────────────────────────
function buildA1(env, t0 = 0) {
  const { W, H } = env, p = env.cfg.palette;
  return mk(env, t0, 'a1', [
    { id: 'a1-receipt', dt: 5.5, chrome: false, grain: false, draw(ctx, lt, gt) {
      // 冷开：黑场 · 数据流底 · 一条「成了」的回执（打字机）
      bg(ctx, gt, env, 'datastream', { d: 0.35, r: 900, cols: 36 });
      const l1 = 'POST /op   { "op": "cmd.run", "args": { "line": "live state" } }';
      const l2 = 'HTTP/1.1 200 OK';
      const l3 = '{ "ok": true, "error": null }';
      const p1 = clamp(lt / 0.9), p2 = clamp((lt - 1.0) / 0.6), p3 = clamp((lt - 1.8) / 0.6);
      code(ctx, env, l1.slice(0, Math.floor(l1.length * p1)), 240, 400, { size: 36, color: alpha(p.ink, 0.5) });
      code(ctx, env, l2.slice(0, Math.floor(l2.length * p2)), 240, 530, { size: 88, weight: 700, color: alpha(p.ink, 0.96) });
      code(ctx, env, l3.slice(0, Math.floor(l3.length * p3)), 240, 650, { size: 46, weight: 600, color: p.accent });
      const blink = (Math.floor(lt / 0.42) % 2 === 0) ? 1 : 0.12;
      rect(ctx, 244, 678, 30, 46, { fill: alpha(p.accent, blink * 0.9) });
    } },
    { id: 'a1-believe', dt: 3.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'hudframe', { d: 0.7, r: 400 });
      hero(ctx, env, '它说：成了。', lt, 3.5, { y: 480, size: 116 });
      T(ctx, env, '200 · ok:true', W / 2, 640, { size: 36, color: alpha(p.ink, 0.55) });
    } },
    { id: 'a1-step', dt: 4.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'circuit', { d: 0.25, r: 760 });
      hero(ctx, env, '你信了。', lt, 4.0, { y: 330, size: 120 });
      T(ctx, env, '下一步，踩在它上面继续跑。', W / 2, 470, { size: 46, color: alpha(p.ink, 0.78) });
      const steps = ['回执', '下一步', '再下一步'];
      steps.forEach((s, i) => {
        const a = ease(lt, 0.5 + i * 0.55, 1.1 + i * 0.55);
        const x = 520 + i * 320, y = 800 - i * 96;
        frame(ctx, env, x, y - 66, 280, 74, { hot: a, fill: 0.09 });
        T(ctx, env, s, x + 140, y - 18, { size: 34, weight: 600, color: alpha(p.ink, 0.4 + 0.55 * a) });
      });
    } },
    { id: 'a1-read', dt: 4.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'matrix', { d: 0.25, r: 800 });
      term(ctx, env, 280, 120, 1360, 440, { title: 'GET /trace?run_id=r-…', hot: true });
      code(ctx, env, 'outcome: "ok"', 340, 280, { size: 38, weight: 600, color: alpha(p.ink, 0.8) });
      code(ctx, env, 'verdict: "NO_CHANGE"', 340, 380, { size: 60, weight: 700, color: p.accent });
      code(ctx, env, 'evidence: { sent: true, verdict: "NO_CHANGE" }', 340, 470, { size: 30, weight: 500, color: alpha(p.ink, 0.5) });
      hero(ctx, env, '回读：没动。', lt, 4.5, { y: 740, size: 100 });
    } },
    { id: 'a1-strike', dt: 3.5, chrome: false, grain: false, draw(ctx, lt, gt) {
      whiteField(ctx, env);
      sweepDark(ctx, gt, W, H);
      hero(ctx, env, '回执不是证据。', lt, 3.5, { y: 520, size: 150, color: p.ground });
      const u = clamp(lt / 1.6);
      rect(ctx, W / 2 - 500 * u, 640, 1000 * u, 18, { fill: alpha(p.ground, 0.9) });
    } },
    { id: 'a1-truth', dt: 4.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.55 });
      hero(ctx, env, '回读才是。', lt, 4.0, { y: 500, size: 180, color: p.accent });
      T(ctx, env, '看的是读回的那一个数。', W / 2, 660, { size: 44, color: alpha(p.ink, 0.7) });
    } },
  ]);
}

// ── 幕 2 · 假成功（25–50）─────────────────────────────────────────
function buildA2(env, t0 = 25) {
  const { W, H } = env, p = env.cfg.palette;
  const L3 = [
    ['过程', '日志有行 · exit 0 · 单测 PASS', '只说明「跑过」'],
    ['产物', '文件在盘 · 端点 200', '只说明「在」'],
    ['语义', '目标行为真的出现', '才算「成了」'],
  ];
  return mk(env, t0, 'a2', [
    { id: 'a2-ask', dt: 3.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'circuit', { d: 0.55, r: 700 });
      hero(ctx, env, '信了回执，会怎样？', lt, 3.0, { y: 470, size: 100 });
      T(ctx, env, '三种假成功 —— 都真的发生过。', W / 2, 620, { size: 42, color: alpha(p.ink, 0.66) });
    } },
    { id: 'a2-f1', dt: 4.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'datastream', { d: 0.22, r: 900, cols: 32 });
      T(ctx, env, '①', 190, 230, { size: 56, weight: 700, color: p.accent, align: 'left' });
      const bx = [200, 760, 1320], bw = 400, by = 290, bh = 130;
      const boxes = [['请求', 'POST /op'], ['队列', 'UI 线程'], ['目标', '没动']];
      const move = ease(lt, 0.5, 1.5);
      boxes.forEach(([name, sub2], i) => {
        const hot = i === 1 ? move : 0;
        frame(ctx, env, bx[i], by, bw, bh, { hot, fill: 0.09 });
        T(ctx, env, name, bx[i] + bw / 2, by + 64, { size: 44, weight: 700, color: alpha(p.ink, i === 2 ? 0.45 : 0.9) });
        code(ctx, env, sub2, bx[i] + bw / 2, by + 108, { size: 28, align: 'center', color: alpha(p.ink, i === 2 ? 0.35 : 0.55) });
      });
      const dx = bx[0] + bw / 2 + (bx[1] - bx[0]) * move;
      dot(ctx, dx, by - 26, 11, p.accent, 0.95);
      hero(ctx, env, '命令回了 ok。', lt, 4.5, { y: 620, size: 92 });
      T(ctx, env, '消息进了队列 —— 目标没动。', W / 2, 730, { size: 46, color: alpha(p.ink, 0.78) });
    } },
    { id: 'a2-f2', dt: 4.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'statusled', { d: 0.4, r: 700, cols: 26, rows: 6 });
      T(ctx, env, '②', 190, 230, { size: 56, weight: 700, color: p.accent, align: 'left' });
      const cw = 560, chh = 190, y = 300;
      frame(ctx, env, 190, y, cw, chh, { hot: 1, fill: 0.08 });
      T(ctx, env, '进程在', 190 + cw / 2, y + 90, { size: 56, weight: 700 });
      code(ctx, env, '壳在', 190 + cw / 2, y + 148, { size: 28, align: 'center', color: alpha(p.ink, 0.55) });
      frame(ctx, env, 1170, y, cw, chh, { hot: 1, fill: 0.08 });
      T(ctx, env, '端口 LISTEN', 1170 + cw / 2, y + 90, { size: 56, weight: 700 });
      code(ctx, env, 'HTTP 8 s → 超时', 1170 + cw / 2, y + 148, { size: 28, align: 'center', color: alpha(p.accent, 0.9) });
      hero(ctx, env, '进程在，端口通。', lt, 4.5, { y: 640, size: 92 });
      T(ctx, env, '壳在，游戏没在。', W / 2, 760, { size: 48, color: alpha(p.ink, 0.8) });
    } },
    { id: 'a2-f3', dt: 4.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'ledger', { d: 0.25, r: 760 });
      T(ctx, env, '③', 190, 230, { size: 56, weight: 700, color: p.accent, align: 'left' });
      const s0 = gt - lt;
      bg(ctx, gt, env, 'tree', { d: 0.9, r: 300, size: 40, t0: s0 + 0.35, dur: 1.2, nodes: [
        { d: 0, t: 'reports/' },
        { d: 1, t: 'runs/r-20261122-0006.trace.json' },
        { d: 1, t: 'feedback/r-20261122-0006.feedback.json' },
        { d: 1, t: 'gaps/' },
      ] });
      hero(ctx, env, '目录里有报告。', lt, 4.5, { y: 760, size: 88 });
      T(ctx, env, '落盘失败，只记一条 issue。', W / 2, 860, { size: 44, color: alpha(p.ink, 0.78) });
    } },
    { id: 'a2-cost', dt: 4.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'circuit', { d: 0.5, r: 760 });
      hero(ctx, env, '「跑过」被当成「做成了」。', lt, 4.0, { y: 440, size: 88 });
      T(ctx, env, '下一步，全部踩在错的状态上。', W / 2, 600, { size: 46, color: alpha(p.ink, 0.78) });
    } },
    { id: 'a2-three', dt: 4.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'matrix', { d: 0.2, r: 800 });
      T(ctx, env, '三层都绿，才算完。', W / 2, 190, { size: 76, weight: 700 });
      L3.forEach(([name, ex, tag], i) => {
        const a = ease(lt, 0.25 + i * 0.4, 0.75 + i * 0.4);
        const y = 280 + i * 180;
        frame(ctx, env, 190, y, 1540, 140, { hot: i === 2 ? a : a * 0.35, fill: 0.09 });
        T(ctx, env, name, 340, y + 88, { size: 50, weight: 700, color: alpha(i === 2 ? p.accent : p.ink, 0.25 + 0.75 * a) });
        code(ctx, env, ex, 520, y + 84, { size: 34, weight: 600, color: alpha(p.ink, 0.25 + 0.65 * a) });
        T(ctx, env, tag, 1480, y + 86, { size: 32, color: alpha(p.ink, 0.2 + 0.5 * a), align: 'right' });
      });
      T(ctx, env, '验收判据，只能是语义目标的正面陈述。', W / 2, 850, { size: 36, color: alpha(p.ink, 0.6) });
    } },
  ]);
}

// ── 幕 3 · 机制（50–90）───────────────────────────────────────────
function buildA3(env, t0 = 50) {
  const { W, H } = env, p = env.cfg.palette;
  const QS = ['现在什么状态', '这一下成没成', '没成，断在哪层'];
  const SP = ['context', 'tool', 'exec'];
  const EV = [
    ['sent', '发了什么 —— 完整入参'],
    ['verdict', '读回来的结论'],
    ['verified', '读回的依据'],
  ];
  const VS = [
    ['EFFECTIVE', '读回，与期望一致'],
    ['NO_CHANGE', '读了，没动'],
    ['UNVERIFIED', '没读回'],
  ];
  const G = [
    ['consumptive: true', '未确认', '400 CONSUMPTIVE_REQUIRED'],
    ['idempotency_key', '缺幂等键', '400 IDEMPOTENCY_KEY_REQUIRED'],
  ];
  const ST = [
    ['model', '目标选错'],
    ['context', '档案没写 · 字段没取到'],
    ['tool', '走错端点 · 参数面不全'],
    ['exec', '缺通道码 · 目标不在场 · 回读不一致'],
    ['product', '过程全绿 · 语义目标没达成'],
  ];
  const LM = [
    ['limited', 'no_control_tree'],
    ['failed', 'TARGET_NOT_RUNNING'],
  ];
  return mk(env, t0, 'a3', [
    { id: 'a3-ask', dt: 3.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'datastream', { d: 0.3, r: 900, cols: 30 });
      hero(ctx, env, '那，怎么让每一次操作，都能被回读？', lt, 3.5, { y: 500, size: 76 });
    } },
    { id: 'a3-what', dt: 4.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'globe', { d: 0.8, r: 230, y: 0.35 });
      hero(ctx, env, 'ACS', lt, 4.5, { y: 790, size: 150 });
      T(ctx, env, '把模型接到真实程序上 —— 并证明它真的动了的那一层。', W / 2, 890, { size: 42, color: alpha(p.ink, 0.82) });
      code(ctx, env, 'Agent Control Surface · 127.0.0.1:18590', W / 2, 960, { size: 28, align: 'center', color: alpha(p.accent, 0.8) });
    } },
    { id: 'a3-threeq', dt: 4.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'panelgrid', { d: 0.14, r: 700, cols: 5, rows: 3 });
      T(ctx, env, '它只回答三句话 ——', W / 2, 230, { size: 56, weight: 600, color: alpha(p.ink, 0.8) });
      QS.forEach((q, i) => {
        const a = ease(lt, 0.15 + i * 0.5, 0.6 + i * 0.5);
        T(ctx, env, q, W / 2, 430 + i * 160, { size: 80, weight: 700, color: alpha(i === 2 ? p.accent : p.ink, 0.12 + 0.88 * a) });
      });
    } },
    { id: 'a3-run', dt: 4.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'trace', { d: 0.3, r: 700, lanes: 5 });
      hero(ctx, env, '一次任务，一条 Run。', lt, 4.0, { y: 190, size: 80 });
      const g1 = ease(lt, 0.15, 0.8);
      frame(ctx, env, 180, 290, Math.max(120, 1560 * g1), 72, { hot: 1, fill: 0.08 });
      code(ctx, env, 'Run', 220, 340, { size: 38, weight: 700, color: p.accent });
      SP.forEach((s, i) => {
        const a = ease(lt, 0.5 + i * 0.35, 0.95 + i * 0.35);
        const x = 200 + i * 520;
        frame(ctx, env, x, 400, Math.max(80, 480 * a), 60, { hot: a, fill: 0.08 });
        code(ctx, env, s, x + 20, 440, { size: 30, weight: 600, color: alpha(p.ink, 0.3 + 0.6 * a) });
        for (let k = 0; k < 3; k++) {
          const aa = ease(lt, 0.9 + i * 0.3 + k * 0.08, 1.2 + i * 0.3 + k * 0.08);
          dot(ctx, x + 40 + k * 26, 500, 8, p.accent, 0.25 + 0.7 * aa);
        }
      });
      T(ctx, env, 'Run → Span → Event', W / 2, 680, { size: 60, weight: 700, color: alpha(p.ink, 0.9) });
      code(ctx, env, '实例  r-20261116-0001 · livo · 3 Span · 3 Event · outcome=ok', W / 2, 790, { size: 30, align: 'center', color: alpha(p.ink, 0.55) });
    } },
    { id: 'a3-ev', dt: 4.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'matrix', { d: 0.18, r: 820 });
      hero(ctx, env, '每一步，都有一份 evidence。', lt, 4.5, { y: 210, size: 74 });
      term(ctx, env, 240, 280, 1440, 470, { title: 'event.evidence — 写类必带', hot: true });
      EV.forEach(([k, v], i) => {
        const a = ease(lt, 0.3 + i * 0.35, 0.7 + i * 0.35);
        code(ctx, env, k + ':', 300, 420 + i * 100, { size: 40, weight: 700, color: alpha(i === 1 ? p.accent : p.ink, 0.25 + 0.7 * a) });
        T(ctx, env, v, 620, 420 + i * 100, { size: 40, weight: 600, color: alpha(p.ink, 0.25 + 0.65 * a), align: 'left' });
      });
      T(ctx, env, 'I5 —— 写类事件，必带 sent + verdict。', W / 2, 850, { size: 42, color: alpha(p.ink, 0.7) });
    } },
    { id: 'a3-verdict', dt: 4.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'matrix', { d: 0.18, r: 800 });
      T(ctx, env, 'verdict 只有三个 ——', W / 2, 210, { size: 66, weight: 700 });
      VS.forEach(([v, d2], i) => {
        const a = ease(lt, 0.25 + i * 0.3, 0.7 + i * 0.3);
        const x = 170 + i * 540;
        frame(ctx, env, x, 300, 500, 270, { hot: i === 2 ? a : a * 0.3, fill: 0.08 });
        code(ctx, env, v, x + 250, 430, { size: 52, weight: 700, align: 'center', color: alpha(i === 2 ? p.accent : p.ink, 0.25 + 0.75 * a) });
        T(ctx, env, d2, x + 250, 520, { size: 36, color: alpha(p.ink, 0.2 + 0.6 * a) });
      });
      T(ctx, env, '缺回读，一律 UNVERIFIED —— 不许默认成功。', W / 2, 700, { size: 44, weight: 600, color: alpha(p.ink, 0.8) });
    } },
    { id: 'a3-gate', dt: 4.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'circuit', { d: 0.3, r: 760 });
      T(ctx, env, '消耗性动作：先确认，再幂等。', W / 2, 230, { size: 72, weight: 700 });
      G.forEach(([a2, b, c], i) => {
        const k = ease(lt, 0.3 + i * 0.35, 0.8 + i * 0.35);
        const x = 200 + i * 780;
        frame(ctx, env, x, 340, 720, 300, { hot: k, fill: 0.09 });
        code(ctx, env, a2, x + 360, 450, { size: 44, weight: 700, align: 'center', color: alpha(p.ink, 0.25 + 0.7 * k) });
        T(ctx, env, b, x + 360, 530, { size: 40, color: alpha(p.ink, 0.2 + 0.6 * k) });
        code(ctx, env, c, x + 360, 600, { size: 28, align: 'center', color: alpha(p.accent, 0.25 + 0.65 * k) });
      });
      T(ctx, env, '未确认 → 零副作用。', W / 2, 760, { size: 44, weight: 600, color: alpha(p.ink, 0.8) });
    } },
    { id: 'a3-retry', dt: 3.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '超时 / 断线 → 先回读，不自动重试。', lt, 3.0, { y: 480, size: 76 });
      T(ctx, env, '消耗性动作 · 双向重试禁令。', W / 2, 620, { size: 42, color: alpha(p.ink, 0.68) });
    } },
    { id: 'a3-attr', dt: 4.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'ledger', { d: 0.22, r: 800 });
      T(ctx, env, '没成 —— 归到最深的失败 Span。', W / 2, 180, { size: 62, weight: 700 });
      ST.forEach(([nm, d2], i) => {
        const a = ease(lt, 0.2 + i * 0.18, 0.7 + i * 0.18);
        const y = 250 + i * 122;
        frame(ctx, env, 220, y, 1480, 100, { hot: i === 3 ? a : a * 0.25, fill: 0.09 });
        code(ctx, env, nm, 280, y + 64, { size: 40, weight: 700, color: alpha(i === 3 ? p.accent : p.ink, 0.25 + 0.7 * a) });
        T(ctx, env, d2, 620, y + 64, { size: 34, weight: 600, color: alpha(p.ink, 0.2 + 0.6 * a), align: 'left' });
      });
      T(ctx, env, '层未知不许留空 —— 附一条 next_probe。', W / 2, 960, { size: 36, color: alpha(p.ink, 0.66) });
    } },
    { id: 'a3-limited', dt: 4.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'hudframe', { d: 0.5, r: 480 });
      hero(ctx, env, '缺通道，不算失败。', lt, 4.0, { y: 410, size: 96 });
      LM.forEach(([k, c], i) => {
        const x = 330 + i * 700;
        frame(ctx, env, x, 520, 560, 120, { hot: i === 0 ? 1 : 0, fill: 0.08 });
        code(ctx, env, k, x + 280, 580, { size: 40, weight: 700, align: 'center', color: i === 0 ? p.accent : alpha(p.ink, 0.8) });
        code(ctx, env, c, x + 280, 622, { size: 26, align: 'center', color: alpha(p.ink, 0.55) });
      });
      T(ctx, env, '缺通道记成失败 → 归因永远错层。', W / 2, 760, { size: 42, color: alpha(p.ink, 0.74) });
    } },
  ]);
}

// ── 幕 4 · 边界（90–105）──────────────────────────────────────────
function buildA4(env, t0 = 90) {
  const { W, H } = env, p = env.cfg.palette;
  const B = ['不代起', '不取凭据', '不跨机', '不碰私密面'];
  return mk(env, t0, 'a4', [
    { id: 'a4-cost', dt: 3.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'eclipse', { d: 0.5 });
      hero(ctx, env, '最贵的不是代码 ——', lt, 3.5, { y: 500, size: 96 });
    } },
    { id: 'a4-launch', dt: 4.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'statusled', { d: 0.25, r: 720, cols: 24, rows: 6 });
      hero(ctx, env, '是每个目标，都要有人把它拉起来。', lt, 4.0, { y: 250, size: 70 });
      term(ctx, env, 330, 360, 1260, 300, { title: '没有拉起 → 不是失败的回执', hot: true });
      code(ctx, env, 'HTTP 503  TARGET_NOT_RUNNING', 380, 500, { size: 48, weight: 700, color: p.accent });
      code(ctx, env, 'launch: "…" → 由人拉起。服务不代起。', 380, 590, { size: 34, weight: 500, color: alpha(p.ink, 0.8) });
    } },
    { id: 'a4-bound', dt: 3.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'circuit', { d: 0.35, r: 780 });
      T(ctx, env, '边界 —— 它不做的事。', W / 2, 230, { size: 56, weight: 600, color: alpha(p.ink, 0.8) });
      B.forEach((s, i) => {
        const a = ease(lt, 0.15 + i * 0.3, 0.6 + i * 0.3);
        const c = i % 2, r = Math.floor(i / 2);
        const x = 400 + c * 620, y = 360 + r * 220;
        frame(ctx, env, x, y, 540, 160, { hot: a, fill: 0.08 });
        T(ctx, env, s, x + 270, y + 96, { size: 56, weight: 700, color: alpha(p.ink, 0.2 + 0.75 * a) });
      });
    } },
    { id: 'a4-human', dt: 4.0, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'panelgrid', { d: 0.15, r: 700, cols: 5, rows: 3 });
      hero(ctx, env, '判形结论归人。', lt, 4.0, { y: 440, size: 110 });
      T(ctx, env, '425 条扫过，27 个接入 —— 面板只读，不替人判。', W / 2, 610, { size: 44, color: alpha(p.ink, 0.8) });
    } },
  ]);
}

// ── 幕 5 · 收（105–120）───────────────────────────────────────────
function buildA5(env, t0 = 105) {
  const { W, H } = env, p = env.cfg.palette;
  const CURLS = [
    'curl 127.0.0.1:18590/health      → ok:true',
    'curl 127.0.0.1:18590/capability  → tiers[] · limitations[]',
    'curl 127.0.0.1:18590/ops         → count=21 · coverage.missing=[]',
  ];
  return mk(env, t0, 'a5', [
    { id: 'a5-self', dt: 4.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'scanbar', { d: 0.4 });
      hero(ctx, env, '三十秒自检。', lt, 4.5, { y: 260, size: 88 });
      CURLS.forEach((s, i) => {
        const on = ease(lt, 0.4 + i * 0.5, 0.8 + i * 0.5);
        const y = 430 + i * 120;
        dot(ctx, 200, y - 10, 10, alpha(p.accent, 0.35 + 0.65 * on));
        code(ctx, env, s, 250, y, { size: 34, weight: 500, color: alpha(p.ink, 0.45 + 0.5 * on) });
      });
      T(ctx, env, '三条都过 = 活着，且面齐。', W / 2, 850, { size: 42, color: alpha(p.ink, 0.72) });
    } },
    { id: 'a5-final', dt: 4.0, chrome: false, grain: false, draw(ctx, lt, gt) {
      whiteField(ctx, env);
      sweepDark(ctx, gt, W, H);
      hero(ctx, env, '回执不是证据，', lt, 4.0, { y: 470, size: 130, color: p.ground });
      hero(ctx, env, '回读才是。', lt, 4.0, { y: 640, size: 150, color: p.ground });
      const u = clamp(lt / 3.6);
      rect(ctx, W / 2 - 520 * u, 700, 1040 * u, 18, { fill: alpha(p.ground, 0.9) });
    } },
    { id: 'a5-end', dt: 6.5, draw(ctx, lt, gt) {
      bg(ctx, gt, env, 'globe', { d: 0.55, r: 240, y: 0.32 });
      hero(ctx, env, 'ACS · 18590', lt, 6.5, { y: 720, size: 150 });
      T(ctx, env, '回执不是证据，回读才是。', W / 2, 810, { size: 46, color: p.accent });
      code(ctx, env, 'Agent Control Surface · 127.0.0.1:18590', W / 2, 880, { size: 28, align: 'center', color: alpha(p.ink, 0.55) });
    } },
  ]);
}

export function buildAcs(env) {
  const shots = [
    ...buildA1(env, 0), ...buildA2(env, 25), ...buildA3(env, 50),
    ...buildA4(env, 90), ...buildA5(env, 105),
  ];
  const total = shots.reduce((m, s) => Math.max(m, s.end), 0);
  return { shots, total };
}
