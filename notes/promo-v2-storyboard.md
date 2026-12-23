# Kotonoha 宣传片 v2 — 分镜与支撑件（2026-12-23）

> 触发：Rushiera 四条批评（查重率高 / 交互段不够炸裂 / 叙事抓不到主体 / 像念稿）+ 「多写支持件」。
> 取代：`notes/promo-narrative.md`（v1 · 13 段 120 s · v2.46）。
> 片：`src/scenes/promo/`（v2 重写 → **v2.1 加「怎么用」**）· **15 段 · 135 s** · `config.json` `scene: "promo"`。
> v2.1（2026-12-23 晚，按她：「视频也跟着改改…除了能力展示之外，怎么用也可以画出来，包括人怎么用 ai 怎么用」）：+ 段 13「人怎么用」/ 段 14「AI 怎么用」· 段 5 词换 71 词表（含学科印象）· 段 12 质检加 `pack-demo 34/34` · 段 15 终点移到 130–135。

## 〇 一句话与主体

**主体是 t** —— 一个数字，从 0 走到 120。
**一句话**：**给它一个 t，它画一帧。**

全片就是 t 的一生：出生（0.000）→ 走进函数 → 变成画面 → 变成一行代码 → 被任意找回 → 走过词表 → 有纵深 → 会写字 → 会转场 → 被点中 / 被改 → 发声 → 同时渲染 → 被检查 → 到站（120.000）。

## 一 四条批评 → 改法

| 批评 | v1 病灶 | v2 改法 |
|:--|:--|:--|
| **查重率高**（跟 selftalk 太像） | 同款 K.hud（`01 / 13 · 段名` + 实心进度条）· 同款 textFlow 居中大字 · 同款 pack 底景 · 同款九类罗列 · 同款结尾 | 新 chrome（左上 `t 000.000` 读数 + 右上 Kotonoha + 底部 120 秒**刻度尺**，无段标 / 无实心进度条）· 全片无「一句话 + 底景 + 居中字幕」模板 · 全文案重写 · 无九类罗列 · 新构图（分屏 / 编辑器窗 / 管线图 / 元素场） |
| **交互段不够炸裂** | 段 9 只是「小面板 + 框 + 光标」静演示 | 段 9 重做 16 s 五镜：元素场（records 1200+ 计数滚动）→ 光标飞入 + 点击环 + 源码行弹出 → 左右分屏（元素 ↔ 代码行 + 虚线连）→ Alt+→ 步进 dx 0→8→16→24（元素真的跟着走）→ 大字 slam「8 个候选框架 / 0 个有这一层。」 |
| **叙事抓不到主体** | 13 段 = 功能清单（定义 / 37 pack / 3D / 字效 / 转场…） | 主体 = **t**：全片左上 t 读数走全程（chrome）· 段名全换成 t 的一生（t · 函数 · 一行 · 任意 t · 词 · 两条路 · 字 · 转场 · 拾取 · 声 · 渲染墙 · 质检 · 终点）· 开头「一个数字。」→「它叫 t。」→ 结尾 t 走到 120.000「到站。」 |
| **像念稿 / 没创造力** | 定义句 + 参数罗列（「每一帧，都是片内时间 t 的纯函数。」「textFlow：方向滑入 + 位移」） | 短句、少字（≤16 字一句）· 画面自己说话（改 size 140→220 直接看画面变、dx 步进直接看元素走）· 去参数解说 · 新词：「改一行。」「全片跟着变。」「点它。」「改一个数。画面跟着走。」 |

## 二 与 selftalk / promo v1 的查重对照

