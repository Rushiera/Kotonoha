# Kotonoha 宣传片 — 叙事（2026-12-23）

> 起因：Rushiera「我想做一个 kotonoha 的宣传视频」→ 拍板：**2 分钟 · 多填内容段**。
> ⚠ **已被 v2 取代**（2026-12-23 · 她四条批评后重做）→ 现行叙事 + 分镜 + 查重对照：`notes/promo-v2-storyboard.md`；本件留作 v1 对照。
> 状态：**叙事稿（待过稿）**——过稿后进分镜 / 写码。
> 形制：`design-shape.md` v3（每帧 = 片内时间 t 的纯函数）。
> 现行片「Majordomo 自述」v3 不动（selftalk 保留）——本片是新片 → `src/scenes/promo/`。

## 一句话

**用代码出片——每一帧，都是片内时间 t 的纯函数。**

## 调性

- 受众：GitHub 访客 / 第一次听说 Kotonoha 的人（技术向）
- 语言：中文（术语保留英文原名）
- 色：palette 三色（ground `#161616` · ink `#f4f1ea` · accent `#ff5b2e`）
- 音：`src/audio/theme.js` 按 120 s 重摇（72 BPM · 现有主题曲）

## 段表（13 段 · 120 s）

| # | 段 | 时间 | 时长 | 幕 | 叙事功能 | 收束 |
|:--:|:--|:--|--:|:--|:--|:--|
| 1 | 开场 | 0–6 | 6 | 钩子 | 「如果一支视频是写出来的？」 | Kotonoha |
| 2 | 定义 | 6–15 | 9 | 是什么 | 每帧 = 片内时间 t 的纯函数 | 同一个 t，永远同一帧 |
| 3 | 一个镜头 | 15–27 | 12 | 怎么写 | 一个镜头 = 一个 JS 文件 | 改一行 → 重跑 → 片就变了 |
| 4 | 纯函数 | 27–36 | 9 | 为什么 | 无时间线 · 无轨道 · 无剪辑软件 | 任意 seek · 任意并发 |
| 5 | 37 pack | 36–54 | 18 | 能力一 | 2D 词汇表 · 九类 37 个 | 一行调用，铺满整屏 |
| 6 | 3D 层 | 54–64 | 10 | 能力二 | three.js 3D 层 · 同名对照 | 2D / 3D 两条路 |
| 7 | 字效 | 64–72 | 8 | 能力三 | textFlow · kinetic · textSlam · textWipe | 文字也是动效 |
| 8 | 转场 + fx | 72–82 | 10 | 能力四 | wipe 六向 · fx 七种 | 每段 2–4 个 fx 落在爆点 |
| 9 | pick | 82–94 | 12 | 差异 | 可操作层 · call-site key | 8 个候选框架都没有 |
| 10 | 音频 | 94–100 | 6 | 能力五 | 代码乐谱 → synth → wav | 音乐也是代码 |
| 11 | 导出 | 100–108 | 8 | 工程一 | export-par · 段哈希增量 | 无改 25 s · 改一段 124 s |
| 12 | 质量 | 108–114 | 6 | 工程二 | check · selftest · smoke | 0 notes · 15/15 |
| 13 | 收尾 | 114–120 | 6 | 落 | 数字 + 落款 | github.com/Rushiera/Kotonoha |

## 逐段文案（台词 + 画面）

### 段 1 · 开场（0–6 s）

- 画面：黑底 → 一点光 → 粒子聚成字 → 「Kotonoha」+ 副标「用代码出片」
- 台词：
  - 如果一支视频——不是剪出来的，是写出来的。
  - **Kotonoha**

### 段 2 · 定义（6–15 s）

- 画面：公式 `frame(t) → ctx` · t 值滚动 + 帧号计数（round(t×30)）
- 台词：
  - 每一帧，都是片内时间 t 的纯函数。
  - 给它一个 t，它还你一张画面。
  - 同一个 t —— 永远同一帧。

### 段 3 · 一个镜头（15–27 s）

- 画面：左 = 代码窗（逐行打出）· 右 = 对应画面（标题淡入）
- 代码（示例）：

