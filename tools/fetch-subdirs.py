#!/usr/bin/env python3
"""抓候选仓关键子目录结构 → research/raw/github/structure/<owner>__<name>__<sub>.txt"""
import json
import os
import sys
import urllib.request

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(BASE, "raw", "github", "structure")

TARGETS = [
    ("heygen-com", "hyperframes", "packages"),
    ("remotion-dev", "remotion", "packages"),
    ("motion-canvas", "motion-canvas", "packages"),
    ("midrender", "revideo", "packages"),
    ("ManimCommunity", "manim", "manim"),
    ("Zulko", "moviepy", "moviepy"),
    ("vapoursynth", "vapoursynth", "src"),
]


def main() -> int:
    os.makedirs(OUT, exist_ok=True)
    for owner, name, sub in TARGETS:
        dest = os.path.join(OUT, f"{owner}__{name}__{sub}.txt")
        if os.path.exists(dest) and os.path.getsize(dest) > 0:
            print(f"skip {owner}/{name}/{sub}")
            continue
        url = f"https://api.github.com/repos/{owner}/{name}/contents/{sub}"
        req = urllib.request.Request(url, headers={
            "User-Agent": "kotonoha-survey/1.0",
            "Accept": "application/vnd.github+json",
        })
        try:
            with urllib.request.urlopen(req, timeout=25) as resp:
                data = json.loads(resp.read().decode("utf-8"))
        except Exception as exc:  # noqa: BLE001
            print(f"FAIL {owner}/{name}/{sub}: {exc}")
            continue
        lines = [f"# {owner}/{name}/{sub}"]
        for item in data:
            lines.append(f"{item.get('type'):4} {item.get('name')}")
        with open(dest, "w", encoding="utf-8") as fh:
            fh.write("\n".join(lines) + "\n")
        print(f"ok   {owner}/{name}/{sub}: {len(data)} entries")
    return 0


if __name__ == "__main__":
    sys.exit(main())
