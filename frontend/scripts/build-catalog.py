#!/usr/bin/env python3
"""Build the static catalogue of the Golden CMS Designer: `frontend/public/catalog/`.

The Designer is served as static files with no Doory server behind it, so everything the Templates, Elements, Fonts
and size panels show has to be a file of the bundle. This script writes those files from what the repository already
holds (nothing is downloaded, no third-party code is run):

  elements/   the built-in shapes of `backend/data/generate_shapes.py` and the graphics of `backend/data/graphics/`
              (both Doory's own generators, CC0-1.0), as SVG files + `packs.json` and `items.json`
  templates/  the starter templates of `backend/data/templates/` (documents, thumbnails, photos) + `index.json`
  fonts/      the woff2 files of every `@fontsource-variable/*` and `@fontsource/*` package installed in
              `node_modules` + `index.json`
  size-presets.json   `backend/data/size_presets.json`, as `GET /size-presets/` answers it
  index.json          the counts; LICENSES.md the origin and licence of every data set

Usage (from `frontend/`):  python scripts/build-catalog.py [--out public/catalog] [--node-modules node_modules]

Re-runnable: the output folder is written afresh each time, and the same sources give the same bytes. Python 3.10+,
standard library only. The addresses inside the JSON files are relative to the catalogue folder; `src/golden/catalog.ts`
resolves them against the page.
"""

from __future__ import annotations

import argparse
import importlib.util
import json
import re
import shutil
import sys
from pathlib import Path
from types import ModuleType

sys.dont_write_bytecode = True  # importing Doory's generators must not leave __pycache__ in backend/

FRONTEND = Path(__file__).resolve().parent.parent
REPO = FRONTEND.parent
DATA = REPO / "backend" / "data"

CC0_URL = "https://creativecommons.org/publicdomain/zero/1.0/"
DOORY_URL = "https://github.com/shaongitbd/doory"

# `backend/apps/elements/seed.py` BUILTIN_PACKS: (slug, name, kind); sort order 10, 20, 30, 40.
BUILTIN_PACKS = [
    ("basic-shapes", "Basic Shapes", "shape"),
    ("lines-dividers", "Lines & Dividers", "line"),
    ("frames-masks", "Frames & Masks", "frame"),
    ("arrows-callouts", "Arrows & Callouts", "shape"),
]
# `backend/apps/gallery/management/commands/seed_gallery.py` CATEGORIES, in display order.
TEMPLATE_CATEGORIES = [
    ("social-media", "Social Media", "share-2"),
    ("presentations", "Presentations", "presentation"),
    ("posters", "Posters", "image"),
    ("flyers", "Flyers", "file-text"),
    ("invitations", "Invitations", "mail"),
    ("cards", "Cards", "credit-card"),
    ("resumes", "Resumes", "file-user"),
    ("logos", "Logos", "shapes"),
    ("marketing", "Marketing", "megaphone"),
    ("education", "Education", "graduation-cap"),
    ("business", "Business", "briefcase"),
    ("photo-collage", "Photo Collage", "layout-grid"),
    ("youtube", "YouTube", "circle-play"),
    ("print", "Print", "printer"),
]
PHOTOS_URL = "/media/templates/photos/"
FONT_CATEGORIES = {"sans-serif", "serif", "display", "handwriting", "monospace"}
# The Latin file is a weight's default; the others load when the text needs them (as `apps/fonts/serializers.py`).
SUBSET_PRIORITY = {"latin": 1, "latin-ext": 2}
MAX_TAGS = 20
_WORD = re.compile(r"[^\W\d_]{2,}", re.UNICODE)
_HEX = re.compile(r"#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F])")
_PAINT = re.compile(r"\b(?:fill|stroke|stop-color)\s*=\s*\"([^\"]*)\"")
_SLUG = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


def load_module(name: str, path: Path, package_dir: Path | None = None) -> ModuleType:
    """Import a file of `backend/data` by path (as `apps/elements/seed.py` and `generated.py` do)."""
    spec = importlib.util.spec_from_file_location(
        name, path, submodule_search_locations=[str(package_dir)] if package_dir else None
    )
    if spec is None or spec.loader is None:
        raise SystemExit(f"Cannot load {path}")
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


