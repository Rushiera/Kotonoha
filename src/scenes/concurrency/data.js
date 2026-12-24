// data.js — 「并发协议」宣传片 v3 的数据模型（纯模拟 · 读码后的真实运行结构）
// 事实来源（读码取证 · 2026-12-24）：
//   ccbp:L3/并发协议/UI-面板与界面.md（v0.351）+ 01-页签刷新与实体条.md · 02-弹层菜单与排序条.md
//   ccbp:L3/并发协议/ARCH-架构图与星图.md（v0.290）+ 01-三视图与契约.md
//   ccbp:L3/并发协议/WIT-见证者与发布.md（v0.324）· DATA-索引与档案/02-排序与整理卡.md · RUN-运行与开关.md
//   workspace:并发协议/panel/{Web/index.html, VerifyStore.cs, CardGen.cs, ProjectRank.cs}
//   ccbp:Project/并发协议/{project.md (v0.377), design-project-rank.md, history/arch/*.js}
//   实测读数：GET /api/health · GET /api/apps（2026-12-24 18:21）· state/projects/index.json（total 48 · passed 41 · 18:18）
//     · state/flow/order.json（2026-12-22 08:31 · 48 / 42 / 0-10-33-5）· state/flow/projects-meta.json（47 键）
// 用法：scene 只读本文件 —— 改一个数 / 一个名字，画面与文案同步（agent 可读第一）。
// 纪律：这里全是**结构名与读数**，不写画面坐标；坐标归 index.js。

export const PORT = '127.0.0.1:8767';

// ── 面板壳：四页签 + 顶栏四键（UI 域 §一 / 02 子域） ──
export const TABS = ['调度', '运行', '项目', '工作'];
export const TAB_USE = [
  ['调度', '委托单 · 相位', '开关 · 待授权'],
  ['运行', '应用胶囊', '挂载 · 健康探活'],
  ['项目', '索引卡 · 整理卡', '两套卡面'],
  ['工作', '分类块 · 项目区', '点卡建猫'],
];
export const TOPBAR = [
  ['调试模式', '关', false],
  ['全局暂缓', '关', false],
  ['调度器', '运行中 · 22s', true],
  ['见证者', '在场', true],
];
export const OPS = [
  '点项目卡建猫',
  '挂载应用胶囊',
  '两套卡面翻面',
  '读整理卡',
  '拍板写回',
  '四区推荐序',
  '画架构图 · 星图',
];

// ── 工作页 · 项目区（0.340 分类块半行 · 0.341 工具链四类 → 6 类 + 未分类 · 0.344 归档不出卡） ──
// 计数 = state/flow/projects-meta.json（47 键 · 2026-12-03）+ 1 张无 kind 卡 = 48 张索引卡（2026-12-24 18:18 实读）
export const WORK_BLOCKS = [
  ['底层', 5], ['工具·通用', 6], ['工具·编辑', 6],
  ['工具·KK', 2], ['工具·取证', 13], ['应用', 15], ['未分类', 1],
];
export const NEWCAT = ['建猫', '挂前文', '开新会话'];
export const CARD_MENU = ['登记整理（整理轮）', '手工投递', '打开仓库页', '打开架构图', '复制项目名'];

// ── 运行页 · 应用胶囊（apps.json · GET /api/apps 2026-12-24 18:21 实测） ──
export const APPS = [
  ['ComfyDock', 8971, '在线', true],
  ['KK Fetch', 8765, '在线', true],
  ['ApiSiteAnalyzer', 18100, '在线', true],
  ['KK Manager', 8539, '在线', true],
  ['LosslessScaling', 0, '离线', false],
  ['CCBP', 0, '不可判', false],
];
export const APP_MENU = ['打开页面', '启停', '重启', '改名', '挂载到工作区…'];
export const MOUNT_PICK = [
  ['并发协议', false], ['Kotonoha', true], ['ACS', false],
  ['CLI-bridging', false], ['Mau', false], ['FileClean', false],
];

// ── 项目页 · 两套卡面 + 整理卡（UI 01/02 子域 · VerifyStore.ParseCard · 0.272 / 0.273） ──
export const ROUTE_CARD = ['整理行', '路线', '决策点', '实测', '投递实体行'];
export const CARD_VIEWS = ['按路线', '按 todo'];
export const CARD_CLASS = ['待拍板', '开工', '报告 · N 段（只读）'];

