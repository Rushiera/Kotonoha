// three-packs.js — three.js 3D 效果包（与 kit.js 2D pack 同名对照：tunnel / stars / grid）。
// 同一个效果两条路：2D pack 是平面投影（假透视）；3D pack 是真透视相机（近大远小 / 遮挡 / 景深雾）。
// 用法（与 pack 同形：建一次 → 每帧调）：
//   import { threePack, PACK3D_NAMES } from '../engine/three-packs.js';
//   const tun = threePack('tunnel', { W, H, cfg });     // 建一次（场景对象常驻；别每帧建）
//   shot.draw(ctx, t) { tun(ctx, t, { d: K.curve(t, DENS) }); }
// 纪律：t 纯函数；随机走 hash1；每包一次建场景；同帧重复调用同参同结果。
import { THREE, threeLayer } from './three-layer.js';
import { hash1 } from './fx.js';

// 圆软点纹理（Points 的方形 sprite 变圆点；只建一次）。
let _dot = null;
function dotTexture(T) {
  if (_dot) return _dot;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.35, 'rgba(255,255,255,0.72)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  _dot = new T.CanvasTexture(c);
  return _dot;
}

// ── 隧道：环形沿 z 轴飞向相机（对照 2D pack 'tunnel'）──────────────
function tunnel({ W, H, cfg }, opts = {}) {
  const p = cfg.palette;
  const N = opts.n ?? 14;
  const gap = opts.gap ?? 2.8;
  const speed = opts.speed ?? 6.0;
  const L = N * gap;
  const LOOP = L + 5;             // 多出的 5 = 相机后方（回绕发生在相机背后，看不见跳）
  let cur = { d: 1 };
  let rings = [];
  const layer = threeLayer({
    W, H, fov: 50, far: 200,
    setup(api) {
      const T = api.THREE;
      api.camera.position.set(0, 0, 4.2);
      const geo = new T.TorusGeometry(1.6, 0.022, 6, 96);
      for (let i = 0; i < N; i++) {
        const color = i % 3 ? p.ink : p.accent;
        const mat = new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.5, depthWrite: false, side: T.DoubleSide });
        const m = new T.Mesh(geo, mat);
        api.scene.add(m);
        rings.push(m);
      }
    },
    update(api, t) {
      const d = cur.d;
      api.camera.rotation.z = t * 0.05;
      for (let i = 0; i < N; i++) {
        const m = rings[i];
        const z = (((i * gap + t * speed) % LOOP) + LOOP) % LOOP - L;   // [-L, +5)
        m.position.z = z;
        m.rotation.z = i * 0.21 + t * 0.06;
        const depth = 4.2 - z;                                        // 相机到环的距离
        const fade = Math.max(0, 1 - depth / (L + 2));
        m.material.opacity = fade * fade * 0.55 * (0.4 + 0.6 * d);
      }
    },
  });
  return (ctx, t, o = {}) => { cur = { d: 1, ...o }; layer(ctx, t); };
}

// ── 星野：Points 点云（对照 2D pack 'stars' / bg.stars）────────────
function stars({ W, H, cfg }, opts = {}) {
  const p = cfg.palette;
  const n = opts.n ?? 700;
  const spread = opts.spread ?? 22;
  let cur = { d: 1 };
  let pts = null, mat = null;
  const layer = threeLayer({
    W, H, fov: 55, far: 200,
    setup(api) {
      const T = api.THREE;
      const pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        pos[i * 3] = (hash1(i * 7.31 + 1.1) - 0.5) * spread;
        pos[i * 3 + 1] = (hash1(i * 7.31 + 2.3) - 0.5) * spread * 0.62;
        pos[i * 3 + 2] = (hash1(i * 7.31 + 3.7) - 0.5) * spread;
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(pos, 3));
      mat = new T.PointsMaterial({
        color: p.ink, size: 0.16, sizeAttenuation: true, map: dotTexture(T),
        transparent: true, opacity: 0.6, depthWrite: false, blending: T.AdditiveBlending,
      });
      pts = new T.Points(g, mat);
      api.scene.add(pts);
      api.camera.position.set(0, 0, 0);
    },
    update(api, t) {
      pts.rotation.y = t * 0.06;
      pts.rotation.x = Math.sin(t * 0.07) * 0.12;
      mat.opacity = cur.a ?? (0.32 + 0.5 * cur.d);
    },
  });
  return (ctx, t, o = {}) => { cur = { d: 1, ...o }; layer(ctx, t); };
}

// ── 地面网格：GridHelper 平面 + 雾（对照 2D pack 'grid' / bg.grid）──
function grid({ W, H, cfg }, opts = {}) {
  const p = cfg.palette;
  const size = opts.size ?? 40;
  const div = opts.divisions ?? 40;
  const speed = opts.speed ?? 2.2;
  let cur = { d: 1 };
  let grid = null, mat = null;
  const layer = threeLayer({
    W, H, fov: 55, far: 300,
    setup(api) {
      const T = api.THREE;
      const col = new T.Color(p.ink);
      grid = new T.GridHelper(size, div, col, col);   // 两色同 → 滚动无缝（中心线不会跳）
      mat = grid.material;
      mat.transparent = true;
      mat.opacity = 0.4;
      mat.depthWrite = false;
      grid.position.y = opts.y ?? -1.1;
      api.scene.add(grid);
      api.scene.fog = new T.Fog(new T.Color(p.ground), 7, 26);
      api.camera.position.set(0, 1.05, 4.2);
      api.camera.lookAt(0, 0.2, -6);
    },
    update(api, t) {
      const cell = size / div;
      grid.position.z = ((t * speed) % cell + cell) % cell;
      mat.opacity = 0.18 + 0.42 * cur.d;
    },
  });
  return (ctx, t, o = {}) => { cur = { d: 1, ...o }; layer(ctx, t); };
}

const PACKS3D = { tunnel, stars, grid };

/** 3D 包入口：threePack('tunnel', {W,H,cfg}, opts?) → (ctx, t, o?) => void。 */
export function threePack(name, env, opts = {}) {
  const f = PACKS3D[name];
  if (!f) throw new Error(`[three-packs] unknown three pack "${name}"`);
  return f(env, opts);
}
export const PACK3D_NAMES = Object.keys(PACKS3D);
