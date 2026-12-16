# 参考件特效密度 / 结构分析（2026-12-17）

> 源：`workspace:Kotonoha/raw/world-execute-me-lyric-mv/`（HEAD `93ac637` · v4.0.0 · MIT · 已 clone）
> 起因：v2.0 段 1 被评「特效僵硬、只有主特效、层次不够」→ 回来量人家的密度与结构，给基建定尺。
> 结论：华丽不是靠一个大特效，是 **四件事乘起来**——切得密（2.49 s/镜）· 每帧三层 · 每帧 fx 状态随剧情走（二十多个 post 旋钮的实时状态，不是开关）· 动作全是缓动/错峰/次级运动（不是纯透明度）。

## 一、量级（实测，node 扫盘）

| 面 | 读数 |
|:--|:--|
| JS 源总 | 56 文件 · 11,538 行 |
| `src/engine/` | 16 文件 · 2,782 行（draw/post/type/transitions/art/ascii/trace/shapes/layout/prng…） |
| `src/components/` | 5 文件 · 884 行（chat · code · cursor · motif · plate） |
| `src/scenes/` | 34 文件 · 7,661 行（中位 195 行/文件；最大 605 行） |
| 镜头数 / 片长 | 87 镜 / 211.96 s → **2.49 s/镜** |
| 转场 | 15 种（cut · fade · glitch · scan · circle · diag · grid · zoom · shatter · dissolve · winclose · winpop · push · slices · flashcut） |
| post 旋钮 | ~20（glow · zoom · rot · shake · rgbSplit · glitch · mosh · mosaic · invert · desat · scan · bright · flash · vignette · grain + v4: bloomAll/threshold · rays/raysAt · streak · zoomBlur/zoomAt） |
| `Ctx` 画面原语 | ~30（text/measure/fit/wrap/line/poly/rect/rrect/circle/gradRect/radial/glow/clip/clipPath/masked/at/trail/brackets/camera/frame/flash…） |
| 字效 | 8（big · slam · typed · onPath · wall · sliced · scramble · limp） |

## 二、结构：一条镜头的解剖

```
section 文件 (src/scenes/NN_name.js)   ≈ 200 行 → 3–6 镜
  export function nameShots(env) {
    return [ { id, at(拍点 cue), lines, moment(一句话), layout('interface:'|'PLATE:'|'CODE:'),
               palette(状态色 'on'|'warm'|'off'|'error'|'ash'|'dead'), enter(转场 spec),
               camera(t,f,u), render(ctx, t, f, u) }, ... ];
  }
```
- **镜头 = 卡片**：至少 3 层（内容层 A/B + HUD 层）；转场时两层同时活着做 mix。
- **时间不写数字**：`at = B(bar) / Bt(beat) / H(i)`（拍点），全片 130 BPM 网格。
- **每帧一个 `fx` 对象**（全局、逐帧算）：`{ glow, zoom, rot, shake, rgbSplit, glitch, mosh, mosaic, invert, desat, scan, bright, flash, hud, bloomAll, rays, streak, zoomBlur }`——由剧情/拍点/歌词给出**逐帧值**，不是 `enabled: true`。
- **post 三段链**：mix(transitions + HUD) → bloom 金字塔 5 级（只让饱和色/够亮的东西发光）→ final（相机 + glitch + mosaic + 色散 + scan + vignette + grain + flash）。
- **部件复用**：`kit.js` 里把「对话窗 / 代码图 / 光标 / spark / 纸面 plate」做成函数；一场戏用 `plate*` 纯函数 + 参数 `P`（换 `.misreg` 就成错版重印）。
- 质量栏 9 条（`docs/v4/KIT.md` §3）里最关键的：
  1. **moment**（每镜一句话说清这是对话的哪一刻）
  2. **每张画三层**（Three layers in every picture）
  3. 动作要缓动 / 错峰 / 次级运动；**不是透明度淡入淡出而已**
  4. 画面一眼可读：大平涂 + 第二层墨/阴影板；无装饰性小图标
  5. 安全：闪白有上限（`safety.maxFlash`）

## 三、华丽从哪来（拆成我们能用的四条）

| # | 来源 | 我们 v2.0 的差 | v2.1 对应 |
|:--:|:--|:--|:--|
| 1 | **密度**：2.49 s/镜，镜头只在拍点上切 | 5 镜 / 58 s = 11.6 s/镜（一镜一句话） | 13 镜 / 54 s = 4.15 s/镜 |
| 2 | **层次**：每帧三层 + HUD（底纹不是背景色，是第二层画） | 只有「底 + 一句话」 | bg（sea/stars/grid/dust/shaft/glow）→ main（文字/晶格/粒子）→ fg（grain/scanlines/vignette）→ hud |
| 3 | **逐帧 fx 状态**：flash/glow/chroma/glitch 随事件走 | post 只有 enabled=false | `draw` 返回 `{flash,glow,chroma,glitch,dim}` → `frame-fx.js` 帧末施加 |
| 4 | **动效语法**：easing / stagger / 粒子 / 环 / 扫光 / 拖尾 | 大多 = 透明度淡入 | 逐字 stagger · 螺旋汇聚 · 晶格吸附 · 扫光 · 刀光 · 扩散环 · 呼吸光标 |

## 四、搬什么 / 不搬什么

**搬**：三层习惯 · 逐帧 fx token 通道 · 一盏 kit（单一 import）· 切镜密度意识 · 「每镜一句 moment」的写法 · 转场多样化（fade / wipe / flash token）。
**不搬**：WebGL2 post 全链（20 旋钮 + bloom 金字塔）——我们 2D 先做近似的 flash/glow/chroma/glitch/dim；歌词/音频特征对齐（我们只做普通视频）；外部 art（剪影/字体授权）。

## 五、我们已经落成的基建（同日）

- `src/engine/kit.js` — 场景**唯一 import**：`shot` / `shiftShots` / `env` / `pulse` / `textFade` / `kinetic` / `block` / `bg.*` / `sh.*` / `hud` / `hash1` / 缓动。
- `src/engine/frame-fx.js` — 帧末 post fx：`mergeFx` + `applyFrameFx`（glitch 横带 · chroma 重影 · glow 模糊叠加 · dim · flash）。
- `src/engine/frame.js` — `shot.draw` 返回值收集 → `applyFrameFx`。
- `src/scenes/selftalk/act1.js` v2.1 — 13 镜 / 54 s（用 kit 重写）。
- 验证：`check.mjs` 216 采样 0 notes · `pick-selftest.mjs` 15/15 PASS · sheet `out/v2-act1b-probe.png`。
