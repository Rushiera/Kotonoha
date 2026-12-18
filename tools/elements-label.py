#!/usr/bin/env python3
"""elements-label.py — 元素表 v2：特征猜名（label）+ 元素粒度细分（sub）

读：out/reverse_rea/elements.json（v1）· out/reverse_rea/analysis.json（textTracks）
写：out/reverse_rea/elements.json（就地加：label / labelBy / tracks / grain / sub）
判据：label 只在「可测证据成立」时写（判据列在 LABEL_DOC）；无证据 = null，不猜。
抽检（2026-12-18）：text 亮像素占比 22–24/24 >1%；static mad p50 0.02；
mv 4 类：块匹配抽检 0 同向 → 只记「运动矢量方向」，不称 scroll。

用法（cwd = Kotonoha）：
  py-run tools/elements-label.py [--dry]
  写：out/reverse_rea/elements.json（就地加：label / labelBy / tracks / grain / sub）
     out/reverse_rea/label-scan.json（观测面⑥：每元素的 tov/yov/xov 匹配量 vs 阈值 + 首个未达条件 why）

标签（顺序即优先级；首个命中的规则定 label）：
  text-block  ≥2 条 textTrack 与之时空匹配（同框多行 → grain=multi，sub=各轨 box）
  text-line   1 条 textTrack 与之时空匹配
  mv-dn       mv.nz>0 且 dy ≥ +0.3（逐帧位移均值，video px）· mv-up 反之
  mv-r        |dx| ≥ 0.3 且 |dx|>|dy|（r/l 取符号）
  static      mv.nz == 0（无运动矢量）且 cells ≥ 4 且 dur ≥ 1.0
  blip        cells ≤ 2 且 dur < 0.5（单格瞬时）
  block       其余 cells ≥ 4 且 dur ≥ 1.0
  null        其余（证据不足）
时空匹配判据：时间重叠 ≥ 0.2 s；y 重叠 ≥ 轨高的 50%；x 重叠 ≥ 轨宽的 20%。
"""
import argparse
import json
import os
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EL = os.path.join(ROOT, "out/reverse_rea/elements.json")
AN = os.path.join(ROOT, "out/reverse_rea/analysis.json")

LABEL_DOC = {
    "text-block": "≥2 textTrack 时空匹配",
    "text-line": "1 textTrack 时空匹配",
    "mv-dn": "mv nz>0 且 dy>=+0.3（运动矢量方向）",
    "mv-up": "mv nz>0 且 dy<=-0.3（运动矢量方向）",
    "mv-r": "mv nz>0 且 dx>=+0.3 且 |dx|>|dy|（运动矢量方向）",
    "mv-l": "mv nz>0 且 dx<=-0.3 且 |dx|>|dy|（运动矢量方向）",
    "static": "mv.nz==0 且 cells>=4 且 dur>=1.0",
    "blip": "cells<=2 且 dur<0.5",
    "block": "cells>=4 且 dur>=1.0",
}


def ov(a0, a1, b0, b1):
    return max(0.0, min(a1, b1) - max(a0, b0))


TOV_MIN = 0.2     # 时间重叠 ≥0.2 s
YOV_FRAC = 0.5    # y 重叠 ≥ 轨高 50%
XOV_FRAC = 0.2    # x 重叠 ≥ 轨宽 20%


def text_scan(e, tracks, topk=3):
    """时空匹配扫描 → (hits, near)。
    hits = 严格阈值命中的 textTrack 下标（升序，与 text_hits 同口径）。
    near = 有接触的候选（tov>0 或 空间双过）按接近度前 topk：tov / yov / xov + 首个未达条件 why（tov | yov | xov | hit）。
    观测面⑥：看「为什么这元素没标 text-*」——匹配量 vs 阈值（0.2 s · 50% · 20%）。"""
    x0, y0, x1, y1 = e["box"]
    rows = []
    for i, tr in enumerate(tracks):
        tov = ov(e["tIn"], e["tOut"], tr["tStart"], tr["tEnd"])
        yov = ov(y0, y1, tr["y0"], tr["y1"])
        xov = ov(x0, x1, tr["x0"], tr["x1"])
        ymin = YOV_FRAC * max(1, tr["y1"] - tr["y0"])
        xmin = XOV_FRAC * max(1, tr["x1"] - tr["x0"])
        if tov < TOV_MIN:
            why = "tov"
        elif yov < ymin:
            why = "yov"
        elif xov < xmin:
            why = "xov"
        else:
            why = "hit"
        if tov <= 0 and not (yov >= ymin and xov >= xmin):
            continue
        score = min(tov / TOV_MIN, 1.0) + min(yov / ymin, 1.0) + min(xov / xmin, 1.0)
        rows.append((score, i, tov, yov, xov, ymin, xmin, why))
    rows.sort(key=lambda r: (-r[0], r[1]))
    near = [{"tr": r[1], "tov": round(r[2], 2), "yov": int(round(r[3])), "xov": int(round(r[4])),
             "yMin": int(round(r[5])), "xMin": int(round(r[6])), "why": r[7]} for r in rows[:topk]]
    hits = sorted(r[1] for r in rows if r[7] == "hit")
    return hits, near