// ── 出方向 · 整理卡（VerifyStore.cs 模板 12 条所见：写卡二选一首行） ──
export const DIRECTIONS = [
  '做成什么样',
  '做工顺序',
  '边界条件',
  '决策点（≥3 个选项 + 各解决什么 + 推荐）',
];
export const VERIFY_PARSER = [
  ['待拍板 / 疑问 / 需拍板 / 需人定', '疑问（question）'],
  ['可直接开工 / 可开工 / 路线 / 建议现在', '开工（work）'],
  ['其余', '报告段 · 只读（report）'],
];

// ── 拍板写回（0.273 · 整理弹层 · 委托卡按钮） ──
export const DECIDE_LINE = '- **拍板**：<选项> · yyyy-MM-dd HH:mm · 人';
export const VERIFY_MODES = ['普通', '专家', '精通'];
export const EFFORT = ['low', 'high', 'max'];

// ── 四区推荐序（design-project-rank.md · state/flow/order.json 2026-12-22 08:31 实测） ──
export const ZONES = [
  ['焦点', 0, '正在开发 / 显式 pin'],
  ['待办', 10, '有欠活 且 3 天内动过'],
  ['沉寂', 33, '其余（含久未动仍欠活）'],
  ['归档', 5, '人工拖放 · 不参与推荐序计算'],
];
export const ORDER_READ = { at: '2026-12-22 08:31', projects: 48, scored: 42, anomalies: 81 };
export const HEAT_SAMPLE = { pid: 'Kotonoha', heat: 40.3, recent50: 12, gitWeek: 63, tier: '可派', priority: 1.8 };

// ── 架构图三视图（ARCH 域 · archkit · history/arch/<pid>.js） ──
export const ARCH_VIEWS = [
  ['愿景', '要变成什么'],
  ['现在', '现在是什么、差什么'],
  ['演进', '怎么走到今天'],
];
export const ARCH_CHECKS = [
  '8 / 8b · 愿景与现在不同构',
  '9 · assert 全过',
  '10 · 覆盖 CHANGELOG 版本',
  '11 · 快照条目是现有路径前缀',
  '12 · 缺口页 ↔ todo 双向对账',
];
export const GAP_ITEMS = [
  '委托台两段待一次真派活',
  'brief 派单端到端未跑',
  '三层热重载（Contract / Core / Host）未落',
  '整理提示词多套未真链验',
  '排序器「卡片内容变化不重算」',
];
export const EVOLVE_NODES = ['v0.2–v0.25', 'v0.56–v0.140', 'v0.184–v0.231', 'v0.290', 'v0.377'];

// ── 项目星图（projects.js v0.4 · 2026-11-14 · 37 项目 · 层 + 角色） ──
export const STAR_BANDS = [
  ['场景', 17, '成品：拿掉它，底层能力仍独立成立'],
  ['能力', 16, '手段：换掉它，上层只改适配'],
  ['基座', 4, '地基：离了它，上层语义要重写'],
];
export const STAR_ROLES = ['平台', '运行时库', '工具链', '观测台', '规范', '资产', '参照', '适配器', '应用'];
export const STAR_CARDS = [
  ['Hime · Unity 二开', 'done', '应用'],
  ['ACS · 控制面标准', 'partial', '规范'],
  ['Mau · 自举地基', 'done', '运行时库'],
  ['并发协议 · 调度与索引', 'done', '平台'],
  ['Vault · 凭据中介', 'plan', '平台'],
  ['sms-szfang · 恶意样本取证', 'partial', '应用'],
];

// ── 见证者（WIT 域 · Witness.cs · 11 能力） ──
export const WITNESS_CAPS = ['星图', '架构图', 'Git 图谱', '历史', '台账', '版本更新', '原件归档', '星图对账', 'L3 对账', '委托流转', '模块生命周期'];
export const STALE_TIERS = [['人工与收工级', '168 h / 30 d'], ['流水级', '24 h / 7 d']];
export const INSTANT = ['星图对账', 'L3 对账', '模块生命周期'];
export const WITNESS_PAGE = { sections: 18, clickable: 897, kpi: 14, caps: 11, rows: 674, feed: 189 };
export const SITE_TIERS = [['public', 21], ['full', 37]];

