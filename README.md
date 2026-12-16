# Kotonoha — 工程根

> 项目档案 → `ccbp:Project/Kotonoha/` · 形制 → `ccbp:Project/Kotonoha/design-shape.md`（v3）
> 2026-12-16 建档 · **现行片 = 「Majordomo 自述」**（`src/scenes/deck-data.js` · 82 卡 · 368 s · 1920×1080@30）→ `out/selftalk.mp4`。旧 m2 / m3 三镜保留不挂载。

| 路径 | 内容 |
|:--|:--|
| `raw/` | 原始证据区（只读 · 候选 JSON 9 件 + 参考件 + 20 仓 clone） |
| `config.json` · `src/` · `preview.html` · `tools/` | 引擎：`src/engine/{frame,geom,palette,type,pick,post,captions,assets,score}.js` · `src/scenes/{index,deck,deck-data}.js`（+ 旧 `01_title` / `02_photo` / `03_end` 不挂载） · `src/ui/pick-ui.js` · `src/audio/theme.js` · `tools/{server,export,pick-selftest,lrc2captions,check,synth,smoke}.mjs` |
| `assets/` · `data/` | 素材（v1 仅图片：`demo.svg`）· `score.wav`（自产主题曲 368 s）· 数据（可选 `captions.json`） |
| `pick-overrides.json` | pick 微调表（`{version,overrides:{key:{dx,dy}}}`；空默认；export 默认读它） |
| `out/` | 产出（不入仓）：`selftalk.mp4` · `m2.mp4` · `m3.mp4` · sheet |
| `notes/` · `work/` | 学习笔记 / 练习与实验（`work/` 多为 gitignore） |

## 常用命令

- 预览：`node tools/server.mjs` → `http://127.0.0.1:5173/preview.html`（端口被占会顺延，看 stdout）
  - hover 高亮 · click 面板（含组件小图）· Alt+方向键 微调 override（Shift ×10）· 面板「导出 pick-overrides.json」
- 自测：`node tools/pick-selftest.mjs`（15 项：call-site key / 精确路径命中 / post 逆变换 / override JSON / UI 链路）
- 导出：`node tools/export.mjs --out out/selftalk.mp4`（全片 368 s · 11040 帧 · 1080p30）
  - 区间：`--from 0 --to 3`；`--sheet out/x.png --times 0,1,2.5 --cols 4`
- 音轨：`config.audio = {file, start}` 或缺省用 `--audio <path>` / `--audio-start <sec>`（不写 = 无音轨）
- 转场：shot 上 `fadeIn`/`fadeOut`（秒）+ `fadeEase`（linear | out | smooth）· `wipeIn`/`wipeOut` = `{dur, dir}`（ltr | rtl | ttb | btt）
- 动效 QA：`node tools/check.mjs`（250 ms 采样 · still / jump / smallText / shortText / offscreen · `--step N` 调间隔 · `--json`；有 notes → exit 2）
- 乐谱重摇：`node tools/synth.mjs`（`src/audio/theme.js` → `assets/score.wav`）
- 字幕：`node tools/lrc2captions.mjs in.lrc data/captions.json` → `[{start,end,text}]`（可选）
- 一键回归：`node tools/smoke.mjs`（synth → export → ffprobe 对账 → check → pick-selftest · 14 检查）

## 现行片「Majordomo 自述」

- 卡表 → `src/scenes/deck-data.js`（82 卡 · TOTAL 368 s；内容 = 前文面除开 Kotonoha）
- 渲染 → `src/scenes/deck.js`（一卡一镜：title / chapter / line / list / end + 常驻声波 / 进度条 / 章节标）
- 乐谱 → `src/audio/theme.js`（72 BPM · 8 小节循环 · pad / bass / pluck / bell / hat）
- 成片 → `out/selftalk.mp4`（1920×1080@30 · 11040 帧 · 368 s · h264 + aac 44100）
