#!/usr/bin/env python3
"""Add the Golden templates, fonts and stickers to a built Designer catalogue.

    python -I templates-golden/tools/integrate.py public/catalog

Run it after `scripts/build-catalog.py` (which writes the folder afresh). Rows with the same id are replaced, so running
it twice gives the same result. Golden templates are listed before the others. Standard library only.
"""
from __future__ import annotations

import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def read(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def write(path: Path, value) -> None:
    path.write_text(json.dumps(value, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")


def templates(catalog: Path) -> int:
    ours = read(ROOT / "manifest.json")
    index_file = catalog / "templates" / "index.json"
    index = read(index_file)
    (catalog / "templates" / "thumbs").mkdir(parents=True, exist_ok=True)
    rows = []
    for row in ours["templates"]:
        slug = row["slug"]
        if not re.fullmatch(r"[a-z0-9-]+", slug):
            raise SystemExit(f"Bad slug {slug!r}")
        shutil.copyfile(ROOT / row["document"], catalog / "templates" / f"{slug}.json")
        shutil.copyfile(ROOT / "thumbs" / f"{slug}.webp", catalog / "templates" / "thumbs" / f"{slug}.webp")
        extra = ("document", "size", "source", "license")
        rows.append({**{k: v for k, v in row.items() if k not in extra}, "thumbnail_url": f"templates/thumbs/{slug}.webp"})
    (catalog / "templates" / "photos").mkdir(exist_ok=True)
    for photo in (ROOT / "photos").glob("*.webp"):
        shutil.copyfile(photo, catalog / "templates" / "photos" / photo.name)
    ids = {row["id"] for row in rows}
    index["templates"] = rows + [row for row in index["templates"] if row["id"] not in ids]
    categories = {c["slug"]: c for c in index["categories"]}
    for category in ours["categories"]:
        categories.setdefault(category["slug"], dict(category, sort_order=len(categories)))
    # Golden categories first, in their own order.
    golden = [c["slug"] for c in ours["categories"]]
    ordered = [categories[s] for s in golden] + [c for s, c in categories.items() if s not in golden]
    for position, category in enumerate(ordered):
        category["sort_order"] = position
        category["template_count"] = sum(1 for row in index["templates"] if row["category"] and row["category"]["slug"] == category["slug"])
    index["categories"] = ordered
    write(index_file, index)
    return len(rows)


def fonts(catalog: Path) -> int:
    if not (ROOT / "fonts" / "index.json").is_file():
        return 0
    ours = read(ROOT / "fonts" / "index.json")
    for folder in (ROOT / "fonts").iterdir():
        if folder.is_dir():
            shutil.copytree(folder, catalog / "fonts" / folder.name, dirs_exist_ok=True)
    index_file = catalog / "fonts" / "index.json"
    families = {row["family"] for row in ours}
    write(index_file, [row for row in read(index_file) if row["family"] not in families] + ours)
    return len(ours)


def stickers(catalog: Path) -> int:
    source = ROOT / "stickers"
    if not (source / "items.json").is_file():
        return 0
    packs, items = read(source / "packs.json"), read(source / "items.json")
    for item in items:
        match = re.fullmatch(r"elements/((?:golden-[a-z0-9-]+)/(?:[a-z0-9-]+/)*[a-z0-9-]+\.svg)", item["svg_url"])
        if not match:
            raise SystemExit(f"Bad sticker address {item['svg_url']!r}")
        target = catalog / "elements" / match[1]
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source / match[1], target)
    pack_ids = {pack["id"] for pack in packs}
    item_ids = {item["id"] for item in items}
    elements = catalog / "elements"
    write(elements / "packs.json", packs + [p for p in read(elements / "packs.json") if p["id"] not in pack_ids])
    write(elements / "items.json", items + [i for i in read(elements / "items.json") if i["id"] not in item_ids])
    return len(items)


def main() -> None:
    catalog = Path(sys.argv[1]).resolve()
    if not (catalog / "index.json").is_file():
        raise SystemExit(f"{catalog} is not a built catalogue (no index.json)")
    counts = {"templates": templates(catalog), "fonts": fonts(catalog), "stickers": stickers(catalog)}
    summary = read(catalog / "index.json")
    summary.update(
        templates=len(read(catalog / "templates" / "index.json")["templates"]),
        templateCategories=len(read(catalog / "templates" / "index.json")["categories"]),
        fonts=len(read(catalog / "fonts" / "index.json")),
        elements=len(read(catalog / "elements" / "items.json")),
        packs=len(read(catalog / "elements" / "packs.json")),
    )
    write(catalog / "index.json", summary)
    licences = catalog / "LICENSES-golden.md"
    shutil.copyfile(ROOT / "LICENSES.md", licences)
    print(f"added {counts}; catalogue now {summary}")


if __name__ == "__main__":
    main()
