// assets.js — 素材预加载（design-shape §六-4：v1 只支持图片；视频不入 v1）。
// 帧函数是同步纯函数：图片必须在 createFilm 之前加载完，经 createFilm({ assets }) → buildShots(env.assets) 传进场景。

export function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`assets: image load failed ${url}`));
    img.src = url;
  });
}

/** map: { name: url } → { name: HTMLImageElement }（按序加载，失败即抛）。 */
export async function loadImages(map) {
  const out = {};
  for (const [name, url] of Object.entries(map || {})) out[name] = await loadImage(url);
  return out;
}