| 维度 | selftalk v3 · promo v1 | promo v2 |
|:--|:--|:--|
| 顶栏 | `K.hud`：`01 / 13 · 段名` + 底边实心进度条 + 右下 Kotonoha | `chrome`：左上 `t 0.000`（动态读数）+ 顶部细线 + 右上 Kotonoha + **底部 120 秒刻度尺**（120 刻度 · 走过段 accent） |
| 底景 | sea / stars / grid 常驻 | 不常驻；每段只画该段的画面（无 sea / stars 当万能背景） |
| 文案形态 | 一整句定义 / 功能解说 | 短句 ≤16 字 · 不解释参数（textSlam / textWipe 等名字用 rawText 小标签） |
| 能力段 | 「37 个 2D pack · 九类」逐类列表 | 段 5：**8 个词**快切，一词一画面（tunnel / swarm / rays / hex / rain / flare / shards / arcs） |
| 转场段 | 6 个小窗 + 6 向名 + fx 表 | 3 个 wipe 直接当 shot 转场（ltr / iris / diag）+ fx 7 连 |
| pick 段 | 小面板 + 框 + 光标 | 16 s 五镜：元素场 → 点中 → 源代码行 → 步进微调 → 「0 个有这一层」 |
| 收尾 | 数字表 + Kotonoha + github | t 走到 120.000 停住「到站。」→ Kotonoha 砸下 → 用代码出片 → github |
| 字效 | 4 个各配「参数小字」 | 4 个各 2 s：砸「写」/ 擦「一句一句，写出来」/ 逐字「一字 一字」/ 滑入「进来。出去。」（不写参数） |

## 三 分镜表（15 段 · 135 s · 41 镜）

> 文案 = 上屏配音（textFlow / textSlam / textWipe / kinetic）；「画面」列写镜头在做什么。

