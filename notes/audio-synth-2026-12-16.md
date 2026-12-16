# audio-synth — 自产音频基建（2026-12-16）

> 依据：Rushiera ——「音频去找一些，比如说基本的乐器来组合旋律」；后补充「音频旋律也参考视频用代码调用编写的形式，方便手动微调」「普通视频 BGM 不用特别响，只需保持自由度和方便控制修改」。
> 定位：**乐谱即代码**（`src/audio/theme.js`，与 `src/scenes/*.js` 同款）→ 零依赖合成器（`tools/synth.mjs`）→ WAV。

## 一、组成（v2.1 代码乐谱版）

| 文件 | 是什么 |
|:--|:--|
| `src/engine/score.js` | 乐谱 helper：`midi('A4') → 69` · `note(name,t,dur,vel)` · `chord([...],t,dur)` · `seq([[name,t,dur,vel?],...])` |
| `src/audio/theme.js` | 主题曲乐谱（默认导出 score）：100 BPM · 5 小节 Am–F–C–G–Am · 12 s · 4 轨（pad / bass / pluck 主旋律 / bell）· `peak: 0.45` |
| `tools/synth.mjs` | 合成器：import 乐谱 → WAV（16-bit mono）。4 个 voice（谐波表 + ADSR）· 峰值归一到 `peak` · 首 10 ms / 尾 30 ms fade。确定性（无随机 / 无时钟） |
| `assets/score.wav` | 产物 |

## 二、契约

```
score = {
  bpm, beatsPerBar, duration, sampleRate?（44100）, peak?（0.45）,
  tracks: [ { voice, gain?, notes: [[t, dur, midi, vel?], ...] } ]
}
```

- `t` / `dur` 单位秒（片内秒）；`midi` 0–127；`vel` 0–1（缺省 1）。
- voice：`pad`（慢起和弦）· `pluck`（拨弦主旋律）· `bass`（低音）· `bell`（钟琴点缀）。
- 输出 WAV 的峰值 = `score.peak`（缺省 0.45，轻 BGM）；波形不改，只缩幅度。

## 三、用法

```
node tools/synth.mjs                      # 默认读 src/audio/theme.js → 写 assets/score.wav
node tools/synth.mjs --score src/audio/theme.js --out assets/score.wav
```

三处可手改（都是代码）：旋律 / 时值 → `src/audio/theme.js` · 音色 → `tools/synth.mjs` 顶部 `VOICES` · 响度 → `score.peak` 或 track `gain`。
挂进片子：`config.audio = { file: './assets/score.wav' }`，或 `export.mjs --audio assets/score.wav`（已有）。

## 四、实测（2026-12-16 · v2.1 代码乐谱）

| 项 | 值 | 判据 |
|:--|:--|:--|
| ffprobe | `pcm_s16le` · 44100 Hz · mono · `duration 12.000000` · 1,058,444 B | ffprobe JSON |
| volumedetect | mean **−19.3 dB** · max **−6.9 dB**（peak 0.45；比 v2.0 的 0.89 低约 6 dB） | `-af volumedetect` |
| 确定性 | 复跑 SHA256 同为 `C0B6CEE1…F58853`（529,200 samples） | `file-hash` |
| 耗时 | 0.3 s | proc-run elapsedMs |

## 五、来源 / 对照

- motlab `skills/motlab/scripts/synth_music.py`（4-voice 程序化配乐，numpy/scipy）只读码借思路，未实跑（本机缺 numpy/scipy）。
- 不引采样、不引版权素材：全部波形合成。

## 六、未做

- 鼓组 / 打击乐（无采样；可噪声 + 包络）；滤波 / 混响未做。
- 当前旋律 12 s 占位（与样片等长）；成片的曲子要按片子时长 / 情绪改 `src/audio/theme.js`。
- 2026-12-17 已接 `config.audio`：`{ file: "./assets/score.wav", start: 0 }` → out/m3.mp4 aac 44100×1 · 12.000 s（见 `notes/refmv-replay-2026-12-17.md`）。
﻿
## 七、后续（2026-12-17 · v2.6）

- 乐谱参数化：`src/audio/theme.js` 改 `buildTheme(duration)`（4 小节循环 Am–F–C–G）；`export default` 读 `config.timeline.duration`——片长变了重摇即等长。buildTheme(12 / 30 / 7) → 5 / 13 / 3 小节。
- 鼓组 voice：`tools/synth.mjs` 新 `kick / snare / hat`（`mode` 分支 + `renderDrum` · 固定种子 LCG 噪声 → 仍确定性）。`theme.js` 每小节：kick 1/3 拍 · snare 2/4 拍 · hat 反拍。
- 实测：score.wav 12.000 s · 44.1 kHz mono pcm_s16le · 1,058,444 B · volumedetect mean −20.2 dB / max −6.9 dB · voices 7。
- 一键回归：`node tools/smoke.mjs` → 14/14 PASS（70.9 s）。
