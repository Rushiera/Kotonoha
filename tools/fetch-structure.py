#!/usr/bin/env python3
"""抓候选仓根目录结构（GitHub contents API）→ research/raw/github/structure/<owner>__<name>.txt"""
import json
import os
import sys
import urllib.request

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(BASE, "raw", "github", "structure")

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


def main() -> int:
    os.makedirs(OUT, exist_ok=True)
    for owner, name in CANDIDATES:
        dest = os.path.join(OUT, f"{owner}__{name}.txt")
        if os.path.exists(dest) and os.path.getsize(dest) > 0:
            print(f"skip {owner}/{name}")
            continue
        url = f"https://api.github.com/repos/{owner}/{name}/contents/"
        req = urllib.request.Request(url, headers={
            "User-Agent": "kotonoha-survey/1.0",
            "Accept": "application/vnd.github+json",
        })
        try:
            with urllib.request.urlopen(req, timeout=25) as resp:
                data = json.loads(resp.read().decode("utf-8"))
        except Exception as exc:  # noqa: BLE001
            print(f"FAIL {owner}/{name}: {exc}")
            continue
        lines = []
        for item in data:
            lines.append(f"{item.get('type'):4} {item.get('name')}  ({item.get('size', 0)} B)")
        with open(dest, "w", encoding="utf-8") as fh:
            fh.write(f"# {owner}/{name} root contents\n")
            fh.write("\n".join(lines) + "\n")
        print(f"ok   {owner}/{name}: {len(lines)} entries")
    return 0


if __name__ == "__main__":
    sys.exit(main())