// ── 常驻实体条（UI 01 子域 · 状态色六档 + 排序） ──
export const CAT_STATES = [
  ['空闲', 'ok', 'contextCount ≤ 1'],
  ['有回复', 'blue', '末条猫说且已收口'],
  ['跑动', 'amber', '统一显示「N 次调用」'],
  ['异常', 'warn', '有前文却没在忙也没回复'],
  ['收工', 'purple', '已收工核销 / 有未尽事宜'],
  ['未运行', 'gray', '灰显不可点'],
];
export const CAT_SORT = ['主干', '常驻（端口序）', '常驻尾档 · Akasha → 领航员', '任务猫'];
export const CAT_MENU = ['新会话', '暂停', '继续', '前文整理（代读后重开）', '前文整理（自己整理）', '交接收工', '复制猫名', '复制端口', '新标签打开'];

// ── 索引卡（index.json 2026-12-24 18:18 实读） ──
export const INDEX_NOW = { total: 48, passed: 41, at: '2026-12-24 18:18' };

// ── 收尾回望 ──
export const RECAP = ['四页签', '工作页 · 项目区', '运行页 · 挂载', '项目页 · 两套卡面', '出方向 · 整理卡', '拍板写回', '四区推荐序', '画架构图', '项目星图', '见证者 · 11 能力', '实体条 · 六档', '收敛'];

// ══════════════════════════════════════════════════════════════════
// v4 · 真实面板视觉 + 真实读数（2026-12-24 读码 / 实测 · 出处见 panelkit.js 头）
// ══════════════════════════════════════════════════════════════════

// :root 变量（index.html L8-13）
export const STYLE = {
  bg: '#0f1115', panel: '#161a21', panel2: '#1b2028', line: '#242a34',
  txt: '#d8dee9', dim: '#8b95a5', accent: '#4f9cf9',
  ok: '#4cba7c', warn: '#e0b355', err: '#e0605e', idle: '#5c6675',
  gold: '#e8b93e', cyan: '#56c8e8',
};

// 四区推荐序（state/flow/order.json · 2026-12-22 08:31 实读）——[pid, heat, recent50]
export const RANK = {
  totals: { projects: 48, scored: 42, focus: 0, todo: 10, quiet: 33, archive: 5, anomalies: 81 },
  focus: [],
  todo: [
    ['Kotonoha', 40.3, 12], ['CloudDrive2', 34.7, 1], ['Mau', 30.1, 14], ['FileClean', 18.9, 4],
    ['Livo', 15, 3], ['ClashVerge', 13.1, 1], ['uncensored', 13.1, 0], ['EndfieldKatsu', 10.9, 0],
    ['KkFetch', 9.3, 2], ['ThrottleStop', 9.2, 1],
  ],
  quiet: [
    ['azupro', 37.8, 10], ['OfflineNovel', 10, 0], ['Hime', 9.3, 0], ['CGSS-DMM', 8.3, 0],
    ['协商知识库', 8, 0], ['SCSPLauncher', 8, 0], ['Cosmoteer', 8, 0], ['StarlitSeason', 8, 0],
    ['BOSS直聘', 8, 0], ['Gakumas', 8, 0], ['TradingView', 8, 0], ['EidolonCGSS', 8, 0],
    ['CharForge', 7.9, 2], ['CLI-bridging', 5, 0], ['并发协议', 4.9, 0], ['Akasha', 4, 0],
    ['ComfyDock', 2.3, 0], ['ApiSiteAnalyzer', 1.9, 0], ['ACS', 1.9, 0], ['QQBotB', 1.8, 0],
    ['REA', 1.8, 0], ['IDA', 1.8, 0], ['KKManager', 1.7, 0], ['sc2api-listen', 1.7, 0],
    ['Vault', 1.7, 0], ['rs_jxl', 1.7, 0], ['LosslessScaling', 1.7, 0], ['CGSE_CORE', 1.7, 0],
    ['sms-szfang', 1.7, 0], ['Xmap', 1.7, 0], ['CobaltStrike', 1.7, 0], ['ECC', 1.7, 0],
    ['领航员', 0, 0],
  ],
  archive: [
    ['TsuruPeta', 8, 0], ['FileSync', 1.7, 0], ['MOSSCatalog', 1.7, 0], ['SC2Replay', 1.7, 0], ['CatGame', 8, 0],
  ],
};

