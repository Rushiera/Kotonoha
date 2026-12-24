#!/usr/bin/env python3
"""GitHub 仓库搜索（选参考仓用）→ research/raw/github/search/<slug>.json + 摘要打印。

用法：py-run search-github.py <start_idx> <end_idx>   （缺省全部）
"""
import json
import os
import sys
import time
import urllib.parse
import urllib.request

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(BASE, "raw", "github", "search")

QUERIES = [
    ("lyric-video", "lyric video generator"),
    ("music-visualizer", "music visualizer"),
    ("beat-detection", "audio beat detection"),
    ("kinetic-typography", "kinetic typography"),
    ("code-video", "programmatic video code"),
    ("webcodecs", "webcodecs video"),
    ("headless-render", "headless browser video render"),
    ("karaoke-ass", "karaoke subtitle ass"),
    ("canvas-scene", "canvas scene graph"),
    ("onset-detection", "audio onset detection"),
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
    with opener.open(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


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
                  f"{(it.get('language') or '-'):10} pushed={pushed}  "
                  f"{(it.get('description') or '')[:110]}")
        time.sleep(1)
    return 0


if __name__ == "__main__":
    sys.exit(main())
