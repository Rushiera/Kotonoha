# 学科印象 pack · 创意清单（2026-12-23 · v2.49）

> 缘起（Rushiera 原话）：「可以在加写动效创意，最后要落成pack也一并加进去，这种pack可以发散些，各领域各学科的各场景的印象都可以准备一大堆pack包」
> 一句话：从「镜头里的功能件（海 / 波 / 环）」扩到「各领域 / 学科 / 场景**事物的印象**」——把能认出来的形状语言收进 `K.pack`，写片时按段换词汇。
> 落点：`workspace:Kotonoha/src/engine/kit.js` → PACKS（同签名 `pack(name, ctx, t, e, o)`）；总量 **37 → 71**（+34）。
> 一览：`out/packs-sheet.png`（6×6 · t=2.9 基准）· 实测：`node tools/pack-demo.mjs`

---

## 一、34 条创意（领域 → pack → 印象 → 画面动作）

| 领域 | pack | 印象 / 意象（认得出的那个形状） | 画面动作 | 参数 |
|:--|:--|:--|:--|:--|
| 天文 | `eclipse` | 日食：黑盘边上一圈日冕丝 + 一点钻环 | 暗盘遮光 + 64 根丝随 t 变长 / 钻点绕 | `{x,y,r}` |
| 天文 | `nebula` | 星云：几团说不清边的软光雾 + 星尘 | 6 团径向渐变漂移（hash 定位） | `{n,r}` |
| 天文 | `pulsar` | 脉冲星：两道对冲光锥旋转扫过 | 双锥角 t·speed + 周期脉冲环外扩 | `{x,y,r,speed,beat}` |
| 天文 | `magnet` | 偶极磁场：两侧对称的闭合磁力线 | r=L·sin²θ 双侧；两极亮点 | `{x,y,r,n}` |
| 数理 | `lissajous` | 利萨如曲线：横纵频率比的平滑缠绕 | 一条 300 点参数曲线，相位随 t 走 | `{x,y,r,a,b,speed}` |
| 数理 | `rose` | 玫瑰线：k 瓣极坐标花形 | r=R·cos(kθ+t) 呼吸 | `{x,y,r,k,speed}` |
| 数理 | `moire` | 摩尔纹：两套稍偏的心圆干涉出条纹 | 两心反向错 off·sin | `{x,y,n,step,off}` |
| 数理 | `contour` | 等高线：一圈圈带噪的地形线 + 峰点 | 噪声半径（3 / 5 阶角向）随 t 慢波 | `{x,y,n,r}` |
| 生命 | `helix` | DNA 双螺旋：两条波链 + 横档 | 竖向正弦双链 + 24 根横档 | `{x,y,r,n,span,speed}` |
| 生命 | `neuron` | 神经元：胞体 + 树突 + 长轴突 + 走动的脉冲 | 11 根树突分叉；脉冲点沿轴突走 | `{x,y,r}` |
| 生命 | `cell` | 细胞分裂：两球从融合到分开 + 核 | 分离 / 椭变按 sin 周期；核外移 | `{x,y,r}` |
| 生命 | `vein` | 叶脉：主脉 + 成对斜出的侧脉（鱼骨） | 二次曲线侧脉，随 t 轻摆 | `{x,y,r,n}` |
| 化学 | `molecule` | 分子球棍：中心原子 + 外圈原子 + 键 | 轨道角 t·0.35；伪深度大小 | `{x,y,r,n}` |
| 化学 | `lattice` | 晶格：3D 点阵绕轴慢转 + 三向棱 | 5×3×3 点在 Y 轴旋转投影 + 点 | `{x,y,cols,rows,layers,r}` |
| 化学 | `bubble` | 反应气泡：大小不一的小圆上升 | hash 大小 / 速度 / 竖摆 | `{n}` |
| 化学 | `drop` | 滴定：悬滴增大 → 坠落 → 水面涟漪 | 2.4 s 周期：长 → 落 → 扩圈 | `{x,period}` |
| 信息 | `netgraph` | 节点图：一堆点 + 近邻才连线 | 26 点漂移；距离阈值连线（单 path） | `{n}` |
| 信息 | `packet` | 包流：三条轨道 + 沿线流动的方块 | 三条 lane，中道顺流 / 两侧逆流 | `{y,n,r}` |
| 信息 | `commitgraph` | 提交图：三条 lane + 流动提交点 + 分支斜线 | 点按相位滚动，5 步一分支 | `{x,y,n,period}` |
| 信息 | `attn` | 注意力：上下两层节点之间的加权连线 | n×n 连线，权重随 t 呼吸（粗细 / 透明度） | `{x,y,r,n}` |
| 气象 | `windfield` | 风场：多条横向弯曲流线 | 每条一段正弦流线，整体右移 | `{n}` |
| 气象 | `snow` | 落雪：密而轻的漂移点 | 点大小 / 速度 hash；横摆 sin | `{n}` |
| 气象 | `lightning` | 闪电：一条分叉锯齿 + 辉光 | 周期 2.6 s，只在 14% 周期内画，返回 flash | `{at,period,seed,x}` |
| 气象 | `vortex` | 涡旋：多条螺旋臂向心收卷 | 7 条阿基米德臂，反向旋转 | `{x,y,r,n}` |
| 工程 | `gear` | 两只咬合齿轮：齿形轮廓 + 轮毂 | 两齿数 12 / 8，反向转速；轮廓单 path | `{x,y,r}` |
| 工程 | `blueprint` | 蓝图：方格 + 图框 + 尺寸刻度 + 扫描线 | 网格 + 含 13 刻度尺寸线 + 扫描线 | `{x,y,w,h}` |
| 工程 | `truss` | 桁架：三角格构 + 节点亮点 | N 跨竖杆 + 对角斜撑 + 双排节点 | `{x,y,w,h,n}` |
| 工程 | `candles` | K 线：14 根烛柱 + 影线 | 逐根 hash 涨跌；横移滚动 | `{x,y,w,h,n}` |
| 影音 | `halftone` | 半调：错列网点，点径按波变 | 22×13 错列圆，r 随 (i−j) 波 | `{cols,rows}` |
| 影音 | `filmstrip` | 胶片：上下齿孔排 + 画面窗滚动 | 上下两排孔随 shift 走 + 窗分隔 | `{y,h}` |
| 影音 | `radar` | 雷达：圈 + 十字轴 + 旋转扇形 + 回波点 | 4 圈 + 3 层扇 + 5 点（被扫到就变粗） | `{x,y,r}` |
| 影音 | `hourglass` | 沙漏：上下腔 + 细沙流 + 两堆积沙 | 周期 ph 上沙减 / 下沙增 | `{x,y,r}` |
| 影音 | `stave` | 五线谱：五线 + 流动的音符头 | 10 音符随 flow 右移，音高 hash | `{x,y,w,n}` |
| 影音 | `metronome` | 节拍器：弧形刻度 + 摆杆 + 摆锤 | 摆角 sin(t·hz·π)，周期 2/hz | `{x,y,r,hz}` |

