# Kotonoha — 工程根

> 项目档案 → `ccbp:Project/Kotonoha/` · 形制 → `ccbp:Project/Kotonoha/design-shape.md`（v3）
> 2026-12-16 建档 · **M2 最小闭环已跑通**（5 s 标题卡 → `out/m2.mp4`）· pick v2（call-site key / 精确路径命中 / post 逆变换）· **M3-a 双镜头**（5 s 标题卡 + 5 s 图片/字幕镜 → `out/m3.mp4`）· **M3-b 转场 + 音轨**（shot.fadeIn/fadeOut · `export --audio`）· **M3-c 转场缓动 + wipe + 片尾镜 + config.audio**（12 s · 3 镜）

| 路径 | 内容 |
|:--|:--|
| `raw/` | 原始证据区（只读 · 候选 JSON 9 件 + 参考件 + 20 仓 clone） |
| `config.json` · `src/` · `preview.html` · `tools/` | 引擎：`src/engine/{frame,geom,palette,type,pick,post,captions,assets}.js` · `src/scenes/{index,01_title,02_photo,03_end}.js` · `src/ui/pick-ui.js` · `tools/{server,export,pick-selftest,lrc2captions,check,synth,smoke}.mjs` · `src/audio/theme.js` · `src/engine/score.js` |
| `assets/` · `data/` | 素材（v1 仅图片：`demo.svg` · `demo-tone.wav` 测试音）· 数据（可选 `captions.json`） |
| `pick-overrides.json` | pick 微调表（`{version,overrides:{key:{dx,dy}}}`；空默认；export 默认读它） |
| `out/` | 产出（不入仓）：`m2.mp4` · `m2-sheet.png` |
| `notes/` · `work/` | 学习笔记 / 练习与实验（`work/` 多为 gitignore） |

## 常用命令

- 预览：`node tools/server.mjs` → `http://127.0.0.1:5173/preview.html`（端口被占会顺延，看 stdout）
  - hover 高亮 · click 面板（含组件小图）· Alt+方向键 微调 override（Shift ×10）· 面板「导出 pick-overrides.json」
- 自测：`node tools/pick-selftest.mjs`（15 项：call-site key / 精确路径命中 / post 逆变换 / override JSON / UI 链路）
- 导出：`node tools/export.mjs --out out/m3.mp4`（全片 12 s；`--from 0 --to 5` 只导一镜；有 `pick-overrides.json` 会自动应用；`--overrides <path>` 可换）
- 音轨：`config.audio = {file, start}` 或缺省用 `--audio <path>` / `--audio-start <sec>`（不写 = 无音轨）
- 转场：shot 上 `fadeIn`/`fadeOut`（秒）+ `fadeEase`（linear | out | smooth）· `wipeIn`/`wipeOut` = `{dur, dir}`（ltr | rtl | ttb | btt）
- 检查图：`node tools/export.mjs --sheet out/m3-sheet.png --times 0,1,2.5,5,6,7.5,9.8 --cols 4`
- 动效 QA：`node tools/check.mjs`（250 ms 采样 · still / jump / smallText / shortText / offscreen · `--step N` 调间隔 · `--json`；有 notes → exit 2）
- 字幕：`node tools/lrc2captions.mjs in.lrc data/captions.json` → `[{start,end,text}]`（可选）
- 一键回归：`node tools/smoke.mjs`（synth → export → ffprobe 对账 → check → pick-selftest · 14 检查 · 约 71 s）
