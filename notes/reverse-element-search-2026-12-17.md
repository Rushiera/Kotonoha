# reverse-element-search — 反推「元素标记」公开仓库调查（2026-12-17）

> 起因：Rushiera 看 reverse-preview（REA 试跑）反馈——**时间轴设计保留；元素标记与整片不太对得上**。
> 做法：GitHub REST search API（26 query · sort=stars · top15）→ `raw/github/search-reverse/<slug>.json`（26 份）。
> 脚本：`tools/search-github-reverse.py`（403 限流自动等）。
> 状态：**只搜，未 clone、未实跑**。

---

## 〇、结论先看

现行 textTracks 是 `tools/reverse.mjs` 的**亮像素行带启发式**（selftalk 调参：TH 88 / TH_LO 60 / 谷底拆带 / 形状过滤）——换到 REA（米白底讲解片、满屏字块+图形）错配是**方法边界**，不是阈值没调好。

公开仓库里没有「给一个 mp4 直接出元素表」的一键货；能对上的是拆成三段，各有成熟件：

| 段 | 推荐件 | ★ | 许可 | 一句话 |
|:--|:--|--:|:--|:--|
| **切点** | `Breakthrough/PySceneDetect` | 5,842 | BSD-3-Clause | OpenCV 系；ContentDetector / AdaptiveDetector，CLI+API |
| **文字框** | `PaddlePaddle/PaddleOCR` | 94,617 | Apache-2.0 | 每帧 det+rec 给 box+text，中英通吃 |
| 文字框（轻） | `RapidAI/RapidOCR` · `hiroi-sora/PaddleOCR-json` | 8,846 · 1,565 | Apache-2.0 | ONNX 运行时 / C++ CLI JSON（Windows + Node 好调） |
| **跨帧串轨** | 自写 IoU 关联 · 或 `roboflow/trackers` · `FoundationVision/ByteTrack` | — · 4,040 · 6,865 | — · Apache-2.0 · MIT | 同一文字块跨帧 → textTrack |
| **非文字元素**（图文混合） | `IDEA-Research/Grounded-SAM-2` | 3,838 | Apache-2.0 | GroundingDINO + Florence-2 + SAM2：提示词 → 跨帧 mask |
| 视频文字专线 | `weijiawu/TransDETR` · `Hxyz-123/GoMatching` | 113 · 38 | 无许可标注 | 研究代码（NeurIPS/IJCV），先看不动 |

**最贴近「对得上」的组合**：`PySceneDetect → 段内抽帧 PaddleOCR/RapidOCR → 文字块 IoU 串轨`；多元素再加 Grounded-SAM-2。

---

## 一、分族候选

### 1.1 切点 / 镜头边界

| 仓 | ★ | 许可 | pushed | 一句话 |
|:--|--:|:--|:--|:--|
| Breakthrough/PySceneDetect | 5,842 | BSD-3-Clause | 2026-12-05 | 事实标准；ContentDetector / AdaptiveDetector / ThresholdDetector |
| soCzech/TransNetV2 | 1,096 | MIT | 2023-12-04 | 神经 SBD（TransNet V2 论文）；需要模型权重/tf |
| UVA-Computer-Vision-Lab/OmniShotCut | 365 | MIT | 2026-11-01 | NeurIPS 2026 SoTA shot boundary |
| wentaozhu/AutoShot | 269 | MIT | 2023-04-18 | CVPR-NAS 2023 短视频 SBD |
| PedroMarinhoDev/ComfyUI-SceneCut | 10 | — | 2026-10-25 | ComfyUI 节点：找切点 + 修偏一帧 + 选出片段 |
| littler00t/mcp-deep-video | 2 | — | 2026-02-28 | MCP 视频分析服务（普及面：motion/scene cuts/heatmaps） |

### 1.2 文字检测 / OCR（每帧框 + 文本）

| 仓 | ★ | 许可 | pushed | 一句话 |
|:--|--:|:--|:--|:--|
| PaddlePaddle/PaddleOCR | 94,617 | Apache-2.0 | 2026-12-03 | OCR 全能（det / rec / 表格 / 版面）；PP-OCR 系列 |
| hiroi-sora/Umi-OCR | 49,537 | MIT | 2025-11-20 | 离线 OCR 软件（截图/批量/PDF） |
| RapidAI/RapidOCR | 8,846 | Apache-2.0 | 2026-12-17 | ONNX/OpenVINO 多后端；轻量便携 |
| open-mmlab/mmocr | 4,738 | Apache-2.0 | 2024-11-27 | OpenMMLab 文字检测/识别工具箱（停更） |
| clovaai/CRAFT-pytorch | 3,409 | MIT | 2024-07-16 | CRAFT 文本检测（只 det，无 rec） |
| hiroi-sora/PaddleOCR-json | 1,565 | Apache-2.0 | 2025-04-07 | PaddleOCR C++ 编译 → 命令行 JSON（别的程序调） |
| WenmuZhou/DBNet.pytorch | 1,016 | Apache-2.0 | 2022-12-29 | DBNet 文本检测复现 |
| YaoFANGUK/video-subtitle-extractor | 9,810 | Apache-2.0 | 2026-12-04 | 视频硬字幕提取（字幕区检测 + OCR → srt；PaddleOCR） |
| SWHL/RapidVideOCR | 509 | Apache-2.0 | 2026-10-25 | 视频字幕 OCR → srt（RapidOCR + VideoSubFinder） |

