#!/usr/bin/env python3
"""elements.py — 文件读取 → 匿名元素表（elements.json，v0）

思路：
  每帧 320×180 灰度 → 与前一帧绝对差 → 10×10 网格（32×18）cell 均值 →
  cell > TH_CELL → 变化掩码 → 8 连通域 → box → 跨帧 IoU 并轨 → element{tIn,tOut,box,...}
  大变化（变化 cell 占比 ≥ CUT_FRAC）= 切镜 → flush 活跃元素。
  v1（2026-12-18）：+ MV feat（PyAV flags2 1<<28 → side_data MOTION_VECTORS → feat.mv）
                   + 首帧 baseline（meta.f0：mean/std/32×18 grid）

用法（cwd = Kotonoha）：
  py-run tools/elements.py [--src out/reverse_rea/REA.mp4] [--out out/reverse_rea/elements.json]
                           [--from S] [--to E] [--verbose]
                           [--trace] [--trace-out out/reverse_rea/elements-trace.json]
  --trace：观测面④——逐帧 [f, frac, comps, active] · hits（每帧命中的 element id）· events（new / merge / fin / shot）
"""
import argparse
import json
import os
import sys
import time

import av
from av.sidedata.sidedata import Type as SDType
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AW, AH = 320, 180
CELL = 10
GW, GH = AW // CELL, AH // CELL        # 32 × 18
CELL_PX = CELL * (1920 / AW)            # 60 px in 1920 coords
TH_CELL = 2.0
CUT_FRAC = 0.30
CUT_MERGE = 0.5
GAP = 0.5
IOU_MIN = 0.30


def label_boxes(mask):
    """8-连通域 → [(x0,y0,x1,y1,ncells,peak)] (cell coords)。"""
    H, W = mask.shape
    seen = np.zeros_like(mask, dtype=bool)
    out = []
    ys, xs = np.nonzero(mask)
    for y0, x0 in zip(ys.tolist(), xs.tolist()):
        if seen[y0, x0]:
            continue
        stack = [(y0, x0)]
        seen[y0, x0] = True
        xmin = xmax = x0
        ymin = ymax = y0
        n = 0
        while stack:
            cy, cx = stack.pop()
            n += 1
            if cx < xmin: xmin = cx
            if cx > xmax: xmax = cx
            if cy < ymin: ymin = cy
            if cy > ymax: ymax = cy
            for dy in (-1, 0, 1):
                ny = cy + dy
                if ny < 0 or ny >= H:
                    continue
                for dx in (-1, 0, 1):
                    nx = cx + dx
                    if nx < 0 or nx >= W:
                        continue
                    if mask[ny, nx] and not seen[ny, nx]:
                        seen[ny, nx] = True
                        stack.append((ny, nx))
        out.append((xmin, ymin, xmax + 1, ymax + 1, n))
    return out


def iou(a, b):
    ix0 = max(a[0], b[0]); iy0 = max(a[1], b[1])
    ix1 = min(a[2], b[2]); iy1 = min(a[3], b[3])
    if ix1 <= ix0 or iy1 <= iy0:
        return 0.0
    inter = (ix1 - ix0) * (iy1 - iy0)
    ua = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - inter
    return inter / ua if ua else 0.0


def mv_of(mv, box_cells, vw, vh):
    """MV (side_data ndarray · 单帧) 按 cell box 聚合 → (n, nz, abs, dx, dy)。
    box_cells = (x0,y0,x1,y1) cell 坐标（32×18 grid）；MV 坐标是视频像素（vw×vh）。
    位移单位 = motion_x / motion_scale（video px）。"""
    if mv is None or len(mv) == 0:
        return (0, 0, 0.0, 0.0, 0.0)
    x0, y0, x1, y1 = box_cells
    px = vw / GW
    py = vh / GH
    m = ((mv["src_x"] >= x0 * px) & (mv["src_x"] < x1 * px) &
         (mv["src_y"] >= y0 * py) & (mv["src_y"] < y1 * py))
    n = int(m.sum())
    if n == 0:
        return (0, 0, 0.0, 0.0, 0.0)
    mx = mv["motion_x"][m].astype(np.float64)
    my = mv["motion_y"][m].astype(np.float64)
    sc = mv["motion_scale"][m].astype(np.float64)
    sc = np.where(sc == 0, 1.0, sc)
    dx = mx / sc
    dy = my / sc
    nz = int(((mx != 0) | (my != 0)).sum())
    return (n, nz, float(np.abs(dx).sum() + np.abs(dy).sum()), float(dx.sum()), float(dy.sum()))


