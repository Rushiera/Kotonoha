// 镜头清单：按 start 排。buildShots(env) 返回 shot 数组（同一组 shot 对象）。
// 现行片 = 「Majordomo 自述」（deck.js · deck-data.js）；01_title / 02_photo / 03_end 是 m3 的旧场景（保留不挂载）。
import { buildDeck } from './deck.js';

export function buildShots(env) {
  return buildDeck(env).shots;
}
