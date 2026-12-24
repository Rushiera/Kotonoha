#!/usr/bin/env python3
"""看新候选仓的元数据（size / stars / license / pushed）→ research/raw/github/search-candidates-meta.json"""
import json
import os
import sys
import urllib.request

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(BASE, "raw", "github", "search", "candidates-meta.json")
REPOS = [
    "staryone/motlab",
    "Vanilagy/mediabunny",
    "nexu-io/html-video",
    "diffusionstudio/core",
    "maskin25/captions.js",
    "josskixg/lytune",
    "CoffeeStraw/PyonFX",
    "pablostanley/typexperiments",
    "chrisguttandin/web-audio-beat-detector",
    "konvajs/konva",
    "DanteAlighieri13210914/pv-tool",
    "enraidev/lyricsenrai",
    "blixvip/NullMotion",
    "WebAV-Tech/WebAV",
    "projectM-visualizer/projectm",
]
PROXY = "http://127.0.0.1:7897"


def main() -> int:
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:  # noqa: BLE001
        pass
    opener = urllib.request.build_opener(
        urllib.request.ProxyHandler({"http": PROXY, "https": PROXY}))
    out = []
    for full in REPOS:
        url = "https://api.github.com/repos/" + full
        req = urllib.request.Request(url, headers={
            "User-Agent": "kotonoha-survey/1.0",
            "Accept": "application/vnd.github+json",
        })
        try:
            with opener.open(req, timeout=30) as r:
                d = json.loads(r.read().decode("utf-8"))
        except Exception as exc:  # noqa: BLE001
            print(f"ERR {full}: {exc}")
            continue
        out.append({
            "full_name": d.get("full_name"),
            "size_kb": d.get("size"),
            "stars": d.get("stargazers_count"),
            "language": d.get("language"),
            "license": (d.get("license") or {}).get("spdx_id"),
            "pushed_at": d.get("pushed_at"),
            "default_branch": d.get("default_branch"),
            "description": d.get("description"),
        })
        print(f"{d.get('full_name'):40} size={d.get('size'):>8}KB ★{d.get('stargazers_count'):>6} "
              f"{(d.get('license') or {}).get('spdx_id')} {str(d.get('pushed_at'))[:10]} "
              f"{(d.get('description') or '')[:90]}")
    with open(OUT, "w", encoding="utf-8") as fh:
        json.dump(out, fh, ensure_ascii=False, indent=1)
    return 0


if __name__ == "__main__":
    sys.exit(main())
