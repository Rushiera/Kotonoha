# candidate-practice2 — 二次参考仓 12 家实跑（2026-12-16）

> 继 `candidate-practice-2026-12-16.md`（8 候选仓）与 `candidate-search-2026-12-16.md`（只读 12 参考）之后的**实跑轮**。
> 练习副本：`work/practice/<名>-run/`（不入 git）。前 4 家（motlab / lyricsenrai / typexperiments / pv-tool）记录在 F `2026-12-16_motlab-and-refs-hands-on/`；本件记余下 8 家。

## 一、总表（12/12 有结果）

| 仓 | 结果 | 产物 / 读数 | 坑 |
|:--|:--|:--|:--|
| **motlab** | ✅ 实跑 | 9.0 s 270 帧 HEVC 1920×1080@30 + AAC · 904,523 B · check 0 notes | PATH 无 ffmpeg → 包装脚本 |
| **lyricsenrai** | ✅ | validate 7/7 | 同上（ffmpeg PATH） |
| **typexperiments** | ✅ build | vite 6.4.1 → dist 43.76 kB | pnpm 拦 esbuild → 用 npm + `install-scripts approve` |
| **pv-tool** | ✅ build | vite 7.3.1 · 833 modules · 577.40 kB | 同上 |
| **mediabunny** | ✅ 探针 | 读 `out/m3.mp4`：duration 12 · avc 1920×1080 · aac 8000×1 | `BlobSource` 要 `Blob` 不要 Buffer |
| **lytune** | ✅（validate + Pillow 帧） | catalog 110×40×8 · manifest valid · 5 PNG keyframes 0.21 s | `jsonschema` 缺（warn 不挡）；CDP 路未试 |
| **pyonfx** | 🟡 | pytest **27 passed / 4 failed** | 4 败 = 字体度量差异（缺字体），非逻辑 |
| **captions-js** | ✅ 实跑 | node-burn：`sample.captions.mp4` 360×640 · 12.0 s · 2.9 s | skia-canvas 二进制缺 → `lib/prebuild.mjs download`；默认参数 Windows 路径 bug（URL.pathname 带 `/D:`）|
| **diffusionstudio-core** | ✅ vite build | dist 475.68 kB JS · 1.86 s | `npm run build` 的 tsc 找不到 `src`（repo 是 playground 结构）→ 用 `npx vite build`；`package.json` 写 `@diffusionstudio/core`，`main.ts` 却 import `@diffusionstudio/core-v4` → 另装 core-v4 4.0.2 |
| **html-video** | 🟡 | build 全过（除 cli 的 `chmod` POSIX 命令）· smoke 到 export 前全过（23 templates）· **export MP4 缺 Playwright chromium** | Windows 无 chmod；pnpm 的 playwright bin 没暴露 → `npx playwright install` 找不到 |
| **web-audio-beat-detector** | ✅ test | vitest node 集成 2/2 通过（1 file） | `npm run build` 的 rimraf `build/*` 在 Windows cmd 不展开 → EINVAL |
| **konva** | ✅ compile | `npm run compile`：tsc + rollup → `konva.js` 633 ms | `npm install` 挂 canvas@3.2.3 原生编译（缺 cairo.h）→ `--ignore-scripts` 后编译过；canvas 原生测试未跑 |

## 二、逐仓要点

### mediabunny（1.66.5 · 在 motlab-run 里）
- 探针 `work/practice/motlab-run/mb-probe.mjs`：`Input + ALL_FORMATS + BlobSource(new Blob([new Uint8Array(data)]))` → 读 `out/m3.mp4` 的 duration / video / audio。
- 结果：`duration 12 · avc 1920×1080 · aac 8000×1`，与 ffprobe 一致。
- 它同时被 motlab 用作页内 mux（`Mux: Mediabunny in the page`）→ 一套库既读又写。

### lytune（ef6b64e）
- `validate_manifest.py --check-catalogs` → `110 variants × 40 themes × 8 FX across all 7 targets`。
- `validate_manifest.py examples/sample-manifest-code-lofi.json` → `Manifest valid: Midnight Compile (3 lyric lines)`（warn: jsonschema 未装）。
- 渲染：copy `assets/templates/html-studio` → `work/practice/lytune-studio` + `song_manifest.json`（用 sample）→
  `render_html_to_mp4.py --studio-dir … --manifest … --audio assets/score.wav --out … --keyframes-only --renderer pillow`
  → `Exported 5 Pillow QA keyframes in 0.21s`（01_scene_a..05_scene_e.png）。
- 未试：Chromium/CDP 主路（本机无 python playwright）、整段 mp4。
- 可借：`sync_lyrics.py` 的「打字时长跟 speak_end、不跨间奏」与 CDP→image2pipe（读码）。

### pyonfx（0.11.0 · c342624）
- `work/practice/venv-pyonfx`：`pip install -e .`（直连 pypi 在 videotimestamps 18.3MB 反复超时 → **清华镜像** `-i https://pypi.tuna.tsinghua.edu.cn/simple` 13 MB/s 过）+ `pytest` / `pytest-check`。
- `pytest tests -q` → **4 failed, 27 passed**（2.10 s）。
- 败因：4 个测试是「字宽 / shape 路径」的黄金值对比（如 672.0 vs 437.75）——字体度量差（环境字体不同），不是逻辑错。
- 可借：ASS KFX 的「逐字 / 整句 / 时间窗」领域词汇（读码）。