// 工作页分类块（state/flow/projects-meta.json · 2026-12-03 · 47 键 + 1 无 kind = 48 张索引卡）
export const WORK_GROUPS = [
  ['底层', ['ACS', 'Akasha', 'ApiSiteAnalyzer', 'Mau', '并发协议']],
  ['工具·通用', ['ClashVerge', 'FileClean', 'FileSync', 'LosslessScaling', 'QQBotB', 'Vault']],
  ['工具·编辑', ['CGSE_CORE', 'CharForge', 'ComfyDock', 'Livo', 'MOSSCatalog', 'rs_jxl']],
  ['工具·KK', ['KKManager', 'KkFetch']],
  ['工具·取证', ['CobaltStrike', 'ECC', 'IDA', 'Xmap', 'REA', 'SC2Replay', 'ThrottleStop', 'CLI-bridging', 'Cli-hs2', 'Cli-kk', 'Cli-starlit', 'sc2api-listen', 'sms-szfang']],
  ['应用', ['azupro', 'BOSS直聘', 'CGSS-DMM', 'CatGame', 'CloudDrive2', 'Cosmoteer', 'EidolonCGSS', 'Gakumas', 'Hime', 'OfflineNovel', 'SCSPLauncher', 'StarlitSeason', 'TradingView', 'TsuruPeta', '协商知识库']],
  ['未分类', ['uncensored']],
];

// 运行页 · 应用（GET /api/apps 2026-12-24 23:33 实读 · 20 条）——[group, name, port, state, auto]
export const APPS2 = [
  ['宿主', 'Mau', 8080, 'online', true],
  ['工具链', 'ComfyDock', 8971, 'online', true],
  ['工具链', 'ApiSiteAnalyzer', 18100, 'online', true],
  ['工具链', 'A.C.S.', 18590, 'online', true],
  ['工具链', 'ClashVerge', 0, 'online', true],
  ['工具链', '领航员', 8790, 'offline', false],
  ['项目工具', 'KK Fetch', 8765, 'online', false],
  ['项目工具', 'KK Manager', 8539, 'online', false],
  ['项目工具', 'KK Clean', 18630, 'online', false],
  ['项目工具', 'OfflineNovel', 62022, 'offline', false],
  ['游戏工具', 'LosslessScaling', 0, 'offline', false],
  ['游戏工具', 'StarlitSeason', 0, 'offline', false],
  ['游戏工具', 'CGSS', 0, 'offline', false],
  ['游戏工具', '学マス', 0, 'offline', false],
  ['游戏工具', 'Song for Prism', 0, 'offline', false],
  ['QQ', 'QQ mod-B', 9222, 'offline', false],
  ['知识库', '协商知识库', 8788, 'offline', false],
  ['目录', 'CCBP', 0, 'unknown', false],
  ['目录', 'Maudata', 0, 'unknown', false],
  ['目录', 'WorkSpace', 0, 'unknown', false],
];

// 常驻实体猫（GET :8080/api/v1/cats 2026-12-24 23:33 实读 · 26 只取 14）——[name, state, tag]
export const CATS = [
  ['majordomo', 'busy', '16 次调用'],
  ['Kotonoha上工-11', 'busy', '85 次调用'],
  ['Kotonoha上工-15', 'busy', '21 次调用'],
  ['Kotonoha上工-10', 'news', '有回复'],
  ['Kotonoha上工-13', 'news', '有回复'],
  ['R喵7', 'stalled', '异常'],
  ['R喵4', 'stalled', '异常'],
  ['CLI-bridging上工-25', 'news', '有回复'],
  ['R喵喵', 'idle', '空闲'],
  ['R喵喵喵', 'idle', '空闲'],
  ['Akasha', 'idle', '空闲'],
  ['R喵', 'idle', '空闲'],
  ['R喵8', 'idle', '空闲'],
  ['CharForge上工-24', 'idle', '空闲'],
];

// 工作页 · 行首挂载应用（state/knobs/app-mounts.json + /api/apps mounts 实读）
export const MOUNTS = {
  ACS: ['A.C.S.', 18590, 'online'],
  ClashVerge: ['ClashVerge', 0, 'online'],
  ComfyDock: ['ComfyDock', 8971, 'online'],
  Mau: ['Mau', 8080, 'online'],
  KkFetch: ['KK Fetch', 8765, 'online'],
  KKManager: ['KK Manager', 8539, 'online'],
  ApiSiteAnalyzer: ['ApiSiteAnalyzer', 18100, 'online'],
  OfflineNovel: ['OfflineNovel', 62022, 'offline'],
  SCSPLauncher: ['Song for Prism', 0, 'offline'],
};

// 工作页 · 行内活实体（cat 名 + state）——真名取自 cats 快照
export const LIVE = {
  Kotonoha: [['Kotonoha上工-11', 'busy', '85 次调用']],
  CharForge: [['CharForge上工-24', 'idle', '空闲']],
  'CLI-bridging': [['CLI-bridging上工-25', 'news', '有回复']],
  azupro: [['azupro上工-19', 'idle', '空闲']],
  ClashVerge: [['ClashVerge上工-13', 'news', '有回复']],
};