---

## 二、写法纪律（每条都守）

| 律 | 怎么落 |
|:--|:--|
| **帧 = t 的纯函数** | 随机一律 `hash1`（草稿全程无 `Math.random` / `Date`） |
| **单 path / 记录稳** | 点阵 / 线阵合成一条 beginPath→fill/stroke；不在 `d` 或 t 条件下增删 call |
| **只用三色板** | `cfg.palette`（ink / accent / ground）+ `alpha()`；不引入新色 |
| **入口同形** | `(ctx, t, e, o)` — e = `{W,H,cfg}` · o.d 默认 1 · 可选 `x / y / r` 锚位 |
| **事件类要标周期** | `lightning` 只在 14% 周期内画（返回 `{flash}`）；`drop` 2.4 s 一轮 |
| **不新增依赖** | 全部 2D Canvas 路径（无 Path2D / 无外部库） |

---

## 三、实测（2026-12-23 · v2.49）

### 3.1 新工具 `tools/pack-demo.mjs`（+ `pack-demo.html`）

```
node tools/pack-demo.mjs
→ [pack-demo] 总数 71 · 本次 34 · 确定性 34/34 · 变帧 34/34 · sheet 410.2 KB → out/packs-sheet.png
```

- **确定性**：同 t（2.9）渲两次 → dataURL 逐字节同（34/34）
- **变帧**：`TIMES = [2.9, 2.1, 3.7, 4.5]` 任一不同即算有动（34/34）
- **sheet**：`out/packs-sheet.png` · 6 列 × 6 行（34 格 + 2 补空）· 每格 480×270 缩图 · 左上 pack 名

### 3.2 回归（没动到旧东西）

| 命令 | 结果 |
|:--|:--|
| `node tools/check.mjs`（`--step 0.25`） | 480 采样 · 0 notes |
| `node tools/check.mjs --step 0.2` | 600 采样 · 0 notes |
| `node tools/check.mjs --step 0.1` | 1200 采样 · 0 notes |
| `node tools/pick-selftest.mjs` | 15/15 PASS |

### 3.3 目视后修的五处（看 sheet 才看见的）

| # | 现象 | 修法 |
|:--:|:--|:--|
| 1 | `magnet` 只画右半侧 | 加双侧（s = ±1）→ 对称双瓣 |
| 2 | `lattice` 偏小 | sp 70 → 120 → 160 · cols 4 → 5 |
| 3 | `attn` 端点带挤成一条对角细带 | 两层改横排（同一 x 序列上下两层）+ r 260 → 380 |
| 4 | `candles` 只占中间 ~350 px（步距写死 26） | 步距改 `w / n` → 铺满 |
| 5 | `drop` 画面太单薄 | 加滴定管（两竖线）+ 水面线 |

### 3.4 踩坑（已写进 L3 E-假信号）

- **周期混叠**：首版变帧比「1.3 vs 3.7」→ drop（2.4 s）/ metronome（半周期）/ lightning（窗口外）被判「无动」→ 改多时刻比。
- **同 t 复跑只证明同输入同输出**，不证明依赖 t（常数函数也会过）→ 两项分开记数。
- `lightning` / `drop` 的 sheet 基准取 t=2.9（lightning 2.8–3.16 窗口内 / drop 生长段）。

---

## 四、怎么用（写片选型）

- **一段一类主导**（同「换段换词汇」）：天文段 → `eclipse / nebula / pulsar`；生命段 → `helix / neuron / cell`；工程段 → `gear / blueprint / truss`；数据段 → `candles / attn / netgraph`。
- **叠底景**：印象 pack 可当一段的常驻底（`amb`），上叠 2D 文字 / fg / hud；
- **事件类**：`lightning` 当爆点（只闪一下，配 flash);`drop` 可整段循环循环；`metronome` 当节拍视觉。
- 具体参数以 `src/engine/kit.js` 为准；词表全表 → `docs/prompt-video-template.md` §3.8 / §5.1。

## 五、边界 / 未做

- 未接进 promo / selftalk 场景（只进词表 + demo）；写片时按 §四 选。
- 3D 版未做（`three-packs.js` 仍 3 个：tunnel / stars / grid）。
- 未做性能度量（单 pack 拒绝开销 ≈ 现量级，未逐条量）。
