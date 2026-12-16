# candidate-survey — 8 个候选仓扫描与选型（2026-12-16）

> 来源：`raw/github/*.json`（元数据 9 件）· `raw/github/readme/`（8 份 README）· `raw/github/structure/`（根 + 关键子目录清单）· `raw/github/meta/`（版本元数据）
> 读法：**只读档**（README / 结构 / 元数据）——8 仓**未 clone、未跑**（表里「渲染链」均为其 README 原文/读码推断）。
> 判据：选型阶段只需回答「形制从哪起」；无需先把 8 仓都跑起来。
> 实跑复验（2026-12-16）：8 仓 clone 进 `raw/` + 逐个跑出 mp4 / 帧序列 → `notes/candidate-practice-2026-12-16.md`（结论不变）。

## 一、总表（按 star 倒序）

| 仓 | 栈 | 版本 | 许可 | 最近 push | 核心模型（作者面 → 帧） | 渲染链（README） |
|:--|:--|:--|:--|:--|:--|:--|
| remotion-dev/remotion | TS / React | monorepo | **非 OSI**（Remotion License：个人 / ≤3 人公司免费） | 12-15 | React 组件 = f(frame)（`useCurrentFrame` · `interpolate` · `spring`；`Composition`） | 无头 Chrome + FFmpeg（HyperFrames README 明写）· SSR / Lambda / Vercel / client-side 多档 |
| heygen-com/hyperframes | TS | monorepo | Apache-2.0 | 12-15 | HTML + `data-start/duration/track-index` + 可 seek 动画适配器（GSAP/CSS/Lottie/Three/Anime/WAAPI/自写） | Puppeteer 逐帧 seek + FFmpeg；CLI `init/preview/lint/inspect/render`；无 build step |
| ManimCommunity/manim | Python | 0.22.1 | MIT | 12-13 | `Scene.construct()` + `self.play(Create / Transform / FadeOut …)`；mobject 树 | `manim -pql example.py SceneName`；renderer / opengl 两套；ffmpeg |
| motion-canvas/motion-canvas | TS | 3.17.2 | MIT | 07-02 | **generator 场景**（`function*` · `yield*`）+ scene graph + signals；编辑器实时预览 | vite-plugin + 编辑器导出（含 `ffmpeg` 包）；player 包 |
| Zulko/moviepy | Python | 2.2.0 | MIT | 08-26 | Clip 树（`VideoClip` / `TextClip` / `CompositeVideoClip`）+ numpy 帧 | `write_videofile` → ffmpeg；自述「比直接用 ffmpeg 慢」 |
| midrender/revideo | TS | 0.11.0 | MIT | 07-15 | Motion Canvas 分支：generator 场景；**无头 `renderVideo()`** + React `<Player>` + 并行渲染 | vite + 无头浏览器；core 零依赖；带 PostHog telemetry（可关） |
| mifi/editly | TS | 0.15.0-rc.1 | MIT | **2025-05-12**（19 月无 push） | JSON5 edit spec：`clips[]` → `layers[]`（video/title/subtitle/canvas/fabric/gl…） | ffmpeg streaming；慢动作 / 转场 / 音频淡入淡出归一 |
| vapoursynth/vapoursynth | C++ / Python | — | LGPL-2.1 | 12-13 | 脚本化滤镜图（帧服务器；`vspipe` / cython / py） | 无作者面（不做布局 / 动画） |
| *参考件* world-execute-me-lyric-mv | JS | 4.0.0 | MIT | 10-18 | 每帧 = 歌曲时间 t 的纯函数；87 镜；三画面 interface/plate/code | playwright-core 逐帧 → WebSocket RGBA → ffmpeg stdin；`--sheet` 同引擎 |

规模（GitHub API `size`，KB）：remotion 4,539,819 · hyperframes 586,765 · moviepy 169,976 · manim 51,504 · revideo 22,463 · vapoursynth 13,822 · **参考件 12,386** · motion-canvas 11,047 · editly 729。
star（12-16 快照）：hyperframes 106,575 · remotion 79,683 · manim 44,192 · motion-canvas 21,124 · moviepy 15,321 · editly 5,680 · revideo 4,278 · vapoursynth 2,146 · 参考件 708。

## 二、三族

| 族 | 仓 | 判据 |
|:--|:--|:--|
| **帧函数族** | Remotion · HyperFrames · Motion Canvas · Revideo · Manim（+ 参考件为最小手写版） | 画面 = 时间 t 的函数；预览 / 导出同引擎 |
| **剪辑合成族** | MoviePy · Editly · VapourSynth | 素材 → 层 / 滤镜 → 合成；不是在写「t → 一帧」 |
| **单文件自写** | 参考件 world-execute-me-lyric-mv | 帧函数族的极端简版：Canvas 2D + WebGL2 + playwright + ffmpeg-static |