### 1.3 视频文字专线（video text spotting = 检出 + 识别 + 跨帧）

| 仓 | ★ | 许可 | pushed | 一句话 |
|:--|--:|:--|:--|:--|
| weijiawu/TransDETR | 113 | — | 2024-03-28 | IJCV 2024，端到端视频文字 spotting |
| weijiawu/TransVTSpotter | 82 | — | 2022-05-23 | 早期 Transformer 视频文字 spotting |
| Hxyz-123/GoMatching | 38 | — | 2025-05-29 | NeurIPS'24，长短期匹配 baseline |
| weijiawu/BOVText-Benchmark | 70 | — | 2023-10-09 | 多语言视频文字 spotting 数据集 |

### 1.4 分割 / 跟踪 / 开放词表（非文字元素）

| 仓 | ★ | 许可 | pushed | 一句话 |
|:--|--:|:--|:--|:--|
| facebookresearch/sam2 | 20,373 | Apache-2.0 | 2026-05-30 | Segment Anything 2（视频 mask 跟踪） |
| IDEA-Research/GroundingDINO | 10,807 | Apache-2.0 | 2024-08-12 | 开放词表检测（文本提示 → 框） |
| AILab-CVC/YOLO-World | 6,634 | GPL-3.0 | 2025-02-26 | 实时开放词表检测 |
| gaomingqi/Track-Anything | 7,009 | MIT | 2025-12-13 | 交互式视频目标跟踪/分割 |
| mikel-brostrom/boxmot | 8,348 | NOASSERTION | 2026-12-17 | 多目标跟踪集合（BoT-SORT/OC-SORT/ByteTrack…） |
| FoundationVision/ByteTrack | 6,865 | MIT | 2024-06-19 | ByteTrack 官方 |
| IDEA-Research/Grounded-SAM-2 | 3,838 | Apache-2.0 | 2025-11-11 | GroundingDINO + Florence-2 + SAM2 → 「Ground and Track Anything in Videos」 |
| roboflow/trackers | 4,040 | Apache-2.0 | 2026-12-15 | 跟踪算法干净重实现（模块化） |
| tryolabs/norfair | 2,711 | BSD-3-Clause | 2025-04-30 | 轻量通用跟踪库（接任意检测器） |
| hkchengrex/XMem | 2,001 | MIT | 2024-11-15 | 长期 VOS |
| hkchengrex/Cutie | 1,142 | MIT | 2024-11-08 | CVPR24 视频目标分割 |
| noahcao/OC_SORT | 1,170 | MIT | 2026-04-21 | CVPR23 多目标跟踪 |
| PaddlePaddle/PaddleDetection | 14,508 | Apache-2.0 | 2026-05-28 | 检测 + 分割 + MOT 全套 |

### 1.5 版面 / 文档 / 幻灯片

| 仓 | ★ | 许可 | pushed | 一句话 |
|:--|--:|:--|:--|:--|
| Layout-Parser/layout-parser | 5,779 | Apache-2.0 | 2024-08-15 | 文档版面分析工具箱 |
| qurator-spk/eynollah | 419 | Apache-2.0 | 2026-12-04 | 文档版面分析 |
| Adityakeshav/youtube-slide-extractor | 11 | — | 2024-11-13 | YouTube 视频 → 幻灯片 PPT（唯一幻灯片 + OCR） |
| luyao001/bilibili-course-ppt-extractor | 1 | MIT | 2026-11-03 | B 站课程 → 章节 PDF（帧级幻灯片切分） |
| wds444/video2pptx-extraction | 1 | — | 2024-04-30 | cv2 抽录制讲解里的幻灯片 |

### 1.6 视频理解大模型（能理解，不给逐帧几何框 → 不是本活主路）

| 仓 | ★ | 许可 | pushed | 一句话 |
|:--|--:|:--|:--|:--|
| QwenLM/Qwen2.5-Omni | 4,112 | Apache-2.0 | 2025-06-12 | 端到端全模态（含视频） |
| OpenGVLab/InternVideo | 2,430 | Apache-2.0 | 2026-07-02 | 视频基础模型 |
| DAMO-NLP-SG/VideoLLaMA3 | 1,194 | Apache-2.0 | 2025-08-14 | 视频理解 VLM |
| bytedance/vidi | 663 | NOASSERTION | 2026-12-15 | 视频理解 + 编辑 |

