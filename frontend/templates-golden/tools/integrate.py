#!/usr/bin/env python3
"""The Golden templates, fonts and element packs of the Designer catalogue.

`scripts/build-catalog.py` calls `add(catalog)` after it has written Doory's files. Golden rows are listed first. Rows
with the same id are replaced, so running it twice gives the same result. Standard library only.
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
    others = [dict(row, is_featured=False) for row in index["templates"] if row["id"] not in ids]
    index["templates"] = rows + others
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


def element_packs(catalog: Path) -> tuple[list[dict], int]:
    """The sticker packs drawn for Golden, then the open-licence packs (`open-packs/`, when present)."""
    packs: list[dict] = []
    items: list[dict] = []
    for folder, prefix in (("stickers", "golden-"), ("open-packs", "open-")):
        source = ROOT / folder
        if not (source / "items.json").is_file():
            continue
        found_packs, found_items = read(source / "packs.json"), read(source / "items.json")
        for item in found_items:
            match = re.fullmatch(rf"elements/(({prefix}[a-z0-9-]+)/(?:[a-z0-9-]+/)*[a-z0-9-]+\.svg)", item["svg_url"])
            if not match:
                raise SystemExit(f"Bad element address {item['svg_url']!r}")
            target = catalog / "elements" / match[1]
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source / match[1], target)
        for pack in found_packs:
            licence = source / pack["slug"] / "LICENSE.txt"
            if licence.is_file():
                shutil.copyfile(licence, catalog / "elements" / pack["slug"] / "LICENSE.txt")
        packs += found_packs
        items += found_items
    pack_ids = {pack["id"] for pack in packs}
    item_ids = {item["id"] for item in items}
    elements = catalog / "elements"
    write(elements / "packs.json", packs + [p for p in read(elements / "packs.json") if p["id"] not in pack_ids])
    write(elements / "items.json", items + [i for i in read(elements / "items.json") if i["id"] not in item_ids])
    return packs, len(items)


def licence_section(packs: list[dict]) -> str:
    """The part of the catalogue's LICENSES.md about everything this module adds."""
    text = (ROOT / "LICENSES.md").read_text(encoding="utf-8").replace("\n## ", "\n### ").replace("# Licences of the Golden templates", "## Golden templates, fonts and element packs")
    rows = "".join(f"| {p['name']} (`{p['slug']}`) | {p['element_count']} | {p['license']} | {p.get('source_url') or 'Golden CMS'} |\n" for p in packs)
    return f"\n{text}\n### Golden and open-licence element packs\n\n| Pack | Files | Licence | Source |\n|------|-------|---------|--------|\n{rows}"


def add(catalog: Path) -> dict:
    """Adds everything to a freshly built catalogue and brings `index.json` and `LICENSES.md` up to date."""
    templates(catalog)
    fonts(catalog)
    packs, _ = element_packs(catalog)
    summary = read(catalog / "index.json")
    index = read(catalog / "templates" / "index.json")
    summary.update(
        templates=len(index["templates"]),
        templateCategories=len(index["categories"]),
        fonts=len(read(catalog / "fonts" / "index.json")),
        elements=len(read(catalog / "elements" / "items.json")),
        packs=len(read(catalog / "elements" / "packs.json")),
    )
    write(catalog / "index.json", summary)
    licences = catalog / "LICENSES.md"
    licences.write_text(licences.read_text(encoding="utf-8") + licence_section(packs), encoding="utf-8", newline="\n")
    return summary
