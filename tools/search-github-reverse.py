#!/usr/bin/env python3
"""GitHub 仓库搜索（反推 / 元素标记：视频文字检测 / 切点 / 目标分割）→ research/raw/github/search-reverse/<slug>.json + 摘要。

用法：py-run search-github-reverse.py [start] [end]   （缺省全部）
"""
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(BASE, "raw", "github", "search-reverse")

QUERIES = [
    ("video-text-detection", "video text detection tracking"),
    ("subtitle-extract-ocr", "video subtitle extractor ocr"),
    ("shot-boundary", "shot boundary detection"),
    ("scene-detection", "scene cut detection video"),
    ("video-object-seg", "video object segmentation"),
    ("open-vocab-detection", "open vocabulary object detection"),
    ("video-grounding", "visual grounding video"),
    ("slide-video-extract", "slide video presentation extraction"),
    ("document-layout", "document layout analysis ocr"),
    ("video-scene-graph", "video scene graph"),
    ("keyframe-extract", "video keyframe extraction"),
    ("screen-understanding", "screen recording understanding gui"),
    ("video-text-spotting", "video text spotting"),
    ("ocr-text-detection", "ocr text detection"),
    ("segment-anything-video", "segment anything video"),
    ("grounding-dino", "grounding dino"),
    ("video-object-tracking", "video object tracking"),
    ("video-analysis-toolbox", "video analysis toolkit"),
    ("subtitle-detection", "subtitle detection video"),
    ("video-understanding", "video understanding multimodal"),
    ("paddleocr", "paddleocr"),
    ("sam2", "sam2 segment anything"),
    ("multi-object-tracking", "multi object tracking"),
    ("video-ocr", "video ocr text recognition"),
    ("gui-screen-parsing", "gui screen parsing elements"),
    ("video-chapter", "video chapter detection"),
    ("video-to-json", "video to json"),
    ("opentimelineio", "opentimelineio"),
    ("video-structured", "video structured representation"),
    ("video-indexing", "video indexing search"),
    ("h264-bitstream", "h264 bitstream parser"),
    ("h264-motion-vectors", "h264 motion vector extraction"),
    ("compressed-domain", "compressed domain video analysis"),
    ("mp4-parser", "mp4 parser isobmff"),
    ("hevc-bitstream", "hevc bitstream parser"),
    ("nal-unit", "nal unit parser"),
    ("bitstream-analyzer", "video bitstream analyzer"),
    ("mpeg-flow", "mpeg motion vectors"),
    ("dct-analysis", "dct coefficient analysis video"),
]

PROXY = "http://127.0.0.1:7897"


def search(query):
    url = ("https://api.github.com/search/repositories?q="
           + urllib.parse.quote(query)
           + "&sort=stars&order=desc&per_page=15")
    req = urllib.request.Request(url, headers={
        "User-Agent": "kotonoha-survey/1.0",
        "Accept": "application/vnd.github+json",
    })
    opener = urllib.request.build_opener(
        urllib.request.ProxyHandler({"http": PROXY, "https": PROXY}))
    try:
        with opener.open(req, timeout=30) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        if e.code == 403 and "rate limit" in e.read().decode("utf-8", "ignore").lower():
            reset = int(e.headers.get("X-RateLimit-Reset", "0"))
            wait = max(2, min(reset - int(time.time()) + 1, 70))
            print(f"  [rate-limit] sleep {wait}s")
            time.sleep(wait)
            return search(query)
        raise


def main() -> int:
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:  # noqa: BLE001
        pass
    os.makedirs(OUT, exist_ok=True)
    a = int(sys.argv[1]) if len(sys.argv) > 1 else 0
    b = int(sys.argv[2]) if len(sys.argv) > 2 else len(QUERIES)
    for slug, q in QUERIES[a:b]:
        dest = os.path.join(OUT, slug + ".json")
        try:
            data = search(q)
        except Exception as exc:  # noqa: BLE001
            print(f"## {slug} :: {q} :: ERR {exc}")
            continue
        with open(dest, "w", encoding="utf-8") as fh:
            json.dump(data, fh, ensure_ascii=False)
        items = data.get("items", [])
        print(f"\n## {slug} :: {q} (total={data.get('total_count')})")
        for i, it in enumerate(items[:15], 1):
            pushed = (it.get("pushed_at") or "")[:10]
            print(f"{i:2}. {it.get('full_name'):45} ★{it.get('stargazers_count', 0):>7} "
                  f"{(it.get('language') or '-'):12} pushed={pushed}  "
                  f"{(it.get('description') or '')[:100]}")
        time.sleep(7)
    return 0


if __name__ == "__main__":
    sys.exit(main())