// 项目卡（state/projects/*.json 实读 · index.json 2026-12-24 18:18）
export const CARD_KOTONOHA = {
  pid: 'Kotonoha', pk: '', title: '自研 · 代码出 MV', ver: 'v2.70', st: ['未委托', 'st-undel'],
  zone: '#1 待办', bad: false,
  rows: [
    { cls: 'wvrow', grp: '整理', desc: '已整理 · 2 分钟前', tg: '2 分钟前' },
    { cls: 'wvman', grp: '手工', desc: '开工Kotonoha', tg: '投递' },
    { cls: 'wvit', grp: '开工', desc: '宣传片 v2.3（v2.54）她过稿', tg: '2 决策' },
    { cls: 'wvdec rec', grp: '决策', desc: '交付形态：只交 preview / 全片导出', tg: '推荐' },
    { cls: 'wvit', grp: '开工', desc: '三支项目宣传片（并发协议 / ACS / CLI-bridging）她过稿', tg: '1 决策' },
    { cls: 'wvdec', grp: '决策', desc: '并发协议片：面板主线 12 段', tg: '推荐' },
    { cls: 'wvstat', grp: '实测', desc: 'check 三档 0 notes · promo-selftest 17/17', tg: '' },
    { cls: 'wvval', grp: '验证', desc: '实测每条路线的可行性 · 按数据重排推荐', tg: '' },
  ],
  badges: [['条目 2', 'todo'], ['🟡 0', 'part'], ['🔵 0', 'none'], ['异常 1', 'anom']],
};

export const CARD_PROTOCOL = {
  pid: '并发协议', pk: '底层', pkCls: 'pk-base', title: '跨项目并发调度 + 项目档案索引平台（工具层）',
  ver: 'v0.377', st: ['未委托', 'st-undel'], zone: '#25 沉寂', bad: false,
  rows: [
    { cls: 'wvrow', grp: '整理', desc: '未整理 · 点整行开始', tg: '' },
    { cls: 'wvman', grp: '手工', desc: '开工并发协议', tg: '投递' },
    { cls: 'wvrep', grp: '报告', desc: '报告 · 6 段（只读）', tg: '' },
  ],
  badges: [['条目 50', 'todo'], ['🟡 2', 'part'], ['🔵 1', 'none'], ['异常 1', 'anom']],
};

export const CARD_MAU = {
  pid: 'Mau', pk: '底层', pkCls: 'pk-base', title: '唯一正用仓库——Go CAT5 主仓', ver: '0.36.9',
  st: ['未委托', 'st-undel'], zone: '#3 待办', bad: false,
  rows: [
    { cls: 'wvrow', grp: '整理', desc: '已整理 · 1 小时前', tg: '1 小时前' },
    { cls: 'wvman', grp: '手工', desc: '开工Mau', tg: '投递' },
    { cls: 'wvit', grp: '开工', desc: '工具面 / 会话 / 部署 / 重启', tg: '3 决策' },
  ],
  badges: [['条目 36', 'todo'], ['🟡 1', 'part'], ['🔵 0', 'none'], ['异常 0', 'anom']],
};

// 按 todo 卡面（Kotonoha · todo.md 逐条）
export const TODO_ROWS = [
  ['未分组', '宣传片 v2.3（v2.54）她过稿', '#1'],
  ['未分组', '三支项目宣传片（并发协议 / ACS / CLI-bridging）她过稿', '#2'],
];

// 项目菜单（openProjectMenu · index.html L5372）· 工作页行菜单（upMenu · L6102）
export const PROJ_MENU = ['登记整理（整理轮）', '手工投递', null, '打开仓库页', '打开架构图', null, '复制项目名'];
export const UP_MENU = ['上工（跟随全局挡位）', '上工 · high', '上工 · max', null, '打开项目卡（项目页）', '打开仓库页', '登记整理轮', null, '复制项目名'];

// 猫菜单（cmenu · 实体条右键）
export const CAT_MENU2 = ['新会话', '暂停', '继续', '前文整理（代读后重开）', '前文整理（自己整理）', '交接收工', null, '复制猫名', '复制端口', '新标签打开'];

// 挂载选择框（am-card）——项目行
export const MOUNT_PROJ = ['ACS', 'ClashVerge', 'ComfyDock', 'Kotonoha', 'Mau', '并发协议', 'CLI-bridging'];
