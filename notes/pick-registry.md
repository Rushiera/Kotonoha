# pick-registry — 自动命中注册表原型（2026-12-16）

> 在 `workspace:Kotonoha/work/ref-mv-run/` 上做的原型；`raw/` 未动。
> 目标：preview 里鼠标滑入就高亮元素、点击就定位元素（shot / op / 文本 / 源码行）、并可微调——**不改视频源码、不逐元素注册**。

## 做法（自动捕获）

| 件 | 改动 |
|:--|:--|
| **新** `src/engine/pick.js` (247 行) | `installPick()` 一次性 patch `CanvasRenderingContext2D.prototype`（+ `Path2D.prototype`）→ 每个 paint op 留一条 record |
| `src/engine/engine.js` | 4 处：import · `installPick()` + 三张 film 层 `g.__pick = true` · `drawScene` 里 `Pick.setShot(sc.id)` · `renderFrame` 开头 `Pick.beginFrame(t)` |
| `src/main.js` | import Pick · `window.__pick` · `setupPickUi()`（hover 框 + 提示、click 面板、Alt+方向键微调、localStorage 持久） · `setupExport()` 里 `Pick.en = false`（导出零开销、帧不变） |
| **新** `tools/pick-selftest.mjs` | headless 自测 |
| **新** `tools/pick-shot.mjs` | 悬停 / 点击截图 |

**捕获**：path 构建（moveTo/lineTo/bezier/quad/arc/ellipse/rect/roundRect/arcTo）→ 当前 `getTransform()` 变换后 bbox（虚拟 1920×1080）；paint op（fill / stroke / fillText / strokeText / fillRect / strokeRect / drawImage）落 record。
**record**：`{ op, shot, text, box:[x0,y0,x1,y1], key, font, color, e }`；`e` 是懒 `Error`（只点选后才读 `.stack` → 拿场景源码 `file:line`）。
**key**：`shot|op|text|ordinal`（同帧同 shot 计数）；命中逆序（最上层先），全屏底图（≥92% 面积）跳过，pad 3 px。
**override**：`Pick.overrides: key → {dx,dy}` → 在 paint 调用前 `ctx.translate(dx,dy)`；持久在 `localStorage['kotonoha-pick-overrides']`；Alt+方向键 1 px / Shift 10 px。
**预览交互**：`mousemove` → `Pick.hit(vx,vy)` → 橙框 overlay（**只高亮，不浮文字框**）；`click` → 面板显示 shot/box/font/key/源码行/override，**其下另附组件预览小图**（从 `#view` canvas 的 bbox 裁切 + 放大，≤480×240，标 `component · op · 宽×高`），并 `console.log('[pick]', {...})`。

## 实测（2026-12-16）

- `?t=120`：**688 条 record/帧**（shot `alone-erase`），样本 key `alone-erase|text|Delete|1`。
- `hit(中心)`：命中成功（返回该点最上层 stroke——覆盖在文字上的擦除条，按绘制序为正确）。
- `override {dx:12,dy:0}` → 重渲后 box `[904..973]` → `[916..985]`，**Δ=12 精确**。
- 源码定位：`at ctx.at.rot (http://localhost:5182/src/scenes/09_alone.js:147:11)`。
- `export.mjs --sheet --times 120` 仍正常（`Pick.en=false`，无 record 开销）。
- 截图：`work/sheets/pick-demo-hover.png` · `pick-demo-click.png`（image-analyze 证实：橙框圈中 Delete，信息面板在下方）。

## 已知边界（原型，非定稿）

| 界 | 说明 |
|:--|:--|
| **bbox 不是路径级** | 命中用矩形（+3 px）。旋转/曲线取控制点包围盒（保守）。要精确点选要再存 path 顶点（成本高，先不做） |
| **重叠** | 逆绘制序取最上层；`Pick.hitAll` 可列全部候选（未接 UI） |
| **key 稳定性** | ordinal 随绘制序变化（元素出现/消失会移位）；文本类靠 text 唯一通常稳。更稳方案：call-site line 进 key |
| **post 变换** | zoom/shake/mosaic 未逆变换（`zoomOnLow` 0.005 可忽略；要严谨再接 `fx`） |
| **clip 未计** | 被 clip 裁掉的区域仍算在 bbox 内 |
| **masked() 的 scratch** | 不抓（未标 `__pick`）→ 遮罩类画面里元素不命中 |
| **Path2D** | 已补（16 弧采样）但 `addPath` 未跟 |
| **性能** | 每 paint op 造 `Error` 对象；预览 688 record/帧；`stack` 只在选中时读 |

## 下一步（若采用这条路线）

1. 把 `key` 的 ordinal 换成 **call-site（scenes file:line）** → 跨帧稳定、可做持久 override 表。
2. 精确命中：按 op 存 path 顶点（复用 `trace.js` 思路或存简化外框多边形）。
3. post 逆变换接 `fx.zoom/shake`。
4. 面板接「复制 override JSON」/ 导出 `overrides.json`（现在是 localStorage）。
5. override 写回成可交付的 `pick-overrides.json` → export 也读（现在 export 不吃 override）。
