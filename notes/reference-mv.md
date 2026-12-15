# reference-mv — 学 world-execute-me-lyric-mv（2026-12-16）

> 源：`workspace:Kotonoha/raw/world-execute-me-lyric-mv/`（clone · HEAD `93ac637` · v4.0.0 · MIT）
> 运行副本：`workspace:Kotonoha/work/ref-mv-run/` · 产物：`workspace:Kotonoha/work/sheets/`
> 结论：它是「全片 = 一场聊天」的歌词 MV，**每帧只由歌曲时间决定**（不是剪辑），Chrome 逐帧 → ffmpeg。

## 一、它是什么

- Mili《world.execute(me);》同人 lyric MV · 第 4 版 · 87 镜 · 平均 2.49 s/镜 · 片长 211.96 s（歌曲时间 0 起，前 5 s 静音警告页：`safety.preroll=5.0`）。
- **三种画面**（`docs/v4/PLAN.md` §1）：
  | 种 | 内容 | 在哪 |
  |:--|:--|:--|
  | interface | 用代码画的聊天客户端（用户看到的对话） | 全程 |
  | plate | AI 心里的意思/感受：暗暖纸底 + 三色平涂（橙/米白/近黑）+ 剪影 + 大字 | 关键词句 |
  | code | 纯代码与终端 | 仅 EXECUTION 段（148.04–161.88 s）与副歌一的一张 plate |
- **颜色 = 状态**（`config.json → palettes`）：`off` 灰阶（未启动/对方离线）→ `on` 橙 → `warm` → `error` 红 → `errWarm` → `ash` → `dead`。角色色：橙 = me（AI/Claude 拟人）· 米白 = you（用户，从不露脸）· 红 = 错误 · 灰 = 缺席。唯一例外：主歌二的茄子/番茄两张 spot 色（`spot.eggplant` / `spot.tomato`）。
- 红线：**文档不引用歌词**；歌词一律以行号 `text(i)`（0 起）指代 → `data/lyric_timing.json` 只有时间/字数/两枚哈希（h/x），没有文字。

## 二、结构与渲染链

| 件 | 作用 |
|:--|:--|
| `index.html` + `src/main.js` | 双模式：`preview`（audio 时钟，实时）· `?mode=export`（无 UI，Node 驱动 `window.__mv.exportRange/exportTimes`） |
| `src/engine/` | engine · draw · art · type · layout · lyrics（`Lyrics`：start/end/typed/indexAt/state）· features（beat/onset）· transitions · post（扫描线/暗角/颗粒/色差/闪光）· palette · prng · geom · shapes · ascii · trace · util |
| `src/components/` | chat · code · cursor · motif · plate |
| `src/scenes/` | 01_boot → 14 段 + shared/kit/cues/lab/cover 等；`scenes/index.js` 为镜头清单（87 镜） |
| `src/engine/lyrics.js` | `typed(i,t)`：按 `typing.charsPerSec=26` 与 `maxFraction=0.6` 打字机进度；`keywordSnap=0.06` s 让 ALL-CAPS 句贴拍 |
| `export/export.mjs` | playwright-core 起 Chrome/Edge（GPU 参数）→ 页面逐帧 `exportRange` → WebSocket 传 raw RGBA → `ffmpeg` stdin → mp4（+ 音频 wav 混流，`-ss` 按 song time） |
| `export/server.mjs` / `wsframes.mjs` | 静态服务 + 帧 socket + 988?（预览 `http://localhost:5173`；export 用 5180） |
| `tools/` | `fill_lyrics.mjs`（LRC→lyrics.json 对齐，哈希匹配）· `parse_lrc.py` · `analyze_audio.py` · `storyboard.mjs`（→ STORYBOARD.md）· `check_flash.py` / `check_sync.py` / `check_no_lyrics.mjs`（验收） |
| `data/` | `audio_features.json`（meta.duration 211.9576 / sampleRate / 节拍）· `lyric_timing.json`（129 行 timing，无词）· `lyrics.json`（本机生成，**不入仓**） |
| `docs/v4/` | `PROMPT_v4.md`（约 2.3 万字，逐段要求）· `PROMPT_v4_fix.md` · `PROGRESS.md`（约 4 万字）· `PLAN.md` / `KIT.md`（规则）· `maps/*.json`（10 份分析）· `chat_script.json` / `errors.json`（片中原创文案） |
| `assets/character/` | 7 张剪影 PNG + `regions.json`（**CC BY-NC-SA 4.0** · 署名 Nyankomint） |

**渲染主链**：`config.json`（调色板 / timing / fonts / glow / post / safety / export）→ `engine` 装配 + `audio_features` + `lyrics` → 每个镜头是 `t` 的纯函数 → Canvas 2D + WebGL2 →（export）无头 Chrome 逐帧 → ffmpeg。
**确定性**：`--sheet` 与导出同引擎（`exportTimes(ts)` 渲染指定时刻静帧拼 contact sheet）。

## 三、跑通的窄路（本机实测 2026-12-16）

- `npm install`（Node v24.22.1 / npm 11.19.1）→ 依赖 playwright-core / ffmpeg-static / @fontsource×6。
- ⚠️ `ffmpeg-static` 首次下载被截断（63 MB，`spawn EFTYPE` / 非有效应用）→ 软删后 `node node_modules/ffmpeg-static/install.js` 重下 79 MB → `ffmpeg 6.1.1` 可用。
- 原仓**不含音频、不含歌词**：`data/lyrics.json` 由 `tools/fill_lyrics.mjs` 从用户 LRC 生成。本机无 LRC → 写了 `tools/make-placeholder-lyrics.mjs` 用 `data/lyric_timing.json` 的 words/letters 造占位词（x 串），写入 `data/lyrics.json`（129 行）；`ensureLyrics()` 见文件在即放行。
- 跑 `export.mjs --sheet`（**sheet 模式不需要音频**；export 视频才需要 wav）→ 产出 15 个分段 + 1 个全片总览（85 帧 @2.5 s）+ qa-01。
- 未做：完整 mp4 导出（缺音频 wav 与歌词文字）。
- 系统 Chrome / Edge 都有（`export.browserChannel: "chrome"`）。

## 四、可借 / 要小心的点

- **可借**：镜头 = t 的纯函数（易测、可重放）· 三色 + 状态 palette · 帧 socket 直灌 ffmpeg（不落盘中转帧）· `--sheet` QA 拼图 · `check_flash` / `check_sync` 验收思路 · `PLAN/KIT` 的规则写法。
- **许可**：代码 MIT；角色剪影 CC BY-NC-SA 4.0（非商业、署名、同授权）· 歌曲/歌词属 Mili，不入仓。
- **不要**：把「提示词」当一键配方（作者自述它不是）；不要漏掉占位歌词对文字场景的失真（只有 x 串）。