## 三、共性（8 仓 + 参考件）

1. **最后一步都是 ffmpeg**（vapoursynth 自己出帧流给 vspipe）。
2. 浏览器系 4 家（Remotion / HyperFrames / MC / Revideo）+ 参考件同一条渲染链：**无头浏览器逐帧 → ffmpeg**。
3. **「可 seek 的动画」是硬约束**——HyperFrames README 明写 library-clock 动画要小心、需要 adapters 才能 frame-accurate；参考件的「每帧 = t 纯函数」是这条约束的极端版。
4. **8 家都没有「元素级 pick / 微调」API**——这件事无论选谁都要自建。

## 四、逐仓要点（对我们意味着什么）

| 仓 | 增量 | 代价 / 风险 | 结论 |
|:--|:--|:--|:--|
| **Remotion** | 生态最厚（1200+ 文档页 · effects / transitions / captions / lambda / 模板数十） | **非 OSI**（个人免费，公司需付费）· React + bundler 最重 | 不用作形制；生态可参考 |
| **HyperFrames** | HTML 作者面 · DOM 天然是元素树（pick 可走 `elementFromPoint`）· Apache-2.0 · 无 build step | 建仓 2026-03（9 个月）· studio/editor 自述 evolving · data-* 属它自己的时间轴契 | 备选；不引用其代码 |
| **Motion Canvas** | generator 场景 + 场景图 + 实时编辑器；面向「向量动画 + 旁白同步」（贴近 MV） | 要接它的 scene graph / vite 才有 pick · 编辑器是主场（自动化弱） | 借思想（场景 = 时间函数）；不接框架 |
| **Revideo** | MC 分支 + 无头 `renderVideo()` + React Player + 并行渲染（自动化最完整） | 同样要穿透它家场景图 · 带 telemetry（可关）· MIT | 若走框架 = 首选；不选 |
| **Manim** | 数学解释动画强（mobject 抽象） | Python + Cairo 依赖重 · 不是歌词 MV 的路子 | 不用 |
| **MoviePy** | Python 剪辑 / 合成成熟 | 无「t → 帧」作者面；慢 | 不用（可当后期备件） |
| **Editly** | JSON5 clip spec · 自定义 canvas / GL 层 | **19 个月无 push** · 声明式剪辑不是程序化画面 | 不用 |
| **VapourSynth** | 帧级滤镜框架 | 无作者面 | 不用 |
| **参考件** | 全链已跑通（15 段 + 总览 sheet）· pick 原型已验证（688 record/帧） | 单人同人项目（MIT）· 结构可借 | **结构起点** |

## 五、选型结论（→ 写回 `project.md` 形制定案）

**一句话**：形制 = **自研「每帧 = 歌曲时间 t 的纯函数」JS 引擎**（Canvas 2D + WebGL2 → 无头 Chrome 逐帧 → ffmpeg），从参考件结构起，不借任何候选框架。

| # | 依据 |
|:--:|:--|
| 1 | 8 仓里 4 家浏览器系（Remotion / HyperFrames / MC / Revideo）是同一形制：t 的帧函数 + 浏览器逐帧 + ffmpeg；参考件是这条链的最小手写版，本机已跑通（`work/sheets/` 18 件）；Manim 同属帧函数族但走 Cairo 自渲染、域在数学动画 |
| 2 | 差异化能力「元素级 pick + 微调」8 家都没有：Canvas 侧原型已实测（688 record/帧 · bbox · 源码行 · override Δ=12px 精确）；DOM 侧要接受框架作者面 |
| 3 | 借框架的代价：Remotion 非 OSI · HyperFrames 建仓 9 个月 · MC/Revideo 要为 pick 穿透自家 scene graph + vite 链 |
| 4 | 自研依赖面最小：node + playwright-core + ffmpeg-static（参考件已验证）；与「自己做一个」的原意一致 |

**备选 / 退路**：M2 最小闭环若暴露「作者面成本过高」（文字排版 / 时间轴手感），可借 Motion Canvas/Revideo 的 scene 模型（MIT）或 HyperFrames 的 HTML 作者面（Apache-2.0）——借判据不借代码，届时重走「一句话决定」。

**已补实跑（2026-12-16）**：8 仓已 clone 进 `raw/` 并逐个跑通 → `notes/candidate-practice-2026-12-16.md`；选型结论不变。