```js
export const shot = {
  id: 'title', start: 0, end: 6,
  draw(ctx, t) {
    const p = easeOutCubic(prog(t, 0, 1));
    ctx.globalAlpha = p;
    text(ctx, 'Kotonoha', 960, 540, { size: 140 });
  },
};
```

- 台词：
  - 一个镜头，就是一个 JS 文件。
  - 写一个 draw(ctx, t)——这一秒画什么，全在函数里。
  - 改一行 → 重跑 → 片就变了。

### 段 4 · 纯函数（27–36 s）

- 画面：时间轴 0–120 扫过 · 帧号 · 两个窗口同时渲染同一个 t（并发一致）
- 台词：
  - 没有时间线，没有轨道，没有剪辑软件。
  - 任意 seek · 任意并发 —— 每一帧都一样。

### 段 5 · 37 pack（36–54 s）

- 画面：九类快切（每类 ~2 s）· 屏上打类名 + pack 名
- 台词：
  - 37 个 2D pack，九类。
  - 环境 · 线 · 形 · 光轨 · 光事件 · 粒子 · 几何 · 光 · 纹理
  - 一行调用，铺满整屏。
- 九类全表：
  - 环境 4：sea · stars · grid · dust
  - 线 4：wave · pulse · crack · ladder
  - 形 4：hex · columns · shards · frame
  - 光轨 6：orbit · rays · ripple · scanbar · rain · veil
  - 光 / 事件 5：beam · burst · blade · sweep · rings
  - 粒子 3：swarm · sparks · bokeh
  - 几何 7：tunnel · chevrons · spiral · arcs · crosses · eq · dotfloor
  - 光 2：flare · spot
  - 纹理 1：stripes · 事件 1：slash

### 段 6 · 3D 层（54–64 s）

- 画面：three.js 3D tunnel / stars / grid ↔ 2D 同名对照
- 台词：
  - 同一个效果，两条路。
  - 2D pack，或者 three.js 3D 层。
  - tunnel · stars · grid —— 同名对照。

### 段 7 · 字效（64–72 s）

- 画面：textFlow / kinetic / textSlam / textWipe 逐个演示
- 台词：
  - 四种字效：textFlow · kinetic · textSlam · textWipe。

### 段 8 · 转场 + fx（72–82 s）

- 画面：wipe 六向（ltr · rtl · ttb · btt · diag · iris）· fx 七种（flash · glow · chroma · glitch · dim · mosaic · invert）
- 台词：
  - 转场六向：ltr · rtl · ttb · btt · diag · iris。
  - 帧末 fx：flash · glow · chroma · glitch · dim · mosaic · invert。

### 段 9 · pick（82–94 s）

- 画面：hover 高亮 → 点击 → 源码行 → Alt + 方向键微调
- 台词：
  - 每一个画出来的东西，都点得回去。
  - hover 高亮 → 点击定位源码 → Alt + 方向键微调。
  - pick key：file : line : col | op | text | ordinal。
  - 8 个候选框架，都没有这一层。

### 段 10 · 音频（94–100 s）

- 画面：theme.js 乐谱 → synth → waveform
- 台词：
  - 音乐也是代码：一份乐谱 → synth → wav。

### 段 11 · 导出（100–108 s）

- 画面：export-par 六段 × 4 jobs → concat -c copy → 音轨一次混 · 段哈希缓存
- 台词：
  - 六段并行 → concat → 音轨一次混。
  - 段哈希增量：无改 25 秒 · 改一段 124 秒。
  - PSNR 59.32 dB。

### 段 12 · 质量（108–114 s）

- 画面：check 0 notes · pick-selftest 15/15 · three-selftest 15/15 · smoke
- 台词：
  - check 0 notes · selftest 15/15 · smoke 一键回归。

### 段 13 · 收尾（114–120 s）

- 画面：数字（37 pack · 3D 层 · 87 镜 · 93 句 · 10200 帧 · 340 秒）→ Kotonoha → 副标 → GitHub
- 台词：
  - Kotonoha —— 用代码出片。
  - github.com/Rushiera/Kotonoha

## 待拍板

- 语言：中文（默认）——要英文 / 中英再说
- 段数：13 段（2 分钟）——要加减说
- 过稿 → 下一步：分镜（每段一张镜表）→ 写码（`src/scenes/promo/`）→ check / selftest → sheet → 你点头才 export