| # | 段 | 时间 | 镜 id | 画面 | 文案 |
|:--:|:--|:--|:--|:--|:--|
| 1 | t | 0–7 | p1-count (0–3.5) | 黑底巨型 t 字形 + 中央 `t = 0.000` 240px 逐帧跳 · frame # 计数 · 光标小方块呼吸 | 一个数字。 |
| 1 | | | p1-name (3.5–7) | 70 粒粒子向中心汇聚 + 呼吸环 | 它叫 t。 / 你给它的每一个数，都是一帧。 |
| 2 | 函数 | 7–17 | p2-flow (7–12.6) | 左 t 读数 → 虚线流（流动点）→ `draw(ctx, t)` 框 → 预览窗（环 + 一帧） | 给它一个 t。 / 它画一帧。 |
| 2 | | | p2-fn (12.6–17) | 三行代码 + 右「Kotonoha」按 easeOutCubic(prog) 循环淡入（演示公式本身） | 函数里，只有 t。 |
| 3 | 一行 | 17–27 | p3-edit (17–27) | 左编辑器 8 行 + 右预览；4.6 s 改 `size: 140→220`、6.7 s 改 `color: ink→accent`（预览实时跟着变）· 扫描线 + 光标 | 改一行。 / 全片跟着变。 |
| 4 | 任意 t | 27–37 | p4-seek (27–32) | 0–120 时间轴 + 光标每 0.5 s 跳 10 个 t 值（0 / 112.4 / 33.7 / …），大数字跟着跳 | 倒着放。跳着放。 |
| 4 | | | p4-wins (32–37) | 3 个小窗同时展示 t=12.5 / 63.0 / 108.7 的静态帧（各有扫描线在动） | 任意 seek · 任意并发 / 同一帧，永远是同一帧。 |
| 5 | 词 | 37–56 | p5-tunnel / eclipse / helix / lissajous / radar / pulsar / vortex / magnet | 8 词快切（每 2.3 s 一个）· 每镜：pack 画面 + 大词（mono 148px）+ 编号 01/08 · 1 旧（tunnel）+ 7 学科印象 | 71 个词。八域。一行调用。 |
| 6 | 两条路 | 56–66 | p6-tunnel / p6-stars / p6-grid | 左右分屏：左 2D pack（tunnel/stars/grid）· 右 three.js 3D 同名层（缩到右半屏）· 中间白线 | 同一个效果，两条路。 / 同名 · 同帧 · 两条路。 |
| 7 | 字 | 66–74 | p7-slam (66–68) | textSlam：300px「写」砸下 + rings | （标签 textSlam） |
| 7 | | | p7-wipe (68–70) | textWipe：ltr「一句一句，写出来」+ rtl「再从右回来」 | — |
| 7 | | | p7-kinetic (70–72) | kinetic：逐字「一字 一字」 | — |
| 7 | | | p7-flow (71.5–74) | textFlow：「进来。」↓「出去。」（与上镜重叠 0.5 s crossfade） | — |
| 8 | 转场 | 74–82 | p8-w1/w2/w3 (74–78.2) | 3 个 wipe 转场 shot（ltr「一帧」/ iris「下一帧」/ diag「再一帧」） | — |
| 8 | | | p8-fx (78.2–82) | 帧末 7 fx 连击（flash / glow / chroma / glitch / dim / mosaic / invert）· 名字随峰值闪 | （标签 fx 名） |
| 9 | 拾取 | 82–98 | p9-field (82–84.8) | 元素场 18×7 小块 + 扫描带 + 3 个角标框 + records 计数滚动 | 每一个东西，都留着一条出处。 |
| 9 | | | p9-pick (84.8–88.4) | 光标飞入 → 点击环 → 四角框住 Kotonoha → 源码行 `src/scenes/promo/act4.js:88:9 | text | Kotonoha | 1` | 点它。 |
| 9 | | | p9-line (88.4–92) | 左元素（角框）↔ 右代码窗（4–5 行高亮）虚线连接（dash 在走） | 点它，回到那一行。 |
| 9 | | | p9-nudge (92–96) | Alt+→ 步进：dx 0→8→16→24，元素真的右移；右侧 `dx = +24` 大字 + 4 格刻度 | 改一个数。画面跟着走。 |
| 9 | | | p9-end (96–98) | 大字 slam ×2 + 底部 8 个候选框架名 | 8 个候选框架 / 0 个有这一层。 |
| 10 | 声 | 98–106 | p10-tracks (98–103.4) | **五轨**（一行一乐器）：pad 铺底 / bass 低音 / pluck 拨弦 / bell 钟 / hat 踩镲 · 每行 8 小节音符块 + 播放头扫过（走过变亮）· 每轨电平条 | 一个乐器，一条音轨。 |
| 10 | | | p10-mix (103.4–106) | 五轨 chip（pad · bass · pluck · bell · hat）→ 频谱 bars → `theme.js → synth.mjs → promo-score.wav` | 混成一条。 |
| 11 | 渲染墙 | 106–110 | p11-wall (106–110) | 4×4 十六小窗各自跑 mini 画面（柱 / 环 / 点阵 / 波）+ 各自进度条 | 一起渲，再拼起来。 |
| 12 | 质检 | 110–115 | p12-qa (110–115) | 5 行 scorecard：check 0 notes · pick-selftest 15/15 · **pack-demo 34/34** · three-selftest 15/15 · smoke 12/12 · 打勾 | 它会自己查自己。 |
| 13 | 人怎么用 | 115–122 | p14-say (115–118.2) | 输入框打字「做一支 Kotonoha 宣传片。」→ 箭头 →「排成 15 段 · 135 秒」 | 说一句。 |
| 13 | | | p14-review (118.2–122) | preview 窗 + 环 / Kotonoha 放大（size 140→220）+ 右侧「改这里」+ 时间刻度游标 | 看一版。指哪改哪。 / 点头，就成片。 |
| 14 | AI 怎么用 | 122–130 | p15-read (122–124.6) | 三文档卡 design-shape.md / prompt-video-template.md / todo.md → 箭头 → act1.js | AI 怎么用：先读档。 / 形制 · 模板 · 待办 |
| 14 | | | p15-write (124.6–127) | 编辑器逐字打出 K.shot 6 行（含 `K.pack('eclipse'…)`）+ 右侧小预览环 | 写一场戏。 |
| 14 | | | p15-verify (127–130) | 读数列：check 0 notes · pick-selftest 15/15 · pack-demo 34/34 · sheet out/x.png | 自己先验，再交回来。 |
| 15 | 终点 | 130–135 | p13-end (130–135) | t 走到 135.000 →「到站。」→ Kotonoha 200px 砸下 → 用代码出片 → github | 到站。 / 用代码出片。 |

