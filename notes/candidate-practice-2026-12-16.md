# candidate-practice — 8 个候选仓：clone + 逐个实跑（2026-12-16）

> 继 `candidate-survey.md`（只读档）之后的**实跑轮**：8 仓全 clone 进 `raw/`，逐个在本机跑出 mp4 / 帧序列。
> 练习副本：`work/practice/<名>/`（不入 git，`.gitignore` 已加 `work/practice/`）。
> 产出：每家的最小产物在 `work/practice/<名>-out/` 或该仓的 `output/`。

## 一、clone 清单（`--depth 1` · 2026-12-16）

| 仓 | 目录 | HEAD | commit 日期 | 文件数 | 体积 |
|:--|:--|:--|:--|--:|--:|
| hyperframes | `raw/hyperframes/` | `5cbd5ef` | 2026-12-15 | 11,646 | 366.1 MB |
| remotion | `raw/remotion/` | `8a5448d` | 2026-12-15 | 15,267 | 818.8 MB |
| manim | `raw/manim/` | `637c86f` | 2026-11-30 | 1,489 | 23.8 MB |
| motion-canvas | `raw/motion-canvas/` | `7b91435` | 2026-07-02 | 1,088 | 5.5 MB |
| moviepy | `raw/moviepy/` | `211e4b1` | 2026-08-17 | 455 | 180.9 MB |
| editly | `raw/editly/` | `dc46674` | 2025-02-20 | 129 | 0.4 MB |
| revideo | `raw/revideo/` | `b5de67a` | 2026-07-15 | 861 | 11.3 MB |
| vapoursynth | `raw/vapoursynth/` | `fdd1847` | 2026-12-13 | 388 | 6.4 MB |

> 合计约 1.41 GB。clone 走 `git -c http.proxy=http://127.0.0.1:7897 clone --depth 1 <github url> <raw/名>`（直连 github 时好时坏）。
> 盘点脚本 `tools/survey-clones.py`；抓 README/结构/元数据的脚本：`tools/scan-candidates.py` · `fetch-readmes.py` · `fetch-structure.py` · `fetch-meta.py`。

## 二、实跑总表

| 仓 | 结果 | 产物 | 一句话 |
|:--|:--|:--|:--|
| editly | ✅ | `work/practice/editly-out/demo.mp4` 1.38 MB · 2.5 s | 要 Node 20（canvas@2.11 无 Node 24 预编译）· 改 1 处判定错就卡死 |
| moviepy | ✅ | `work/practice/moviepy-out/demo.mp4` 11,523 B · 3.0 s | pip 装 + TextClip/Composite/concatenate 一次过 |
| manim | ✅ | `.../manim-out/media/videos/scene/480p15/KotonohaDemo.mp4` 29,376 B | pip 装（全是 wheel，无需 cairo 系统库）· -ql 渲染 5.7 s |
| vapoursynth | ✅ | `work/practice/vapour-out/out.y4m` 5.7 MB（48 帧） | pip 装 R82 · `vapoursynth config` + `vspipe -c y4m` |
| motion-canvas | ✅（编辑器渲染） | `.../packages/template/output/project/` 108 张 PNG | build 缺 rollup → 补装后 6 包全过；渲染 = 浏览器里点 RENDER（无 CLI） |
| revideo | ✅（要打 2 个补丁） | `.../packages/template/output/video.mp4` 1.09 MB | `--single-process` 在 Win 崩 → 去掉；wasm exporter 出 156 B 坏 mp4 → 换 ffmpeg exporter |
| hyperframes | ✅ | `work/practice/hyperframes-run/demo/output.mp4` 27.6 KB · 10.0 s | `npx hyperframes init/render` 顺畅；6 worker · 300 帧 25.2 s |
| remotion | ✅ | `work/practice/remotion-run/out/demo.mp4` 39.4 kB · 90 帧 1280×720 | 手搭最小工程；系统 Chrome 需 `--chrome-mode=chrome-for-testing` |

环境：Windows · Node v24.22.1 / npm 11.19.1 · Python 3.12.10 · Chrome（系统）· ffmpeg 用 `work/ref-mv-run/node_modules/ffmpeg-static/ffmpeg.exe`（6.1.1）· ffprobe 用 `work/practice/editly/node_modules/ffprobe-static/bin/win32/x64/ffprobe.exe`（4.0.2）· 代理 `127.0.0.1:7897`。

## 三、逐仓笔记

### 1. editly（v0.15.0-rc.1 · dc46674）

