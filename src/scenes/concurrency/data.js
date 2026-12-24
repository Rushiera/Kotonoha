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