## 四 片上数据来源

| 数字 | 值 | 来源 |
|:--|:--|:--|
| 2D pack | **71** · 九类 37 + 学科印象 34 | `src/engine/kit.js` PACK_NAMES |
| 3D layer | tunnel · stars · grid | `src/engine/three-packs.js` PACK3D_NAMES |
| pick-selftest | 15 / 15 | 本轮实测（`node tools/pick-selftest.mjs`） |
| pack-demo | 确定 34 / 34 · 变帧 34 / 34 | v2.49 实测（`node tools/pack-demo.mjs`） |
| three-selftest | 15 / 15 | v2.44 实测（`node tools/three-selftest.mjs`） |
| check | 0 notes（0.25 / 0.2 / 0.1 三档） | v2.1 实测（540 / 675 / 1350 采样） |
| smoke | 12 / 12 | v2.12 记录（`tools/smoke.mjs`） |
| 候选框架 | 8 个 · 0 个有 pick | `Project/Kotonoha/project.md` 候选基线（2026-12-16） |
| 15 段 × 4 窗口 | export-par `--jobs 4` | `tools/export-par.mjs` + `data/segments.json` |

## 五 验收

### v2（2026-12-23）

- `node tools/check.mjs --step 0.25` → 480 采样 · 0 notes
- `node tools/check.mjs --step 0.2` → 600 采样 · 0 notes
- `node tools/check.mjs --step 0.1` → 1200 采样 · 0 notes
- `node tools/pick-selftest.mjs` → 15 / 15 PASS
- sheet：`out/promo2-sheet1.png`（12 格）· `out/promo2-sheet2.png`（18 格）· `out/promo2-sheet3.png`（18 格）· `out/promo2-sheet4.png`（12 格）目视通过

### v2.1（2026-12-23 晚 · 加「怎么用」+ 词换 71）

- `node tools/check.mjs --step 0.25` → 540 采样 · **0 notes**
- `node tools/check.mjs --step 0.2` → 675 采样 · **0 notes**
- `node tools/check.mjs --step 0.1` → 1350 采样 · **0 notes**
- `node tools/pick-selftest.mjs` → **15 / 15 PASS**
- sheet：`out/promo3-sheet1.png`（12 格 · 词 / 质检 / 人 / AI / 终点）· `out/promo3-sheet2.png`（12 格 · 修时序后复验）目视通过
- `node tools/synth.mjs --out assets/promo-score.wav` → 135 s · 5953500 samples · peak 0.420
- 踩坑：act6 的 shot 内时间写成了「镜内 0」，应为「段内 t」→ preview 段文字全缺 → 改 +3.2 / +2.6 / +5.0（`p14-review` / `p15-write` / `p15-verify`）
- 踩坑：词段换新 pack 后，`hex`（慢成长）与 `gear`（细线）在 256px 缩图里动效不够 → check `[still] t=52`；`flare` 亮度峰在边界引发 `[jump]` → 换 `pulsar / vortex / magnet`，`flare` 移除
- 本轮未导出 mp4（依交付惯例：默认 preview；mp4 等 Rushiera 明确要文件时）

## 六 待她判

- 过稿 or 再改
- 「支持件」是不是她要的东西（本件 = 分镜表 + 查重对照 + 数据来源）
- 时长 135 s（v2.1 加「怎么用」两段，从 120 s 加到 135 s）
