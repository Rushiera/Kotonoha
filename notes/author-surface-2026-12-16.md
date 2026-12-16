# author-surface — 同一个小镜头，三个作者面（2026-12-16）

> 目的：todo #4「试最顺手」——同一个 K-shot 用 3 种作者面各写一遍、各渲一遍，比手感。
> 产物：`workspace:Kotonoha/work/practice/shot-surfaces/`（`work/practice/` 已 gitignore）
> 判据：三面同一个镜头（5 s · 30 fps · 1280×720）→ mp4 可播 + ffprobe 150 帧对账。

## 一、K-shot（同一个镜头）

5 s · 30 fps · 1280×720：深底 `#161616` + 橙光晕慢漂移（全片）· 标题「Kotonoha」上移 30 + 淡入（0–0.6 s）· 副标题「代码出的第一支片」上移 16 + 淡入（0.5–1.1 s）· 强调条从左长出（0.8–1.6 s）· 底部小方块全片线性横移。

## 二、三面速查（同一镜头）

| 面 | 作者文件 | 写法 | 渲染 | 耗时 | 产物 |
|:--|:--|:--|:--|:--|:--|
| **A canvas 帧函数**（参考件式 · 自研面） | `canvas/scene.html` 68 行 + `canvas/render.mjs` 52 行（一次性） | `draw(t)` 纯函数 · Canvas 2D | 自写 render.mjs（playwright-core → `toDataURL` → ffmpeg image2pipe） | **5.7 s**（150 帧） | `out.mp4` 115 KB |
| **B HyperFrames**（HTML + GSAP） | `hyperframes/index.html` 50 行 | `data-start/duration/track-index` + `.clip` + `gsap.timeline` → `window.__timelines["main"]` | `npx -y hyperframes render -o out.mp4` | 16.7 s 渲染 + 6.9 s setup（总 23.5 s） | `out.mp4` 296 KB |
| **C Remotion**（React TSX） | `remotion-run/src/KShot.tsx` 86 行 + Root 注册 2 行 | `useCurrentFrame()` → `interpolate(t, [...], [...], {easing})` | `npx remotion render src/index.ts KShot out/kshot.mp4 --chrome-mode=chrome-for-testing --browser-executable=<chrome>` | **30.4 s** 总（含 bundle） | `kshot.mp4` 232 KB |

**对账**：三面 ffprobe 均 `1280×720 · 30/1 · 5.000000 s · nb_read_frames=150` ✓；t=1.5 s 抽样帧（`canvas/frame-1.5.png` · `hyperframes/frame-1.5.png` · `shot-surfaces/remotion-frame-1.5.png`）三面逐元素一致 ✓。

## 三、逐面手感

### A · canvas 帧函数 —— 最直接

- 写：`t` 就是秒；`prog(t,a,b)` + 三个 ease 一行一个；draw 里按 t 算每个元素。**无框架概念**（新增的只有**约定**：`renderAt(t)` / `TOTAL` / `ready`）。
- 排版：要手写对齐（`textAlign='center'` + 基线）；多行 / 换行 / 卡片要自己写 helper（本镜头没暴露）。
- 起来最快：一个 HTML + 一个 52 行渲染脚本（一次性），150 帧 5.7 s。
- pick：已有原型（patch 2D 原型 → 688 record/帧 · bbox · 源码行 · override）。
- 失败可见：pageerror 直出。

### B · HyperFrames（HTML + GSAP）—— 排版最顺，契约最多

- 写：HTML/CSS 天然排版（`text-align:center` 就居中，无需 measureText）；GSAP `fromTo(…, {duration, ease:"power3.out"}, 0.5)` 读起来顺。
- 代价：每个定时元素要 `class="clip"` + `data-start/duration/track-index`；时间拆两处（元素属性 + timeline 位置）；要 `window.__timelines["main"]` 注册。
- `lint` 有 1 warning：`timeline_track_too_dense`（5 个定时元素 → 建议拆子 `.html`）；文档还说漏 `data-no-timeline` 或多 45 s 轮询等待。
- 依赖：npx 拉包 + CDN 的 gsap（需网络 / 代理）。
- 渲染：16.7 s（5 workers：compile 0.6 + setup 6.9 + capture 8.3 + encode 0.1 + assemble 0.1）。
- pick：DOM 有 elementFromPoint；但「源码行 / override 落点」要另做。

### C · Remotion（React）—— API 全但最啰嗦

- 写：每元素一个 `style={{...}}`（86 行里大半是 style）；`useCurrentFrame()` 得自己 `÷ fps`；`interpolate` 每次写输入 / 输出区间 + `extrapolate*:'clamp'`（漏了会外推）。
- 好处：`useVideoConfig` 给 fps / durationInFrames；Easing / spring 现成；Studio 预览生态好；TS 类型。
- 代价：React + bundler；许可**非 OSI**；30 s 一轮最慢。

## 四、对比表（同镜头）

| 维度 | A canvas 帧函数 | B HyperFrames | C Remotion |
|:--|:--|:--|:--|
| 作者面 | JS `draw(ctx,t)` | HTML + data + GSAP | React TSX |
| 作者行数 | 68（含 HTML 壳） | 50 | 86 + 2 |
| 新概念数 | 0（Canvas API 本身） | 4（clip / track / 时间属性 / 注册） | 4+（组件 / hook / interpolate / Easing） |
| 时间表达 | t 秒直算 | GSAP 秒位 + data 属性（两处） | frame 数（÷fps） |
| 排版 | 手写 measure | CSS 自动 | CSS-in-JS 自动 |
| 首跑成本 | 写 52 行渲染脚本 | 0（有 CLI） | 0（有 CLI） |
| 渲染 150 帧 | **5.7 s** | 16.7 s（+6.9 s setup） | 30.4 s |
| pick 挂接 | 原型已有（688 条/帧） | DOM + 要另做源码 / override | DOM + fiber + 要另做 |
| 依赖 / 许可 | playwright-core + ffmpeg-static | npx + CDN GSAP | React + bundler（非 OSI） |
| 帧数对账 | 150 ✓ | 150 ✓ | 150 ✓ |

## 五、结论（写回路由）

**最顺手 = A canvas 帧函数**（t 秒直算 + 零概念 + 最快回路）= **已定形制（最好）** → **不改形制**。

- B 的 HTML 排版在「文字多」的镜头上比 A 顺 → 只借判据：引擎侧补 `type` 排版 helper 记为开放问题（`design-shape.md` §六-7），不换作者面。
- C（Remotion）不选：啰嗦 + bundler + 非 OSI 许可。
- 生成器族（Motion Canvas / Revideo）不作候选：上一轮实跑已暴露（vite 链 / 无 CLI / 要补丁）。

## 六、复跑入口

- A：`proc-run node.exe work/practice/shot-surfaces/canvas/render.mjs`（cwd = `workspace:Kotonoha`）
- B：`py-run work/practice/shot-surfaces/hyperframes/run_hf.py render -o out.mp4`（`lint` 同法）
- C：`proc-run node.exe <npx-cli.js> remotion render src/index.ts KShot out/kshot.mp4 --chrome-mode=chrome-for-testing --browser-executable=…`（cwd = `work/practice/remotion-run`）
