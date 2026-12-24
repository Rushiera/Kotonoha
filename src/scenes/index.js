// 镜头清单：按 start 排。buildShots(env) 返回 shot 数组（同一组 shot 对象）。
// 现行片 = 「Kotonoha 宣传片」v2.3（promo/ · 23 段 · 138 镜 · 120 s · cfg.scene === 'promo'）。
// 项目宣传片（2026-12-24）：concurrency（并发协议）· acs（ACS）· cli-bridging（CLI-bridging）
//   —— 各 promo 的 cfg.scene 与 promos.json 的 id 一致。
// 旧：selftalk（「Majordomo 自述」v3 · 340 s）—— cfg.scene 缺省 'selftalk' 时挂它。
// 旧：deck.js / deck-data.js（v2.9 · 82 卡，被退回）· 01_title / 02_photo / 03_end（m3）—— 保留不挂载。
import { buildSelftalk } from './selftalk/index.js';
import { buildPromo } from './promo/index.js';
import { buildConcurrency } from './concurrency/index.js';
import { buildAcs } from './acs/index.js';
import { buildCliBridging } from './cli-bridging/index.js';

export function buildShots(env) {
  const scene = env.cfg?.scene;
  if (scene === 'promo') return buildPromo(env).shots;
  if (scene === 'concurrency') return buildConcurrency(env).shots;
  if (scene === 'acs') return buildAcs(env).shots;
  if (scene === 'cli-bridging') return buildCliBridging(env).shots;
  return buildSelftalk(env).shots;
}
