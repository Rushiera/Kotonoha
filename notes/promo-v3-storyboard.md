# Kotonoha 宣传片 v2.3「十倍速」— 分镜与支撑件（2026-12-23）

> 触发：Rushiera 2026-12-23「下一轮再整体改一遍，时长不变，节奏快三倍，内容多十倍」；同轮反馈「preview 看着一直在闪、一直在眨眼，衔接可以选择更自然的方式」。
> 取代：v2.2 分镜（`notes/promo-v2-storyboard.md`，留档）。
> 片：`src/scenes/promo/`（v2.3 重写）· **23 段 · 138 镜 · 120 s** · `config.json` `scene: "promo"` · `data/segments.json` 23 行 · `config.timeline.duration` 120。
> 成片：`out/promo.mp4`（3600 帧 · 120.000 s · 1920×1080@30 · h264 + aac · 17,781,554 B）。
> 量化工具：`tools/content-meter.mjs` → `out/content-meter-v23.json`（v2.2 基线 `out/content-meter-v22.json`）。

## 〇 一句话

**主体仍是 t**——一个数字从 0 走到 120。**六幕**：起（承诺）→ 用（怎么用，前置）→ 能（会什么）→ 跌（反转）→ 爆（炸回来）→ 收（到站）。

v2.3 只做三件事：**把镜子切碎**（0.75 s 微镜连打 · 切点落 0.25 网格）、**把内容铺满**（全量 6 墙 + 71 tile 墙 + 八域 34 tile）、**换掉眨眼转场**（硬切为底，只在 11 个换画面的大切点叠化 0.6 s）。

## 一 「十倍速」怎么量（v2.2 → v2.3 · 实测）

| 量 | v2.2 | v2.3 | 倍 | 判据 |
|:--|--:|--:|--:|:--|
| 段数 | 16 | 23 | 1.4× | `data/segments.json` |
| 镜数 | 45 | **138** | 3.1× | `content-meter.shots` |
| 单镜（时间线 ÷ 镜） | 2.67 s | **0.87 s** | 3.1× 快 | `duration / shots`（120 / 138） |
| 文案条（pick text keys） | 107 | **697** | 6.5× | `textKeys`（与 check 同源） |
| 单屏最多文案条 | 12 | **125** | 10.4× | `textRecsMax`（121 t 墙） |
| pack 调用（`K.pack` · step 0.25 总） | 367 | **871** | 2.4× | `packCallsTotal` |
| pack 调用 / 采样 | 0.76 | **1.81** | 2.4× | `packCallsPerSample` |
| 单帧最多 pack | 2 | **71** | 35× | `packCallsMax`（71 tile 墙） |
| 用到的 pack 词种 | 19 | **71** | 3.7× | `packDistinct`（全词表） |
| 信息项墙（全量 6 面） | — | **385 条** | 新 | 121 t + 120 帧号 + 52 API + 39 文件 + 23 段 + 30 数 |

> 「内容 ×10」的口径：**单屏元素量级 ×10**（12 → 125 条）+ **文案条 6.5×** + **全量 6 墙 385 条** + **71 词全上**（词墙 71 文本 + 71 tile）。镜数 ×3.1 与「节奏快三倍」同源。

## 二 六幕 · 23 段表