### captions-js（69d92e1）
- `pnpm install --ignore-scripts`（684 包 · ~1 min）→ `pnpm --filter captions.js --filter @captionsjs/server build` ✓（tsup core + tsc server）。
- **skia-canvas 3.0.8 二进制缺**（`Cannot find module '../skia.node'`）→ 手工跑它的 install 脚本：
  `node node_modules/.pnpm/skia-canvas@3.0.8/.../lib/prebuild.mjs download --or-compile` → 拉下 prebuilt（GitHub releases）。
- `examples/node-burn/burn.mjs`：默认参数在 Windows 上走 `new URL(...).pathname` → `/D:/...` 打不开 → 显式传三参：
  `node burn.mjs <sample.mp4> <sample.whisper.json> <out.mp4>` →
  `sample.captions.mp4: 360x640, 12.0 s of video in 2.9 s`。
- 意义：**同一 renderFrame 在 Node（skia-canvas）+ FFmpeg 出片，无 headless 浏览器** 的实锤。

### diffusionstudio-core（4e784a7）
- `npm install`（20 包）→ `npm run build`：`tsc` 报 TS18003——tsconfig `include:["src"]`，仓里是 `playground/`。
- `npx vite build`：先是 `@diffusionstudio/core-v4` 解析不了（package.json 写 `@diffusionstudio/core ^4.0.0`，main.ts 却 import `core-v4`）→ `npm install @diffusionstudio/core-v4 --no-save`（4.0.2）→ `vite build` ✓（9 modules · 475.68 kB JS · 1.86 s）。
- 可借：Composition/layer/clip/bounding-box/keyframe 的引擎级命名（读码）。

### html-video（ae9a8cd）
- `pnpm install --ignore-scripts`（510 包 · 1m44）→ `pnpm -r build` → 22 个包中 21 个过；`@html-video/cli` 的 `tsc` 过而 `chmod +x` 在 Windows 失败（dist/bin.js 7,209 B 落地）。
- `node packages/cli/dist/smoke.js`：bootstrap（engines hyperframes/remotion · 23 templates）→ project create → assets ×3 → set template → variables → preview.html → switch template ✓ → **export MP4 失败**：`browserType.launch: Executable doesn't exist … chrome-headless-shell.exe`（Playwright 浏览器未装）。
- `npx playwright install chromium-headless-shell` 找不到 playwright bin（pnpm workspace 没暴露）→ 未补。
- 可借：21 模板 / 多引擎适配层（读码）。

### web-audio-beat-detector（8.2.39 · d794f2e）
- `npm install`（764 模块）→ `npm run build` 失败：rimraf 的 `build/*` 在 Windows cmd 不展开 → EINVAL（脚本 POSIX 化）。
- 直接跑单测：`npx vitest --browser.enabled false --config config/vitest/integration.ts --run` → **1 file / 2 tests passed**（769 ms）。
- 可借：`standardized-audio-context` + Web Audio 离线 BPM/offset 思路（读码）。

### konva（10.14.0 · b836e3c）
- `npm install` 失败：`canvas@3.2.3` 无预编译（prebuild-install ECONNRESET）→ node-gyp 找不到 cairo.h（同 editly 的坑）。
- `npm install --ignore-scripts` ✓（315 包）→ `npm run compile` ✓（tsc + rollup → `konva.js`，633 ms）。
- Node canvas / browser 单测未跑（原生 canvas 缺）。
- 可借：hit test / bounding box 作为 first-class 的 API 形态（pick 的对照面，读码）。

## 三、复跑入口

- 副本根：`workspace:Kotonoha/work/practice/`
  - `motlab-run`（+ `mb-probe.mjs`）· `typexperiments-run` · `pv-tool-run` · `captions-js-run` · `diffusionstudio-core-run` · `html-video-run` · `web-audio-beat-detector-run` · `konva-run`
  - `venv-pyonfx`（python venv）· `pyonfx-run` · `lytune-studio` · `lytune-out`
- 包装脚本：`motlab_run.py`（motlab）· `run_node_with_ffmpeg.py`（node + PATH + proxy）· `run_with_path.py`
- 全局：Node v24.22.1 · pnpm 12.10.0 · npm 11.x · Python 3.12.10 · ffmpeg 6.1.1 · ffprobe 4.0.2 · 代理 `127.0.0.1:7897`

## 四、结论

- 12 家全部有实跑结果（9 家直接过、2 家带环境缺件/字体差异、1 家 build 通 smoke 到 export 前）。
- 最有实操价值：motlab（同形制 + check + WebCodecs）、captions-js（双端同渲染，无浏览器）、mediabunny（WebCodecs/mux）、lytune（CDP 抓帧 + 歌词同步脚本）。
- 风险记录：Windows 下 POSIX 脚本（chmod / 通配展开）、原生 canvas / skia 二进制、pnpm 构建脚本白名单、Playwright 浏览器缺件。
