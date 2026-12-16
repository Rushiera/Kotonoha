# candidate-search — 复学后的 GitHub 深挖：12 个参考仓（2026-12-16）

> 做法：GitHub REST search API（10 个 query · sort=stars · top15）→ 挑 12 仓 `--depth 1` clone 进 `raw/`。
> 原始：`raw/github/search/<slug>.json`（10 份）· `raw/github/search/candidates-meta.json`（15 仓元数据）
> 脚本：`tools/search-github.py` · `tools/check-candidate-meta.py` · `tools/survey-new-clones.py`

## 一、搜索词（依据实跑后的痛点 / 盲区 / 技术名词）

| # | query | 想找什么 | total |
|:--:|:--|:--|--:|
| 1 | lyric video generator | 歌词 MV 专线 | 143 |
| 2 | music visualizer | 音频可视化 | 9,627 |
| 3 | audio beat detection | 节拍检测 | 212 |
| 4 | kinetic typography | 字体动效 | 652 |
| 5 | programmatic video code | 代码出视频同类 | 93 |
| 6 | webcodecs video | 浏览器内编解码（盲区） | 584 |
| 7 | headless browser video render | 无头逐帧 | 23 |
| 8 | karaoke subtitle ass | ASS 卡拉OK 特效（深水） | 28 |
| 9 | canvas scene graph | 场景图 / hit test | 44 |
| 10 | audio onset detection | onset | 67 |

## 二、挑的 12 个（已 clone 进 `raw/`）

| 目录 | HEAD | 体积 | 许可 | 一句话 | 它补的盲区 / 痛点 |
|:--|:--|--:|:--|:--|:--|
| `motlab` | `947330e` | 12.1 MB | Apache-2.0 | canvas 场景 + `renderAt(t)` 一函数；WebCodecs 在页内编码；viewer 里框选批注；`check` 自动挑毛病 | **同形制最深**：帧纯函数 · 审查面 · 动效 QA · 节拍 · 响度校验 |
| `mediabunny` | `4a47000` | 142.4 MB | MPL-2.0 | 纯 TS 的 media 工具箱（读 / 写 / 转 MP4·WebM·MP3） | **WebCodecs / mux 盲区**（浏览器里不靠 ffmpeg 出文件） |
| `html-video` | `ae9a8cd` | 18.4 MB | Apache-2.0 | HTML→MP4 的 coding-agent 工具 · 21 个模板 · 可插拔渲染引擎 | HTML 作者面对照 · 模板目录 |
| `diffusionstudio-core` | `4e784a7` | 16.2 MB | MPL-2.0 | 浏览器内视频引擎（Canvas2D + WebCodecs）· 时间轴合成 · keyframe · bounding box | 合成引擎 / bounding box 抽象 |
| `captions-js` | `69d92e1` | 116.3 MB | MIT | **同一个 renderFrame** 在浏览器预览 + Node（skia-canvas / Konva）ffmpeg 管线出片 → 像素一致、无浏览器 | “预览 = 导出同一套渲染” 痛点 · word-level caption |
| `lytune` | `ef6b64e` | 8.3 MB | MIT | code-lyric video skill：110 视觉变体 × 40 主题 · CDP `Page.captureScreenshot` → ffmpeg image2pipe · Whisper 对齐 · 拍点二分查找 | **歌词视频专线** · 抓帧提速 · 声画对齐 |
| `pyonfx` | `c342624` | 39.5 MB | LGPL-3.0 | ASS 卡拉OK 特效（KFX）与复杂排版库 | 卡拉OK 特效 / 歌词逐字域 |
| `typexperiments` | `2308115` | 0.15 MB | (见文件) | Canvas 逐字 kinetic typography（Pretext 驱动） | 字体动效原子级 |
| `web-audio-beat-detector` | `d794f2e` | 49.9 MB | MIT | Web Audio API 的节拍检测库 | **节拍 / BPM 盲区** |
| `pv-tool` | `0a3336e` | 0.96 MB | (见文件) | 自动生成 kinetic typography | 字体动效 · 自动排法 |
| `lyricsenrai` | `329a8fd` | 0.86 MB | MIT | 3D 曲面 OLED 竖屏歌词字体（1080×1920@120fps） | 竖屏歌词专线 |
| `konva` | `b836e3c` | 3.6 MB | (见文件) | Canvas 场景图 / 交互图形框架（hit detection、图层） | **hit test / 场景图**（pick 的对照面） |

> 没 clone 的次选：`WebAV`（WebCodecs 视频编辑 SDK ★2108）· `NullMotion`（motion-graphics 分镜导出 ★1465）· `projectm`（Milkdrop 兼容的音乐可视化 ★4640）· `SPlayer`（逐字歌词播放器 ★7343）· `iart-ai/motion-skills` / `bangtutorial/bang-motion`（agent 的 motion 技能包）。

## 三、从这些新参考里读到的「可借的判据」（一句话版）

| 来源 | 借的判据 |
|:--|:--|
| motlab | 一个场景一个 `renderAt(t)`；**viewer 里在帧上框选/批注 → selection.json → agent 按号改**；`check` 会报「没动 / 动得没缓动 / 跳帧 / 字太小或消失太早」；按场景增量重渲（改 1 镜只重渲 1 镜）；`beats.py` 出 tempo/beats/bars/phrases/sections；audio-check 查 LUFS / true peak / mono collapse / loop seams |
| lytune | 打字时长跟 `speak_end` 走、**不跨过间奏**；CDP `Page.captureScreenshot` 直入 ffmpeg `image2pipe`（不落 PNG）；`--workers N` 批量并行；拍点/歌词用二分查找 |
| captions-js | 预览和管线**同一 renderFrame**（像素一致）是硬要求，不该有两套渲染 |
| mediabunny | 浏览器端编解码/mux 是成熟路子（WebCodecs）；不是必须每次都回 ffmpeg |
| konva | hit test / bounding box 是可以是 first-class 的能力（我们在 pick 里已手搓）|
| diffusionstudio/core | bounding box、keyframe、layer 的引擎级抽象命名 |
| web-audio-beat-detector | 节拍检测可以用 Web Audio 离线做（不用 python）|
| pyonfx | ASS KFX 的「逐字 / 整句 / 时间窗」三件套，是卡拉OK 的领域词汇 |
| typexperiments / pv-tool / lyricsenrai | 逐字动效的基准：per-character 计时、弹性/延迟、竖屏 120fps |
| html-video / html 系 | HTML→MP4 有独立的「模板库」生态可对照 |

## 四、未做 / 下一步

- 12 份新仓**只读 README + 目录**，未逐个实跑（上一轮 8 家已实跑过）。
- 真正要挖的：`motlab` 的 `check`（动效 QA）· `beats.py` · `audio-check`；`lytune` 的 `sync_lyrics.py` 与 CDP 抓帧；`captions-js` 的双端同渲染；`mediabunny` 的 WebCodecs 路线（对应我们的「逐帧 RGB → ffmpeg」升级备选）。
﻿
---

**2026-12-16 后补**：12 家实跑已全部有结果 → `notes/candidate-practice2-2026-12-16.md`（余 8 家）；前 4 家见 F `2026-12-16_motlab-and-refs-hands-on/`。