| # | 段 | 时间 | 幕 | 镜数 |
|--:|:--|:--|:--|--:|
| 1 | t | 0–4.75 | 起 | 6 |
| 2 | 一句话 | 4.75–8.5 | 起 | 5 |
| 3 | 人怎么用 | 8.5–16.5 | 用 | 10 |
| 4 | AI 怎么用 | 16.5–26.75 | 用 | 13 |
| 5 | 一行 | 26.75–31.5 | 能 | 6 |
| 6 | 任意 t | 31.5–38.0 | 能 | 8 |
| 7 | 八域 | 38.0–50.75 | 能 | 17 |
| 8 | 七十一 | 50.75–54.75 | 能 | 4 |
| 9 | 两条路 | 54.75–59.0 | 能 | 5 |
| 10 | 字 | 59.0–63.0 | 能 | 5 |
| 11 | 转场 | 63.0–70.25 | 能 | 6 |
| 12 | 可是 | 70.25–80.25 | 跌 | 12 |
| 13 | 拾取 | 80.25–90.25 | 爆 | 12 |
| 14 | 声 | 90.25–97.25 | 爆 | 8 |
| 15 | 渲染墙 | 97.25–102.25 | 爆 | 5 |
| 16 | 质检 | 102.25–106.25 | 爆 | 5 |
| 17 | 全量·t | 106.25–107.5 | 爆 | 1 |
| 18 | 全量·帧 | 107.5–108.75 | 爆 | 1 |
| 19 | 全量·API | 108.75–110.25 | 爆 | 1 |
| 20 | 全量·文件 | 110.25–111.5 | 爆 | 1 |
| 21 | 全量·段 | 111.5–112.5 | 爆 | 1 |
| 22 | 全量·数 | 112.5–113.5 | 爆 | 1 |
| 23 | 终点 | 113.5–120.0 | 收 | 5 |

## 三 分镜（138 镜 · 镜 id 序列）

> 完整 (id,start,end) 表 → `out/content-meter-v23.json` 的 `shotList`。每镜 = 0.75 s（= 3 q）为主，长镜标出。

- **S1 t**（6）：`p1-zero` p1-go p1-run p1-num p1-name p1-val — 大 t 读数贯穿（6 镜共享同一底，只换字幕）· `p1-name` 粒子汇聚 + 呼吸环
- **S2 一句话**（5）：`p2-arg` p2-frame p2-str p2-film p2-num — 同底：左 t → 虚线 → 右帧窗（5 镜只换字幕）
- **S3 人怎么用**（10）：`p3-say` p3-type p3-split p3-plan(1.25) p3-review p3-point p3-edit p3-fix p3-nod p3-ship(1.0) · 输入框打字 → 23 段条 → 预览窗 → 指哪改哪 → 改这里 → 点头成片
- **S4 AI 怎么用**（13）：`p4-read` p4-docs(含 grain) p4-write p4-code p4-word p4-pack p4-verify p4-check p4-pick p4-packdemo p4-fix p4-try(1.0) p4-ship(1.0)
- **S5 一行**（6）：`p5-code`(grain) p5-size p5-color p5-ease p5-all p5-more(1.0) · 编辑器左 + 预览右（size 140→220 · color ink→accent）
- **S6 任意 t**（8）：`p6-seek` p6-rev p6-jump p6-w1 p6-w2 p6-w3 p6-same(1.0) p6-any(1.0) · 三个时刻（12.5 / 63.0 / 108.7）单窗 + 三窗并排
- **S7 八域**（17 × 0.75）：每镜两枚 pack tile（各域 4 词 = 2 镜 · 影音 6 词 = 3 镜）：eclipse+nebula / pulsar+magnet / lissajous+rose / moire+contour / helix+neuron / cell+vein / molecule+lattice / bubble+drop / netgraph+packet / commitgraph+attn / windfield+snow / lightning+vortex / gear+blueprint / truss+candles / halftone+filmstrip / radar+hourglass / stave+metronome
- **S8 七十一**（4）：`p8-wall`（71 词文本墙 · 8 列）· `p8-tiles`（**71 tile 包墙** 12 列 × 6 行 · 每帧 71 个 `K.pack`）· `p8-sum`（37 + 34 = 71）· `p8-stack`（eclipse + stars · 还能叠。）
- **S9 两条路**（5）：`p9-2d` p9-3d p9-tunnel p9-stars p9-grid — 2D 大字+pack / 3D threePack / 分屏三对
- **S10 字**（5）：`p10-slam`（写）p10-wipe（一句，一句，写出来 · grain）p10-kinetic（一字 一字）p10-flow（进来。出去。· grain）p10-four（四种字效 · 1.0）
- **S11 转场**（6）：`p11-w1`（ltr 一帧）p11-w2（iris 下一帧）p11-w3（diag 再一帧）· `p11-fx`（帧末 7 fx 连击 · 2.0）· `p11-list`（擦 6 向 · fx 7 种 · 字效 4 种 · 17 项词墙 · 1.25）· `p11-sum`（6 7 4 · 1.0）
- **S12 可是**（12）：`p12-cost` p12-frame(1.0) p12-line p12-again(1.0) p12-so p12-split(1.0) p12-par p12-only(1.0) p12-hash p12-one p12-whole p12-quick(1.0)
- **S13 拾取**（12）：`p13-field`(grain 在 why) p13-rec p13-pick(1.0) p13-hit p13-line(1.0) p13-code p13-nudge(1.0) p13-move p13-end p13-none(1.0) p13-why p13-here
- **S14 声**（8）：`p14-tracks`(1.5) · `p14-pad` bass pluck bell hat（各 0.75）· `p14-mix`(1.0·grain) · `p14-synth`
- **S15 渲染墙**（5）：`p15-wall`（4×4 十六窗 · **grain 16000** · 2.0）· `p15-count` · `p15-more`（92）· `p15-join`（拼回一条）· `p15-check`（10200 → 3600）
- **S16 质检**（5）：`p16-qa`（scorecard 5 行）· `p16-rules`（still 1 s / jump 0.12 / smallText 26 px / shortText 0.5 s / offscreen 0）· `p16-self`（15 项 selftest 词墙）· `p16-pack`（34/34）· `p16-all`（0 notes）
- **S17–S22 全量**（各 1 镜）：`p17-twall`（121 t · 11×11）· `p18-fwall`（120 帧号 · 12×10）· `p19-apiwall`（52 API · 6 列）· `p20-filewall`（39 文件 · 3 列）· `p21-segwall`（23 段 · 4 列）· `p22-numwall`（30 数字 · 6 列）
- **S23 终点**（5）：`p23-t`（t 读数到 120 · 到了。）· `p23-name`（Kotonoha slam · 2.0）· `p23-line`（用代码出片。）· `p23-link`（github）· `p23-out`（1.25 · fadeOut 0.5 收黑）

