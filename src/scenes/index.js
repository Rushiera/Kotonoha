// 镜头清单：按 start 排。buildShots(env) 返回 shot 数组（同一组 shot 对象）。
// 现行片 = 「Majordomo 自述」v2（selftalk/ · 分段装配：现行段 1「捞起」）。
// 旧：deck.js / deck-data.js（v2.9 · 82 卡，被退回）· 01_title / 02_photo / 03_end（m3）—— 保留不挂载。
import { buildSelftalk } from './selftalk/index.js';

export function buildShots(env) {
  return buildSelftalk(env).shots;
}
