# Kotonoha — 工程根

> 项目档案 → `ccbp:Project/Kotonoha/` · 形制 → `ccbp:Project/Kotonoha/design-shape.md`（v3）· 现场手册 → `ccbp:L3/Kotonoha/readme.md`
> 2026-12-16 建档 · **现行片 = 「Kotonoha 宣传片」v2.3**（v2.54 · 23 段 · 138 镜 · 120 s · 1920×1080@30）→ `out/promo.mp4`
> 2026-12-24 目录整理：`data/` → `assets/data/` · `notes/` 18 篇 → `ccbp:Project/Kotonoha/notes/` · `raw/` + `work/` → `research/`

## 目录（一级）

| 路径 | 内容 |
|:--|:--|
| `src/` | 引擎 `engine/`（frame · frame-fx · fx · geom · palette · type · pick · post · captions · assets · score · kit · three-layer · three-packs）· `scenes/`（`index.js` + `promo/` 现行 v2.3 + `selftalk/` 留档 + 旧 deck/01–03 不挂载）· `ui/pick-ui.js` · `audio/theme.js` |
| `tools/` | 命令面：`export` · `export-par` · `check` · `content-meter` · `pack-demo` · `pick-selftest` · `three-selftest` · `three-demo` · `probe-webgl` · `smoke` · `synth` · `server` · `lrc2captions` · `obs-summary` + 反推/研究脚本（`.mjs` / `.py`） |
| `assets/` | 素材与数据：`demo.svg` · `promo-score.wav`（现行音轨 120 s）· `score.wav`（自述片）· `demo-tone.wav` · `data/segments.json`（23 段）· `data/captions.json`（可选字幕） |
| `docs/` | `prompt-video-template.md`（提示词模板）· 研究笔记 18 篇已移 `ccbp:Project/Kotonoha/notes/` |
| `research/` | `raw/`（原始证据 · 只读 · 候选 JSON + 参考件 + 20 仓 clone）· `work/`（练习与实验 · 多为 gitignore） |
| `out/` | 产出（不入仓）：`promo.mp4` · `promo5-sheet1..6.png` · `promo6-tiles.png` · `packs-sheet.png` · `content-meter-v23.json` / `-v22.json` · `three-*` · `.segcache/` |
| 根文件 | `config.json`（场景 / 时长 / 声画参数）· `preview.html`（预览 + `?mode=export`）· `pick-overrides.json`（pick 微调表）· `package.json` |
| 辅助页 | `reverse-preview.html` · `elements-preview.html`（反推实验用，参数走 URL） |

## 常用命令（cwd = 工程根）

- 预览：`node tools/server.mjs` → `http://127.0.0.1:5173/preview.html`（端口被占会顺延，看 stdout）
  - hover 高亮 · click 面板 · Alt+方向键微调 override · 段按钮读 `assets/data/segments.json`
- 动效 QA：`node tools/check.mjs --step 0.25`（三档 0.25 / 0.2 / 0.1 · 0 notes 才算过）
- pick 自测：`node tools/pick-selftest.mjs`（15/15）· 3D 自测：`node tools/three-selftest.mjs`（15/15）
- 全片导出：`node tools/export-par.mjs --out out/promo.mp4 --jobs 4 --log out/promo-export.log`（23 段并行 + 段缓存）
- 短段 / 抽帧：`node tools/export.mjs --out out/x.mp4 --from 0 --to 3` · `--sheet out/x.png --times 0,1,2.5 --cols 4` · `--sheet out/x.png --by-shot`
- 量级：`node tools/content-meter.mjs --step 0.25 --json out/content-meter-v23.json --baseline out/content-meter-v22.json`
- pack 回归：`node tools/pack-demo.mjs`（71 pack · tile 可见 34/34）
- 一键回归：`node tools/smoke.mjs --skip-synth --skip-export --out out/promo.mp4`（12 过 / 0 败）
- 乐谱重摇：`node tools/synth.mjs --out assets/promo-score.wav`
- 字幕：`node tools/lrc2captions.mjs in.lrc assets/data/captions.json`

## 现行片「Kotonoha 宣传片」v2.3

- 分镜 / 文案：`ccbp:Project/Kotonoha/notes/promo-v3-storyboard.md`（23 段 · 138 镜 · 120 s）
- 场景：`src/scenes/promo/{index,util,act1..act5}.js` · `config.json` `scene: "promo"` · `assets/data/segments.json`
- 量级：`out/content-meter-v23.json`（基线 `out/content-meter-v22.json`）
- 成片：`out/promo.mp4`（3600 帧 · 120.000 s · 16,650,642 B · h264 + aac 44100×1）

## 留档（不挂载）

- 自述片 v3：`src/scenes/selftalk/` · 叙事 `ccbp:Project/Kotonoha/notes/selftalk-v3-narrative.md`（成片已清 · `config.scene` 缺省才挂载）
- 旧：`src/scenes/deck*.js` · `01_title.js` · `02_photo.js` · `03_end.js`
