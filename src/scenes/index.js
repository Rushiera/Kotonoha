// 镜头清单：按 start 排。buildShots(env) 返回 shot 数组（同一组 shot 对象）。
import { titleShot } from './01_title.js';
import { photoShot } from './02_photo.js';
import { endShot } from './03_end.js';

export function buildShots(env) {
  return [titleShot(env), photoShot(env), endShot(env)].sort((a, b) => a.start - b.start);
}