def finalize(e, elements, fps, why=None, tr=None, fi=None, ft=None):
    x0, y0, x1, y1 = e["box"]
    w = (x1 - x0) * CELL_PX
    h = (y1 - y0) * CELL_PX
    tOut = e["tLast"]
    elements.append({
        "tIn": round(e["tIn"], 3),
        "tOut": round(tOut, 3),
        "dur": round(max(0.0, tOut - e["tIn"]) + 1.0 / fps, 3),
        "box": [int(x0 * CELL_PX), int(y0 * CELL_PX), int(x1 * CELL_PX), int(y1 * CELL_PX)],
        "w": int(w), "h": int(h),
        "nf": e["nf"], "cells": e["cells"], "peak": round(e["peak"], 2),
        "feat": {
            "aspect": round(w / max(1, h), 2),
            "cx": round((x0 + x1) / 2 / GW, 3),
            "cy": round((y0 + y1) / 2 / GH, 3),
            "mv": {
                "n": e.get("mv_n", 0), "nz": e.get("mv_nz", 0),
                "abs": round(e.get("mv_abs", 0.0) / max(1, e.get("mv_nz", 0)), 3),
                "dx": round(e.get("mv_dx", 0.0) / max(1, e.get("mv_nz", 0)), 3),
                "dy": round(e.get("mv_dy", 0.0) / max(1, e.get("mv_nz", 0)), 3),
            },
        },
        "label": None,
        "_eid": e.get("_eid", 0),
    })
    if tr is not None:
        tr["events"].append({"f": fi, "t": None if ft is None else round(ft, 3), "k": "fin",
                             "eid": e.get("_eid", 0), "why": why,
                             "tIn": round(e["tIn"], 3), "tLast": round(e["tLast"], 3),
                             "cells": e["cells"], "nf": e["nf"]})


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", default="out/reverse_rea/REA.mp4")
    ap.add_argument("--out", default="out/reverse_rea/elements.json")
    ap.add_argument("--from", dest="tfrom", type=float, default=None)
    ap.add_argument("--to", dest="tto", type=float, default=None)
    ap.add_argument("--verbose", action="store_true")
    ap.add_argument("--trace", action="store_true", help="落逐帧 trace（frames / hits / events）")
    ap.add_argument("--trace-out", dest="trace_out", default=None)
    a = ap.parse_args()

    src = a.src if os.path.isabs(a.src) else os.path.join(ROOT, a.src)
    out = a.out if os.path.isabs(a.out) else os.path.join(ROOT, a.out)
    trace_out = a.trace_out or os.path.join(os.path.dirname(out), "elements-trace.json")
    trace_out = trace_out if os.path.isabs(trace_out) else os.path.join(ROOT, trace_out)
    TR = {"frames": [], "hits": [], "events": []} if a.trace else None

    c = av.open(src)
    s = c.streams.video[0]
    fps = float(s.average_rate)
    if abs(fps - round(fps)) < 1e-2:
        fps = float(round(fps))
    s.codec_context.flags2 |= (1 << 28)   # FFmpeg: export motion vectors（feat.mv 用）
    vw, vh = s.codec_context.width, s.codec_context.height
    t0w = time.time()

    prev = None
    active = []
    elements = []
    shots = []
    last_shot = -99.0
    nframe = 0
    nused = 0
    f0 = None
    eid_next = 0
    last_fi = None
    last_t = None
    for f in c.decode(s):
        t = float(f.time) if f.time is not None else nframe / fps
        nframe += 1
        fi = nframe - 1
        if a.tto is not None and t > a.tto:
            break
        last_fi, last_t = fi, t
        mvs = f.side_data.get(SDType.MOTION_VECTORS)
        mv = mvs.to_ndarray() if mvs is not None else None
        g = f.reformat(width=AW, height=AH, format="gray").to_ndarray()
        if a.tfrom is not None and t < a.tfrom:
            prev = g.astype(np.int16)
            continue
        nused += 1
        if f0 is None:
            f0 = {"mean": round(float(g.mean()), 1), "std": round(float(g.std()), 1),
                  "grid": [int(v) for v in np.round(
                      g.reshape(GH, CELL, GW, CELL).mean(axis=(1, 3))).reshape(-1).astype(int).tolist()]}
        if prev is None:
            prev = g.astype(np.int16)
            if TR is not None:
                TR["frames"].append([fi, 0.0, 0, 0])
            continue
        d = np.abs(g.astype(np.int16) - prev)
        prev = g.astype(np.int16)
        cells = d.reshape(GH, CELL, GW, CELL).mean(axis=(1, 3))
        mask = cells > TH_CELL
        frac = float(mask.mean())

        if frac >= CUT_FRAC and t - last_shot > CUT_MERGE:
            shots.append({"t": round(t, 3), "frac": round(frac, 3)})
            last_shot = t
            nfin = len(active)
            for e in active:
                finalize(e, elements, fps, "shot", TR, fi, t)
            active = []
            if TR is not None:
                TR["events"].append({"f": fi, "t": round(t, 3), "k": "shot", "frac": round(frac, 3), "nFin": nfin})
                TR["frames"].append([fi, round(frac, 4), 0, 0])
            continue

        if mask.any():
            comps = label_boxes(mask)
            # expire
            still = []
            for e in active:
                if t - e["tLast"] > GAP:
                    finalize(e, elements, fps, "gap", TR, fi, t)
                else:
                    still.append(e)
            active = still
            hits_row = []
            for (x0, y0, x1, y1, n) in comps:
                peak = float(cells[y0:y1, x0:x1].max())
                mvn, mvz, mva, mvdx, mvdy = mv_of(mv, (x0, y0, x1, y1), vw, vh)
                best = None
                bi = 0.0
                for e in active:
                    v = iou(e["box"], (x0, y0, x1, y1))
                    if v > bi:
                        bi = v
                        best = e
                if best is not None and bi >= IOU_MIN:
                    ub = best["box"]
                    best["box"] = (min(ub[0], x0), min(ub[1], y0), max(ub[2], x1), max(ub[3], y1))
                    best["tLast"] = t
                    best["nf"] += 1
                    best["cells"] = max(best["cells"], n)
                    best["peak"] = max(best["peak"], peak)
                    best["mv_n"] += mvn
                    best["mv_nz"] += mvz
                    best["mv_abs"] += mva
                    best["mv_dx"] += mvdx
                    best["mv_dy"] += mvdy
                    if TR is not None:
                        bb = best["box"]
                        hits_row.append(best["_eid"])
                        TR["events"].append({"f": fi, "t": round(t, 3), "k": "merge", "eid": best["_eid"],
                                             "iou": round(bi, 2),
                                             "comp": [int(x0 * CELL_PX), int(y0 * CELL_PX), int(x1 * CELL_PX), int(y1 * CELL_PX)],
                                             "box": [int(bb[0] * CELL_PX), int(bb[1] * CELL_PX), int(bb[2] * CELL_PX), int(bb[3] * CELL_PX)],
                                             "cells": n, "peak": round(peak, 2), "frac": round(frac, 4)})
                else:
                    eid_next += 1
                    eid = eid_next
                    active.append({"tIn": t, "tLast": t, "box": (x0, y0, x1, y1),
                                   "nf": 1, "cells": n, "peak": peak,
                                   "mv_n": mvn, "mv_nz": mvz, "mv_abs": mva,
                                   "mv_dx": mvdx, "mv_dy": mvdy, "_eid": eid})
                    if TR is not None:
                        hits_row.append(eid)
                        TR["events"].append({"f": fi, "t": round(t, 3), "k": "new", "eid": eid,
                                             "box": [int(x0 * CELL_PX), int(y0 * CELL_PX), int(x1 * CELL_PX), int(y1 * CELL_PX)],
                                             "cells": n, "peak": round(peak, 2), "frac": round(frac, 4)})
            if TR is not None:
                TR["hits"].append([fi, hits_row])
                TR["frames"].append([fi, round(frac, 4), len(comps), len(active)])
        else:
            still = []
            for e in active:
                if t - e["tLast"] > GAP:
                    finalize(e, elements, fps, "gap", TR, fi, t)
                else:
                    still.append(e)
            active = still
            if TR is not None:
                TR["frames"].append([fi, round(frac, 4), 0, len(active)])

    for e in active:
        finalize(e, elements, fps, "end", TR, last_fi, last_t)
    sdur = float(s.duration * s.time_base) if s.duration else nframe / fps
    c.close()

    elements.sort(key=lambda e: (e["tIn"], e["box"][0]))
    for i, e in enumerate(elements, 1):
        e["id"] = "e%04d" % i

    # ---- lifetime：下一条「盖住它」的变更（重叠 ≥30% 它的面积）或下一个 shot = 死期
    import bisect
    shot_ts = [s0["t"] for s0 in shots]

    def _area(b):
        return max(1, (b[2] - b[0]) * (b[3] - b[1]))

    for i, e in enumerate(elements):
        b = e["box"]; ea = _area(b)
        end = sdur
        k = bisect.bisect_right(shot_ts, e["tIn"] + 1e-6)
        if k < len(shot_ts):
            end = min(end, shot_ts[k])
        for j in range(i + 1, len(elements)):
            if elements[j]["tIn"] <= e["tIn"]:
                continue
            bj = elements[j]["box"]
            ix0 = b[0] if b[0] > bj[0] else bj[0]
            iy0 = b[1] if b[1] > bj[1] else bj[1]
            ix1 = b[2] if b[2] < bj[2] else bj[2]
            iy1 = b[3] if b[3] < bj[3] else bj[3]
            if ix1 > ix0 and iy1 > iy0 and (ix1 - ix0) * (iy1 - iy0) >= 0.3 * ea:
                if elements[j]["tIn"] < end:
                    end = elements[j]["tIn"]
                break
        e["tChangeEnd"] = e["tOut"]
        e["tOut"] = round(max(end, e["tOut"]), 3)
        e["dur"] = round(e["tOut"] - e["tIn"], 3)

    if TR is not None:
        eid_map = {e.get("_eid", 0): e["id"] for e in elements}
        for ev in TR["events"]:
            if "eid" in ev:
                ev["eid"] = eid_map.get(ev["eid"], "?")
        tr_hits = [[f0_, [eid_map.get(x, "?") for x in ids]] for f0_, ids in TR["hits"]]
        from collections import Counter
        ck = Counter(ev["k"] for ev in TR["events"])
        trace_doc = {
            "meta": {"src": a.src.replace("\\", "/"), "fps": fps, "duration": round(sdur, 3),
                     "frames": nframe, "used": nused,
                     "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%S"),
                     "params": {"thCell": TH_CELL, "cutFrac": CUT_FRAC, "cutMerge": CUT_MERGE,
                                "gap": GAP, "iouMin": IOU_MIN, "grid": [GW, GH],
                                "cellPx": int(CELL_PX)}},
            "frames": TR["frames"], "hits": tr_hits, "events": TR["events"],
        }
        os.makedirs(os.path.dirname(trace_out), exist_ok=True)
        with open(trace_out, "w", encoding="utf-8") as fh:
            json.dump(trace_doc, fh, ensure_ascii=False)
        print("[trace] frames", len(TR["frames"]), "hits", len(tr_hits), "events", dict(ck),
              "->", trace_out)
    for e in elements:
        e.pop("_eid", None)

    doc = {
        "meta": {
            "src": a.src.replace("\\", "/"),
            "fps": fps,
            "duration": round(sdur, 3),
            "frames": nframe,
            "used": nused,
            "analysisRes": [AW, AH],
            "grid": [GW, GH],
            "cellPx": int(CELL_PX),
            "thCell": TH_CELL,
            "cutFrac": CUT_FRAC,
            "gap": GAP,
            "iouMin": IOU_MIN,
            "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%S"),
            "f0": f0,
        },
        "shots": shots,
        "elements": elements,
    }
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(doc, fh, ensure_ascii=False)

    print("[elements] frames", nframe, "used", nused, "shots", len(shots), "elements", len(elements),
          "in %.1f s" % (time.time() - t0w))
    from collections import Counter
    c2 = Counter(e["dur"] < 0.5 for e in elements)
    print("[dur] <0.5s", c2.get(True, 0), "≥0.5s", c2.get(False, 0))
    for e in elements[:15]:
        print(" ", e["id"], e["tIn"], "-", e["tOut"], "dur", e["dur"], "box", e["box"],
              "cells", e["cells"], "nf", e["nf"], "peak", e["peak"])
    print("[out]", out)


if __name__ == "__main__":
    main()