- **做法**：`raw/editly` → `work/practice/editly` 副本 → npm install → `npm run build`（pkgroll）→ 写 `editly-out/spec.json5`（2 clip：fill-color+title → linear-gradient+title，transition fade）→ node `dist/cli.js spec.json5`。
- **坑 1 · Node 版本**：`canvas@2.11.2` 没有 node-v137 预编译（Node 24） → 回退源码编译 → 缺 Cairo 头文件 → 失败。**换 Node 20（v20.20.2，node-v115 有预编译）** → npm install 过（585 包）。node20 解压到 `work/practice/node20/`。
- **坑 2 · gl**：`gl@8.1.6` 没 bindings → `npm rebuild gl` 后就有。
- **坑 3 · ffprobe**：editly 默认从 PATH 找 ffmpeg/ffprobe；spec 里可写 `ffmpegPath` / `ffprobePath`。ffprobe 用 npm `ffprobe-static`（`--no-save`）。
- **判据**：输出的 demo.mp4 = 1,376,515 B · ffprobe duration = 2.5 s（1.5+1.5−0.5 转场重叠）✓

### 2. moviepy（v2.2.1 · 211e4b1）

- **做法**：venv（`work/practice/venv-moviepy`）→ `pip install moviepy` → `moviepy-out/test.py`（ColorClip + TextClip → CompositeVideoClip ×2 → concatenate_videoclips → `write_videofile(..., fps=30)`）。
- **坑**：`TextClip(..., margin=8)` 报 `TypeError: object of type 'int' has no len()`（v2 的 margin 要 tuple）→ 去掉 margin。
- **判据**：demo.mp4 11,523 B · duration 3.0 s ✓ · 90 帧写盘 ~2.5 s。

### 3. manim（v0.22.1 · 637c86f）

- **做法**：venv（`venv-manim`）→ `pip install manim`（pycairo / manimpango / skia-pathops 等**全是 wheel**，无需 GTK/Cairo 安装）→ `manim-out/scene.py`（`Scene.construct` + `self.play(Write…)` / `Create(Square)` / `FadeOut`）→ `python -m manim render -ql scene.py KotonohaDemo`。
- **坑**：manim 要 PATH 里有 ffmpeg → 用 `run_with_path.py` 预置 ffmpeg-static 目录。
- **判据**：480p15 · 3 animations → 29,376 B ✓

### 4. vapoursynth（R82 · fdd1847）

- **做法**：venv（`venv-vapour`）→ `pip install vapoursynth`（23.7 MB wheel）→ `vapoursynth config` → `vapour-out/script.vpy`（`core.std.BlankClip` → `std.Invert` → `std.AddBorders` → `set_output()`）→ `vspipe -c y4m -p script.vpy out.y4m`。
- **坑 1**：`vspipe` 首次报 `Failed to initialize VSScript` → 按文档跑 `vapoursynth config`（写 `%APPDATA%\vapoursynth\vapoursynth.toml`）后可用。
- **坑 2**：BlankClip 默认不是 YUV → y4m 头报 `can only apply y4m headers to YUV and Gray format clips without alpha` → 加 `format=vs.YUV420P8`。
- **判据**：48 帧 0.01 s · out.y4m 5.7 MB ✓

### 5. motion-canvas（3.17.2 · 7b91435）

- **做法**：副本 → npm i（+ `npm install-scripts approve` 5 个：esbuild / nx / ffmpeg-ffprobe-static / core-js …）→ `npx lerna run build`（6 包）→ `npm run template:dev`（vite）→ 浏览器 `http://localhost:9001/` 打开编辑器 → 点 **RENDER** → image sequence exporter 出 108 PNG。
- **坑 1**：`@motion-canvas/2d` 的 `build-editor` 用 `rollup`，仓库根 devDeps 里没有 → `npm i -D rollup` 后过。
- **坑 2**：vite 默认想用 9000，但 9000 被占 → 自动换 9001；`proc-start ready:port:9000` 因 IPv6 `localhost` 绑定 + 端口被占 判 ready=false。
- **坑 3**：渲染没有 CLI —— 编辑器里点 RENDER（image sequence）。自动化弱。
- **判据**：编辑器 title「Motion Canvas」，页内 VIDEO SETTINGS / RENDER / 214 帧；output/project 108 PNG（000000.png 44,855 B）✓

### 6. revideo（0.11.0 · b5de67a）

- **做法**：副本 → npm i（1734 包，1m；approve puppeteer/sharp/nx/@parcel/watcher）→ `npx lerna run build` → `npm run template:render`（`tsc && node dist/render.js`，`renderVideo()` headless → puppeteer）。
- **坑 1（必须改）**：puppeteer 被仓库强制加了 `--single-process` → Windows 上 `page.goto` 直接 `Error: Navigating frame was detached`。**补丁**：删 `packages/renderer/lib/server/render-video.js` 里 push `--single-process` 的 3 行（练习副本）。
- **坑 2（改 exporter）**：默认 wasm exporter 跑完 100% 但 `visuals.mp4` 只有 **156 B** → `getVideoDuration` N/A → 静音音轨失败。**改成 ffmpeg exporter**：`template/src/{render.ts,project.ts}` 里 `{name:'@revideo/core/ffmpeg', options:{format:'mp4'}}`。
- **判据**：`packages/template/output/video.mp4` 1,086,280 B ✓（进度 100%）