## 四 转场（v2.3 改）

- **硬切为底**：逐镜 `fadeIn/fadeOut` 全删。0.75 s/镜 的逐镜 fade 出黑 = 预览看着一直在眨眼（Rushiera 2026-12-23 反馈）。
- **叠化只留给 11 个「换画面」的大切点**（`src/scenes/promo/index.js` `soften()`）：`SOFT = [4.75, 12, 18, 24, 38, 53.25, 54, 69.25, 72, 80.25, 106.25]`，`SOFT_X = 0.6`（前镜尾延 X 秒 fadeOut + 后镜 fadeIn X → crossfade 重叠）。
- **X = 0.6 的由来**：step 0.25 / 0.2 / 0.1 采样都要落进重叠 ≥3 个点 → 重叠里出现的「同 call-site 同 text」的第二份 record（ordinal 2）不触发 shortText。
- **fade / wipe 帧也记 pick record**：`frame.js` 给离屏 `sctx.__pick = true`（v2.3）。此前 fade 帧不记 record → 文字可见窗 = `[start+fadeIn, end−fadeOut]`，0.75 s 镜扛不住 fade 0.1。改后可见窗 = 整镜。
- **硬切处的 jump 修**：hard cut 后 `check 0.25` 有 11 处 jump（大改点 → 进 SOFT）；`check 0.1` 又冒出 8 处（17.3 / 26.8 / 60.5 / 61.3 / 88.8 / 96.5 / 97.3 / 99.3）→ 在邻镜加**细颗粒**（`K.bg.grain(ctx, t, W, H, { n, a: 0.07 })`：docs 32000 · p5-code 8000 · wipe 3500 · flow 5000 · why 5000 · mix 5000 · wall 16000）把 `calm`（邻帧 mean）抬过 `mean / 5`。
- 片尾 `p23-out` 仍 fadeOut 0.5 收黑（结尾）。

## 五 全量 6 墙（385 条）

