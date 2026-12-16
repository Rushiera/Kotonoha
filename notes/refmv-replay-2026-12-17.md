# 参考仓复跑（学习线）— 自产音频 + 自产词（2026-12-17）

> 起因：todo #1「参考仓复跑（学习线）：自产音频 + 词放 `work/ref-mv-run/音頻&歌詞/` 跑 `export/export.mjs` 出 mp4」。
> 结论：`fill_lyrics → export → check_sync` 全链跑通（0–20 s · 1080p60）。

## 一、放了什么（`work/ref-mv-run/音頻&歌詞/`，gitignore · 不入仓）

| 文件 | 怎么来 |
|:--|:--|
| `Mili - world.execute (me) ;.wav` | `work/practice/refmv-theme.mjs`（代码乐谱）→ `tools/synth.mjs`：130 BPM · 114 小节 · 4 轨 · 211.9576 s · 44.1 kHz mono · peak 0.45（9,347,330 samples · 5.1 s） |
| `kotonoha-self-lyrics.txt` | `work/practice/refmv-lyrics.mjs`：按 `data/lyric_timing.json` 每行 `words / letters` 造的 129 行占位词 |

- 音频按 `features.grid` 对齐：`t0 = 0.344` · `period = 60/130 = 0.461538`（Am–F–C–G 循环，pad / bass / pluck / bell 四轨）。全波形合成、无采样、无版权曲。
- 词：`fill_lyrics` 走 VARIANT（同词数、不同词；0 identical / 129 wording 警告——预期）。

## 二、跑了什么

```
cd workspace:Kotonoha
node tools/synth.mjs --score work/practice/refmv-theme.mjs --out "work/ref-mv-run/音頻&歌詞/Mili - world.execute (me) ;.wav"
node work/practice/refmv-lyrics.mjs
cd work/ref-mv-run
node tools/fill_lyrics.mjs
node export/export.mjs --start 0 --end 20 --width 1920 --height 1080 --fps 60 --out out/sample_0-20_1080p60.mp4
.venv 的 python → tools/check_sync.py out/sample_0-20_1080p60.mp4   （用 work/practice/venv-pyonfx + librosa 1.0.1）
```

## 三、读数

| 项 | 值 |
|:--|:--|
| mp4 | 1200 帧 · 20.000 s · h264 1920×1080@60 + aac 44100×1 · 75,840,863 B |
| check_sync [1] | audio lag **+0.00 ms** |
| check_sync [2] | power-on **+17 ms** · drop (bar 8) **0 ms** · enter (bar 9) **0 ms** |
| check_sync [3] | −285 ms（z 2.4）——无唱段，不适用 |
| 分辨率 | 540p60 同段 → power-on +83 ms；**1080p60 才与 README 的 +17/0/0 一致** |

## 四、未做（已更新：2026-12-17 晚段）

- ~~全片 13017 帧未跑~~ → 跑完：`out/full_540p60.mp4` · 13017 帧 · 216.95 s · 224.7 MB · check_sync lag +0.00 ms · drop/enter 0 ms（power-on +83 ms = 540p 效应）。
- 词是占位（学习线），不是最终文案（todo 「视频主题 / 词」仍待 Rushiera）。
