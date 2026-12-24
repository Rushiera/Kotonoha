#!/usr/bin/env python3
"""扫描 research/raw/github/*.json —— 抽出候选仓元数据摘要（选型用，只读）。"""
import glob
import json
import os
import sys

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "raw", "github")

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:  # noqa: BLE001
    pass


def main() -> int:
    files = sorted(glob.glob(os.path.join(ROOT, "*.json")))
    print(f"files={len(files)} root={ROOT}")
    for f in files:
        try:
            with open(f, encoding="utf-8") as fh:
                d = json.load(fh)
        except Exception as exc:  # noqa: BLE001
            print(f"ERR {os.path.basename(f)}: {exc}")
            continue
        lic = d.get("license") or {}
        print("|".join([
            d.get("full_name") or os.path.basename(f),
            f"size_kb={d.get('size')}",
            f"lang={d.get('language')}",
            f"lic={lic.get('spdx_id')}",
            f"branch={d.get('default_branch')}",
            f"topics={','.join(d.get('topics') or [])}",
            f"homepage={d.get('homepage')}",
            f"desc={(d.get('description') or '').replace(chr(10), ' ')}",
        ]))
    return 0


if __name__ == "__main__":
    sys.exit(main())