def label_of(e, hits):
    mv = e["feat"]["mv"]
    if len(hits) >= 2:
        return "text-block", "textTrack:%d" % len(hits)
    if len(hits) == 1:
        return "text-line", "textTrack:%d" % hits[0]
    dx, dy, nz = mv["dx"], mv["dy"], mv["nz"]
    if nz > 0 and abs(dy) >= 0.3 and abs(dy) >= abs(dx):
        return ("mv-dn" if dy > 0 else "mv-up"), "mv:dy=%.2f nz=%d" % (dy, nz)
    if nz > 0 and abs(dx) >= 0.3 and abs(dx) > abs(dy):
        return ("mv-r" if dx > 0 else "mv-l"), "mv:dx=%.2f nz=%d" % (dx, nz)
    if nz == 0 and e["cells"] >= 4 and e["dur"] >= 1.0:
        return "static", "nz=0 cells=%d dur=%.1f" % (e["cells"], e["dur"])
    if e["cells"] <= 2 and e["dur"] < 0.5:
        return "blip", "cells=%d dur=%.2f" % (e["cells"], e["dur"])
    if e["cells"] >= 4 and e["dur"] >= 1.0:
        return "block", "cells=%d dur=%.1f" % (e["cells"], e["dur"])
    return None, None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry", action="store_true", help="只印统计，不写回")
    ap.add_argument("--scan-out", dest="scan_out", default=None)
    a = ap.parse_args()
    scan_out = a.scan_out or os.path.join(ROOT, "out/reverse_rea/label-scan.json")
    scan_out = scan_out if os.path.isabs(scan_out) else os.path.join(ROOT, scan_out)

    doc = json.load(open(EL, encoding="utf-8"))
    an = json.load(open(AN, encoding="utf-8"))
    tracks = an.get("textTracks", [])
    els = doc["elements"]

    from collections import Counter
    cnt = Counter()
    multi = 0
    scan = []
    for e in els:
        hits, near = text_scan(e, tracks)
        lab, why = label_of(e, hits)
        e["label"] = lab
        e["labelBy"] = why
        e["tracks"] = hits
        e["grain"] = "multi" if len(hits) >= 2 else ("line" if hits else "cell")
        if len(hits) >= 2:
            e["sub"] = [
                {"tr": i, "tStart": tracks[i]["tStart"], "tEnd": tracks[i]["tEnd"],
                 "box": [tracks[i]["x0"], tracks[i]["y0"], tracks[i]["x1"], tracks[i]["y1"]],
                 "cls": tracks[i].get("cls")}
                for i in hits
            ]
            multi += 1
        else:
            e.pop("sub", None)
        cnt[lab] += 1
        scan.append({"id": e.get("id"), "label": lab, "nHits": len(hits), "near": near})

    doc["meta"]["labeler"] = "tools/elements-label.py"
    doc["meta"]["labelRules"] = LABEL_DOC
    subtotal = sum(len(e.get("sub", [])) for e in els)
    print("[labels]", dict(cnt), "· multi-track", multi, "/", len(els), "· subs", subtotal, "· null", cnt.get(None, 0))
    for k in LABEL_DOC:
        print("  %-10s %d" % (k, cnt.get(k, 0)))

    sc = Counter()
    for r in scan:
        if r["nHits"] >= 2:
            sc["text-block"] += 1
        elif r["nHits"] == 1:
            sc["text-line"] += 1
        else:
            sc["near:" + (r["near"][0]["why"] if r["near"] else "none")] += 1
    print("[scan]", dict(sc))
    if not a.dry:
        with open(EL, "w", encoding="utf-8") as fh:
            json.dump(doc, fh, ensure_ascii=False)
        print("[out]", EL)
        scan_doc = {
            "meta": {"src": doc["meta"].get("src"), "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%S"),
                     "thresholds": {"tovMin": TOV_MIN, "yovFrac": YOV_FRAC, "xovFrac": XOV_FRAC},
                     "tracks": len(tracks)},
            "summary": dict(sc),
            "elements": scan,
        }
        os.makedirs(os.path.dirname(scan_out) or ".", exist_ok=True)
        with open(scan_out, "w", encoding="utf-8") as fh:
            json.dump(scan_doc, fh, ensure_ascii=False)
        print("[scan out]", scan_out)


if __name__ == "__main__":
    main()