### 1.7 广撒网里的其他

- `PRITHIVSAKTHURIUR/Qwen3-VL-Video-Grounding`（★20）— Qwen3-VL 视频 grounding 的示例。
- `littler00t/mcp-deep-video`（★2）— MCP 视频分析（motion / scene cuts / heatmaps）。
- `screen recording understanding gui` / `gui screen parsing elements` 查询基本空 → 没有针对「录屏/讲解片元素解析」的现成仓。

---

## 二、为什么对不上（结构原因，写给下一次）

| 项 | 现行（`reverse.mjs`） | REA 的实际情况 |
|:--|:--|:--|
| 文字像素 | 亮像素（反相后）阈值 TH 88 | 米白底，反相后正文、图形、网格同为「亮」 |
| 行带 | 逐帧行投影 → 连续亮带 | 讲解片满屏字块+图表混排 → 行带连成整片 |
| 形状过滤 | aspect 1.3–45 · h≥18 · fill .05–.85 · 裂片过滤 | 只挡了部分误检（大框 / 407 s 长轨照样过） |
| 调参基准 | selftalk（暗底 · 大标题 · 字块少） | 换片未重标（#11 已挂账） |

**结论**：投影法对「已知版式」调参可行；要泛化到异片 → 框从文字检测模型来（每帧 box+text），跨帧靠关联。

---

## 三、下一步（未做，待拍板）

1. **切点**：PySceneDetect 跑 REA → 与现行 226 刀对拍（成本低，大概率直接可用）。
2. **文字框**：RapidOCR / PaddleOCR-json 抽若干帧（如 t=12 / 14.7 / 100）→ 看框是否压住文字（本机已有 Node 链）。
3. **串联**：段内抽帧 → OCR → IoU 串轨（或 `roboflow/trackers` / ByteTrack）→ 新格式 textTracks（仍进 `reverse-preview.html` 同一套显示）。
4. 非文字元素（图 / 图表 / 水印）：Grounded-SAM-2（重，需 GPU）；先推后。

> 原始数据：`raw/github/search-reverse/*.json`（26 份）· 机器可读元数据。
﻿
---

## 四、补一轮：「mp4 → 可理解结构」方向（追加 · 30 份 JSON）

新增 4 query：`video to json`（噪音）· `opentimelineio` · `video structured representation`（空）· `video indexing search`。

| 仓 | ★ | 一句话 |
|:--|--:|:--|
| AcademySoftwareFoundation/OpenTimelineIO | 2,168 | 编辑时间轴交换标准（OTIO：clips / tracks / 时间）——只到「镜头表」层 |
| IliasHad/orcah-studio | 1,888 | 本地视频知识库：多模态索引（YOLO / DeepFace / …） |
| moritzkremb/claude-eyes | 232 | 给 coding agent「看视频」：index once → skim / search / zoom |
| grayhatdevelopers/vidxp | 75 | 视频索引 / 自然语言搜索 |
| Lshiii/LiveCut-AI | 48 | 长视频找片段 → 时间戳证据 → 切 |

**没有「mp4 直接变 JSON 元素表」的成熟仓**；`video to json` 查询全是噪音。

结构分三层（供选型）：

1. **时间结构** — `shots: [{t0,t1}]`（PySceneDetect；交换用 OTIO）
2. **元素结构** — `elements: [{id, kind, tIn, tOut, box, ubox, text?, conf}]`（OCR + 跟踪；非文字 → SAM2/Grounded-SAM2）
3. **语义结构** — 场景图 / 逐句字幕 / caption（VLM · Whisper）

可借的现成格式：OTIO（时间轴）· SRT/VTT/ASS（文字轨，ASS 带坐标样式）· MOT/COCO+track id（框轨）· video scene graph（研究）。

**落到本科目**：`analysis.json` 就是「元素表」雏形 `{meta, cuts, textTracks, palette, series}`；换成 `video-structure.json` = 同 schema 扩展（加 `shots` / `text` / `conf` / `unresolved`），adapter 机械转回 cuts / textTracks / palette → `reverse-preview.html` 不用动。判据：它是派生视图，真相源 = mp4 + 工具 + 参数，必须能复跑（20-THINK §1.23）。
﻿
---

## 五、压缩结构层：「预测关系 + 变动量」能变成语义元素吗

> 追加记录 · REA 实测（ffprobe）

**REA 码流事实**：h264 High · yuv420p · 1280×720@24 · **204 kbps** · 22952 帧 · I 193 / P 2937 / B 19822 · 平均 packet 1064 B · **固定 5 s GOP（120 帧）** → I 帧是时间标尺，不是切点标记。

