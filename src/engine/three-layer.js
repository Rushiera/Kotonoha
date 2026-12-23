// three-layer.js — three.js 3D 层：three 场景 → 离屏 WebGL canvas → drawImage 进 2D 主画布。
// 形制不变：帧 = t 的纯函数。setup 建一次场景；update(api, t) 每帧只从 t 设状态。
// 共享一个 WebGLRenderer（尺寸跟随 2D 画布 device px）；每层自带 scene / camera。
// pick：整层在 2D 侧落一条 image record（满屏时 full=true → 命中跳过）；层内元素不做 pick。
// 纪律：禁 Math.random / Date / 帧间累积（随机走 hash1）；每帧 update 把一切重新从 t 设一遍。
// 用法：
//   import { threeLayer } from '../engine/three-layer.js';
//   let mesh;
//   const layer = threeLayer({
//     W, H,
//     setup(api) {
//       const T = api.THREE;
//       mesh = new T.Mesh(new T.TorusKnotGeometry(1, 0.3, 96, 16), new T.MeshNormalMaterial());
//       api.scene.add(mesh);
//       api.camera.position.set(0, 0, 5);
//     },
//     update(api, t) { mesh.rotation.y = t * 0.6; },
//   });
//   // shot.draw(ctx, t) { layer(ctx, t); }
import * as THREE from '../../node_modules/three/build/three.module.js';

export { THREE };

let renderer = null;
let rw = 0, rh = 0;

function getRenderer(w, h) {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  }
  if (rw !== w || rh !== h) {
    renderer.setSize(w, h, false);
    rw = w; rh = h;
  }
  return renderer;
}

/**
 * 3D 层（返回可调用对象：layer(ctx, t)）。
 * @param {object} o
 * @param {number} o.W 虚拟画布宽（= cfg.canvas.width）
 * @param {number} o.H 虚拟画布高
 * @param {number} [o.fov=45] 透视相机视场角
 * @param {number} [o.near=0.1]
 * @param {number} [o.far=2000]
 * @param {(api: {THREE, scene, camera, W, H}) => void} [o.setup] 建场景（只调一次）
 * @param {(api: {THREE, scene, camera, W, H}, t: number) => void} [o.update] 每帧设状态（只依赖 t）
 * @param {number|string|null} [o.clear=null] 背景色；null = 透明（露 2D 画布上的底景）
 * @param {number} [o.clearAlpha=1] clear 的透明度
 */
export function threeLayer({ W, H, fov = 45, near = 0.1, far = 2000, setup, update, clear = null, clearAlpha = 1 } = {}) {
  if (!(W > 0) || !(H > 0)) throw new Error('[three-layer] W / H 必填');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, W / H, near, far);
  camera.position.set(0, 0, 5);
  const api = { THREE, scene, camera, W, H };
  if (setup) setup(api);

  const transparent = clear === null || clear === undefined;
  const clearHex = transparent ? 0x000000 : clear;
  const clearA = transparent ? 0 : clearAlpha;

  function draw(ctx, t) {
    if (update) update(api, t);
    const r = getRenderer(ctx.canvas.width, ctx.canvas.height);
    r.setClearColor(clearHex, clearA);
    r.render(scene, camera);
    ctx.drawImage(r.domElement, 0, 0, W, H);
  }

  draw.api = api;
  draw.scene = scene;
  draw.camera = camera;
  draw.dispose = () => {
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of ms) {
          for (const k of Object.keys(m)) {
            const v = m[k];
            if (v && v.isTexture) v.dispose();
          }
          m.dispose();
        }
      }
    });
  };
  return draw;
}