### 7. hyperframes（v0.10.46 · 5cbd5ef）

- **做法**：`npx -y hyperframes init demo` → `demo/`（index.html · hyperframes.json · package.json · meta.json · AGENTS.md · CLAUDE.md）→ 设 `HYPERFRAMES_FFMPEG_PATH` / `HYPERFRAMES_FFPROBE_PATH` → `npx -y hyperframes render -o output.mp4`。
- **坑 1**：FFmpeg 不在 PATH → 按提示设 env（没设就只会 preview）。首次报告「FFprobe not found」。
- **坑 2（副作用）**：`init` 会 clone skills 仓（v0.10.46）并往 `~/.agents/skills` · `~/.claude/skills` · `~/.codebuddy/skills` 装 6 个 skill；还有 telemetry 提示（`hyperframes telemetry disable` 可关）。做实验够，但要知道它动了 home 目录。
- **判据**：`demo/output.mp4` 27.6 KB · 10.0 s · 300 帧 · 25.2 s 渲完（6 workers · compile 0.6s · setup 11.3s · capture 12.2s · encode 0.4s · assemble 0.2s）✓

### 8. remotion（4.0.550 · 8a5448d）

- **做法**：不装 monorepo —— 手搭最小工程 `work/practice/remotion-run/`：`package.json`（remotion 4.0.550 · @remotion/cli 4.0.550 · react 19.3.1）→ `src/index.ts`（registerRoot）`src/Root.tsx`（`<Composition id="Kotonoha" 90/30fps/1280×720>`）`src/Kotonoha.tsx`（`useCurrentFrame` + `interpolate`）→ `npx remotion render src/index.ts Kotonoha out/demo.mp4`。
- **坑 1**：npm 11 的 `install-scripts` 拦了 esbuild → `npm install-scripts approve esbuild`。
- **坑 2**：直接用系统 Chrome 首次失败 `Old Headless mode has been removed from the Chrome binary` → 加 `--chrome-mode=chrome-for-testing --browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"` 过。
- **判据**：out/demo.mp4 39.4 kB · 90 帧 · 1280×720 · 30fps · concurrency 8x ✓

## 四、复学结论（对 `candidate-survey` 选型的再判）

- **8 家全跑通了**（2 家要打补丁：revideo 2 处 · motion-canvas 补 rollup；editly 要换 Node 20）。「能用」全部成立，选型不是「谁不能跑」的问题。
- **差异仍在作者面与耦合**：Remotion（React）· HyperFrames（HTML+data）· Motion Canvas/Revideo（TS generator scene graph）· Manim（Python Scene）· MoviePy/Editly（剪辑/层）· VapourSynth（滤镜图）。
- **8 家仍都没有「元素级 pick + 微调」**：实跑后依旧是自建。
- **自动化与渲染**：HyperFrames / Remotion / Revideo 有 headless 渲染路径且快（hyperframes 300 帧 25 s；remotion 90 帧 ~10 s+）；Motion Canvas 只有编辑器点 RENDER（108 PNG），弱；editly/moviepy/manim/vapoursynth 是另一类（拼接/动画 DSL/滤镜）。
- **以上不改 `形制定案`**：自研帧纯函数 JS 引擎（从参考件结构起）仍是起点；本轮把它验证成「即使全能用，也绕不开 pick 自建 + 形制受框架作者面约束」。
- **备忘**：本轮把「怎么让 8 家在本机跑起来」的坑一次记清（见上），下轮不需要再试。

## 五、复跑入口

- Node 20：`work/practice/node20/node-v20.20.2-win-x64/`
- 环境变量包装：`work/practice/run_with_path.py`（PATH 前缀 + 代理）· `run_capture.py`（N 秒捕获）· `hf_practice.py` / `hf_render.py`（hyperframes）
- 产物核对：`work/practice/editly-out/demo.mp4` · `moviepy-out/demo.mp4` · `manim-out/media/videos/scene/480p15/KotonohaDemo.mp4` · `vapour-out/out.y4m` · `motion-canvas/packages/template/output/project/` · `revideo/packages/template/output/video.mp4` · `hyperframes-run/demo/output.mp4` · `remotion-run/out/demo.mp4`
