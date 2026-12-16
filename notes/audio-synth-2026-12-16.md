# audio-synth — 自产音频基建（2026-12-16）

> 依据：Rushiera ——「音频去找一些，比如说基本的乐器来组合旋律」→ 搭 Kotonoha 自己的音轨合成器（普通视频音频自产，不用版权曲）。
> 定位：零依赖 Node 合成器——`data/score.json`（乐谱）→ `tools/synth.mjs` → WAV。
> 判据：同一 score 两次运行 SHA256 相同 · ffprobe 时长/采样率对得上 · 不爆（max ≤ −1 dB）。

## 一、三件

| 文件 | 是什么 |
|:--|:--|
| `tools/synth.mjs` | score.json → WAV（16-bit mono PCM）。零依赖、确定性（无随机/无墙钟） |
| `data/score.json` | 12 s / 100 BPM / 5 小节（Am–F–C–G–Am）· 4 轨：pad / bass / pluck 旋律 / bell |
| `assets/score.wav` | 合成产物（12.000 s · 44,100 Hz mono · 1,058,444 B） |

## 二、契约

```
score.json = {
  bpm, beatsPerBar, duration, sampleRate?（缺省 44100）,
  tracks: [ { voice, gain?, notes: [[t, dur, midi, vel?], ...] } ]
}
```

- `t` / `dur` 单位秒（片内秒，与时间轴同一坐标系）；`midi` 0–127；`vel` 0–1（缺省 1）。
- voice 四个：`pad`（慢起和弦）· `pluck`（拨弦式主旋律）· `bass`（低音）· `bell`（钟琴点缀）——谐波表 + ADSR（见 `synth.mjs` 顶部 `VOICES`）。
- 输出：峰值归一到 0.89 + 首 10 ms / 尾 30 ms 淡入淡出。

## 三、用法

```
node tools/synth.mjs --score data/score.json --out assets/score.wav
```

挂进片子：`config.audio = { file: './assets/score.wav' }`，或 `export.mjs --audio <path>`（已有，见 M3-c）。

## 四、实测（2026-12-16）

| 项 | 值 | 判据 |
|:--|:--|:--|
| ffprobe | `pcm_s16le` · 44100 Hz · mono · `duration 12.000000` · 1,058,444 B | ffprobe JSON |
| volumedetect | mean −13.3 dB · max −1.0 dB | `-af volumedetect` |
| 确定性 | 两次复跑 SHA256 同为 `0603CD…D0285E`（529,200 samples） | `file-hash` |
| 耗时 | 0.3–0.4 s | proc-run elapsedMs |

## 五、来源 / 对照

- motlab `skills/motlab/scripts/synth_music.py`（4-voice 程序化配乐，numpy/scipy）：**读码**借思路（preset / 和弦进行 / 声部走位），未实跑（本机缺 numpy/scipy）。
- 不引采样、不引版权素材：全部波形合成。

## 六、未做

- 鼓组 / 打击乐（无采样；后续可用噪声 + 包络做）。
- 混响 / 滤波（`audio_dsp.py` 有 butter / reverb 参考，未抄）。
- 与画面时长/情绪的绑定：当前 12 s 是与样片等长的手写占位旋律。
