#!/usr/bin/env python3
"""elements-calib.py — 元素表阈值标定探针（REA.mp4）

扫全片拿每帧 cell 均值矩阵 → 在多个 TH_CELL / CUT_FRAC 下模拟 shot 数 →
与 analysis.json 的 cuts（226）对拍（对得上几个 / 对不上的分布）。
产出：out/reverse_rea/calib-v0.json（数字汇总）

用法：py-run tools/elements-calib.py
"""
import json
import os
import time

import av
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AW, AH, CELL = 320, 180, 10
GW, GH = AW // CELL, AH // CELL
OUT = os.path.join(ROOT, "out", "reverse_rea", "calib-v0.json")


def sim_shots(frac, fth, fps):
    """frac 序列 → shots 数（同 elements.py 的规则：>= fth 且与上次 > 0.5 s）。"""
    n = 0
    last = -99.0
    times = []
    for i in np.nonzero(frac >= fth)[0]:
        t = (i + 1) / fps
        if t - last > 0.5:
            n += 1
            times.append(round(float(t), 3))
            last = t
    return n, times


def main():
    t0w = time.time()
    src = os.path.join(ROOT, "out", "reverse_rea", "REA.mp4")
    c = av.open(src)
    s = c.streams.video[0]
    fps = float(s.average_rate)
    if abs(fps - round(fps)) < 1e-2:
        fps = float(round(fps))

    cells_all = []
    prev = None
    for f in c.decode(s):
        g = f.reformat(width=AW, height=AH, format="gray").to_ndarray().astype(np.int16)
        if prev is not None:
            d = np.abs(g - prev)
            cells = d.reshape(GH, CELL, GW, CELL).mean(axis=(1, 3)).reshape(-1)
            cells_all.append(cells.astype(np.float16))
        prev = g
    c.close()
    C = np.stack(cells_all)  # (nframes-1, 576)
    print("[scan] frames", C.shape[0] + 1, "in %.1f s" % (time.time() - t0w))

    summary = {"meta": {"frames": int(C.shape[0] + 1), "fps": fps, "grid": [GW, GH],
                        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%S")}}

    # --- 1) 每个 TH_CELL 的 frac 分布 ---
    dist = {}
    for th in (1.0, 1.5, 2.0, 3.0, 5.0):
        frac = (C.astype(np.float32) > th).mean(axis=1)
        q = np.percentile(frac, [50, 90, 99, 99.9])
        dist[str(th)] = {"p50": round(float(q[0]), 4), "p90": round(float(q[1]), 4),
                         "p99": round(float(q[2]), 4), "p999": round(float(q[3]), 4),
                         "max": round(float(frac.max()), 3),
                         "ge_30": int((frac >= .3).sum())}
        print("[th %.1f] frac p50 %.3f p90 %.3f p99 %.3f p99.9 %.3f max %.3f | >=.3 %d frames" % (
            th, q[0], q[1], q[2], q[3], frac.max(), int((frac >= .3).sum())))
    summary["fracDist"] = dist

    # --- 2) 阈值组合网格：TH_CELL × CUT_FRAC → shots 数 ---
    grid = {}
    fth_list = (0.10, 0.15, 0.20, 0.25, 0.30, 0.35, 0.40, 0.50)
    for th in (1.0, 1.5, 2.0, 3.0, 5.0):
        f = (C.astype(np.float32) > th).mean(axis=1)
        row = {}
        for fth in fth_list:
            n, _ = sim_shots(f, fth, fps)
            row[str(fth)] = n
        grid[str(th)] = row
        print("[grid th %.1f] %s" % (th, " ".join("%.2f:%d" % (fth, row[str(fth)]) for fth in fth_list)))
    summary["grid"] = grid

    # 基准线：TH_CELL 2.0 的 frac 序列
    frac = (C.astype(np.float32) > 2.0).mean(axis=1)

    # --- 3) 与 analysis.json cuts（226）对拍 ---
    aj = json.load(open(os.path.join(ROOT, "out", "reverse_rea", "analysis.json"), encoding="utf-8"))
    cuts = aj.get("cuts", [])
    ct = np.array([c0["t"] for c0 in cuts], dtype=float)
    peak = np.array([c0.get("peak", 0) for c0 in cuts], dtype=float)
    ci = np.clip(np.round(ct * fps).astype(int) - 1, 0, C.shape[0] - 1)
    cfrac = frac[ci]
    wlo = np.clip(np.round(ct * fps).astype(int) - 1, 0, C.shape[0] - 1)
    whi = np.clip(np.round((ct + 0.42) * fps).astype(int) - 1, 0, C.shape[0] - 1)
    cfmax = np.array([frac[a:b + 1].max() if b >= a else 0.0 for a, b in zip(wlo, whi)])
    summary["cuts"] = {
        "n": len(cuts),
        "cfmax_ge": {str(k): int((cfmax >= k).sum()) for k in (0.5, 0.3, 0.2, 0.1)},
        "cfmax_p50": round(float(np.percentile(cfmax, 50)), 3),
        "cfmax_p90": round(float(np.percentile(cfmax, 90)), 3),
        "peak_p50_lo": round(float(np.percentile(peak[cfmax < .3], 50)), 2) if (cfmax < .3).any() else None,
    }
    print("[cuts] n %d | window max frac >=.5 %d >=.3 %d >=.2 %d >=.1 %d | p50 %.3f p90 %.3f" % (
        len(cuts), summary["cuts"]["cfmax_ge"]["0.5"], summary["cuts"]["cfmax_ge"]["0.3"],
        summary["cuts"]["cfmax_ge"]["0.2"], summary["cuts"]["cfmax_ge"]["0.1"],
        summary["cuts"]["cfmax_p50"], summary["cuts"]["cfmax_p90"]))

    # --- 4) shots（elements.json）↔ cuts 匹配 ---
    ej = json.load(open(os.path.join(ROOT, "out", "reverse_rea", "elements.json"), encoding="utf-8"))
    st = np.array([s0["t"] for s0 in ej.get("shots", [])], dtype=float)
    if len(st):
        d = np.min(np.abs(st[:, None] - ct[None, :]), axis=1)
        d2 = np.min(np.abs(ct[:, None] - st[None, :]), axis=1)
        summary["shots"] = {
            "n": len(st),
            "match_le_0_1": int((d <= .1).sum()), "match_le_0_5": int((d <= .5).sum()),
            "match_gt_0_5": int((d > .5).sum()),
            "cuts_le_0_5_of_shot": int((d2 <= .5).sum()),
        }
        print("[shots vs cuts] <=0.1s %d | <=0.5s %d | >0.5s %d (of %d) | cuts matched %d/%d" % (
            int((d <= .1).sum()), int((d <= .5).sum()), int((d > .5).sum()), len(st),
            int((d2 <= .5).sum()), len(ct)))
        n_sim, _ = sim_shots(frac, 0.30, fps)
        summary["shots"]["sim_match"] = n_sim == len(st)
        print("[sim .30 n] %d vs json %d → %s" % (n_sim, len(st), "same" if n_sim == len(st) else "DIFF"))

    with open(OUT, "w", encoding="utf-8") as fh:
        json.dump(summary, fh, ensure_ascii=False, indent=1)
    print("[out]", OUT, "| done %.1f s" % (time.time() - t0w))


if __name__ == "__main__":
    main()
