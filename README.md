# Kotonoha — 工程根

> 项目档案 → `ccbp:Project/Kotonoha/` · 形制 → `ccbp:Project/Kotonoha/design-shape.md`（v3）· 现场手册 → `ccbp:L3/Kotonoha/readme.md`
> 2026-12-16 建档 · **现行片 = 「Majordomo 自述」v3**（`src/scenes/selftalk/` 六段 · 87 镜 · 93 句 · 37 pack · 340 s · 1920×1080@30）→ `out/selftalk.mp4`（旧 v2 留 `out/selftalk-v2.mp4`；旧 deck v2.9 与 m2 / m3 三镜保留不挂载）。

| 路径 | 内容 |
|:--|:--|
| `raw/` | 原始证据区（只读 · 候选 JSON 9 件 + 参考件 + 20 仓 clone） |
| `config.json` · `src/` · `preview.html` · `tools/` | 引擎：`src/engine/{frame,frame-fx,geom,palette,type,pick,post,captions,assets,score,kit,fx}.js` + **3D 层 `{three-layer,three-packs}.js`**（three 0.188.0 · npm 依赖）· 场景：`src/scenes/index.js` + `src/scenes/selftalk/{index,common,act1..act6}.js`（旧 `deck` / `deck-data` / `01_title` / `02_photo` / `03_end` 不挂载） · `src/ui/pick-ui.js` · `src/audio/theme.js` · `tools/{server,export,pick-selftest,lrc2captions,check,synth,smoke}.mjs` + `{three-selftest,three-demo,probe-webgl}.mjs` |
| `assets/` · `data/` | 素材（v1 仅图片：`demo.svg`）· `score.wav`（自产主题曲 340 s）· 数据：`segments.json`（六段）· `captions.json`（可选，现行场景未用） |
| `pick-overrides.json` | pick 微调表（`{version,overrides:{key:{dx,dy}}}`；空默认；export 默认读它） |
| `out/` | 产出（不入仓）：`selftalk.mp4` · `v2-act*-probe.png`（sheet）· `m2.mp4` · `m3.mp4` |
| `notes/` · `work/` | 学习笔记 / 练习与实验（`work/` 多为 gitignore） |

## 常用命令

- 预览：`node tools/server.mjs` → `http://127.0.0.1:5173/preview.html`（端口被占会顺延，看 stdout）
  - hover 高亮 · click 面板（含组件小图）· Alt+方向键 微调 override（Shift ×10）· 面板「导出 pick-overrides.json」
  - 分段按钮读 `data/segments.json`（01–06 点 n → `setT(start)`）
- 反推预览：同 server → `/reverse-preview.html`（`?a=out/reverse_rea/analysis.json&v=out/reverse_rea/REA.mp4&t=<秒>`）——text track 框叠在源视频上 + 切点/轨时间轴（REA 试跑）
- 自测：`node tools/pick-selftest.mjs`（15 项：call-site key / 精确路径命中 / post 逆变换 / override JSON / UI 链路）
- 3D 层：`node tools/three-selftest.mjs`（15 项：同 t 复跑 / 换 t 变帧 / 透明合成 / 3D pack ×3 / pick 一条 record）· 对照样片 `node tools/three-demo.mjs`（`out/three-demo.mp4` + `out/three-demo-sheet.png` 2D vs 3D）· WebGL 前提 `node tools/probe-webgl.mjs`
  - 场景里用：`import { threePack } from '../engine/three-packs.js'`（tunnel / stars / grid）或 `import { threeLayer, THREE } from '../engine/three-layer.js'`（自定义 3D）
- 导出：`node tools/export.mjs --out out/selftalk.mp4`（全片 340 s · 10200 帧 · 1080p30 · ≈14 min → 长导出走 `proc-start`）
  - 区间：`--from 0 --to 3`；`--sheet out/x.png --times 0,1,2.5 --cols 4`
- 音轨：`config.audio = {file, start}` 或缺省用 `--audio <path>` / `--audio-start <sec>`（不写 = 无音轨）
- 转场：shot 上 `fadeIn`/`fadeOut`（秒）+ `fadeEase`（linear | out | smooth）· `wipeIn`/`wipeOut` = `{dur, dir}`（ltr | rtl | ttb | btt）
- 动效 QA：`node tools/check.mjs`（250 ms 采样 · 1360 采样 · still / jump / smallText / shortText / offscreen · `--step N` 调间隔 · `--json`；有 notes → exit 2）
- 乐谱重摇：`node tools/synth.mjs`（`src/audio/theme.js` → `assets/score.wav`）
- 字幕：`node tools/lrc2captions.mjs in.lrc data/captions.json` → `[{start,end,text}]`（可选）
- 一键回归：`node tools/smoke.mjs`（synth → export → ffprobe 对账 → check → pick-selftest · 14 检查；`--skip-synth --skip-export` → 12 过）

## 现行片「Majordomo 自述」v3

- 叙事稿 → `notes/selftalk-v3-narrative.md`（六段：捞起 / 她的猫 / 怎么想 / 我会错 / 留下什么 / 成为什么；台词全文 + 节奏 + 特效清单）
- 装配 → `src/scenes/selftalk/index.js`（SEGMENTS + BUILDERS；六段 `act1..act6.js`，`common.js` → kit）
- 分段 → `data/segments.json`（0–56 / 56–110 / 110–164 / 164–226 / 226–280 / 280–340）
- 乐谱 → `src/audio/theme.js`（72 BPM · 8 小节循环 · pad / bass / pluck / bell / hat；duration 读 `config.timeline.duration`）
- 成片 → `out/selftalk.mp4`（1920×1080@30 · 10200 帧 · 340 s · h264 + aac 44100×1 · 98,039,038 B）