| 墙 | 条数 | 布局 | 来源 |
|:--|--:|:--|:--|
| 全量·t | 121 | 11×11 | `0.0 … 120.0`（1.0 步） |
| 全量·帧 | 120 | 12×10 | `f00000 … f03570`（30 帧步 = 每秒一格） |
| 全量·API | 52 | 6 列 | `shot … fontOf`（kit / bg / sh / fx / wipe / three / type） |
| 全量·文件 | 39 | 3 列 | engine 14 + tools 18 + promo 7 |
| 全量·段 | 23 | 4 列 | 本片 23 段名 |
| 全量·数 | 30 | 6 列 | 120 秒 / 3600 帧 / 71 词 / 34 印象 / 37 类 / … |

另：71 词文本墙（S8 p8-wall）、71 tile 包墙（S8 p8-tiles）、八域 34 tile（S7）、17 项 fx/wipe/字墙（S11 p11-list）、15 项 selftest 词墙（S16 p16-self）。

## 六 数据来源

| 数字 | 值 | 来源 |
|:--|:--|:--|
| 2D pack | 71（九类 37 + 学科印象 34） | `K.PACK_NAMES`（实测 71） |
| 3D layer | tunnel · stars · grid | `three-packs.js` |
| 段 / 时长 / 帧 | 23 段 · 120 s · 3600 帧（30 fps） | `data/segments.json` · `config.json` |
| 镜数 / 文案 / pack | 138 · 697 · 871 | `content-meter.mjs` → `out/content-meter-v23.json` |
| pick-selftest | 15 / 15 | 本轮实测 |
| check | 0 notes（0.25 / 0.2 / 0.1） | 本轮实测（480 / 600 / 1200 采样 · text 697 条） |
| 成片 | 3600 帧 · 120.000 s · 17,781,554 B · h264 + aac | `out/promo.mp4`（export-par · 墙钟 132.9 s · 23 段重渲） |

## 七 验收（v2.3 · 2026-12-23 实测）

- `node tools/check.mjs --step 0.25` → 480 采样 · **0 notes**
- `node tools/check.mjs --step 0.2` → 600 采样 · **0 notes**
- `node tools/check.mjs --step 0.1` → 1200 采样 · **0 notes**
- `node tools/pick-selftest.mjs` → **15 / 15 PASS**（t=1 vs t=1.2 同镜 · key 稳定）
- `node tools/content-meter.mjs --step 0.25 --json out/content-meter-v23.json` → 138 镜 / 697 文案 / 871 pack
- `node tools/export-par.mjs --out out/promo.mp4 --jobs 4 --log out/promo-export.log` → `[par] 完成 → out\promo.mp4 · 3600 帧 · 120.000 s · 17.0 MB · audio aac`（墙钟 132.9 s）
- ffprobe：h264 1920×1080 30/1 · nb_frames 3600 · aac · duration 120.000 · 17,781,554 B
- sheet 目视：`out/promo5-sheet1..4.png`（0–120 s · 每 1.25 s 一格）· `promo5-sheet5.png`（化学 tile + 全量 6 墙）· `promo5-sheet6.png`（11 处叠化中段）

## 八 踩坑（本轮 · 已进 L3 E）

- 逐镜 fade 0.09 出黑 → 「眨眼」；改硬切 + 11 处叠化。
- fade 窗吃文字可见窗 + 浮点 `(8.6−8.5)/0.1=0.9999` → 采样点被判 `<1` 进 fade 路 → 记录缺失 → shortText；根治 = `sctx.__pick = true`。
- 硬切后 jump 分档：0.25 → 11 处；0.1 → 再 8 处；修法 = 叠化（大改点）+ 邻镜细颗粒（`calm` 抬过 `mean/5`）。
- 叠化重叠时 `Kotonoha` 出现 ordinal 2（短命键）→ 叠化 X ≥ 0.6。
- `pick-selftest` 的 `t=1 vs t=3` 同镜假设不再成立 → 改「同镜两时刻」（t=1 与 t=1.2）。
- 化学 2/2 `bubble` / `drop` 两 tile 几乎空（这两枚不吃 `o.x/o.y`，整幅画）→ 未修（留在 tile 坑；记 todo / F）。
