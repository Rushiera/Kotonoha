#!/usr/bin/env python3
"""抓候选仓版本元数据（package.json / pyproject.toml / VERSION）→ research/raw/github/meta/ 并打印要点。"""
import json
import os
import sys
import urllib.request

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(BASE, "raw", "github", "meta")

TARGETS = [
    ("remotion-dev", "remotion", "package.json"),
    ("motion-canvas", "motion-canvas", "package.json"),
    ("midrender", "revideo", "package.json"),
    ("heygen-com", "hyperframes", "package.json"),
    ("ManimCommunity", "manim", "pyproject.toml"),
    ("Zulko", "moviepy", "pyproject.toml"),
    ("vapoursynth", "vapoursynth", "VAPOURSYNTH_VERSION"),
    ("mifi", "editly", "package.json"),
]


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "kotonoha-survey/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            return resp.read().decode("utf-8", errors="replace")
    except Exception as exc:  # noqa: BLE001
        print(f"  miss {url}: {exc}")
        return None


def main() -> int:
    os.makedirs(OUT, exist_ok=True)
    for owner, name, fn in TARGETS:
        dest = os.path.join(OUT, f"{owner}__{name}__{fn.replace('/', '_')}")
        text = fetch(f"https://raw.githubusercontent.com/{owner}/{name}/HEAD/{fn}")
        if text is None:
            continue
        with open(dest, "w", encoding="utf-8") as fh:
            fh.write(text)
        ver = ""
        if fn.endswith(".json"):
            try:
                d = json.loads(text)
                ver = d.get("version", "")
                deps = list((d.get("dependencies") or {}).keys())[:12]
                print(f"{owner}/{name}: version={ver} deps={deps}")
            except Exception as exc:  # noqa: BLE001
                print(f"{owner}/{name}: parse fail {exc}")
        else:
            for line in text.splitlines():
                s = line.strip()
                if "version" in s.lower():
                    ver = s
                    break
            print(f"{owner}/{name}: {ver[:120]}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
