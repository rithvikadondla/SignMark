"""Make ONE small upload file for Google Colab: data/signmark_colab_upload.zip
Run from the project root (venv active):  python src/make_colab_bundle.py
Delete the zip after uploading it (it is only a temporary copy).

It reads your EXISTING splits (alphabet train/val/test CSV files, numbers_manifest.json,
phrases_manifest.json, the three label maps) and packs exactly those images, so no split is
re-made. To keep it small: the alphabet uses an evenly spaced subset (default 500 train / 125 val /
125 test per class, class 'nothing' skipped because it has no hand), and any image above 150 KB
(the big phrase photos) is re-encoded as JPEG (quality 92) INSIDE THE ZIP ONLY.
Your original images are only read, never changed. No pandas.
"""

import argparse
import csv
import json
import sys
import zipfile
from collections import defaultdict
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
PROC = ROOT / "data" / "processed"
OUT = ROOT / "data" / "signmark_colab_upload.zip"


def evenly(items, n):
    if n <= 0 or len(items) <= n:
        return items
    step = len(items) / n
    return [items[int(i * step)] for i in range(n)]


def alphabet_rows(split, limit, label_map):
    by_class = defaultdict(list)
    with open(PROC / f"{split}.csv", newline="", encoding="utf-8") as fh:
        for r in csv.DictReader(fh):
            if r["label"] != "nothing":
                by_class[r["label"]].append(r["path"])
    return [
        {"path": p, "label": c, "label_id": label_map[c]}
        for c in sorted(by_class)
        for p in evenly(sorted(by_class[c]), limit)
    ]


def manifest_rows(name, label_map):
    man = json.loads((PROC / f"{name}_manifest.json").read_text(encoding="utf-8"))
    return {
        s: [
            {
                "path": p,
                "label": Path(p).parent.name,
                "label_id": label_map[Path(p).parent.name],
            }
            for p in paths
        ]
        for s, paths in man.items()
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--alphabet-train", type=int, default=500)
    ap.add_argument("--alphabet-val", type=int, default=125)
    ap.add_argument("--alphabet-test", type=int, default=125)
    args = ap.parse_args()
    need = [
        "train.csv",
        "val.csv",
        "test.csv",
        "label_map.json",
        "label_map_numbers.json",
        "label_map_phrases.json",
        "numbers_manifest.json",
        "phrases_manifest.json",
    ]
    missing = [n for n in need if not (PROC / n).exists()]
    if missing:
        sys.exit(f"Missing in data/processed: {missing}")
    lm = {
        k: json.loads((PROC / f).read_text())
        for k, f in (
            ("alphabet", "label_map.json"),
            ("numbers", "label_map_numbers.json"),
            ("phrases", "label_map_phrases.json"),
        )
    }
    lim = {
        "train": args.alphabet_train,
        "val": args.alphabet_val,
        "test": args.alphabet_test,
    }
    manifest = {
        "alphabet": {
            "label_map": lm["alphabet"],
            "splits": {
                s: alphabet_rows(s, lim[s], lm["alphabet"])
                for s in ("train", "val", "test")
            },
        },
        "numbers": {
            "label_map": lm["numbers"],
            "splits": manifest_rows("numbers", lm["numbers"]),
        },
        "phrases": {
            "label_map": lm["phrases"],
            "splits": manifest_rows("phrases", lm["phrases"]),
        },
    }
    files = sorted(
        {
            r["path"]
            for d in manifest.values()
            for rows in d["splits"].values()
            for r in rows
        }
    )
    absent = [f for f in files if not (ROOT / f).exists()]
    if absent:
        sys.exit(f"{len(absent)} listed images not found, for example {absent[0]}")
    for name, d in manifest.items():
        print(name, {s: len(r) for s, r in d["splits"].items()})
    print(
        f"{len(files)} images, originals total about {sum((ROOT / f).stat().st_size for f in files) / 1e6:.0f} MB"
    )
    if OUT.exists():
        sys.exit(
            f"{OUT.name} already exists. Delete it first (it is only a temporary upload file)."
        )
    shrunk = 0
    with zipfile.ZipFile(OUT, "w", zipfile.ZIP_STORED) as z:
        z.writestr("manifest.json", json.dumps(manifest))
        for i, f in enumerate(files, 1):
            p = ROOT / f
            if p.stat().st_size > 150_000:
                img = cv2.imdecode(
                    np.fromfile(str(p), dtype=np.uint8), cv2.IMREAD_COLOR
                )
                ok, buf = cv2.imencode(".jpg", img, [cv2.IMWRITE_JPEG_QUALITY, 92])
                if img is not None and ok:
                    z.writestr(
                        f, buf.tobytes()
                    )  # same name, smaller JPEG data (readers detect by content)
                    shrunk += 1
                    continue
            z.write(p, f)
            if i % 5000 == 0:
                print(f"  packed {i}/{len(files)}")
    print(f"{shrunk} large images re-encoded inside the zip only")
    print(
        f"Saved {OUT.relative_to(ROOT).as_posix()} ({OUT.stat().st_size / 1e6:.0f} MB). Upload it, then delete it."
    )


if __name__ == "__main__":
    main()
