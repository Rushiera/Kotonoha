#!/usr/bin/env python3
"""elements-label-check.py — 元素表 v2 标签的像素级抽检

问：按特征规则写的 label，在像素上站得住吗？（随机抽样 · seed 7 · 每类 24）
- text-line / text-block：框内反相亮像素占比（文字应在 → >1%）
- static / block：框内两帧（间隔 ≤0.5 s）平均绝对差 MAD（static 应≈0）
- mv-*：框内块匹配估位移（±6 px@320 = ±24 px@720）符号是否与 label 方向一致
读：out/reverse_rea/elements.json · out/reverse_rea/REA.mp4
用法（cwd = Kotonoha）：py-run tools/elements-label-check.py
"""
import argparse
import json
import os
import random

import av
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "out/reverse_rea/REA.mp4")
EL = os.path.join(ROOT, "out/reverse_rea/elements.json")

doc = json.load(open(EL, encoding="utf-8"))
els = doc["elements"]
fps = 24
AW, AH = 320, 180
SC = 1920 // AW  # 6

by = {}
for e in els:
    by.setdefault(e["label"], []).append(e)
ap = argparse.ArgumentParser()
ap.add_argument("--per", type=int, default=24, help="每类抽样数（默认 24 = 原口径；0 = 全量）")
ap.add_argument("--seed", type=int, default=7)
aa = ap.parse_args()
random.seed(aa.seed)
samples = {}
for lab, arr in by.items():
    if lab is None:
        continue
    arr2 = list(arr)
    random.shuffle(arr2)
    samples[lab] = arr2 if aa.per <= 0 else arr2[:aa.per]

need = set()
for lab, arr in samples.items():
    for e in arr:
        dur = e["dur"]
        f1 = int((e["tIn"] + 0.3 * dur) * fps)
        f2 = f1 + max(1, min(12, int(dur * fps * 0.5)))
        e["_f1"], e["_f2"] = f1, f2
        need.add(f1); need.add(f2)

c = av.open(SRC)
st = c.streams.video[0]
frames = {}
i = 0
for f in c.decode(st):
    if i in need:
        frames[i] = f.reformat(width=AW, height=AH, format="gray").to_ndarray().copy()
    i += 1
c.close()
print("[decode]", i, "frames · need", len(need), "· got", len(frames))


def crop(e, fr):
    x0, y0, x1, y1 = e["box"]
    x0 //= SC; x1 //= SC; y0 //= SC; y1 //= SC
    x0 = max(0, min(AW - 1, x0)); x1 = max(x0 + 1, min(AW, x1))
    y0 = max(0, min(AH - 1, y0)); y1 = max(y0 + 1, min(AH, y1))
    return fr[y0:y1, x0:x1]


R = 6


def shift_est(a, b):
    """在 b 里找与 a 最匹配的位移 (dx,dy) @320 尺度。"""
    if a.shape[0] <= 2 * R + 2 or a.shape[1] <= 2 * R + 2:
        return None
    core = a[R:a.shape[0] - R, R:a.shape[1] - R].astype(np.float32)
    best = None
    for sy in range(-R, R + 1):
        for sx in range(-R, R + 1):
            sub = b[R + sy:b.shape[0] - R + sy, R + sx:b.shape[1] - R + sx].astype(np.float32)
            if sub.shape != core.shape:
                continue
            sad = float(np.mean(np.abs(sub - core)))
            if best is None or sad < best[0]:
                best = (sad, sx, sy)
    return best


out = {}
for lab, arr in samples.items():
    if lab.startswith("text"):
        vals = []
        for e in arr:
            f1, f2 = e["_f1"], e["_f2"]
            if f1 not in frames or f2 not in frames:
                continue
            g = 255 - frames[f2].astype(np.float32)  # REA 亮底 → 反相
            cr = crop(e, g)
            vals.append(float((cr > 88).mean()))
        vals.sort()
        out[lab] = {"n": len(vals), "brightFrac p50": round(vals[len(vals) // 2], 3) if vals else None,
                    "p10": round(vals[len(vals) // 10], 3) if vals else None,
                    "gt1%": sum(1 for v in vals if v > 0.01)}
    elif lab in ("static", "block"):
        vals = []
        for e in arr:
            f1, f2 = e["_f1"], e["_f2"]
            if f1 not in frames or f2 not in frames:
                continue
            a = crop(e, frames[f1]); b = crop(e, frames[f2])
            if a.shape != b.shape:
                continue
            vals.append(float(np.mean(np.abs(a.astype(np.float32) - b.astype(np.float32)))))
        vals.sort()
        out[lab] = {"n": len(vals), "mad p50": round(vals[len(vals) // 2], 2) if vals else None,
                    "p90": round(vals[int(len(vals) * 0.9)], 2) if vals else None}
    elif lab.startswith("mv-"):
        want = {"mv-dn": (0, 1), "mv-up": (0, -1), "mv-r": (1, 0), "mv-l": (-1, 0)}[lab]
        agree = 0; tot = 0; mags = []
        for e in arr:
            f1, f2 = e["_f1"], e["_f2"]
            if f1 not in frames or f2 not in frames:
                continue
            a = crop(e, frames[f1]); b = crop(e, frames[f2])
            r = shift_est(a, b)
            if r is None:
                continue
            sad, sx, sy = r
            tot += 1
            if (want == (0, 1) and sy > 0) or (want == (0, -1) and sy < 0) or (want == (1, 0) and sx > 0) or (want == (-1, 0) and sx < 0):
                agree += 1
            mags.append(abs(sy) if want[1] else abs(sx))
        out[lab] = {"n": tot, "agree": agree, "frac": round(agree / max(1, tot), 2),
                    "median |shift|@320": sorted(mags)[len(mags) // 2] if mags else None}

for k, v in out.items():
    print(k, json.dumps(v, ensure_ascii=False))
