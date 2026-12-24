#!/usr/bin/env python3
"""抓候选仓 README → research/raw/github/readme/<owner>__<name>.md（只读网络，落盘研究素材）。"""
import json
import os
import sys
import urllib.request

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(BASE, "raw", "github")
OUT = os.path.join(RAW, "readme")

CANDIDATES = [
    ("heygen-com", "hyperframes"),
    ("remotion-dev", "remotion"),
    ("ManimCommunity", "manim"),
    ("motion-canvas", "motion-canvas"),
    ("Zulko", "moviepy"),
    ("mifi", "editly"),
    ("midrender", "revideo"),
    ("vapoursynth", "vapoursynth"),
]

NAMES = ["README.md", "readme.md", "README.MD", "README.rst", "README", "Readme.md"]


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "kotonoha-survey/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            if resp.status == 200:
                return resp.read()
    except Exception as exc:  # noqa: BLE001
        print(f"  miss {url}: {exc}")
    return None


def main() -> int:
    os.makedirs(OUT, exist_ok=True)
    for owner, name in CANDIDATES:
        dest = os.path.join(OUT, f"{owner}__{name}.md")
        if os.path.exists(dest) and os.path.getsize(dest) > 0:
            print(f"skip {owner}/{name} -> {os.path.getsize(dest)} B")
            continue
        data = None
        for fn in NAMES:
            url = f"https://raw.githubusercontent.com/{owner}/{name}/HEAD/{fn}"
            data = fetch(url)
            if data:
                print(f"got  {owner}/{name} {fn} {len(data)} B")
                break
        if not data:
            print(f"FAIL {owner}/{name}")
            continue
        with open(dest, "wb") as fh:
            fh.write(data)
    return 0


if __name__ == "__main__":
    sys.exit(main())
