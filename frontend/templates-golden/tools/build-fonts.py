#!/usr/bin/env python3
"""Write `templates-golden/fonts/` from unpacked Fontsource packages (nothing in them is executed).

    mkdir new-empty-dir; cd there; npm pack @fontsource/anton ...; unpack each .tgz into its own folder
    python -I tools/build-fonts.py <that folder>

Only the latin, latin-ext and vietnamese woff2 files are kept; static families keep weights 400 to 900. `index.json`
has the rows of the Designer catalogue's `fonts/index.json` (URLs relative to the catalogue folder).
"""
import json, re, shutil, sys
from pathlib import Path

SUBSETS = ("latin", "latin-ext", "vietnamese")
ROOT = Path(__file__).resolve().parent.parent
out = ROOT / "fonts"
shutil.rmtree(out, ignore_errors=True)
rows = []
for package in sorted(Path(sys.argv[1]).glob("**/package")):
    meta = json.loads((package / "metadata.json").read_text(encoding="utf-8"))
    info = json.loads((package / "package.json").read_text(encoding="utf-8"))
    font_id = meta["id"]
    variable = info["name"].startswith("@fontsource-variable/")
    if not re.fullmatch(r"[a-z0-9-]+", font_id) or meta["license"]["type"] != "OFL-1.1" or "vietnamese" not in meta["subsets"]:
        raise SystemExit(f"{info['name']}: not an OFL family with Vietnamese")
    ranges = json.loads((package / "unicode.json").read_text(encoding="utf-8"))
    faces = {}
    (out / font_id).mkdir(parents=True)
    for subset in SUBSETS:
        for axis in (["wght"] if variable else ["400", "500", "600", "700", "800", "900"]):
            for style in ("normal", "italic"):
                name = f"{font_id}-{subset}-{axis}-{style}.woff2"
                source = package / "files" / name
                if not source.is_file() or (not variable and style == "italic"):
                    continue
                shutil.copyfile(source, out / font_id / name)
                if variable:
                    span = meta["variable"]["wght"]
                    weights = [w for w in range(100, 1000, 100) if int(float(span["min"])) <= w <= int(float(span["max"]))]
                else:
                    weights = [int(axis)]
                for weight in weights:
                    faces.setdefault((weight, style), {})[subset] = f"fonts/{font_id}/{name}"
    shutil.copyfile(package / "LICENSE", out / font_id / "LICENSE.txt")
    rows.append({
        "id": f"fontsource-{font_id}", "family": meta["family"],
        "category": meta["category"] if meta["category"] in ("sans-serif", "serif", "display", "handwriting") else "display",
        "scripts": sorted(SUBSETS), "is_variable": variable, "is_user_font": False,
        "variants": [{"weight": w, "style": s, "url": files["latin"], "subsets": [{"subset": k, "url": v} for k, v in files.items()]}
                     for (w, s), files in sorted(faces.items(), key=lambda i: (i[0][0], i[0][1] != "normal"))],
        "popularity": 9999, "unicode_ranges": {k: ranges[k] for k in SUBSETS},
        "source": {"package": info["name"], "version": info["version"], "license": "OFL-1.1",
                   "attribution": meta["license"].get("attribution", ""), "vietnamese": True},
    })
(out / "index.json").write_text(json.dumps(rows, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
print(f"{len(rows)} families")