`ffprobe -flags2 +export_mvs -show_frames` 实测：P 帧带 `side_data_list: Motion vectors`；具体向量要 libav / PyAV 读（`codecview=mv=pf+bf+bb` 只能画出来看）。

压缩层只给三对 + 几何，没有「是什么」：

| 信号 | 来自 | 含义 |
|:--|:--|:--|
| 分区 | MB/CTU 划分、coded_block_pattern | 编码器认为「这里变了」的 16×16 网格 |
| 预测 | 帧型 · 参考帧 · MV · intra 模式 | 动不动 / 从哪来 / 是不是新内容 |
| 残差 | 量化系数能量 · QP | 变了多少 |

**提级路径（4 步）**：残差/MV/intra 的 MB 聚类 → candidate box；跨帧合并 → tIn/tOut；代表帧 crop → OCR/分类 → label；→ 落进 elements schema。

**分界**：压缩域答「何时 / 何地变」（全片、免解码）；感知模型答「是什么」（贵，采样调用）。「预测关系 + 变动量 → 语义元素」= 这两层的对接，不是纯码流数学。
﻿
---

## 六、码流 / 文件读取路线的公开仓（追加 · 走文件读取，不走 OCR）

新增 query（9）：`h264 bitstream parser`(11) · `h264 motion vector extraction`(**0**) · `compressed domain video analysis`(4) · `mp4 parser isobmff`(12) · `hevc bitstream parser`(6) · `nal unit parser`(12) · `video bitstream analyzer`(6) · `mpeg motion vectors`(7) · `dct coefficient analysis video`(1)

| 仓 | ★ | 许可 | pushed | 一句话 |
|:--|--:|:--|:--|:--|
| LukasBommes/mv-extractor | 410 | MIT | 2025-10-14 | **H.264 / MPEG-4 抽帧 + 运动向量**（C++，头号） |
| vadimkantorov/mpegflow | 273 | MIT | 2019-04-04 | 视频文件运动向量抽取（老） |
| DigiDNA/ISOBMFF | 288 | MIT | 2026-07-17 | C++ ISO BMFF（mp4 box）解析库 |
| xiph/aomanalyzer | 263 | MIT | 2023-05-16 | AV1 / VP9 码流分析（非 H264） |
| chemag/h265nal · chemag/h264nal | 73 · 64 | BSD-3-Clause | 2026-12-12 | HEVC / AVC NAL 单元解析（slice header 级） |
| ssilkin/bsparser | 34 | — | 2023-12-29 | H264 / VP9 / AV1 码流解析（JS） |
| casys-kaist/CoVA | 21 | — | 2024-09-19 | 压缩域分析加速视频分析（论文） |
| TPW-894/GOP-plus-Analyzer | 0 | GPL-3.0 | 2026-10-20 | GOP / 帧大小 / MV / 块划分 可视化 |
| Chamuel08/video-analyzer | 0 | — | 2026-08-29 | 码流可视化：逐帧 + 逐块叠加 |
| Akagi201/h264-parser · timmattison/h264_parse · ChristianFeldmann/h264Bitstream | 32/13/9 | MIT/—/GPL-2.0 | — | 小解析器 / 分析器 |

FFmpeg 自带：`ffprobe -flags2 +export_mvs -show_frames` → P 帧 `side_data_list: Motion vectors`（实测有）；具体向量要 libav/PyAV 或 mv-extractor 读。

**文件读取链**：mp4（ISOBMFF sample 表）→ H.264 NAL（SPS/PPS/slice header）→ slice（slice_type / first_mb / qp）→ MB 层（`mb_type` intra/inter · `cbp` · `MVD` 运动向量 · 参考索引）→ 帧级：帧型 / intra MB 比例 / 残差能量 / MV 场。

**切镜 = 大变动量**：切镜在码流里就是大量 intra 块 + 残差/pkt_size 尖峰 → 变化量信号自带。**不到语义**：码流能到「几何 + 时间 + 变化」，到不了「是什么字」。
﻿
---

## 八、对象是「元素」不是「帧」

元素解析 ⇒ 主键是 element，不是 frame；帧只是 t 处的采样证据，不存逐帧表。

```jsonc
// elements.json（元素表）
{ meta: {...},
  elements: [{
    id: "e01", tIn: 0, tOut: 11.54, kind: null,
    geom: [{ t0: 0, t1: 11.54, box: [...] }],   // 段 + 关键帧，不按帧
    feat: {...},
    events: [{ t: 0, type: "born" }, { t: 12.17, type: "changed" }]
  }],
  relations: [...], shots: [...] }
```

- 码流变化（intra/残差/MV）只做元素的出生 / 变化 / 死亡观测，不是结果本身。
- 切镜 = 元素集整体换卷（整套 flush，新基线）。
- 不动的块 = 常驻元素（继承，不重检）。
- 组：slide → block → element 可有 relations。
