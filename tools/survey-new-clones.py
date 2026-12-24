#!/usr/bin/env python3
"""盘点 research/raw/ 新增参考 clone：HEAD / date / 大小 / 文件数。"""
import os
import subprocess
import sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(BASE, "raw")
NAMES = ["motlab", "mediabunny", "html-video", "diffusionstudio-core", "captions-js",
         "lytune", "pyonfx", "typexperiments", "web-audio-beat-detector", "pv-tool",
         "lyricsenrai", "konva"]


def du(path):
    total = 0
    count = 0
    for root, _d, files in os.walk(path):
        for f in files:
            try:
                total += os.path.getsize(os.path.join(root, f))
                count += 1
            except OSError:
                pass
    return total, count


def main() -> int:
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:  # noqa: BLE001
        pass
    for name in NAMES:
        p = os.path.join(RAW, name)
        if not os.path.isdir(p):
            print(f"{name}: MISSING")
            continue
        try:
            h = subprocess.check_output(["git", "-C", p, "rev-parse", "--short", "HEAD"], text=True).strip()
            d = subprocess.check_output(["git", "-C", p, "log", "-1", "--format=%ad", "--date=short"], text=True).strip()
            subj = subprocess.check_output(["git", "-C", p, "log", "-1", "--format=%s"], text=True).strip()
        except Exception as exc:  # noqa: BLE001
            print(f"{name}: git err {exc}")
            continue
        total, count = du(p)
        print(f"{name}|{h}|{d}|{total}|{count}|{subj[:70]}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