def read_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path: Path, value) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")


def write_text(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8", newline="\n")


# ---- elements ---------------------------------------------------------------------------------------------


def element_name(stem: str) -> str:
    """`arrow-right_2` -> `Arrow Right 2` (`apps/elements/importer.py`)."""
    words = re.split(r"[-_\s]+", stem.strip())
    return " ".join(word[:1].upper() + word[1:] for word in words if word)[:120] or "Element"


def element_tags(directories: tuple[str, ...], name: str) -> list[str]:
    """Tags from the folder names above a file and from the words of its name (`apps/elements/importer.py`)."""
    tags: dict[str, None] = {}
    for text in (*directories, name):
        for word in _WORD.findall(text.lower()):
            tags[word] = None
    return list(tags)[:MAX_TAGS]


def svg_size(svg: str) -> tuple[float, float]:
    head = svg[: svg.index(">") + 1]
    box = re.search(r'viewBox="\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)\s*"', head)
    if box:
        return float(box.group(1)), float(box.group(2))
    width, height = re.search(r'\bwidth="([\d.]+)"', head), re.search(r'\bheight="([\d.]+)"', head)
    if not (width and height):
        raise SystemExit("An SVG has neither a viewBox nor a size.")
    return float(width.group(1)), float(height.group(1))


def svg_colors(svg: str) -> list[str]:
    """Distinct hex colours of fill, stroke and stop-color attributes, as #rrggbb (`apps/core/svg.py`)."""
    found: dict[str, None] = {}
    for value in _PAINT.findall(svg):
        for colour in _HEX.findall(value):
            colour = colour.lower()
            if len(colour) == 4:
                colour = "#" + "".join(c * 2 for c in colour[1:])
            found[colour] = None
    return list(found)


def number(value: float) -> int | float:
    return int(value) if float(value).is_integer() else round(value, 3)


def build_elements(out: Path) -> tuple[list[dict], list[dict]]:
    shapes = load_module("doory_generate_shapes", DATA / "generate_shapes.py")
    graphics = load_module("doory_graphics", DATA / "graphics" / "__init__.py", DATA / "graphics")

    # (pack fields, {folder/name.svg: svg}) in pack order.
    sources: list[tuple[dict, dict[str, str]]] = []
    built = shapes.build_all()
    for order, (slug, name, kind) in enumerate(BUILTIN_PACKS, start=1):
        files = {f"{s.folder}/{s.name}.svg": s.svg() for s in built if s.pack == slug}
        pack = {"slug": slug, "name": name, "kind": kind, "style": "", "sort_order": order * 10, "attribution": ""}
        sources.append((pack, files))
    for spec in read_json(DATA / "element_packs.json")["packs"]:
        source = spec["source"]
        if source.get("type") != "generated":
            continue  # downloaded packs (icons, emoji, illustrations) are not part of this catalogue
        if source.get("generator") != "graphics" or spec["license"]["spdx"] != "CC0-1.0":
            raise SystemExit(f"Unexpected generated pack {spec['id']}: check its generator and licence.")
        pack = {
            "slug": spec["id"],
            "name": spec["name"],
            "kind": spec["kind"],
            "style": spec.get("style", ""),
            "sort_order": spec["sort_order"],
            "attribution": spec.get("attribution", ""),
        }
        sources.append((pack, graphics.render(source["set"])))

    packs: list[dict] = []
    items: list[dict] = []
    for pack, files in sorted(sources, key=lambda entry: (entry[0]["sort_order"], entry[0]["name"])):
        slug = pack["slug"]
        ref = {"id": slug, "slug": slug, "name": pack["name"]}
        first = None
        for relative in sorted(files):
            parts = relative.split("/")
            if not all(_SLUG.match(part.removesuffix(".svg")) for part in parts):
                raise SystemExit(f"{slug}/{relative}: not a plain lower-case path.")
            svg = files[relative]
            width, height = svg_size(svg)
            colors = svg_colors(svg)
            name = element_name(parts[-1].removesuffix(".svg"))
            url = f"elements/{slug}/{relative}"
            write_text(out / url, svg)
            first = first or url
            items.append(
                {
                    "id": f"{slug}/{relative.removesuffix('.svg')}",
                    "name": name,
                    "kind": pack["kind"],
                    "style": pack["style"],
                    "pack": ref,
                    "tags": element_tags(tuple(parts[:-1]), name),
                    "svg_url": url,
                    "width": number(width),
                    "height": number(height),
                    "colors": colors,
                    "is_recolorable": bool(colors),
                }
            )
        packs.append(
            {
                **ref,
                "kind": pack["kind"],
                "thumbnail_url": first,
                "element_count": len(files),
                "license": "CC0-1.0",
                "license_url": CC0_URL,
                "attribution": pack["attribution"],
                "source_url": DOORY_URL,
            }
        )
    write_json(out / "elements" / "packs.json", packs)
    write_json(out / "elements" / "items.json", items)
    return packs, items


# ---- templates --------------------------------------------------------------------------------------------


def photos_used(document) -> set[str]:
    found: set[str] = set()
    stack = [document]
    while stack:
        node = stack.pop()
        if isinstance(node, dict):
            src = node.get("src")
            if isinstance(src, str) and src.startswith(PHOTOS_URL):
                found.add(src[len(PHOTOS_URL) :])
            stack.extend(node.values())
        elif isinstance(node, list):
            stack.extend(node)
    return found


def build_templates(out: Path, font_families: set[str]) -> tuple[list[dict], list[dict], dict[str, list[str]]]:
    source = DATA / "templates"
    manifest = read_json(source / "manifest.json")
    if manifest.get("version") != 1:
        raise SystemExit("backend/data/templates/manifest.json: unknown version.")
    names = {slug: (name, icon, order) for order, (slug, name, icon) in enumerate(TEMPLATE_CATEGORIES)}
    counts: dict[str, int] = {}
    templates: list[dict] = []
    missing_fonts: dict[str, list[str]] = {}
    photos: set[str] = set()
    for order, entry in enumerate(manifest["templates"]):
        slug = entry["slug"]
        if not _SLUG.match(slug) or entry["category"] not in names:
            raise SystemExit(f"Template {slug!r}: bad slug or unknown category {entry['category']!r}.")
        document = read_json(source / f"{slug}.json")
        pages = document["pages"]
        first = pages[0]
        width, height = first.get("width") or document["width"], first.get("height") or document["height"]
        thumb = source / "thumbs" / f"{slug}.webp"
        thumbnail_url = None
        if thumb.is_file():
            thumbnail_url = f"templates/thumbs/{slug}.webp"
            (out / "templates" / "thumbs").mkdir(parents=True, exist_ok=True)
            shutil.copyfile(thumb, out / thumbnail_url)
        used = photos_used(document)
        photos |= used
        absent = sorted(family for family in entry.get("fonts", []) if family not in font_families)
        if absent:
            missing_fonts[slug] = absent
        category = entry["category"]
        counts[category] = counts.get(category, 0) + 1
        write_json(out / "templates" / f"{slug}.json", document)
        templates.append(
            {
                "id": slug,
                "slug": slug,
                "title": entry["title"],
                "category": {"id": category, "slug": category, "name": names[category][0]},
                "tags": entry["tags"],
                "width": width,
                "height": height,
                "orientation": "square" if width == height else "landscape" if width > height else "portrait",
                "preset": entry.get("preset", ""),
                "page_count": len(pages),
                "thumbnail_url": thumbnail_url,
                "is_featured": bool(entry.get("is_featured", False)),
                "use_count": 0,
                # No dates in the seed: the manifest order stands in (the first is the newest).
                "created_at": f"2026-01-01T00:00:{59 - order:02d}Z",
                "description": entry["description"],
                "fonts": entry.get("fonts", []),
                "photos": sorted(f"templates/photos/{name}" for name in used),
            }
        )
    for name in sorted(photos):
        file = source / "photos" / name
        if not re.match(r"^[a-z0-9]+(?:-[a-z0-9]+)*\.webp$", name) or not file.is_file():
            raise SystemExit(f"Template photo {name!r} is missing from backend/data/templates/photos.")
        (out / "templates" / "photos").mkdir(parents=True, exist_ok=True)
        shutil.copyfile(file, out / "templates" / "photos" / name)
    categories = [
        {"id": slug, "slug": slug, "name": name, "icon": icon, "template_count": counts[slug], "sort_order": order}
        for slug, (name, icon, order) in names.items()
        if counts.get(slug)
    ]
    write_json(out / "templates" / "index.json", {"categories": categories, "templates": templates})
    return categories, templates, missing_fonts


# ---- fonts ------------------------------------------------------------------------------------------------


def font_packages(node_modules: Path) -> list[Path]:
    found: list[Path] = []
    for scope in ("@fontsource-variable", "@fontsource"):
        folder = node_modules / scope
        if folder.is_dir():
            found += [p for p in sorted(folder.iterdir()) if (p / "metadata.json").is_file() and (p / "files").is_dir()]
    return found


def build_fonts(out: Path, node_modules: Path) -> list[dict]:
    popularity = {row["family"]: row["popularity"] for row in read_json(DATA / "popular_fonts.json")}
    families: dict[str, dict] = {}
    for package in font_packages(node_modules):
        meta = read_json(package / "metadata.json")
        info = read_json(package / "package.json")
        font_id, family = meta["id"], meta["family"]
        licence = meta.get("license", {})
        if not _SLUG.match(font_id) or licence.get("type") not in ("OFL-1.1", "Apache-2.0"):
            raise SystemExit(f"{package.name}: unexpected id or licence {licence.get('type')!r}; not copied.")
        if family in families:
            continue  # the variable package of a family wins over its static one
        variable = package.parent.name == "@fontsource-variable"
        ranges = read_json(package / "unicode.json") if (package / "unicode.json").is_file() else {}
        # Variable files are `<id>-<subset>-wght-<style>.woff2` (the weight axis only: the other axes keep their
        # defaults); static ones `<id>-<subset>-<weight>-<style>.woff2`.
        pattern = re.compile(rf"^{re.escape(font_id)}-(.+)-({'wght' if variable else r'[1-9]00'})-(normal|italic)\.woff2$")
        faces: dict[tuple[int, str], dict[str, str]] = {}
        for file in sorted((package / "files").iterdir()):
            match = pattern.match(file.name)
            if not match:
                continue
            subset, axis, style = match.groups()
            if subset not in meta["subsets"]:
                continue
            url = f"fonts/{font_id}/{file.name}"
            (out / "fonts" / font_id).mkdir(parents=True, exist_ok=True)
            shutil.copyfile(file, out / url)
            if variable:
                axis_range = meta["variable"]["wght"]
                low, high = int(float(axis_range["min"])), int(float(axis_range["max"]))
                weights = [w for w in range(100, 1000, 100) if low <= w <= high]
            else:
                weights = [int(axis)]
            for weight in weights:
                faces.setdefault((weight, style), {})[subset] = url
        if not faces:
            raise SystemExit(f"{package.name}: no usable woff2 files.")
        variants = []
        subsets: set[str] = set()
        for (weight, style), files in sorted(faces.items(), key=lambda item: (item[0][0], item[0][1] != "normal")):
            ordered = sorted(files, key=lambda subset: (SUBSET_PRIORITY.get(subset, 10), subset))
            subsets.update(ordered)
            variants.append(
                {
                    "weight": weight,
                    "style": style,
                    "url": files[ordered[0]],
                    "subsets": [{"subset": subset, "url": files[subset]} for subset in ordered],
                }
            )
        licence_file = package / "LICENSE"
        if licence_file.is_file():
            shutil.copyfile(licence_file, out / "fonts" / font_id / "LICENSE.txt")
        families[family] = {
            "id": f"fontsource-{font_id}",
            "family": family,
            "category": meta["category"] if meta["category"] in FONT_CATEGORIES else "display",
            "scripts": sorted(subsets),
            "is_variable": variable,
            "is_user_font": False,
            "variants": variants,
            "popularity": popularity.get(family, 9999),
            "unicode_ranges": {subset: ranges[subset] for subset in sorted(subsets) if subset in ranges},
            # Not part of Doory's API: where the files came from, for LICENSES.md and the report.
            "source": {
                "package": info["name"],
                "version": info["version"],
                "license": licence["type"],
                "attribution": licence.get("attribution", ""),
                "vietnamese": "vietnamese" in subsets,
            },
        }
    fonts = sorted(families.values(), key=lambda font: (font["popularity"], font["family"]))
    write_json(out / "fonts" / "index.json", fonts)
    return fonts


# ---- size presets -----------------------------------------------------------------------------------------


def count_presets(group: dict) -> int:
    return len(group.get("presets", [])) + sum(count_presets(child) for child in group.get("children", []))


def build_presets(out: Path) -> dict:
    tree = read_json(DATA / "size_presets.json")
    if not isinstance(tree.get("groups"), list):
        raise SystemExit("backend/data/size_presets.json: no groups.")
    write_json(out / "size-presets.json", tree)
    return tree


# ---- licences ---------------------------------------------------------------------------------------------


def licenses_text(packs: list[dict], templates: list[dict], fonts: list[dict], presets: int, missing: dict[str, list[str]]) -> str:
    lines = [
        "# Licences of the Designer catalogue",
        "",
        "This folder is written by `frontend/scripts/build-catalog.py`. The sections up to \"Golden templates\" come from data of the Doory repository",
        f"({DOORY_URL}) and nothing in them was downloaded. Doory itself (the editor these files are",
        "shown in) is under the Attribution Assurance License: see `LICENSE` and `NOTICE` at the root of the repository,",
        "which this folder does not replace. Details of every row below are in the repository's `THIRD_PARTY.md`.",
        "",
        "## Elements (`elements/`)",
        "",
        "Original SVG artwork generated from code in the Doory repository (no third-party artwork), released by Doory",
        f"under CC0-1.0 ({CC0_URL}). No attribution is required.",
        "",
        "| Pack | Kind | Files | Generator | Licence |",
        "|------|------|-------|-----------|---------|",
    ]
    builtin = {slug for slug, _, _ in BUILTIN_PACKS}
    for pack in packs:
        generator = "backend/data/generate_shapes.py" if pack["slug"] in builtin else "backend/data/graphics/"
        lines.append(f"| {pack['name']} (`{pack['slug']}`) | {pack['kind']} | {pack['element_count']} | `{generator}` | CC0-1.0 |")
    lines += [
        "",
        "The `social-media` pack draws glyphs of social networks: the artwork is CC0, the names and logos remain",
        "trademarks of their owners.",
        "",
        "## Templates (`templates/`)",
        "",
        f"The {len(templates)} starter templates of `backend/data/templates/` (documents `<slug>.json`, previews",
        "`thumbs/<slug>.webp`), generated by `frontend/scripts/templates/` from original compositions. Licence: the",
        "Attribution Assurance License, like Doory's code (keep the Doory credit).",
        "",
        "`templates/photos/*.webp`: five photos from StockSnap, published under CC0-1.0 (public domain):",
        "",
        "| File | Photo | Photographer | Licence |",
        "|------|-------|--------------|---------|",
        "| `sale-bags.webp` | [People Girl](https://stocksnap.io/photo/people-girl-R33KBON2SV) | Porapak Apichodilok | CC0-1.0 |",
        "| `rooftop-friends.webp` | [Group Friends](https://stocksnap.io/photo/group-friends-M16QHPDGYJ) | Helena Lopes | CC0-1.0 |",
        "| `deck-architecture.webp` | [Architecture White](https://stocksnap.io/photo/architecture-white-ANHSBJP1Z1) | Fuse Brussels | CC0-1.0 |",
        "| `resume-portrait.webp` | [Business Woman](https://stocksnap.io/photo/business-woman-FPQIEQBMPA) | Direct Media | CC0-1.0 |",
        "| `youtube-face.webp` | [Smiling Man](https://stocksnap.io/photo/smiling-man-3LMPSCJQGQ) | Matt Moloney | CC0-1.0 |",
        "",
    ]
    if missing:
        lines += [
            "Fonts the templates name that are not in `fonts/` (their text is drawn in a fallback font until the family is",
            "added): " + ", ".join(sorted({family for families in missing.values() for family in families})) + ".",
            "",
        ]
    lines += [
        "## Fonts (`fonts/`)",
        "",
        "Unmodified woff2 files of the Fontsource packages installed in `frontend/node_modules`, with each family's",
        "licence text beside them (`fonts/<id>/LICENSE.txt`). The SIL Open Font License allows bundling and",
        "redistribution with the licence and copyright notice kept; the fonts may not be sold on their own.",
        "",
        "| Family | Package | Licence | Copyright | Vietnamese |",
        "|--------|---------|---------|-----------|------------|",
    ]
    for font in fonts:
        source = font["source"]
        lines.append(
            f"| {font['family']} | `{source['package']}@{source['version']}` | {source['license']} | {source['attribution']} | {'yes' if source['vietnamese'] else 'no'} |"
        )
    lines += [
        "",
        "## Size presets (`size-presets.json`)",
        "",
        f"A copy of `backend/data/size_presets.json` ({presets} sizes): Doory's own list of page and screen sizes, under the",
        "Attribution Assurance License like the code. Platform names in it are trademarks of their owners.",
        "",
        "## Not included",
        "",
        "Icon, emoji and illustration packs (Lucide, Tabler, Phosphor, Bootstrap Icons, Heroicons, Material Symbols, Noto",
        "Emoji, Fluent Emoji, Open Doodles, Open Peeps) are downloads of `manage.py sync_element_packs`; none of their",
        "files is in the repository, so none is here.",
        "",
    ]
    return "\n".join(lines)


# ---- main -------------------------------------------------------------------------------------------------


def folder_bytes(folder: Path) -> int:
    return sum(file.stat().st_size for file in folder.rglob("*") if file.is_file())


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--out", default=str(FRONTEND / "public" / "catalog"), help="output folder (default: public/catalog)")
    parser.add_argument("--node-modules", default=str(FRONTEND / "node_modules"), help="where the @fontsource packages are")
    args = parser.parse_args()
    out = Path(args.out).resolve()
    if out.name != "catalog":
        raise SystemExit("The output folder must be called `catalog` (it is deleted and written afresh).")
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)

    packs, items = build_elements(out)
    fonts = build_fonts(out, Path(args.node_modules))
    categories, templates, missing = build_templates(out, {font["family"] for font in fonts})
    tree = build_presets(out)
    presets = sum(count_presets(group) for group in tree["groups"])
    write_text(out / "LICENSES.md", licenses_text(packs, templates, fonts, presets, missing))
    write_json(
        out / "index.json",
        {
            "version": 1,
            "packs": len(packs),
            "elements": len(items),
            "templates": len(templates),
            "templateCategories": len(categories),
            "fonts": len(fonts),
            "sizePresets": presets,
        },
    )

    # The Golden templates, fonts and element packs (`templates-golden/`), listed before Doory's.
    golden = load_module("golden_catalogue", FRONTEND / "templates-golden" / "tools" / "integrate.py")
    summary = golden.add(out)

    print(f"Catalogue written to {out}")
    print(f"  with Golden: {summary}")
    print(f"  elements : {len(items)} in {len(packs)} packs")
    for pack in packs:
        print(f"    {pack['slug']:<22}{pack['kind']:<9}{pack['element_count']}")
    print(f"  templates: {len(templates)} in {len(categories)} categories, {sum(1 for t in templates if t['thumbnail_url'])} with a thumbnail")
    for slug, families in missing.items():
        print(f"    {slug}: fonts not in the catalogue: {', '.join(families)}")
    print(f"  fonts    : {len(fonts)}")
    for font in fonts:
        print(f"    {font['family']:<20}{font['category']:<13}{len(font['variants'])} faces, Vietnamese: {'yes' if font['source']['vietnamese'] else 'NO'}")
    print(f"  presets  : {presets} sizes in {len(tree['groups'])} groups")
    print(f"  total    : {folder_bytes(out) / 1024:.0f} KB in {sum(1 for f in out.rglob('*') if f.is_file())} files")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
