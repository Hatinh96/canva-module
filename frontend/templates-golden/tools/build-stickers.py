#!/usr/bin/env python3
"""Write `templates-golden/stickers/`: the original Golden sticker packs of the Designer.

    python -I build-stickers.py <folder of unpacked Fontsource packages> [--out <folder>]

Every sticker is drawn here from points and curves. Words are turned into outlines with fontTools from the .woff files
of OFL-1.1 Fontsource packages (Be Vietnam Pro, Anton, Paytone One, Lobster, Pacifico; only read as font data), so no SVG depends on an installed font. Output: one folder of SVG
files per pack, `packs.json` and `items.json` (rows shaped like the catalogue's `elements/` files). The same input
gives the same bytes. Python 3.10+, fontTools.
"""
from __future__ import annotations

import argparse
import json
import math
import random
import re
import shutil
import site
import sys
import unicodedata
from pathlib import Path

sys.path.append(site.getusersitepackages())  # `python -I` leaves out a per-user fontTools install; last on the path

from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent

# ---- colours ------------------------------------------------------------------------------------------------
W = "#ffffff"
INK = "#2b2d42"
RED = "#e63946"
DRED = "#b4232f"
ORANGE = "#f77f00"
YELLOW = "#ffca3a"
LYELLOW = "#ffe8a3"
GREEN = "#2a9d52"
DGREEN = "#1d6f3c"
LGREEN = "#8ac926"
TEAL = "#0fa3b1"
BLUE = "#1d78d6"
NAVY = "#1b3a6b"
SKY = "#a9def9"
PURPLE = "#7b4bc4"
PINK = "#ff5c8a"
LPINK = "#ffc2d1"
BROWN = "#8d5524"
DBROWN = "#5c3317"
TAN = "#e0a458"
CRUST = "#c76500"
CREAM = "#fff1d0"
GRAY = "#8d99ae"
LGRAY = "#e5e9f0"
GOLD = "#f4b400"
SKIN = "#f4c095"


# ---- geometry -----------------------------------------------------------------------------------------------
# A contour is a start point plus segments and a closed flag; a segment is (p,) for a line or (c1, c2, p) for a cubic.
class Contour:
    def __init__(self, start, segs=None, closed=True):
        self.start = (float(start[0]), float(start[1]))
        self.segs = list(segs or [])
        self.closed = closed

    def map(self, f):
        return Contour(f(self.start), [tuple(f(p) for p in s) for s in self.segs], self.closed)

    def points(self):
        out = [self.start]
        cur = self.start
        for s in self.segs:
            if len(s) == 1:
                out.append(s[0])
            else:
                for i in range(1, 9):
                    t = i / 8
                    u = 1 - t
                    out.append(tuple(u * u * u * cur[k] + 3 * u * u * t * s[0][k] + 3 * u * t * t * s[1][k] + t * t * t * s[2][k] for k in (0, 1)))
            cur = s[-1]
        return out

    def area(self):
        p = self.points()
        return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])) / 2

    def reversed(self):
        ends = [self.start] + [s[-1] for s in self.segs]
        segs = []
        for i in range(len(self.segs) - 1, -1, -1):
            s = self.segs[i]
            segs.append((ends[i],) if len(s) == 1 else (s[1], s[0], ends[i]))
        return Contour(ends[-1], segs, self.closed)

    def bbox(self):
        xs, ys = [self.start[0]], [self.start[1]]
        cur = self.start
        for s in self.segs:
            end = s[-1]
            xs.append(end[0])
            ys.append(end[1])
            if len(s) == 3:
                for k, bag in ((0, xs), (1, ys)):
                    p0, p1, p2, p3 = cur[k], s[0][k], s[1][k], end[k]
                    a = -p0 + 3 * p1 - 3 * p2 + p3
                    b = 2 * (p0 - 2 * p1 + p2)
                    c = p1 - p0
                    roots = []
                    if abs(a) < 1e-9:
                        if abs(b) > 1e-9:
                            roots = [-c / b]
                    else:
                        d = b * b - 4 * a * c
                        if d >= 0:
                            roots = [(-b + math.sqrt(d)) / (2 * a), (-b - math.sqrt(d)) / (2 * a)]
                    for t in roots:
                        if 0 < t < 1:
                            u = 1 - t
                            bag.append(u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3)
            cur = end
        return min(xs), min(ys), max(xs), max(ys)


class Shape:
    def __init__(self, contours, fill=None, stroke=None, sw=0.0, cap="round", die=True):
        self.contours = contours
        self.fill = fill
        self.stroke = stroke
        self.sw = sw
        self.cap = cap
        self.die = die

    def map(self, f, k=1.0):
        return Shape([c.map(f) for c in self.contours], self.fill, self.stroke, self.sw * k, self.cap, self.die)

    def bbox(self):
        boxes = [c.bbox() for c in self.contours]
        h = self.sw / 2 if self.stroke else 0
        return (min(b[0] for b in boxes) - h, min(b[1] for b in boxes) - h, max(b[2] for b in boxes) + h, max(b[3] for b in boxes) + h)


def flat(items):
    for it in items:
        if isinstance(it, Shape):
            yield it
        else:
            yield from flat(it)


def bbox_of(items):
    boxes = [s.bbox() for s in flat(items) if s.contours]
    return (min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes))


def move(items, dx=0.0, dy=0.0):
    return [s.map(lambda p: (p[0] + dx, p[1] + dy)) for s in flat(items)]


def rot(items, deg, cx=50.0, cy=50.0):
    a = math.radians(deg)
    c, s = math.cos(a), math.sin(a)
    return [sh.map(lambda p: (cx + (p[0] - cx) * c - (p[1] - cy) * s, cy + (p[0] - cx) * s + (p[1] - cy) * c)) for sh in flat(items)]


def scale(items, k, cx=50.0, cy=50.0, ky=None):
    ky = k if ky is None else ky
    return [sh.map(lambda p: (cx + (p[0] - cx) * k, cy + (p[1] - cy) * ky), math.sqrt(abs(k * ky))) for sh in flat(items)]


def mirror(items, x=50.0):
    return [sh.map(lambda p: (2 * x - p[0], p[1])) for sh in flat(items)]


def around(n, fn, cx=50.0, cy=50.0, start=0.0):
    """`n` copies of fn(i) rotated evenly about a centre."""
    return [rot(fn(i), start + i * 360 / n, cx, cy) for i in range(n)]


_TOKEN = re.compile(r"[MLHVCQZ]|-?\d*\.?\d+")


def parse(d):
    """Absolute M L H V C Q Z only."""
    t = _TOKEN.findall(d)
    i, cmd, cur, out, con = 0, "", (0.0, 0.0), [], None

    def num():
        nonlocal i
        i += 1
        return float(t[i - 1])

    def pt():
        x = num()
        return (x, num())

    while i < len(t):
        if t[i].isalpha():
            cmd = t[i]
            i += 1
            if cmd == "Z":
                con.closed = True
                cur = con.start
                continue
        if cmd == "M":
            cur = pt()
            con = Contour(cur, closed=False)
            out.append(con)
            cmd = "L"
            continue
        if cmd == "L":
            cur = pt()
            con.segs.append((cur,))
        elif cmd == "H":
            cur = (num(), cur[1])
            con.segs.append((cur,))
        elif cmd == "V":
            cur = (cur[0], num())
            con.segs.append((cur,))
        elif cmd == "C":
            a, b, c = pt(), pt(), pt()
            con.segs.append((a, b, c))
            cur = c
        elif cmd == "Q":
            q, p = pt(), pt()
            con.segs.append(((cur[0] + 2 / 3 * (q[0] - cur[0]), cur[1] + 2 / 3 * (q[1] - cur[1])), (p[0] + 2 / 3 * (q[0] - p[0]), p[1] + 2 / 3 * (q[1] - p[1])), p))
            cur = p
        else:
            raise SystemExit(f"Bad path: {d}")
    return out


def P(d, fill=None, stroke=None, sw=0.0, **kw):
    return Shape(parse(d), fill, stroke, sw, **kw)


def S(d, color, sw, **kw):
    return Shape(parse(d), None, color, sw, **kw)


def arc_segs(cx, cy, rx, ry, a0, a1):
    n = max(1, math.ceil(abs(a1 - a0) / 90 - 1e-9))
    step = math.radians((a1 - a0) / n)
    k = 4 / 3 * math.tan(step / 4)
    a = math.radians(a0)
    start = (cx + rx * math.cos(a), cy + ry * math.sin(a))
    segs = []
    for _ in range(n):
        b = a + step
        p0 = (cx + rx * math.cos(a), cy + ry * math.sin(a))
        p3 = (cx + rx * math.cos(b), cy + ry * math.sin(b))
        segs.append(((p0[0] - k * rx * math.sin(a), p0[1] + k * ry * math.cos(a)), (p3[0] + k * rx * math.sin(b), p3[1] - k * ry * math.cos(b)), p3))
        a = b
    return start, segs


def E(cx, cy, rx, ry=None, fill=None, stroke=None, sw=0.0, **kw):
    s, g = arc_segs(cx, cy, rx, rx if ry is None else ry, 0, 360)
    return Shape([Contour(s, g)], fill, stroke, sw, **kw)


def C(cx, cy, r, fill=None, stroke=None, sw=0.0, **kw):
    return E(cx, cy, r, r, fill, stroke, sw, **kw)


def A(cx, cy, r, a0, a1, color, sw, ry=None, **kw):
    """Stroked arc; angles in degrees, clockwise from the right."""
    s, g = arc_segs(cx, cy, r, r if ry is None else ry, a0, a1)
    return Shape([Contour(s, g, False)], None, color, sw, **kw)


def Wedge(cx, cy, r, a0, a1, fill, ry=None):
    """Filled chord segment of a circle or ellipse."""
    s, g = arc_segs(cx, cy, r, r if ry is None else ry, a0, a1)
    return Shape([Contour(s, g)], fill)


def Pie(cx, cy, r, a0, a1, fill):
    s, g = arc_segs(cx, cy, r, r, a0, a1)
    return Shape([Contour(s, g + [((cx, cy),)])], fill)


def Ring(cx, cy, r, r0, fill):
    s, g = arc_segs(cx, cy, r, r, 0, 360)
    s2, g2 = arc_segs(cx, cy, r0, r0, 360, 0)
    return Shape([Contour(s, g), Contour(s2, g2)], fill)


def R(x, y, w, h, r=0.0, fill=None, stroke=None, sw=0.0, **kw):
    r = min(r, w / 2, h / 2)
    if r <= 0:
        c = Contour((x, y), [((x + w, y),), ((x + w, y + h),), ((x, y + h),)])
    else:
        segs = []
        for (cx, cy, a) in ((x + w - r, y + r, -90), (x + w - r, y + h - r, 0), (x + r, y + h - r, 90), (x + r, y + r, 180)):
            s, g = arc_segs(cx, cy, r, r, a, a + 90)
            segs.append((s,))
            segs += g
        c = Contour((x + r, y), segs)
    return Shape([c], fill, stroke, sw, **kw)


def G(pts, fill=None, stroke=None, sw=0.0, **kw):
    return Shape([Contour(pts[0], [((float(x), float(y)),) for x, y in pts[1:]])], fill, stroke, sw, **kw)


def L(pts, color, sw, **kw):
    return Shape([Contour(pts[0], [((float(x), float(y)),) for x, y in pts[1:]], False)], None, color, sw, **kw)


def star_pts(cx, cy, n, r1, r2, a=-90.0):
    return [(cx + (r1 if i % 2 == 0 else r2) * math.cos(math.radians(a + i * 180 / n)), cy + (r1 if i % 2 == 0 else r2) * math.sin(math.radians(a + i * 180 / n))) for i in range(2 * n)]


def Star(cx, cy, r, fill, n=5, r2=None, a=-90.0):
    return G(star_pts(cx, cy, n, r, r * 0.46 if r2 is None else r2, a), fill)


def Spark(cx, cy, r, fill):
    k = r * 0.16
    return P(f"M{cx} {cy-r} Q{cx+k} {cy-k} {cx+r} {cy} Q{cx+k} {cy+k} {cx} {cy+r} Q{cx-k} {cy+k} {cx-r} {cy} Q{cx-k} {cy-k} {cx} {cy-r} Z", fill)


def Heart(cx, cy, w, fill):
    d = "M50 90 C20 68 0 52 0 28 C0 12 12 0 27 0 C37 0 46 6 50 15 C54 6 63 0 73 0 C88 0 100 12 100 28 C100 52 80 68 50 90 Z"
    return scale(move([P(d, fill)], cx - 50, cy - 45), w / 100, cx, cy)[0]


def Drop(cx, cy, r, fill):
    return P(f"M{cx} {cy-r*1.9} C{cx+r*.35} {cy-r*1.1} {cx+r} {cy-r*.6} {cx+r} {cy} C{cx+r} {cy+r*.55} {cx+r*.55} {cy+r} {cx} {cy+r} C{cx-r*.55} {cy+r} {cx-r} {cy+r*.55} {cx-r} {cy} C{cx-r} {cy-r*.6} {cx-r*.35} {cy-r*1.1} {cx} {cy-r*1.9} Z", fill)


def Leaf(x0, y0, x1, y1, width, fill, vein=None):
    mx, my, dx, dy = (x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0
    n = math.hypot(dx, dy) or 1
    px, py = -dy / n * width, dx / n * width
    out = [P(f"M{x0:.3f} {y0:.3f} Q{mx+px:.3f} {my+py:.3f} {x1:.3f} {y1:.3f} Q{mx-px:.3f} {my-py:.3f} {x0:.3f} {y0:.3f} Z", fill)]
    if vein:
        out.append(L([(x0, y0), (x0 + dx * .75, y0 + dy * .75)], vein, max(1.0, width * .09)))
    return out


def Cloud(cx, cy, w, fill):
    d = "M20 68 C6 68 0 58 0 50 C0 40 8 33 18 33 C18 20 29 10 42 10 C53 10 61 16 65 24 C68 22 71 21 74 21 C85 21 92 30 91 40 C97 42 100 48 100 54 C100 62 93 68 84 68 Z"
    return scale(move([P(d, fill)], cx - 50, cy - 39), w / 100, cx, cy)[0]


# ---- text ---------------------------------------------------------------------------------------------------
class _Pen(BasePen):
    def __init__(self, glyphs, k, ox):
        super().__init__(glyphs)
        self.k, self.ox, self.out, self.c = k, ox, [], None

    def p(self, pt):
        return (self.ox + pt[0] * self.k, -pt[1] * self.k)

    def _moveTo(self, pt):
        self.c = Contour(self.p(pt))
        self.out.append(self.c)

    def _lineTo(self, pt):
        self.c.segs.append((self.p(pt),))

    def _curveToOne(self, a, b, c):
        self.c.segs.append((self.p(a), self.p(b), self.p(c)))


class Face:
    def __init__(self, root: Path, family: str, weight: int):
        self.parts = []
        for subset in ("latin", "vietnamese", "latin-ext"):
            found = sorted(root.glob(f"fontsource-{family}-[0-9]*/package/files/{family}-{subset}-{weight}-normal.woff"))
            if not found:
                raise SystemExit(f"Missing font file: {family} {subset} {weight}")
            font = TTFont(str(found[0]), recalcTimestamp=False)
            self.parts.append((font, font.getBestCmap(), font.getGlyphSet()))

    def pick(self, ch):
        for font, cmap, glyphs in self.parts:
            if ord(ch) in cmap:
                return font, cmap[ord(ch)], glyphs
        raise SystemExit(f"No glyph for {ch!r}")


FACES: dict[str, Face] = {}
FACE_SPECS = {
    "bold": ("be-vietnam-pro", 900),
    "tall": ("anton", 400),
    "round": ("paytone-one", 400),
    "script": ("lobster", 400),
    "brush": ("pacifico", 400),
}


def glyph_run(s, face, size):
    x, contours = 0.0, []
    for ch in unicodedata.normalize("NFC", s):
        font, name, glyphs = FACES[face].pick(ch)
        k = size / font["head"].unitsPerEm
        pen = _Pen(glyphs, k, x)
        glyphs[name].draw(pen)
        contours += pen.out
        x += glyphs[name].width * k
    return contours


def text(s, cx, cy, w, h, color, face="bold", stroke=None, sw=0.0):
    """Words fitted into a w x h box centred on (cx, cy); the whole ink (accents too) stays inside."""
    sh = Shape(glyph_run(s, face, 100.0), color, die=False)
    x0, y0, x1, y1 = sh.bbox()
    k = min(w / (x1 - x0), h / (y1 - y0))
    sh = sh.map(lambda p: (cx + (p[0] - (x0 + x1) / 2) * k, cy + (p[1] - (y0 + y1) / 2) * k))
    if stroke:
        return [Shape(sh.contours, stroke, stroke, sw, die=False), sh]
    return [sh]


def lines(rows, cx, cy, gap=3.0):
    """Stacked lines: rows of (words, width, height, colour, face); centred as a block."""
    made = [text(s, cx, 0, w, h, color, face) for s, w, h, color, face in rows]
    heights = [bbox_of(m)[3] - bbox_of(m)[1] for m in made]
    y = cy - (sum(heights) + gap * (len(made) - 1)) / 2
    out = []
    for m, h in zip(made, heights):
        out += move(m, 0, y - bbox_of(m)[1])
        y += h + gap
    return out


# ---- output -------------------------------------------------------------------------------------------------
def fmt(v):
    s = f"{v:.1f}"
    if s.endswith(".0"):
        s = s[:-2]
    return "0" if s == "-0" else s


def path_d(contours):
    out = []
    for c in contours:
        out.append(f"M{fmt(c.start[0])} {fmt(c.start[1])}")
        for s in c.segs:
            out.append(("L" if len(s) == 1 else "C") + " ".join(f"{fmt(p[0])} {fmt(p[1])}" for p in s))
        if c.closed:
            out.append("Z")
    return "".join(out)


def element(contours, fill, stroke, sw, cap):
    a = f'<path d="{path_d(contours)}" fill="{fill or "none"}"'
    if stroke:
        a += f' stroke="{stroke}" stroke-width="{fmt(sw)}" stroke-linecap="{cap}" stroke-linejoin="round"'
    return a + "/>"


def render(items, title, border=True):
    """The SVG of one sticker: scaled to a 400 px longest side, with a white die-cut edge under the art."""
    shapes = list(flat(items))
    x0, y0, x1, y1 = bbox_of(shapes)
    b = max(x1 - x0, y1 - y0) * 0.028 if border else 1.0
    k = 399.0 / (max(x1 - x0, y1 - y0) + 2 * b)
    shapes = [s.map(lambda p: ((p[0] - x0 + b) * k, (p[1] - y0 + b) * k), k) for s in shapes]
    bw = b * k
    width, height = math.ceil((x1 - x0 + 2 * b) * k), math.ceil((y1 - y0 + 2 * b) * k)
    body = []
    if border:
        solid, strokes = [], {}
        for s in shapes:
            if not s.die:
                continue
            if s.fill:
                for c in s.contours:
                    c = Contour(c.start, c.segs, True)
                    solid.append(c if c.area() >= 0 else c.reversed())
            if s.stroke:
                strokes.setdefault(round(s.sw, 1), []).extend(s.contours)
        for sw, cs in sorted(strokes.items()):
            body.append(element(cs, None, W, sw + 2 * bw, "round"))
        if solid:
            body.append(element(solid, W, W, 2 * bw, "round"))
    body += [element(s.contours, s.fill, s.stroke, s.sw, s.cap) for s in shapes]
    name = title.replace("&", "&amp;").replace("<", "&lt;")
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" width="{width}" height="{height}"><title>{name}</title>{"".join(body)}</svg>\n', width, height


def slugify(name):
    s = unicodedata.normalize("NFKD", name.replace("đ", "d").replace("Đ", "D").replace("%", " phan tram ").replace("&", " va "))
    s = "".join(c for c in s if not unicodedata.combining(c)).lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("fonts", type=Path)
    ap.add_argument("--out", type=Path, default=ROOT / "stickers")
    args = ap.parse_args()
    for key, (family, weight) in FACE_SPECS.items():
        FACES[key] = Face(args.fonts, family, weight)
    if args.out.exists():
        shutil.rmtree(args.out)
    packs, items = [], []
    for pack_slug, pack_name, pack_tags, build in PACKS:
        ref = {"id": pack_slug, "slug": pack_slug, "name": pack_name}
        (args.out / pack_slug).mkdir(parents=True)
        seen, first = set(), None
        for name, tags, art, *opt in build():
            slug = slugify(name)
            if slug in seen:
                raise SystemExit(f"{pack_slug}: two stickers called {slug}")
            seen.add(slug)
            svg, width, height = render(art, name, **(opt[0] if opt else {}))
            (args.out / pack_slug / f"{slug}.svg").write_text(svg, encoding="utf-8", newline="\n")
            url = f"elements/{pack_slug}/{slug}.svg"
            first = first or url
            words = dict.fromkeys(t.strip().lower() for t in [*tags.split(","), name, *pack_tags.split(",")] if t.strip())
            colors = list(dict.fromkeys(re.findall(r'(?:fill|stroke)="(#[0-9a-f]{6})"', svg)))
            items.append({"id": f"{pack_slug}/{slug}", "name": name, "kind": "sticker", "style": "colour", "pack": ref,
                          "tags": list(words)[:20], "svg_url": url, "width": width, "height": height,
                          "colors": colors, "is_recolorable": bool(colors)})
        packs.append({**ref, "kind": "sticker", "thumbnail_url": first, "element_count": len(seen),
                      "license": "LicenseRef-Golden-CMS", "license_url": "", "attribution": "", "source_url": ""})
    for filename, value in (("packs.json", packs), ("items.json", items)):
        (args.out / filename).write_text(json.dumps(value, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
    sys.stdout.reconfigure(encoding="utf-8")
    print(f"{len(items)} stickers in {len(packs)} packs")
    for p in packs:
        print(f"  {p['slug']:<24}{p['element_count']:>4}  {p['name']}")


# ==== artwork ================================================================================================
PACKS = []


def pack(slug, name, tags):
    def wrap(fn):
        PACKS.append((slug, name, tags, fn))
        return fn

    return wrap


# ---- word badges --------------------------------------------------------------------------------------------
B = "bold"


def seal(fill, line_color):
    return [Star(50, 50, 50, fill, n=32, r2=46), C(50, 50, 40, None, line_color, 1.6), C(50, 50, 36.5, None, line_color, .7)]


def word(s, cx, cy, w, h, color, face=B):
    return text(s, cx, cy, w, h, color, face)


def pill(s, fill, color, w=190, h=56, rim=None):
    return [R(0, 0, w, h, h / 2, fill), R(4, 4, w - 8, h - 8, (h - 8) / 2, None, rim or color, 1.2), word(s, w / 2, h / 2, w - 34, h * .56, color)]


def ribbon(s, fill, dark, color, sub=None):
    out = [G([(0, 22), (30, 22), (30, 60), (0, 60), (12, 41)], dark), G([(170, 22), (200, 22), (188, 41), (200, 60), (170, 60)], dark),
           G([(18, 50), (30, 60), (30, 50)], INK), G([(182, 50), (170, 60), (170, 50)], INK), R(18, 6, 164, 44, 4, fill), word(s, 100, 28, 146, 32, color)]
    if sub:
        out += [R(48, 54, 104, 22, 11, YELLOW), word(sub, 100, 65, 90, 15, INK)]
    return out


def block(top, bottom, fill, accent, tc=W, bc=INK, angle=-6):
    out = [R(0, 0, 150, 56, 10, fill), R(14, 50, 122, 38, 8, accent), word(top, 75, 27, 130, 38, tc), word(bottom, 75, 69.5, 106, 26, bc)]
    return rot(out, angle, 75, 44)


def price_tag(top, bottom, fill, angle=-10):
    out = [G([(0, 40), (34, 0), (150, 0), (150, 80), (34, 80)], fill), C(30, 40, 8, W), C(30, 40, 4.5, INK), S("M28 40 C10 30 4 6 24 -4 C40 -12 48 2 40 12", INK, 2.2),
           lines([(top, 94, 24, W, B), (bottom, 94, 34, YELLOW, B)], 95, 40, 6)]
    return rot(out, angle, 75, 40)


def bubble(s, fill, color, face="round", w=160, h=70):
    return [P(f"M18 {h-12} L10 {h+22} L48 {h-4} Z", fill), R(0, 0, w, h, 24, fill), word(s, w / 2, h / 2, w - 28, h * .6, color, face)]


def round_badge(rows, fill, rim):
    return [C(50, 50, 50, fill), C(50, 50, 44, None, rim, 2), lines(rows, 50, 50, 5)]


def burst_badge(rows, fill, rim=None, n=18, depth=.85, angle=-8):
    out = [Star(50, 50, 52, fill, n=n, r2=52 * depth)]
    if rim:
        out.append(C(50, 50, 52 * depth - 3.5, None, rim, 1.4))
    return rot(out + [lines(rows, 50, 50, 4.5)], angle)


def stamp(top, bottom, color, angle=-9):
    out = [R(0, 0, 150, 76, 10, W), R(3, 3, 144, 70, 8, None, color, 4), R(10, 10, 130, 56, 4, None, color, 1.2),
           lines([(top, 116, 30, color, "tall"), (bottom, 100, 14, color, B)], 75, 38, 5)]
    return rot(out, angle, 75, 38)


def word_art(s, color, shadow, face="script", w=180, h=70):
    base = text(s, 0, 0, w, h, color, face)[0]
    x0, y0, x1, y1 = base.bbox()
    k = y1 - y0
    back = Shape(base.contours, shadow, shadow, k * .22)
    mid = Shape(base.contours, W, W, k * .12, die=False)
    return [move([back], k * .03, k * .05), mid, base]


def hanging_sign(top, bottom, fill, tw=60):
    return [S("M30 22 L75 0 L120 22", INK, 3), C(75, 0, 5, GRAY), R(0, 20, 150, 70, 12, fill), R(5, 25, 140, 60, 9, None, W, 1.6),
            lines([(top, tw, 17, YELLOW, B), (bottom, 120, 30, W, B)], 75, 55, 7)]


@pack("golden-nhan-chu", "Nhãn chữ khuyến mãi", "nhãn,chữ,khuyến mãi,badge,sticker chữ,quảng cáo")
def word_badges():
    return [
        ("Mới", "mới,new,sản phẩm mới", burst_badge([("MỚI", 66, 36, W, B)], RED, YELLOW)),
        ("Hot", "hot,nóng,nổi bật", [P("M52 0 C58 18 84 26 86 56 C88 82 72 100 50 100 C28 100 12 84 12 62 C12 46 20 34 28 28 C28 38 32 44 38 46 C34 28 40 10 52 0 Z", ORANGE),
                                     P("M52 38 C60 52 76 58 74 76 C73 90 62 98 50 98 C36 98 24 88 26 74 C28 62 36 56 38 52 C42 60 46 62 50 62 C46 54 48 46 52 38 Z", YELLOW),
                                     text("HOT", 50, 72, 62, 30, W, B, stroke=RED, sw=6)]),
        ("Giảm 50%", "giảm giá,50,sale,giam gia", burst_badge([("GIẢM", 46, 18, W, B), ("50%", 68, 30, YELLOW, B)], RED, W)),
        ("Giảm 30%", "giảm giá,30,sale", round_badge([("GIẢM", 46, 18, W, B), ("30%", 70, 30, YELLOW, B)], BLUE, W)),
        ("Giảm 20%", "giảm giá,20,sale", price_tag("GIẢM", "20%", GREEN)),
        ("Giảm 10%", "giảm giá,10,sale", block("GIẢM", "10%", PURPLE, YELLOW)),
        ("Giảm đến 70%", "giảm giá,70,sale", burst_badge([("GIẢM ĐẾN", 64, 14, YELLOW, B), ("70%", 68, 32, W, B)], PURPLE, None, 24, .88)),
        ("Sale", "sale,giảm giá,xả hàng", rot([G([(8, 8), (158, 0), (150, 70), (0, 76)], INK), G([(4, 2), (154, -6), (146, 62), (-4, 70)], RED), word("SALE", 75, 32, 118, 48, W, "tall")], -5, 75, 38)),
        ("Flash sale", "flash sale,chớp nhoáng,giảm sốc", [R(0, 6, 170, 80, 14, NAVY), lines([("FLASH", 96, 28, YELLOW, B), ("SALE", 108, 32, W, B)], 108, 46, 7),
                                                           P("M34 -4 L6 50 L22 50 L12 96 L48 36 L30 36 L46 -4 Z", YELLOW, ORANGE, 2.5)]),
        ("Mua 1 tặng 1", "mua một tặng một,quà,bogo", burst_badge([("MUA 1", 56, 18, W, B), ("TẶNG 1", 70, 24, YELLOW, B)], RED, None, 22, .89)),
        ("Mua 2 tặng 1", "mua hai tặng một,quà", block("MUA 2", "TẶNG 1", TEAL, YELLOW, W, INK, 5)),
        ("Miễn phí", "miễn phí,free,0 đồng", ribbon("MIỄN PHÍ", GREEN, DGREEN, W)),
        ("Miễn phí giao hàng", "freeship,giao hàng,ship,miễn phí vận chuyển", [R(0, 0, 190, 74, 16, TEAL), lines([("MIỄN PHÍ", 104, 28, W, B), ("GIAO HÀNG", 104, 24, YELLOW, B)], 126, 37, 6),
                                                                               R(18, 22, 34, 26, 3, W), P("M52 30 H62 L68 40 V48 H52 Z", YELLOW), C(29, 50, 7, INK, W, 2), C(58, 50, 7, INK, W, 2), L([(8, 26), (14, 26)], W, 3), L([(6, 36), (14, 36)], W, 3)]),
        ("Khai trương", "khai trương,mở cửa hàng,grand opening", ribbon("KHAI TRƯƠNG", RED, DRED, YELLOW, sub="ƯU ĐÃI LỚN")),
        ("Hết hàng", "hết hàng,sold out,cháy hàng", stamp("HẾT HÀNG", "SOLD OUT", RED)),
        ("Cảm ơn", "cảm ơn,thank you,tri ân", [word_art("Cảm ơn", RED, NAVY), Heart(100, -30, 24, PINK)]),
        ("Cảm ơn quý khách", "cảm ơn,quý khách,thank you", [R(0, 0, 170, 90, 20, CREAM), R(5, 5, 160, 80, 16, None, BROWN, 1.6),
                                                            lines([("Cảm ơn", 112, 40, DRED, "script"), ("QUÝ KHÁCH", 108, 15, BROWN, B)], 85, 46, 7), Heart(18, 22, 14, PINK), Heart(152, 66, 14, PINK)]),
        ("Wifi miễn phí", "wifi,wi-fi,internet,miễn phí", [R(0, 0, 100, 100, 20, BLUE), A(50, 45, 32, 227, 313, W, 7), A(50, 45, 20, 227, 313, W, 7), C(50, 39, 5, W),
                                                           lines([("WIFI", 64, 19, W, B), ("MIỄN PHÍ", 78, 17, YELLOW, B)], 50, 71, 6)]),
        ("Đặt ngay", "đặt ngay,đặt hàng,order", [R(0, 4, 160, 56, 28, DRED), R(0, 0, 160, 56, 28, RED), word("ĐẶT NGAY", 62, 28, 100, 34, W), C(134, 28, 18, W), L([(130, 19), (140, 28), (130, 37)], RED, 5)]),
        ("Mua ngay", "mua ngay,buy now", [R(0, 4, 160, 56, 14, CRUST), R(0, 0, 160, 56, 14, ORANGE), word("MUA NGAY", 66, 28, 108, 34, W),
                                          G([(132, 14), (132, 44), (139, 38), (144, 49), (151, 46), (146, 35), (155, 34)], W, INK, 2.5)]),
        ("Ưu đãi", "ưu đãi,khuyến mãi,deal", burst_badge([("ƯU ĐÃI", 66, 22, INK, B), ("HÔM NAY", 54, 13, RED, B)], YELLOW, ORANGE, 14, .84)),
        ("Quà tặng", "quà tặng,gift,tặng kèm", [R(8, 30, 84, 66, 6, PINK), R(2, 22, 96, 20, 5, RED), R(42, 22, 16, 74, 0, YELLOW),
                                                P("M50 22 C34 22 18 16 24 7 C32 -3 46 8 50 22 Z", YELLOW), P("M50 22 C66 22 82 16 76 7 C68 -3 54 8 50 22 Z", YELLOW),
                                                R(-6, 52, 112, 28, 6, W), word("QUÀ TẶNG", 50, 66, 98, 20, DRED)]),
        ("Bán chạy", "bán chạy,best seller,yêu thích", [G([(26, 66), (14, 112), (30, 104), (40, 116), (50, 74)], RED), G([(74, 66), (86, 112), (70, 104), (60, 116), (50, 74)], DRED),
                                                       seal(GOLD, W), Star(50, 26, 9, W), lines([("BÁN", 42, 17, INK, B), ("CHẠY", 56, 18, INK, B)], 50, 56, 5)]),
        ("Giá sốc", "giá sốc,giá rẻ", burst_badge([("GIÁ", 42, 21, W, B), ("SỐC!", 60, 25, YELLOW, B)], RED, None, 11, .76, -10)),
        ("Đồng giá", "đồng giá,một giá", round_badge([("ĐỒNG", 62, 22, W, B), ("GIÁ", 54, 26, YELLOW, B)], TEAL, W)),
        ("Hàng mới về", "hàng mới,new arrival,mới về", [P("M104 70 L136 106 L136 68 Z", BLUE), R(0, 0, 150, 86, 28, BLUE), lines([("HÀNG MỚI", 120, 26, W, B), ("VỀ!", 70, 30, YELLOW, B)], 75, 44, 8)]),
        ("Sắp mở bán", "sắp mở bán,coming soon,sắp ra mắt", pill("SẮP MỞ BÁN", PURPLE, W)),
        ("Chỉ hôm nay", "chỉ hôm nay,today only", [R(0, 12, 120, 96, 12, W, INK, 3), R(0, 12, 120, 28, 12, RED), R(0, 30, 120, 12, 0, RED), R(24, 0, 10, 24, 5, INK), R(86, 0, 10, 24, 5, INK),
                                                  lines([("CHỈ", 60, 19, INK, B), ("HÔM NAY", 102, 28, RED, B)], 60, 74, 9)]),
        ("Số lượng có hạn", "số lượng có hạn,limited,giới hạn", block("SỐ LƯỢNG", "CÓ HẠN", RED, YELLOW, W, INK, 6)),
        ("Combo tiết kiệm", "combo,tiết kiệm,set", block("COMBO", "TIẾT KIỆM", ORANGE, NAVY, W, W, -5)),
        ("Đang mở cửa", "mở cửa,open", hanging_sign("ĐANG", "MỞ CỬA", GREEN)),
        ("Đã đóng cửa", "đóng cửa,closed,nghỉ", hanging_sign("ĐÃ", "ĐÓNG CỬA", RED, 40)),
        ("Xin chào", "xin chào,hello,welcome", bubble("Xin chào!", YELLOW, INK, "brush")),
        ("Tuyển dụng", "tuyển dụng,tuyển nhân viên,việc làm", [R(0, 0, 170, 74, 14, NAVY), R(30, -16, 110, 28, 12, YELLOW), word("CẦN NGƯỜI", 85, -2, 92, 18, INK), word("TUYỂN DỤNG", 85, 43, 146, 36, W)]),
        ("Chính hãng", "chính hãng,100%,đảm bảo,uy tín", [seal(NAVY, GOLD), lines([("100%", 52, 17, GOLD, B), ("CHÍNH", 52, 13, W, B), ("HÃNG", 52, 13, W, B)], 50, 50, 4)]),
        ("Bảo hành", "bảo hành,cam kết,warranty", [P("M50 0 C64 9 80 13 94 13 C94 56 82 86 50 104 C18 86 6 56 6 13 C20 13 36 9 50 0 Z", GREEN),
                                                  S("M50 9 C61 16 73 19 85 20 C84 54 74 79 50 94 C26 79 16 54 15 20 C27 19 39 16 50 9 Z", W, 2),
                                                  L([(36, 30), (46, 40), (66, 21)], W, 7), lines([("BẢO", 38, 13, YELLOW, B), ("HÀNH", 44, 13, YELLOW, B)], 50, 62, 5)]),
        ("VIP", "vip,khách hàng thân thiết,cao cấp", [P("M12 26 L30 42 L50 8 L70 42 L88 26 L82 66 H18 Z", GOLD), C(12, 24, 6, GOLD), C(50, 7, 6, GOLD), C(88, 24, 6, GOLD), R(10, 66, 80, 34, 8, INK), word("VIP", 50, 83, 60, 23, GOLD)]),
        ("Đặt bàn", "đặt bàn,reservation,nhà hàng", pill("ĐẶT BÀN NGAY", DBROWN, CREAM, 210, 58, TAN)),
        ("Món mới", "món mới,thực đơn,menu", burst_badge([("MÓN", 54, 22, W, B), ("MỚI", 58, 25, YELLOW, B)], GREEN, W, 20, .87, 8)),
        ("Xả kho", "xả kho,thanh lý,giảm sâu", rot([R(0, 0, 150, 66, 4, YELLOW), G([(0, 0), (22, 0), (8, 14), (0, 14)], INK), G([(150, 66), (128, 66), (142, 52), (150, 52)], INK), word("XẢ KHO", 75, 33, 122, 46, RED, "tall")], -6, 75, 33)),
        ("Giờ vàng", "giờ vàng,happy hour", [R(40, 20, 140, 50, 10, RED), word("GIỜ VÀNG", 128, 45, 90, 30, YELLOW), C(40, 45, 40, GOLD), C(40, 45, 31, W), L([(40, 25), (40, 45), (54, 53)], INK, 5)]),
        ("Quét mã", "quét mã,qr,thanh toán", [R(0, 0, 100, 118, 16, PURPLE), [S(d, W, 6) for d in ("M18 34 V20 H32", "M68 20 H82 V34", "M82 64 V78 H68", "M32 78 H18 V64")],
                                             [R(x, y, 11, 11, 2, W) for x, y in ((31, 33), (58, 33), (31, 55), (45, 44), (58, 57))], word("QUÉT MÃ", 50, 99, 76, 18, YELLOW)]),
        ("Tích điểm đổi quà", "tích điểm,đổi quà,thành viên", [R(0, 0, 175, 78, 18, PINK), C(34, 39, 24, W), Star(34, 40, 17, GOLD), lines([("TÍCH ĐIỂM", 98, 24, W, B), ("ĐỔI QUÀ", 98, 24, YELLOW, B)], 117, 39, 8)]),
    ]


# ---- food and drink -----------------------------------------------------------------------------------------
def steam(x, y, h=18, color=GRAY):
    return S(f"M{x} {y} C{x-7} {y-h*.33} {x+7} {y-h*.66} {x} {y-h}", color, 3.6)


def face_dots(cx, cy, gap=9, color=INK):
    return [C(cx - gap, cy, 2.6, color), C(cx + gap, cy, 2.6, color), A(cx, cy + 3, 5, 20, 160, color, 2.2)]


def bowl(color, band, soup):
    return [P("M4 46 H96 C94 74 74 88 66 90 V96 H34 V90 C26 88 6 74 4 46 Z", color), E(50, 46, 46, 13, W), E(50, 47, 41, 10, soup), S("M12 62 C34 74 66 74 88 62", band, 4)]


def chopsticks(color=BROWN):
    return [L([(58, 44), (94, 2)], color, 3.6), L([(66, 46), (102, 10)], color, 3.6)]


@pack("golden-am-thuc", "Ẩm thực & đồ uống", "ẩm thực,đồ ăn,đồ uống,quán ăn,food,drink")
def food():
    return [
        ("Cà phê mang đi", "cà phê,coffee,ly giấy,take away", [P("M20 30 H80 L72 96 Q71 100 66 100 H34 Q29 100 28 96 Z", CREAM), P("M23 50 H77 L73.5 80 H26.5 Z", BROWN),
                                                              R(15, 21, 70, 11, 5, INK), R(23, 12, 54, 12, 5, INK), C(50, 65, 10, CREAM), E(50, 65, 4, 7, DBROWN), S("M50 59 Q46 65 50 71", CREAM, 1.4)]),
        ("Tách cà phê nóng", "cà phê,coffee,nóng,tách", [steam(34, 34), steam(50, 32, 24), steam(66, 34), E(48, 94, 46, 8, LGRAY), A(76, 60, 15, -80, 100, TEAL, 8),
                                                        P("M16 40 H80 V62 C80 82 66 92 48 92 C30 92 16 82 16 62 Z", TEAL), E(48, 41, 32, 6, W), E(48, 42, 27, 4, BROWN), Heart(48, 66, 22, W)]),
        ("Cà phê phin", "cà phê phin,cà phê sữa đá,việt nam", [R(34, 4, 32, 9, 4, GRAY), R(24, 12, 52, 26, 4, LGRAY, GRAY, 3), R(12, 38, 76, 8, 4, GRAY), Drop(50, 58, 4, BROWN),
                                                              P("M26 50 H74 L68 104 H32 Z", SKY), P("M28.4 70 H71.6 L68 104 H32 Z", BROWN), P("M31 92 H69 L68 104 H32 Z", CREAM)]),
        ("Trà sữa trân châu", "trà sữa,trân châu,milk tea,bubble tea", [L([(58, 26), (68, -4)], PINK, 8), P("M18 26 H82 L72 108 H28 Z", SKY), P("M22 42 H78 L72 108 H28 Z", TAN),
                                                                       Wedge(50, 27, 34, 180, 360, W, 11), R(14, 24, 72, 8, 4, PINK),
                                                                       [C(x, y, 5.6, DBROWN) for x, y in ((36, 98), (50, 100), (64, 98), (42, 88), (57, 87), (33, 84), (68, 83))], face_dots(50, 60)]),
        ("Nước cam", "nước cam,nước ép,orange juice", [L([(52, 40), (36, -2)], GREEN, 6), P("M22 22 H78 L70 100 H30 Z", LGRAY), P("M25 36 H75 L69 97 H31 Z", ORANGE),
                                                      C(78, 26, 20, ORANGE), C(78, 26, 15, LYELLOW), around(8, lambda i: [Pie(78, 26, 12.4, -16, 16, YELLOW)], 78, 26),
                                                      R(38, 56, 14, 14, 3, YELLOW), R(48, 74, 13, 13, 3, YELLOW)]),
        ("Sinh tố dâu", "sinh tố,smoothie,dâu", [L([(60, 32), (74, 0)], PURPLE, 7), P("M26 36 H74 L64 92 H36 Z", PINK), C(36, 34, 13, LPINK), C(52, 28, 16, LPINK), C(66, 35, 12, LPINK),
                                                R(26, 34, 48, 8, 4, W), R(46, 90, 8, 14, 0, LGRAY), E(50, 105, 22, 5, LGRAY), P("M30 14 C40 10 48 18 44 26 L36 34 L26 26 C20 20 22 14 30 14 Z", RED),
                                                Leaf(34, 15, 30, 4, 7, GREEN), Leaf(34, 15, 46, 10, 7, GREEN)]),
        ("Ly bia", "bia,beer,nhậu", [A(76, 62, 18, -90, 90, GOLD, 9), R(20, 28, 56, 74, 8, LYELLOW), R(26, 38, 44, 58, 5, GOLD), [L([(x, 46), (x, 90)], YELLOW, 5) for x in (36, 48, 60)],
                                     C(26, 28, 12, W), C(42, 20, 15, W), C(60, 23, 13, W), C(71, 31, 10, W), R(20, 26, 56, 14, 7, W), R(22, 36, 9, 22, 4.5, W)]),
        ("Chai nước suối", "nước suối,nước lọc,chai,water", [R(38, 0, 24, 12, 3, BLUE), P("M40 12 H60 C60 20 72 24 72 36 V96 Q72 106 62 106 H38 Q28 106 28 96 V36 C28 24 40 20 40 12 Z", SKY),
                                                            R(28, 48, 44, 32, 0, BLUE), Drop(50, 69, 8, W), L([(36, 90), (36, 98)], W, 4), L([(36, 32), (36, 40)], W, 4)]),
        ("Bát phở bò", "phở,phở bò,bún,món việt", [steam(30, 30), steam(48, 26, 22), chopsticks(), bowl(BLUE, W, TAN), S("M20 46 C28 40 34 52 42 45 C48 40 54 52 62 46", CREAM, 3.2),
                                                  E(34, 45, 10, 5, BROWN), E(56, 49, 10, 4.6, DBROWN), Leaf(66, 44, 80, 40, 8, GREEN), Leaf(68, 49, 78, 52, 6, GREEN), C(46, 51, 2.6, RED), C(24, 50, 2.2, LGREEN), C(72, 50, 2.2, LGREEN)]),
        ("Tô mì cay", "mì,mì cay,ramen,mì tôm", [chopsticks(INK), bowl(RED, YELLOW, ORANGE), [S(f"M{x} 46 C{x+6} 42 {x-6} 38 {x} 34", LYELLOW, 3) for x in (62, 70, 78)],
                                                E(30, 45, 12, 7, W), C(30, 45, 4.4, GOLD), R(44, 34, 13, 17, 2, DGREEN), C(68, 49, 5, W), A(68, 49, 2.4, 0, 300, PINK, 1.6)]),
        ("Chén cơm", "cơm,cơm trắng,bữa cơm", [Wedge(50, 48, 40, 180, 360, W, 32), P("M8 46 H92 C90 72 72 86 66 88 V94 H34 V88 C28 86 10 72 8 46 Z", TEAL),
                                              [E(x, y, 3.4, 1.8, LGRAY) for x, y in ((30, 36), (44, 26), (58, 30), (68, 40), (46, 40), (36, 28), (56, 20))], S("M18 56 C36 62 64 62 82 56", W, 3.4), face_dots(50, 69, 10)]),
        ("Bánh mì thịt", "bánh mì,bánh mì việt nam,sandwich", rot([P("M2 56 C2 36 24 30 52 30 C80 30 104 38 104 56 Z", TAN), P("M4 56 H102 C100 70 80 76 52 76 C26 76 6 70 4 56 Z", CRUST),
                                                                  S("M10 55 C16 46 22 62 30 52 C36 45 44 62 52 53 C60 45 66 62 74 52 C82 45 88 60 96 54", LGREEN, 6.5), E(30, 55, 9, 4, PINK), E(54, 57, 9, 4, BROWN), E(77, 55, 8, 4, PINK),
                                                                  L([(40, 56), (50, 52)], ORANGE, 3.4), L([(64, 52), (72, 58)], ORANGE, 3.4), C(18, 56, 3, RED), C(89, 56, 3, RED), [S(f"M{x} 38 L{x+10} 44", CREAM, 4) for x in (24, 44, 64)]], -14, 52, 54)),
        ("Pizza", "pizza,bánh pizza,đồ ăn nhanh", [P("M6 16 Q50 -6 94 16 L50 104 Z", YELLOW), P("M6 16 Q50 -6 94 16 L88 28 Q50 8 12 28 Z", TAN), C(40, 34, 7, RED), C(62, 40, 7, RED), C(48, 56, 6.4, RED),
                                                  Leaf(52, 26, 66, 30, 6, GREEN), Leaf(32, 46, 42, 54, 6, GREEN), Drop(58, 70, 4, GOLD)]),
        ("Bánh burger", "burger,hamburger,đồ ăn nhanh", [P("M8 42 C8 18 28 6 50 6 C72 6 92 18 92 42 Z", TAN), [E(x, y, 2.6, 1.6, CREAM) for x, y in ((34, 20), (50, 14), (66, 21), (42, 30), (60, 30), (24, 32), (77, 33))],
                                                        P("M6 44 H94 L90 54 L78 48 L66 58 L54 48 L40 58 L28 48 L16 56 Z", LGREEN), R(8, 52, 84, 8, 4, RED), P("M8 60 H92 L70 66 L64 74 L56 64 H12 Z", YELLOW), R(8, 66, 84, 14, 7, DBROWN),
                                                        P("M10 82 H90 C90 94 82 98 72 98 H28 C18 98 10 94 10 82 Z", TAN)]),
        ("Khoai tây chiên", "khoai tây chiên,french fries,ăn vặt", [[R(x, y, 9, 60, 3, c) for x, y, c in ((24, 12, YELLOW), (34, 2, GOLD), (44, 10, YELLOW), (54, 0, YELLOW), (64, 8, GOLD), (70, 18, YELLOW), (30, 20, GOLD))],
                                                                   P("M16 40 C30 54 70 54 84 40 L76 100 H24 Z", RED), C(50, 74, 14, W), Heart(50, 75, 16, YELLOW)]),
        ("Gà rán", "gà rán,đùi gà,fried chicken", rot([R(44, 60, 12, 32, 6, CREAM), C(43, 92, 8, CREAM), C(57, 92, 8, CREAM), P("M50 4 C74 4 86 22 84 40 C82 58 66 72 56 76 H44 C34 72 18 58 16 40 C14 22 26 4 50 4 Z", ORANGE),
                                                      A(46, 36, 20, 190, 260, YELLOW, 5), [C(x, y, 2.8, CRUST) for x, y in ((60, 28), (66, 46), (44, 52), (32, 40), (52, 64), (40, 20))]], 38)),
        ("Kem ốc quế", "kem,kem ốc quế,ice cream", [P("M26 52 H74 L50 112 Z", TAN), L([(31, 60), (58, 92)], BROWN, 2), L([(44, 56), (64, 76)], BROWN, 2), L([(69, 60), (42, 92)], BROWN, 2), L([(56, 56), (36, 76)], BROWN, 2),
                                                   C(36, 46, 17, PINK), C(64, 46, 17, CREAM), C(50, 28, 20, SKY), R(24, 48, 52, 10, 5, TAN), C(52, 7, 6.4, RED), S("M52 2 Q58 -6 66 -6", DGREEN, 2.4), face_dots(50, 28, 7)]),
        ("Kem que", "kem que,kem cây,popsicle", rot([R(43, 74, 14, 34, 7, TAN), P("M22 34 C22 12 34 2 50 2 C66 2 78 12 78 34 V76 Q78 84 70 84 H30 Q22 84 22 76 Z", PINK),
                                                    P("M22 34 C22 12 34 2 50 2 C66 2 78 12 78 34 V38 Q72 48 66 38 Q60 32 54 40 Q47 50 40 38 Q32 32 28 42 Q22 46 22 36 Z", DBROWN),
                                                    L([(36, 20), (40, 18)], YELLOW, 3), L([(58, 16), (62, 20)], W, 3), L([(50, 28), (54, 25)], PINK, 3), face_dots(50, 62)], 12)),
        ("Bánh sinh nhật", "bánh kem,sinh nhật,cake", [R(47, 8, 6, 22, 2, BLUE), Drop(50, 7, 5, ORANGE), R(24, 28, 52, 30, 7, PINK), R(10, 52, 80, 40, 8, LPINK),
                                                      P("M24 36 Q24 28 31 28 H69 Q76 28 76 36 V38 Q70 48 65 38 Q59 33 54 40 Q48 48 42 38 Q36 34 31 42 Q24 46 24 36 Z", W),
                                                      P("M10 60 Q10 52 18 52 H82 Q90 52 90 60 V64 Q83 74 76 64 Q69 58 63 66 Q56 76 49 64 Q42 58 36 66 Q28 76 22 64 Q16 58 10 66 Z", W), R(10, 78, 80, 6, 0, RED), E(50, 94, 50, 6, SKY)]),
        ("Bánh donut", "donut,bánh vòng,đồ ngọt", [Ring(50, 50, 48, 15, TAN), Ring(50, 48, 40, 17, PINK),
                                                  [L([(x, y), (x + dx, y + dy)], c, 3.4) for x, y, dx, dy, c in ((30, 24, 5, 3, W), (52, 14, 6, 0, YELLOW), (70, 28, 3, 5, BLUE), (78, 52, -3, 5, W), (62, 74, 5, -3, YELLOW), (36, 74, 5, 3, BLUE), (18, 52, 2, -6, YELLOW), (26, 40, 6, -1, W))]]),
        ("Cupcake", "cupcake,bánh ngọt", [P("M20 58 H80 L72 98 H28 Z", TEAL), [L([(x, 62), (50 + (x - 50) * .8, 95)], W, 2.6) for x in (34, 45, 55, 66)],
                                         E(50, 56, 38, 14, CREAM), E(50, 42, 30, 14, LPINK), E(50, 29, 20, 12, CREAM), Drop(50, 20, 8, CREAM), C(50, 8, 7.5, RED), C(34, 56, 2.4, PINK), C(66, 56, 2.4, BLUE), C(46, 30, 2.4, GOLD), C(58, 44, 2.4, GREEN)]),
        ("Sushi", "sushi,cơm cuộn,món nhật", [R(4, 40, 44, 44, 14, INK), E(26, 42, 22, 12, INK), E(26, 42, 17, 9, W), E(26, 42, 8, 4.4, ORANGE), C(30, 41, 3, LGREEN),
                                             R(52, 58, 46, 26, 12, W, LGRAY, 2), P("M50 62 C54 44 70 40 84 44 C96 48 104 56 98 66 C84 56 66 56 50 62 Z", ORANGE), S("M62 50 L68 57 M74 48 L80 56 M86 50 L90 57", LPINK, 2.6), E(50, 90, 50, 6, BROWN)]),
        ("Miếng dưa hấu", "dưa hấu,trái cây,giải khát", [Wedge(50, 30, 52, 0, 180, GREEN), Wedge(50, 30, 45, 0, 180, W), Wedge(50, 30, 40, 0, 180, RED), [Drop(x, y, 2.6, INK) for x, y in ((32, 44), (50, 42), (68, 44), (40, 58), (60, 58))]]),
        ("Ấm trà", "trà,ấm trà,trà đạo", [steam(94, 28, 18), P("M70 54 C84 54 82 32 96 30 L100 38 C92 42 92 66 76 76 Z", TEAL), A(24, 62, 17, 90, 270, TEAL, 8), E(50, 66, 34, 28, TEAL), E(50, 40, 22, 6, DGREEN), C(50, 31, 6, DGREEN),
                                         R(34, 90, 32, 8, 3, DGREEN), C(50, 68, 14, W), around(5, lambda i: [E(50, 61, 4, 6.4, PINK)], 50, 68), C(50, 68, 3.4, YELLOW)]),
        ("Nồi lẩu", "lẩu,hotpot,nướng lẩu", [steam(30, 34), steam(50, 28, 24), steam(70, 34), R(0, 52, 14, 10, 5, GRAY), R(86, 52, 14, 10, 5, GRAY), P("M10 46 H90 V66 C90 82 76 90 60 90 H40 C24 90 10 82 10 66 Z", RED),
                                            E(50, 46, 40, 11, GRAY), E(50, 47, 35, 8, ORANGE), C(32, 45, 5.6, W), C(46, 49, 5, PINK), Leaf(54, 46, 70, 42, 9, GREEN), R(64, 46, 9, 7, 2, CREAM), R(24, 90, 52, 9, 3, INK), Drop(50, 74, 7, YELLOW)]),
    ]


# ---- shopping -----------------------------------------------------------------------------------------------
def percent(cx, cy, s, color):
    return [C(cx - s * .55, cy - s * .55, s * .32, None, color, s * .24), C(cx + s * .55, cy + s * .55, s * .32, None, color, s * .24), L([(cx + s * .65, cy - s * .8), (cx - s * .65, cy + s * .8)], color, s * .26)]


def coin(cx, cy, r):
    return [C(cx, cy, r, GOLD), C(cx, cy, r * .72, YELLOW), Star(cx, cy, r * .46, GOLD)]


def gift(box, band, lid=None):
    return [R(12, 40, 76, 56, 5, box), R(6, 28, 88, 18, 5, lid or box), R(12, 46, 76, 3, 0, INK), R(43, 28, 14, 68, 0, band),
            P("M50 28 C30 30 14 22 22 11 C32 0 48 12 50 28 Z", band), P("M50 28 C70 30 86 22 78 11 C68 0 52 12 50 28 Z", band), R(43, 20, 14, 11, 4, band)]


@pack("golden-mua-sam", "Mua sắm & bán lẻ", "mua sắm,bán hàng,cửa hàng,shopping,siêu thị")
def shopping():
    return [
        ("Túi mua sắm", "túi,túi giấy,bag", [A(50, 34, 20, 180, 360, DRED, 7), P("M18 32 H82 L90 100 H10 Z", PINK), P("M18 32 H82 L84 46 H16 Z", RED), Heart(50, 72, 34, W)]),
        ("Giỏ hàng", "giỏ hàng,basket", [A(50, 44, 30, 180, 360, DBROWN, 7), C(32, 40, 13, RED), Leaf(50, 44, 58, 10, 22, GREEN), R(62, 26, 14, 24, 4, ORANGE), P("M8 44 H92 L80 94 H20 Z", TAN), R(4, 40, 92, 12, 6, BROWN),
                                        [L([(x, 58), (50 + (x - 50) * .84, 88)], BROWN, 4) for x in (28, 42, 58, 72)]]),
        ("Xe đẩy hàng", "xe đẩy,giỏ hàng,cart", [R(46, 4, 20, 26, 3, YELLOW), R(68, 10, 16, 20, 3, PINK), S("M2 12 H18 L32 70 H84", INK, 6), P("M22 24 H98 L86 60 H31 Z", BLUE), [L([(x, 30), (x - 2, 54)], W, 3.6) for x in (46, 60, 74)],
                                                C(40, 86, 9, INK), C(40, 86, 3.6, LGRAY), C(78, 86, 9, INK), C(78, 86, 3.6, LGRAY)]),
        ("Hộp quà đỏ", "hộp quà,quà tặng,gift", gift(RED, YELLOW)),
        ("Thẻ giá phần trăm", "thẻ giá,giảm giá,phần trăm,tag", rot([G([(50, 2), (82, 28), (82, 98), (18, 98), (18, 28)], RED), C(50, 22, 7, W), S("M50 20 C44 6 56 -6 66 0", INK, 2.6), percent(50, 64, 18, W)], 14)),
        ("Ví tiền", "ví,tiền,wallet", [R(16, 14, 56, 34, 3, GREEN), C(44, 24, 7, LGREEN), R(8, 28, 84, 64, 10, BROWN), R(8, 28, 84, 12, 6, DBROWN), R(60, 48, 40, 26, 8, TAN), C(72, 61, 5, GOLD)]),
        ("Tiền mặt", "tiền,tiền mặt,cash,thanh toán", [rot([R(10, 24, 84, 44, 5, DGREEN)], -12), R(6, 40, 88, 50, 5, GREEN), R(12, 46, 76, 38, 3, None, LGREEN, 2.6), C(50, 65, 14, LGREEN), C(50, 65, 7, GREEN), C(21, 55, 3.4, LGREEN), C(79, 75, 3.4, LGREEN)]),
        ("Đồng xu", "đồng xu,tiền xu,tích điểm", [coin(30, 66, 28), coin(66, 34, 32), coin(76, 76, 22)]),
        ("Thẻ thanh toán", "thẻ,thanh toán,quẹt thẻ,card", rot([R(0, 20, 104, 66, 9, NAVY), R(0, 32, 104, 12, 0, INK), R(10, 52, 20, 15, 3, GOLD), L([(10, 76), (54, 76)], LGRAY, 4), C(78, 68, 9, RED), C(90, 68, 9, YELLOW)], -8)),
        ("Máy tính tiền", "thu ngân,máy tính tiền,quầy", [R(68, 24, 8, 14, 0, GRAY), R(54, 4, 36, 22, 3, INK), R(58, 8, 28, 14, 2, LGREEN), R(20, 14, 22, 30, 2, W, GRAY, 2), L([(25, 22), (37, 22)], GRAY, 2.4), L([(25, 29), (37, 29)], GRAY, 2.4),
                                                         P("M12 38 H88 L94 74 H6 Z", TEAL), R(4, 74, 92, 22, 4, NAVY), R(38, 82, 24, 5, 2.5, LGRAY), [R(20 + 13 * i, 46 + 12 * j, 9, 8, 2, W) for i in range(5) for j in range(2)]]),
        ("Cửa hàng", "cửa hàng,tiệm,shop,store", [R(10, 34, 80, 62, 0, CREAM), R(18, 56, 28, 40, 2, TEAL), C(39, 77, 2.6, YELLOW), R(54, 58, 28, 22, 2, SKY), L([(68, 58), (68, 80)], W, 2.6), R(4, 92, 92, 8, 3, GRAY), R(12, 8, 76, 10, 3, DRED),
                                                 [G([(12 + 76 * i / 6, 16), (12 + 76 * (i + 1) / 6, 16), (2 + 16 * (i + 1), 36), (2 + 16 * i, 36)], RED if i % 2 == 0 else W) for i in range(6)],
                                                 [Wedge(10 + 16 * i, 36, 8, 0, 180, RED if i % 2 == 0 else W, 10) for i in range(6)]]),
        ("Xe giao hàng", "giao hàng,ship,xe tải,vận chuyển", [R(18, 18, 60, 52, 6, TEAL), P("M78 34 H94 Q99 34 101 39 L110 54 V70 H78 Z", ORANGE), P("M84 40 H94 L101 53 H84 Z", SKY), R(18, 68, 92, 8, 3, INK), C(38, 78, 11, INK), C(38, 78, 4.6, LGRAY), C(92, 78, 11, INK), C(92, 78, 4.6, LGRAY),
                                                              R(36, 30, 24, 24, 3, YELLOW), L([(48, 30), (48, 40)], BROWN, 4), L([(0, 30), (12, 30)], GRAY, 4), L([(4, 44), (12, 44)], GRAY, 4), L([(0, 58), (12, 58)], GRAY, 4)]),
        ("Thùng hàng", "thùng hàng,kiện hàng,carton", [G([(50, 8), (96, 28), (50, 48), (4, 28)], GOLD), G([(4, 28), (50, 48), (50, 100), (4, 80)], TAN), G([(96, 28), (50, 48), (50, 100), (96, 80)], CRUST), G([(27, 18), (73, 38), (73, 54), (65, 56), (65, 42), (19, 22)], CREAM), L([(14, 66), (30, 73)], BROWN, 3), L([(14, 74), (24, 78)], BROWN, 3)]),
        ("Phiếu giảm giá", "voucher,phiếu,mã giảm giá,coupon", rot([P("M0 22 H116 V42 C106 42 106 58 116 58 V78 H0 V58 C10 58 10 42 0 42 Z", YELLOW), L([(80, 28), (80, 72)], INK, 2.4), percent(97, 50, 9, RED), lines([("PHIẾU", 44, 15, INK, B), ("GIẢM GIÁ", 60, 20, RED, B)], 45, 50, 7)], -8)),
        ("Loa khuyến mãi", "loa,thông báo,khuyến mãi,megaphone", rot([R(24, 58, 14, 30, 5, INK), P("M20 36 L72 10 V80 L20 58 Z", ORANGE), R(8, 36, 20, 22, 6, RED), E(72, 45, 9, 36, YELLOW), E(72, 45, 4, 14, ORANGE), L([(88, 28), (100, 20)], RED, 5), L([(90, 46), (104, 46)], RED, 5), L([(88, 62), (100, 70)], RED, 5)], -8)),
        ("Đồng hồ giảm giá", "đồng hồ,giờ vàng,đếm ngược", [R(44, 0, 12, 14, 3, INK), L([(20, 20), (13, 13)], INK, 7), C(50, 56, 46, RED), C(50, 56, 35, W), L([(50, 34), (50, 56), (66, 66)], INK, 5), C(50, 56, 4.6, RED), [C(50 + 28 * math.cos(a * math.pi / 2), 56 + 28 * math.sin(a * math.pi / 2), 2.4, GRAY) for a in range(4)]]),
        ("Móc treo quần áo", "móc áo,thời trang,quần áo", [S("M50 40 V34 C50 30 62 28 62 20 C62 6 38 6 38 20", GRAY, 5), S("M50 40 L96 70 Q102 80 92 80 H8 Q-2 80 4 70 Z", BROWN, 8)]),
        ("Áo thun", "áo,áo thun,thời trang,tshirt", [P("M32 8 L8 20 L0 44 L18 52 L24 42 V96 H76 V42 L82 52 L100 44 L92 20 L68 8 C64 20 36 20 32 8 Z", BLUE), A(50, 8, 18, 20, 160, W, 4.6), Star(50, 56, 17, YELLOW)]),
        ("Giày thể thao", "giày,sneaker,thể thao", [P("M4 70 V36 Q16 30 26 40 Q36 46 44 32 L60 44 Q72 54 92 56 Q108 60 108 74 H4 Z", RED), R(4, 70, 104, 14, 7, W, GRAY, 2.4), P("M74 56 Q84 58 92 56 Q104 60 107 69 H74 Z", LGRAY),
                                                   L([(42, 40), (52, 36)], W, 4), L([(50, 46), (60, 42)], W, 4), L([(58, 52), (68, 48)], W, 4), S("M12 62 C34 62 40 66 62 60", YELLOW, 5)]),
        ("Túi xách", "túi xách,phụ kiện,thời trang", [A(50, 40, 24, 180, 360, DBROWN, 7), P("M14 40 H86 L96 90 Q96 96 90 96 H10 Q4 96 4 90 Z", ORANGE), P("M14 40 H86 L89 56 Q50 74 11 56 Z", CRUST), R(42, 58, 16, 14, 4, GOLD)]),
        ("Nhẫn kim cương", "nhẫn,trang sức,kim cương", [C(50, 66, 30, None, GOLD, 10), G([(32, 18), (40, 6), (60, 6), (68, 18), (50, 40)], SKY), G([(32, 18), (68, 18), (50, 40)], BLUE), G([(42, 18), (50, 6), (58, 18), (50, 40)], TEAL), Spark(82, 14, 10, YELLOW), Spark(18, 28, 7, YELLOW)]),
    ]


# ---- holidays -----------------------------------------------------------------------------------------------
def blossom(cx, cy, r, petal, centre=ORANGE, notch=False):
    def one_petal(i):
        if notch:
            return [P(f"M{cx} {cy} C{cx-r*.75} {cy-r*.35} {cx-r*.55} {cy-r*1.12} {cx} {cy-r*.86} C{cx+r*.55} {cy-r*1.12} {cx+r*.75} {cy-r*.35} {cx} {cy} Z", petal)]
        return [E(cx, cy - r * .55, r * .4, r * .5, petal)]

    return [around(5, one_petal, cx, cy), around(5, lambda i: [L([(cx, cy), (cx, cy - r * .42)], centre, max(.8, r * .06)), C(cx, cy - r * .44, r * .07, centre)], cx, cy, 36), C(cx, cy, r * .17, centre)]


def lantern(cx, cy, w, h, body=RED, trim=GOLD):
    return [L([(cx, cy - h / 2 - 14), (cx, cy - h / 2)], trim, 2.6), E(cx, cy, w / 2, h / 2, body), E(cx, cy, w * .28, h / 2 - 1, None, YELLOW, 1.8), L([(cx, cy - h / 2), (cx, cy + h / 2)], YELLOW, 1.8),
            R(cx - w * .25, cy - h / 2 - 6, w * .5, 10, 3, trim), R(cx - w * .25, cy + h / 2 - 4, w * .5, 10, 3, trim), [L([(cx + i * 4, cy + h / 2 + 6), (cx + i * 5, cy + h / 2 + 22)], trim, 2.4) for i in (-2, -1, 0, 1, 2)]]


def card(w, h, fill, rim):
    return [R(0, 0, w, h, 20, fill), R(6, 6, w - 12, h - 12, 15, None, rim, 2)]


@pack("golden-le-tet", "Tết, Trung Thu & ngày lễ", "lễ hội,ngày lễ,trang trí lễ")
def holidays():
    mai = "tết,hoa mai,mai vàng,xuân,tet"
    dao = "tết,hoa đào,xuân,tet"
    noel = "giáng sinh,noel,christmas"
    return [
        ("Cành mai", mai, [S("M4 96 C30 80 42 60 56 46 C66 36 82 26 100 22", BROWN, 5), S("M44 62 C44 46 36 34 28 28", BROWN, 3.6), S("M70 36 C76 46 86 52 96 52", BROWN, 3.2), Leaf(30, 80, 48, 90, 10, GREEN), Leaf(72, 36, 72, 58, 9, GREEN),
                           blossom(56, 46, 20, YELLOW), blossom(28, 26, 17, YELLOW), blossom(94, 20, 15, YELLOW), blossom(94, 54, 12, YELLOW), C(14, 82, 5, GOLD), C(74, 14, 4.6, GOLD)]),
        ("Cành đào", dao, [S("M4 96 C28 84 36 62 52 50 C66 40 80 36 96 14", DBROWN, 5), S("M40 64 C34 50 22 44 12 44", DBROWN, 3.6), S("M66 40 C74 52 86 56 98 54", DBROWN, 3.2), Leaf(22, 84, 38, 96, 9, GREEN), Leaf(60, 44, 60, 66, 9, GREEN),
                           blossom(52, 48, 19, PINK, DRED, True), blossom(14, 40, 16, LPINK, DRED, True), blossom(92, 18, 17, PINK, DRED, True), blossom(94, 58, 12, LPINK, DRED, True), C(32, 80, 5, PINK), C(70, 22, 5, PINK)]),
        ("Bao lì xì", "tết,lì xì,bao đỏ,may mắn,tet", rot([R(20, 4, 62, 100, 7, RED), P("M20 11 Q20 4 27 4 H75 Q82 4 82 11 V24 Q51 48 20 24 Z", DRED), C(51, 34, 11, GOLD), R(47, 30, 8, 8, 1.5, DRED), blossom(51, 74, 22, YELLOW), Spark(30, 56, 6, GOLD), Spark(72, 94, 6, GOLD)], -10)),
        ("Bánh chưng", "tết,bánh chưng,bánh tét,cổ truyền", [R(8, 14, 84, 80, 8, GREEN), R(14, 20, 72, 68, 5, DGREEN), L([(36, 14), (36, 94)], CREAM, 4), L([(64, 14), (64, 94)], CREAM, 4), L([(8, 40), (92, 40)], CREAM, 4), L([(8, 68), (92, 68)], CREAM, 4), R(38, 42, 24, 24, 2, RED), blossom(50, 54, 11, YELLOW)]),
        ("Đèn lồng đỏ", "tết,đèn lồng,lantern,hội an", lantern(50, 46, 70, 58)),
        ("Dây pháo", "tết,pháo,pháo đỏ,khai xuân", [S("M50 6 V96", GOLD, 3), R(38, 0, 24, 12, 3, GOLD), [[rot([R(16, y, 34, 13, 3, RED), R(21, y, 5, 13, 0, GOLD)], 22, 50, y + 6), rot([R(50, y + 9, 34, 13, 3, DRED), R(74, y + 9, 5, 13, 0, GOLD)], -22, 50, y + 15)] for y in (20, 40, 60, 80)], Star(50, 110, 14, YELLOW, n=9, r2=6)]),
        ("Thỏi vàng", "tết,thỏi vàng,tài lộc,phát tài", [coin(20, 74, 15), coin(86, 74, 13), P("M6 34 C14 34 22 50 34 52 H70 C82 50 90 34 98 34 C98 62 84 84 70 86 H34 C20 84 6 62 6 34 Z", GOLD), E(52, 46, 22, 20, YELLOW), A(52, 44, 14, 200, 260, W, 3.6), S("M20 62 C36 76 68 76 84 62", YELLOW, 3.6), Spark(86, 16, 10, YELLOW), Spark(22, 18, 7, YELLOW)]),
        ("Cây quất", "tết,cây quất,tắc,tài lộc", [C(50, 34, 30, GREEN), C(30, 52, 22, GREEN), C(70, 52, 22, GREEN), C(50, 54, 22, DGREEN), [C(x, y, 6, ORANGE) for x, y in ((40, 22), (62, 28), (28, 46), (50, 44), (72, 50), (38, 64), (60, 62))], R(46, 70, 8, 10, 0, BROWN), P("M24 78 H76 L68 106 H32 Z", RED), R(22, 76, 56, 8, 3, GOLD), C(50, 94, 7, GOLD)]),
        ("Chúc mừng năm mới", "tết,năm mới,chúc mừng,happy new year", [card(180, 100, RED, GOLD), lines([("Chúc mừng", 134, 40, YELLOW, "script"), ("NĂM MỚI", 138, 30, W, B)], 90, 51, 8), blossom(4, 4, 20, YELLOW), blossom(176, 96, 20, YELLOW)]),
        ("An khang thịnh vượng", "tết,câu chúc,an khang", [R(0, 0, 180, 86, 12, DRED), R(6, 6, 168, 74, 8, None, GOLD, 2), lines([("AN KHANG", 120, 26, YELLOW, B), ("THỊNH VƯỢNG", 136, 26, YELLOW, B)], 90, 43, 9), coin(0, 43, 13), coin(180, 43, 13)]),
        ("Đèn ông sao", "trung thu,đèn ông sao,rằm,thiếu nhi", rot([L([(50, 46), (50, 112)], BROWN, 5), C(50, 46, 42, None, TAN, 5), Star(50, 46, 42, RED, r2=17), Star(50, 46, 23, YELLOW, r2=9.5), C(50, 46, 5, RED), L([(9, 33), (2, 22)], GREEN, 3.4), L([(91, 33), (98, 22)], GREEN, 3.4), R(44, 100, 12, 6, 2, GOLD)], 8)),
        ("Đèn lồng Trung Thu", "trung thu,đèn lồng,đèn giấy", [L([(50, 0), (50, 14)], BROWN, 2.6), G([(30, 14), (70, 14), (88, 46), (70, 80), (30, 80), (12, 46)], ORANGE), G([(38, 14), (62, 14), (68, 46), (62, 80), (38, 80), (32, 46)], YELLOW), L([(50, 14), (50, 80)], ORANGE, 2.4), R(28, 10, 44, 8, 3, RED), R(28, 76, 44, 8, 3, RED), [L([(x, 84), (x, 102)], RED, 3) for x in (36, 43, 50, 57, 64)]]),
        ("Bánh trung thu", "trung thu,bánh nướng,bánh dẻo", [Star(50, 50, 50, CRUST, n=14, r2=44), C(50, 50, 38, TAN), C(50, 50, 31, None, CRUST, 2.6), around(6, lambda i: [E(50, 34, 7, 11, CRUST)]), C(50, 50, 11, TAN), C(50, 50, 6, CRUST)]),
        ("Thỏ ngọc và trăng", "trung thu,thỏ ngọc,trăng rằm", [C(50, 50, 48, YELLOW), C(76, 32, 8, GOLD), C(20, 52, 5, GOLD), E(40, 32, 7, 20, W), E(60, 32, 7, 20, W), E(40, 34, 3, 13, LPINK), E(60, 34, 3, 13, LPINK), E(50, 78, 22, 16, W), C(50, 56, 20, W), face_dots(50, 54, 8), C(37, 62, 4, LPINK), C(63, 62, 4, LPINK), Cloud(24, 86, 46, SKY), Cloud(80, 90, 38, SKY)]),
        ("Đầu lân", "trung thu,múa lân,khai trương", [E(14, 34, 14, 18, GREEN), E(90, 34, 14, 18, GREEN), P("M12 40 C12 14 30 6 52 6 C74 6 92 14 92 40 V66 C92 74 84 76 78 74 H26 C20 76 12 74 12 66 Z", RED), G([(44, 8), (52, -8), (60, 8)], GOLD), C(52, 20, 8, GOLD), C(52, 20, 4, W),
                                                     C(34, 42, 13, W), C(70, 42, 13, W), C(36, 44, 6.4, INK), C(68, 44, 6.4, INK), C(38, 41, 2.4, W), C(70, 41, 2.4, W), A(34, 40, 17, 215, 325, YELLOW, 6), A(70, 40, 17, 215, 325, YELLOW, 6), E(52, 59, 14, 8, GOLD), C(46, 59, 2.6, DRED), C(58, 59, 2.6, DRED),
                                                     R(22, 70, 60, 14, 7, DRED), [R(29 + 12 * i, 70, 8, 8, 2, W) for i in range(4)], [C(16 + 12 * i, 90, 9, W, LGRAY, 2) for i in range(7)]]),
        ("Vui hội trăng rằm", "trung thu,trăng rằm,câu chúc", [R(0, 0, 190, 96, 20, NAVY), C(28, 28, 18, YELLOW), C(36, 22, 15, NAVY), Spark(170, 18, 9, YELLOW), Spark(172, 78, 6, YELLOW), Spark(20, 74, 6, W), lines([("Vui hội", 84, 34, W, "script"), ("TRĂNG RẰM", 128, 28, YELLOW, B)], 100, 49, 9)]),
        ("Cây thông Noel", noel + ",cây thông", [R(43, 90, 14, 16, 2, BROWN), G([(50, 56), (92, 94), (8, 94)], DGREEN), G([(50, 36), (84, 72), (16, 72)], GREEN), G([(50, 14), (76, 50), (24, 50)], DGREEN), Star(50, 14, 13, YELLOW), S("M32 46 Q50 54 66 42", GOLD, 3), S("M24 68 Q52 80 74 62", GOLD, 3), [C(x, y, 4.4, c) for x, y, c in ((45, 34, RED), (58, 45, SKY), (36, 62, YELLOW), (60, 68, RED), (28, 86, SKY), (50, 83, YELLOW), (72, 86, RED))]]),
        ("Mũ ông già Noel", noel + ",mũ", [P("M16 72 C18 40 38 12 60 14 C78 16 88 28 92 54 L78 46 C80 56 82 64 84 72 Z", RED), C(92, 58, 11, W, LGRAY, 2), R(8, 68, 84, 22, 11, W, LGRAY, 2), C(26, 78, 3, LGRAY), C(50, 82, 3, LGRAY), C(74, 77, 3, LGRAY)]),
        ("Người tuyết", noel + ",người tuyết,mùa đông", [L([(24, 62), (2, 46)], BROWN, 4), L([(76, 62), (98, 46)], BROWN, 4), C(50, 80, 28, W, SKY, 3), C(50, 42, 20, W, SKY, 3), R(30, 20, 40, 7, 3, INK), R(36, 0, 28, 22, 3, INK), R(36, 14, 28, 6, 0, RED), C(43, 38, 3, INK), C(57, 38, 3, INK), G([(50, 43), (70, 48), (50, 50)], ORANGE), R(31, 56, 38, 9, 4.5, RED), R(56, 58, 10, 22, 4, RED), C(48, 76, 3, INK), C(48, 88, 3, INK)]),
        ("Kẹo gậy", noel + ",kẹo,candy cane", rot([S("M38 104 V32 C38 4 80 4 80 32 V40", RED, 18), [L([(33, y + 4), (43, y - 4)], W, 6) for y in (40, 58, 76, 94)], L([(46, 14), (52, 20)], W, 6), L([(65, 20), (72, 13)], W, 6), L([(75, 34), (85, 30)], W, 6)], 14)),
        ("Chuông Giáng Sinh", noel + ",chuông,bell", [C(50, 86, 8, CRUST), P("M12 76 C26 68 18 22 50 20 C82 22 74 68 88 76 Z", GOLD), R(8, 72, 84, 10, 5, YELLOW), S("M32 62 C32 46 34 34 44 29", W, 4.6), Leaf(50, 22, 12, 6, 24, GREEN), Leaf(50, 22, 88, 6, 24, GREEN), C(50, 20, 9, RED), C(40, 25, 6, DRED), C(60, 25, 6, DRED)]),
        ("Vòng hoa Giáng Sinh", noel + ",vòng nguyệt quế,wreath", [around(18, lambda i: Leaf(36, 14, 66, 11, 17, GREEN if i % 2 else DGREEN)), [C(50 + 37 * math.cos(math.radians(a)), 50 + 37 * math.sin(math.radians(a)), 5, RED) for a in (-30, 20, 150, 210, 270)], G([(46, 86), (28, 78), (28, 98)], RED), G([(54, 86), (72, 78), (72, 98)], RED), G([(46, 88), (36, 110), (50, 104)], DRED), G([(54, 88), (64, 110), (50, 104)], DRED), C(50, 87, 7, DRED)]),
        ("Giáng Sinh an lành", noel + ",câu chúc,merry christmas", [card(190, 100, DGREEN, W), lines([("Giáng Sinh", 128, 42, W, "script"), ("AN LÀNH", 112, 24, YELLOW, B)], 95, 51, 8), Spark(24, 24, 9, W), Spark(166, 76, 9, W), Heart(166, 24, 14, RED), C(24, 76, 6, RED)]),
        ("Bí ngô Halloween", "halloween,bí ngô,hóa trang", [P("M46 28 Q46 10 62 4 L67 13 Q56 16 56 30 Z", DGREEN), E(28, 60, 26, 34, ORANGE), E(72, 60, 26, 34, ORANGE), E(50, 60, 28, 37, ORANGE), A(50, 60, 20, 120, 240, CRUST, 2.4, ry=35), A(50, 60, 20, -60, 60, CRUST, 2.4, ry=35),
                                                           G([(24, 54), (34, 40), (44, 54)], INK), G([(56, 54), (66, 40), (76, 54)], INK), G([(22, 66), (34, 71), (40, 66), (46, 73), (54, 66), (60, 73), (66, 67), (78, 66), (66, 84), (34, 84)], INK)]),
        ("Trái tim Valentine", "valentine,tình yêu,14/2,trái tim", [L([(0, 92), (100, 6)], GOLD, 3.6), G([(108, 0), (92, 4), (103, 16)], GOLD), Heart(46, 52, 84, RED), Heart(90, 60, 38, PINK), S("M16 40 C18 30 24 26 32 26", W, 5)]),
        ("Bó hoa 8 tháng 3", "8/3,quốc tế phụ nữ,20/10,hoa tặng", [Leaf(50, 70, 8, 36, 26, GREEN), Leaf(50, 70, 92, 36, 26, GREEN), blossom(30, 34, 20, PINK, YELLOW), blossom(70, 34, 20, PURPLE, YELLOW), blossom(50, 18, 21, RED, YELLOW), blossom(50, 46, 19, ORANGE, YELLOW), G([(22, 56), (78, 56), (54, 108), (46, 108)], CREAM), G([(22, 56), (54, 108), (46, 108)], TAN), G([(48, 82), (32, 74), (32, 94)], RED), G([(52, 82), (68, 74), (68, 94)], RED), C(50, 83, 6, DRED)]),
        ("Cờ đỏ sao vàng", "30/4,2/9,quốc khánh,việt nam,cờ", [R(2, 4, 6, 104, 3, GOLD), C(5, 4, 5.5, GOLD), P("M8 8 C32 -2 56 18 104 8 V72 C80 82 32 62 8 72 Z", RED), Star(56, 40, 20, YELLOW, r2=7.64)]),
        ("Pháo hoa", "pháo hoa,giao thừa,lễ hội,ăn mừng", [around(12, lambda i: [L([(40, 24), (40, 8)], RED if i % 2 else ORANGE, 4.6), C(40, 0, 3.4, GOLD)], 40, 40), C(40, 40, 6, GOLD), around(10, lambda i: [L([(90, 72), (90, 60)], TEAL if i % 2 else BLUE, 4)], 90, 84), C(90, 84, 4, TEAL), around(8, lambda i: [L([(16, 88), (16, 81)], PINK, 3.6)], 16, 98)]),
        ("Chùm bóng bay", "bóng bay,sinh nhật,tiệc,khai trương", [S("M28 58 Q40 80 50 108", GRAY, 2), S("M72 56 Q60 80 50 108", GRAY, 2), S("M50 66 V108", GRAY, 2), E(26, 36, 20, 25, BLUE), E(74, 34, 20, 25, YELLOW), E(50, 42, 22, 28, RED), G([(50, 69), (45, 77), (55, 77)], RED), A(50, 42, 14, 190, 250, W, 4), A(26, 36, 12, 190, 250, W, 3.4), A(74, 34, 12, 190, 250, W, 3.4)]),
        ("Tri ân thầy cô 20-11", "20/11,nhà giáo,hiến chương,hoa,thầy cô", [R(6, 62, 94, 16, 3, BLUE), R(14, 66, 86, 8, 0, W), R(0, 78, 94, 18, 3, RED), R(0, 82, 86, 10, 0, W), R(22, 22, 12, 40, 2, YELLOW), G([(22, 22), (28, 6), (34, 22)], TAN), G([(26, 11), (28, 6), (30, 11)], INK), L([(70, 62), (70, 34)], GREEN, 5), Leaf(70, 54, 94, 42, 14, GREEN), blossom(70, 26, 26, PINK, YELLOW)]),
    ]


# ---- beauty, health, services -------------------------------------------------------------------------------
@pack("golden-lam-dep", "Làm đẹp, sức khỏe & dịch vụ", "làm đẹp,sức khỏe,dịch vụ")
def beauty():
    return [
        ("Son môi", "son,mỹ phẩm,lipstick,trang điểm", [P("M38 40 V16 L62 4 V40 Z", RED), L([(45, 34), (45, 20)], PINK, 5), R(34, 40, 32, 18, 2, GOLD), R(28, 56, 44, 52, 5, INK), R(28, 66, 44, 6, 0, GOLD)]),
        ("Nước hoa", "nước hoa,perfume,mỹ phẩm", [R(40, 18, 20, 16, 2, GOLD), R(34, 4, 32, 16, 6, PURPLE), R(16, 32, 68, 68, 18, LPINK), R(22, 52, 56, 42, 12, PINK), C(50, 72, 15, W), Heart(50, 73, 18, RED), L([(26, 42), (26, 58)], W, 4.6), Spark(92, 14, 9, YELLOW)]),
        ("Hũ kem dưỡng", "kem dưỡng,skincare,mỹ phẩm,spa", [P("M30 24 C34 6 52 14 58 2 C62 12 72 14 70 24 Z", CREAM, TAN, 2), R(12, 40, 76, 52, 14, TEAL), R(16, 22, 68, 22, 6, W, GRAY, 2.4), R(24, 54, 52, 26, 5, W), Leaf(34, 72, 66, 62, 17, GREEN, DGREEN)]),
        ("Sơn móng tay", "sơn móng,nail,làm móng", [R(38, 0, 24, 40, 5, INK), R(40, 40, 20, 10, 0, GRAY), P("M32 48 H68 C84 56 86 70 82 92 Q80 100 70 100 H30 Q20 100 18 92 C14 70 16 56 32 48 Z", PINK), L([(30, 66), (30, 84)], W, 5), Heart(55, 75, 22, W)]),
        ("Kéo cắt tóc", "kéo,cắt tóc,salon,tiệm tóc", [L([(24, 6), (66, 70)], GRAY, 9), L([(76, 6), (34, 70)], GRAY, 9), C(28, 84, 15, None, RED, 9), C(72, 84, 15, None, RED, 9), C(50, 46, 5, INK)]),
        ("Máy sấy tóc", "máy sấy,tóc,salon", [R(52, 52, 22, 46, 8, DBROWN), P("M10 24 L48 20 V64 L10 56 Z", PINK), C(60, 42, 28, PINK), R(0, 22, 14, 36, 3, INK), C(60, 42, 13, W), C(60, 42, 7, PINK), R(58, 70, 7, 12, 2, YELLOW), L([(96, 30), (106, 28)], BLUE, 4), L([(97, 43), (108, 43)], BLUE, 4), L([(96, 56), (106, 60)], BLUE, 4)]),
        ("Đá nóng spa", "spa,massage,thư giãn,đá nóng", [E(50, 86, 42, 14, INK), E(50, 66, 32, 12, GRAY), E(50, 49, 23, 10, INK), E(50, 35, 15, 8, GRAY), around(5, lambda i: [E(50, 9, 6, 11, PINK)], 50, 19), C(50, 19, 6, YELLOW), Leaf(80, 78, 108, 54, 18, GREEN, DGREEN)]),
        ("Hiệu thuốc", "y tế,nhà thuốc,pharmacy,chữ thập", [C(50, 50, 48, W, GREEN, 6), R(39, 18, 22, 64, 5, GREEN), R(18, 39, 64, 22, 5, GREEN)]),
        ("Nhịp tim", "tim mạch,khám bệnh,sức khỏe", [Heart(50, 50, 100, RED), L([(8, 44), (30, 44), (38, 28), (48, 64), (58, 34), (66, 44), (92, 44)], W, 5.6)]),
        ("Ống nghe bác sĩ", "bác sĩ,phòng khám,ống nghe", [S("M18 10 V38 C18 66 62 66 62 38 V10", NAVY, 6), S("M40 58 V72 C40 104 86 104 86 72 V62", NAVY, 6), C(18, 8, 6, GRAY), C(62, 8, 6, GRAY), C(86, 52, 15, GRAY), C(86, 52, 8, TEAL)]),
        ("Răng khỏe", "nha khoa,răng,dental", [P("M30 6 C40 6 44 12 50 12 C56 12 60 6 70 6 C86 6 94 20 90 38 C86 54 82 56 80 74 C78 96 74 104 68 102 C60 100 62 70 50 70 C38 70 40 100 32 102 C26 104 22 96 20 74 C18 56 14 54 10 38 C6 20 14 6 30 6 Z", W, TEAL, 5), face_dots(50, 40, 13), Spark(96, 8, 11, YELLOW)]),
        ("Kính mắt", "kính,mắt kính,optical", [S("M38 48 Q50 38 62 48", INK, 5), S("M8 46 L2 30", INK, 5), S("M92 46 L98 30", INK, 5), C(23, 52, 18, SKY, INK, 6), C(77, 52, 18, SKY, INK, 6), L([(15, 50), (24, 41)], W, 4), L([(69, 50), (78, 41)], W, 4)]),
        ("Tạ tập gym", "gym,thể hình,tạ,fitness", rot([R(20, 44, 64, 12, 3, GRAY), R(16, 24, 16, 52, 6, RED), R(4, 34, 14, 32, 5, INK), R(72, 24, 16, 52, 6, RED), R(86, 34, 14, 32, 5, INK)], -24)),
        ("Yoga thiền", "yoga,thiền,thư giãn", [E(50, 92, 48, 8, TEAL), S("M50 40 V66", PURPLE, 22), S("M42 44 Q28 58 18 68", SKIN, 7), S("M58 44 Q72 58 82 68", SKIN, 7), S("M24 82 Q50 66 76 82", NAVY, 14), C(50, 20, 13, SKIN), Wedge(50, 18, 14, 180, 360, DBROWN), C(50, 3, 6, DBROWN), S("M42 21 Q45 24 48 21", INK, 1.8), S("M52 21 Q55 24 58 21", INK, 1.8)]),
        ("Sửa chữa", "sửa chữa,bảo trì,cờ lê,dụng cụ", [rot([R(42, 30, 16, 62, 5, GRAY), P("M38 4 C18 10 18 40 42 46 H58 C82 40 82 10 62 4 V24 L50 30 L38 24 Z", GRAY), C(50, 92, 14, GRAY), C(50, 92, 6, W)], -42), rot([G([(46, 44), (47, 8), (53, 8), (54, 44)], LGRAY, GRAY, 2), R(45, 40, 10, 28, 0, LGRAY), R(40, 62, 20, 40, 8, ORANGE)], 42)]),
        ("Giặt ủi", "giặt ủi,máy giặt,laundry", [R(10, 4, 80, 100, 10, LGRAY, GRAY, 3), R(12, 6, 76, 22, 8, GRAY), C(24, 17, 5, YELLOW), R(54, 12, 28, 9, 3, INK), C(50, 66, 30, W), C(50, 66, 23, SKY), Wedge(50, 66, 23, 0, 180, BLUE), C(40, 58, 5, W), C(54, 48, 3.4, W), C(60, 60, 2.6, W)]),
        ("Chìa khóa", "chìa khóa,cho thuê,bất động sản", rot([R(46, 25, 56, 11, 3, GOLD), R(78, 34, 9, 15, 2, GOLD), R(92, 34, 9, 21, 2, GOLD), C(30, 30, 24, GOLD), C(30, 30, 10, W), A(30, 30, 17, 190, 260, YELLOW, 4)], 35, 50, 40)),
        ("Ngôi nhà", "nhà,bất động sản,cho thuê,nội thất", [R(70, 14, 12, 28, 0, BROWN), R(16, 46, 68, 52, 0, CREAM), G([(50, 6), (100, 50), (0, 50)], RED), R(40, 66, 20, 32, 3, BROWN), C(55, 83, 2.4, GOLD), R(22, 58, 13, 13, 2, SKY), R(65, 58, 13, 13, 2, SKY), R(6, 96, 88, 8, 4, GREEN)]),
        ("Ô tô", "ô tô,xe hơi,rửa xe,garage", [P("M20 46 L32 22 Q34 18 40 18 H72 Q78 18 82 24 L94 46 Z", RED), P("M33 42 L40 26 H54 V42 Z", SKY), P("M60 42 V26 H72 L82 42 Z", SKY), R(4, 44, 108, 32, 12, RED), C(28, 76, 13, INK), C(28, 76, 5.6, LGRAY), C(88, 76, 13, INK), C(88, 76, 5.6, LGRAY), R(4, 52, 10, 9, 3, YELLOW), R(102, 52, 10, 9, 3, ORANGE), L([(52, 54), (64, 54)], W, 3.6)]),
        ("Xe máy", "xe máy,gửi xe,sửa xe,scooter", [C(22, 76, 17, INK), C(22, 76, 7, LGRAY), C(94, 76, 17, INK), C(94, 76, 7, LGRAY), S("M94 76 L84 36", GRAY, 6), P("M6 66 C8 46 26 40 50 44 L62 66 H74 L78 38 L90 40 L88 62 C100 60 108 68 110 72 H82 L74 80 H40 C38 64 24 58 6 66 Z", TEAL), R(16, 34, 38, 11, 5.5, DBROWN), S("M84 36 L80 16 H68", INK, 5), C(86, 36, 7, YELLOW)]),
        ("Máy ảnh", "máy ảnh,studio,chụp hình", [R(26, 14, 34, 18, 5, INK), R(4, 26, 100, 66, 12, TEAL), R(4, 40, 100, 12, 0, INK), C(54, 60, 27, INK), C(54, 60, 20, W), C(54, 60, 15, NAVY), C(48, 54, 5, SKY), R(80, 29, 18, 8, 3, YELLOW)]),
        ("Dấu chân thú cưng", "thú cưng,pet shop,chó mèo", [P("M50 46 C66 46 86 70 78 86 C70 100 60 86 50 86 C40 86 30 100 22 86 C14 70 34 46 50 46 Z", BROWN), E(14, 46, 11, 14, BROWN), E(36, 22, 11, 15, BROWN), E(64, 22, 11, 15, BROWN), E(86, 46, 11, 14, BROWN), Heart(50, 70, 20, LPINK)]),
    ]


# ---- signs, arrows, notices ---------------------------------------------------------------------------------
def arrow_shape(fill):
    return G([(0, 32), (60, 32), (60, 10), (104, 50), (60, 90), (60, 68), (0, 68)], fill)


def sq(fill, art):
    return [R(0, 0, 100, 100, 18, fill), R(5, 5, 90, 90, 14, None, W, 2), art]


def person(cx, color, skirt=False):
    body = G([(cx - 7, 36), (cx + 7, 36), (cx + 17, 66), (cx - 17, 66)], color) if skirt else R(cx - 12, 36, 24, 30, 7, color)
    return [C(cx, 24, 9, color), body, R(cx - 9, 62, 7, 22, 3, color), R(cx + 2, 62, 7, 22, 3, color)]


def ban(art):
    return [C(50, 50, 48, W), art, C(50, 50, 43, None, RED, 10), L([(20, 20), (80, 80)], RED, 10)]


def sign(rows, fill, art):
    return [R(0, 0, 175, 70, 14, fill), R(4, 4, 167, 62, 11, None, W, 1.4), art, lines(rows, 112, 35, 7)]


def warn(art):
    return [G([(50, 2), (102, 92), (-2, 92)], YELLOW, INK, 7), art]


@pack("golden-bien-bao", "Biển báo, mũi tên & thông báo", "biển báo,chỉ dẫn,thông báo,sign")
def signs():
    return [
        ("Mũi tên phải đỏ", "mũi tên,bên phải,arrow", [arrow_shape(RED)]),
        ("Mũi tên trái xanh", "mũi tên,bên trái,arrow", mirror([arrow_shape(BLUE)], 52)),
        ("Mũi tên cong", "mũi tên,cong,chỉ vào", [S("M8 82 C6 40 34 18 70 26", PINK, 15), G([(70, 2), (104, 36), (60, 48)], PINK)]),
        ("Mũi tên ba nấc", "mũi tên,chỉ đường,tiếp theo", [G([(x, 10), (x + 24, 10), (x + 50, 50), (x + 24, 90), (x, 90), (x + 26, 50)], c) for x, c in ((0, YELLOW), (32, ORANGE), (64, RED))]),
        ("Xem tại đây", "mũi tên,xem tại đây,chú ý", [R(0, 0, 150, 52, 12, NAVY), text("XEM TẠI ĐÂY", 75, 26, 128, 30, W), G([(55, 56), (95, 56), (75, 84)], YELLOW)]),
        ("Lối vào", "lối vào,entrance,cửa vào", sign([("LỐI VÀO", 104, 34, W, B)], GREEN, [S("M18 35 H44", W, 8), G([(36, 18), (56, 35), (36, 52)], W)])),
        ("Lối ra", "lối ra,exit,thoát hiểm", sign([("LỐI RA", 104, 34, W, B)], RED, [S("M30 35 H54", W, 8), G([(36, 18), (16, 35), (36, 52)], W)])),
        ("Quầy thu ngân", "thu ngân,thanh toán,cashier", sign([("QUẦY", 80, 20, YELLOW, B), ("THU NGÂN", 108, 24, W, B)], NAVY, coin(30, 35, 20))),
        ("Xếp hàng tại đây", "xếp hàng,queue,chờ đợi", sign([("XẾP HÀNG", 104, 24, W, B), ("TẠI ĐÂY", 96, 24, YELLOW, B)], TEAL, [[C(x, 24, 6, W), R(x - 6, 33, 12, 22, 5, W)] for x in (15, 30, 45)])),
        ("Nhà vệ sinh", "toilet,wc,nhà vệ sinh,restroom", sq(BLUE, [person(27, W), person(73, W, True), L([(50, 18), (50, 82)], W, 2.6)])),
        ("Lối đi xe lăn", "xe lăn,người khuyết tật,tiếp cận", sq(BLUE, [C(46, 19, 8, W), S("M46 32 V56 H66 L74 76 H82", W, 8), S("M46 43 H62", W, 7), A(44, 66, 20, 20, 300, W, 6)])),
        ("Thang máy", "thang máy,elevator,lift", sq(INK, [R(18, 34, 64, 54, 4, None, W, 4), G([(30, 24), (38, 12), (46, 24)], W), G([(54, 12), (70, 12), (62, 24)], W), scale(person(36, W), .54, 36, 84), scale(person(64, W), .54, 64, 84)])),
        ("Bãi đỗ xe", "đỗ xe,gửi xe,parking", sq(BLUE, text("P", 50, 50, 56, 62, W))),
        ("Cấm hút thuốc", "cấm hút thuốc,no smoking", ban([R(20, 56, 48, 12, 2, GRAY), R(60, 56, 14, 12, 0, ORANGE), S("M66 48 C66 38 76 40 74 28", GRAY, 4)])),
        ("Giữ yên lặng", "yên lặng,im lặng,không ồn", ban([P("M22 40 H34 L52 24 V76 L34 60 H22 Z", INK), A(52, 50, 12, -50, 50, INK, 5), A(52, 50, 23, -48, 48, INK, 5)])),
        ("Cảnh báo nguy hiểm", "cảnh báo,chú ý,nguy hiểm,warning", warn([R(45, 30, 10, 34, 5, INK), C(50, 76, 6, INK)])),
        ("Sàn ướt trơn trượt", "sàn ướt,trơn trượt,cẩn thận", warn([C(61, 35, 6, INK), S("M55 46 L46 60 L60 67 L64 80", INK, 6), S("M53 48 L68 55", INK, 5), S("M46 60 L31 62", INK, 6), S("M22 80 Q30 74 38 80 Q46 86 54 80", BLUE, 4)])),
        ("Camera giám sát", "camera,an ninh,giám sát,cctv", sq(YELLOW, [S("M46 44 L40 62 H20", INK, 6), R(13, 50, 8, 24, 3, INK), rot([R(26, 22, 52, 24, 6, INK), C(78, 34, 9, INK), C(78, 34, 4, SKY), C(36, 34, 3.4, RED)], 14, 52, 34), text("CAMERA", 52, 83, 72, 15, INK)])),
        ("Thông tin", "thông tin,info,hướng dẫn", [C(50, 50, 48, BLUE), C(50, 50, 40, None, W, 2.4), C(50, 28, 8, W), R(43, 42, 14, 38, 6, W)]),
        ("Dấu tích đồng ý", "đúng,đồng ý,check,ok", [C(50, 50, 48, GREEN), L([(27, 52), (43, 68), (75, 34)], W, 12)]),
        ("Dấu gạch không", "sai,không,đóng,hủy", [C(50, 50, 48, RED), L([(32, 32), (68, 68)], W, 12), L([(68, 32), (32, 68)], W, 12)]),
        ("Vị trí", "vị trí,địa chỉ,bản đồ,location", [E(50, 100, 26, 6, GRAY), P("M50 100 C28 72 14 58 14 38 C14 16 30 2 50 2 C70 2 86 16 86 38 C86 58 72 72 50 100 Z", RED), C(50, 38, 16, W), C(50, 38, 7, DRED)]),
        ("Gọi điện", "hotline,liên hệ,gọi,phone", [C(50, 50, 48, GREEN), P("M30 22 C34 18 40 20 42 26 L46 36 C47 40 44 42 40 45 C44 53 49 58 56 61 C59 57 61 54 66 55 L76 59 C82 61 83 66 80 71 C76 79 68 82 58 79 C42 74 28 60 22 42 C20 33 23 26 30 22 Z", W)]),
        ("Email", "email,thư,liên hệ", [R(2, 18, 96, 66, 10, ORANGE), S("M8 26 L50 58 L92 26", W, 7), S("M8 78 L36 50", W, 4), S("M92 78 L64 50", W, 4)]),
        ("Wifi", "wifi,internet,kết nối", [C(50, 50, 48, TEAL), A(50, 70, 42, 228, 312, W, 9), A(50, 70, 27, 228, 312, W, 9), A(50, 70, 12, 228, 312, W, 9), C(50, 70, 6, W)]),
        ("Lưu ý", "lưu ý,ghi chú,chú ý,note", [R(6, 10, 90, 90, 6, YELLOW), G([(96, 76), (72, 100), (72, 76)], GOLD), E(50, 12, 9, 9, RED), C(47, 9, 3, W), text("LƯU Ý!", 51, 45, 72, 30, DRED), L([(24, 72), (62, 72)], INK, 4), L([(24, 84), (54, 84)], INK, 4)]),
        ("Vui lòng rửa tay", "rửa tay,vệ sinh,sát khuẩn", sq(TEAL, [Drop(50, 36, 14, W), P("M14 66 Q30 54 46 64 H64 Q72 70 64 76 H44 L66 78 L84 66 Q92 66 88 74 L68 88 H34 L14 80 Z", W), C(24, 28, 5, SKY), C(76, 40, 7, SKY), C(72, 19, 4, SKY)])),
        ("Bình chữa cháy", "chữa cháy,pccc,an toàn", [R(42, 22, 16, 16, 2, INK), S("M42 22 H28", INK, 6), S("M58 24 C80 20 84 40 82 64", INK, 6), G([(76, 62), (88, 62), (92, 76), (72, 76)], INK), R(30, 34, 40, 70, 14, RED), R(36, 56, 28, 28, 4, W), Drop(50, 75, 7, ORANGE), L([(37, 42), (37, 50)], PINK, 4)]),
    ]


# ---- decorations --------------------------------------------------------------------------------------------
CONFETTI = (RED, ORANGE, YELLOW, GREEN, TEAL, BLUE, PURPLE, PINK)


def confetti(seed, kind):
    r = random.Random(seed)
    out = []
    for gy in range(6):
        for gx in range(6):
            x, y = gx * 22 + r.random() * 11, gy * 22 + r.random() * 11
            skip, c, a, t = r.random(), CONFETTI[int(r.random() * 8)], r.random() * 360, int(r.random() * 4)
            if kind == "ring" and 1 <= gx <= 4 and 1 <= gy <= 4:
                continue
            if kind == "rain" and skip < gy * .13:
                continue
            if kind == "stars":
                out.append(Star(x, y, 5 + skip * 6, c, a=a) if t < 3 else C(x, y, 3.4, c))
            elif t == 0:
                out.append(rot([R(x - 6, y - 3, 12, 6, 1.5, c)], a, x, y))
            elif t == 1:
                out.append(C(x, y, 4, c))
            elif t == 2:
                out.append(rot([G([(x, y - 6), (x + 6, y + 5), (x - 6, y + 5)], c)], a, x, y))
            else:
                out.append(rot([S(f"M{x-9:.2f} {y:.2f} Q{x-4.5:.2f} {y-8:.2f} {x:.2f} {y:.2f} Q{x+4.5:.2f} {y+8:.2f} {x+9:.2f} {y:.2f}", c, 3.4)], a, x, y))
    return out


def rays(n, r1, r2, color, sw):
    return around(n, lambda i: [L([(50, 50 - r1), (50, 50 - (r2 if i % 2 == 0 else r1 + (r2 - r1) * .55))], color, sw)])


def blank_ribbon(fill, dark):
    return [G([(0, 22), (34, 22), (34, 58), (0, 58), (13, 40)], dark), G([(200, 22), (166, 22), (166, 58), (200, 58), (187, 40)], dark), G([(18, 46), (34, 58), (34, 46)], INK), G([(182, 46), (166, 58), (166, 46)], INK), R(18, 6, 164, 40, 4, fill), R(24, 11, 152, 30, 2, None, W, 1.2)]


def laurel():
    out = [S("M50 98 C22 92 10 70 12 42 C13 32 16 24 20 18", GOLD, 3)]
    for x, y, a in ((36, 94, 190), (23, 83, 215), (15, 68, 238), (12, 51, 256), (13, 35, 270), (18, 21, 290)):
        for turn in (-38, 38):
            t = math.radians(a + turn)
            out.append(Leaf(x, y, x + 17 * math.cos(t), y + 17 * math.sin(t), 10, GOLD))
    return [out, mirror(out)]


@pack("golden-trang-tri", "Trang trí & nhãn trống", "trang trí,decor,hiệu ứng")
def decorations():
    return [
        ("Pháo giấy nhiều màu", "confetti,pháo giấy,ăn mừng", confetti(7, "all"), {"border": False}),
        ("Pháo giấy vòng khung", "confetti,khung,pháo giấy", confetti(11, "ring"), {"border": False}),
        ("Ống pháo giấy", "pháo giấy,tiệc,party popper", [G([(4, 104), (30, 40), (68, 78)], PURPLE), G([(13, 82), (21, 62), (48, 89), (29, 96)], YELLOW), rot([E(49, 59, 27, 9, PINK)], 45, 49, 59), S("M50 50 Q54 30 40 18", ORANGE, 4.6), S("M60 60 Q82 56 90 36", TEAL, 4.6), C(66, 22, 5, RED), C(100, 62, 5, GOLD), Star(82, 10, 9, GOLD), Star(22, 8, 7, BLUE), R(88, 76, 10, 6, 1, PINK), R(60, 3, 6, 10, 1, GREEN)]),
        ("Tia nổ vàng", "burst,nổ,tia,nhãn trống", [Star(50, 50, 50, ORANGE, n=14, r2=34), Star(50, 50, 39, YELLOW, n=14, r2=28)]),
        ("Khung nổ đỏ trống", "burst,nhãn trống,giá", [Star(50, 50, 50, RED, n=20, r2=42), C(50, 50, 34, W)]),
        ("Khung nổ truyện tranh", "burst,nhãn trống,truyện tranh", [G([(4, 30), (30, 26), (26, 2), (52, 20), (68, 0), (76, 22), (112, 8), (96, 34), (118, 48), (94, 56), (110, 82), (76, 70), (70, 96), (52, 74), (28, 90), (32, 66), (2, 66), (20, 48)], BLUE), E(60, 46, 34, 22, W)]),
        ("Tia nhấn góc", "nhấn mạnh,gạch,chú ý", [L([(10, 40), (30, 62)], RED, 9), L([(46, 8), (50, 50)], RED, 9), L([(88, 28), (68, 60)], RED, 9)]),
        ("Dải băng đỏ trống", "ribbon,băng rôn,nhãn trống", blank_ribbon(RED, DRED)),
        ("Dải băng vàng trống", "ribbon,băng rôn,nhãn trống", blank_ribbon(GOLD, CRUST)),
        ("Dải băng uốn cong", "ribbon,banner cong,nhãn trống", [G([(0, 46), (30, 30), (36, 66), (6, 82), (14, 62)], DGREEN), G([(200, 46), (170, 30), (164, 66), (194, 82), (186, 62)], DGREEN), P("M22 24 Q100 -14 178 24 L170 64 Q100 30 30 64 Z", GREEN), S("M31 30 Q100 -3 169 30", W, 1.6)]),
        ("Băng góc chéo", "ribbon góc,nhãn góc,nhãn trống", [G([(0, 62), (62, 0), (100, 0), (0, 100)], RED), G([(0, 100), (0, 112), (12, 100)], DRED), G([(100, 0), (112, 0), (100, 12)], DRED), L([(6, 66), (66, 6)], W, 1.6), L([(6, 86), (86, 6)], W, 1.6)]),
        ("Huy hiệu ruy băng", "giải thưởng,huy chương,top", [G([(28, 66), (14, 112), (31, 104), (41, 116), (52, 74)], BLUE), G([(72, 66), (86, 112), (69, 104), (59, 116), (48, 74)], NAVY), Star(50, 46, 46, GOLD, n=24, r2=41), C(50, 46, 31, YELLOW), Star(50, 47, 21, GOLD)]),
        ("Thẻ giá kem trống", "tag,thẻ giá,nhãn trống", rot([G([(0, 36), (32, 0), (126, 0), (126, 72), (32, 72)], CREAM, BROWN, 3), C(28, 36, 7, W, BROWN, 3), S("M26 36 C6 26 0 6 18 -6", BROWN, 2.4)], -10, 63, 36)),
        ("Thẻ giá đỏ trống", "tag,thẻ giá,nhãn trống", rot([G([(0, 36), (32, 0), (126, 0), (126, 72), (32, 72)], RED), R(46, 10, 70, 52, 4, None, W, 1.8), C(26, 36, 7, W), S("M24 36 C4 46 0 66 18 78", INK, 2.4)], 8, 63, 36)),
        ("Mác treo trống", "tag,mác treo,nhãn trống,thẻ giá", [G([(50, 10), (88, 36), (88, 120), (12, 120), (12, 36)], TEAL), C(50, 30, 7, W), S("M50 28 C34 16 40 -6 56 2", INK, 2.6), R(22, 48, 56, 62, 6, W)]),
        ("Nhãn tròn răng cưa trống", "nhãn trống,giá,tròn", seal(YELLOW, CRUST)),
        ("Bong bóng thoại tròn", "speech bubble,hội thoại,nhãn trống", [P("M24 70 L12 100 L54 78 Z", TEAL), E(56, 42, 54, 40, TEAL), E(56, 42, 46, 32, W)]),
        ("Bong bóng thoại vuông", "speech bubble,hội thoại,nhãn trống", [P("M72 66 L98 94 L96 64 Z", INK), R(0, 0, 124, 72, 14, INK), R(6, 6, 112, 60, 10, W)]),
        ("Năm sao đánh giá", "đánh giá,5 sao,chất lượng", [Star(25 * i, 50 - (7 if i == 2 else 3 if i in (1, 3) else 0), 14 if i == 2 else 12, GOLD) for i in range(5)]),
        ("Lấp lánh", "sparkle,lấp lánh,sáng", [Spark(38, 52, 38, YELLOW), Spark(80, 20, 20, GOLD), Spark(76, 82, 14, ORANGE)]),
        ("Chùm trái tim", "trái tim,yêu thích,love", [Heart(34, 58, 58, RED), Heart(76, 28, 38, PINK), Heart(78, 78, 24, LPINK)]),
        ("Dây cờ tam giác", "cờ đuôi nheo,bunting,tiệc", [S("M0 6 Q80 46 160 6", INK, 2.6), [rot([G([(x - 9, y), (x + 9, y), (x, y + 26)], CONFETTI[i % 8])], (80 - x) * .22, x, y) for i, (x, y) in enumerate((x, 6 + 80 * (x / 160) * (1 - x / 160)) for x in (14, 36, 58, 80, 102, 124, 146))]]),
        ("Dây đèn", "dây đèn,trang trí,lễ hội", [S("M0 4 Q40 38 80 12 Q120 38 160 4", INK, 2.4), [rot([R(x - 4, y, 8, 7, 1, GRAY), E(x, y + 16, 8, 11, CONFETTI[i % 8])], d, x, y) for i, (x, y, d) in enumerate(((18, 16, 12), (40, 21, 0), (62, 17, -10), (80, 12, 0), (100, 18, 10), (120, 21, 0), (142, 16, -12)))]]),
        ("Vòng nguyệt quế", "nguyệt quế,giải thưởng,khung", laurel()),
        ("Gạch chân nét cọ", "gạch chân,nét cọ,underline", [S("M4 22 Q60 4 156 14", ORANGE, 9), S("M24 38 Q80 24 140 30", GOLD, 7)], {"border": False}),
        ("Vòng khoanh vẽ tay", "khoanh tròn,vẽ tay,nhấn mạnh", [S("M104 8 C40 -4 4 20 8 44 C14 74 90 80 128 58 C158 38 128 8 62 12", RED, 5)], {"border": False}),
        ("Băng dính giấy", "washi tape,băng dính,trang trí", [G([(0, 4), (150, 0), (144, 12), (152, 22), (144, 34), (150, 42), (0, 46), (8, 34), (0, 24), (8, 14)], LYELLOW), [G([(x, 3), (x + 12, 3), (x - 4, 43), (x - 16, 43)], GOLD) for x in (32, 58, 84, 110, 136)]]),
    ]


# ---- nature -------------------------------------------------------------------------------------------------
def pot(color=ORANGE):
    return [P("M28 74 H72 L66 104 H34 Z", color), R(24, 68, 52, 12, 4, CRUST)]


@pack("golden-thien-nhien", "Thiên nhiên & hoa", "thiên nhiên,nature")
def nature():
    return [
        ("Hoa cúc trắng", "hoa cúc,daisy,hoa", [around(12, lambda i: [E(50, 24, 9, 25, W, GRAY, 1.6)]), C(50, 50, 17, GOLD), C(50, 50, 11, YELLOW)]),
        ("Hoa hồng đỏ", "hoa hồng,rose,tình yêu", [Leaf(40, 62, 4, 90, 30, GREEN, DGREEN), Leaf(60, 62, 96, 90, 30, GREEN, DGREEN), C(50, 44, 36, RED), P("M18 40 C22 70 56 84 80 62 C70 66 54 66 44 58 C30 52 24 46 18 40 Z", DRED), S("M28 36 C32 14 68 12 74 36", DRED, 4), S("M38 46 C34 28 62 22 64 42 C66 54 50 60 46 48 C44 38 56 34 56 42", W, 3.2)]),
        ("Hoa sen", "hoa sen,lotus,việt nam", [E(50, 82, 50, 13, GREEN), L([(50, 82), (90, 80)], LGREEN, 2.4), L([(50, 82), (14, 86)], LGREEN, 2.4), Leaf(50, 78, 4, 46, 30, PINK), Leaf(50, 78, 96, 46, 30, PINK), Leaf(50, 78, 18, 24, 32, LPINK), Leaf(50, 78, 82, 24, 32, LPINK), Leaf(50, 80, 50, 6, 40, PINK), Leaf(50, 80, 50, 34, 30, LPINK)]),
        ("Hoa hướng dương", "hướng dương,sunflower,hoa", [L([(50, 60), (50, 112)], GREEN, 7), Leaf(50, 100, 86, 80, 22, GREEN, DGREEN), around(16, lambda i: Leaf(50, 40, 50, -2, 14, GOLD), 50, 40), around(16, lambda i: Leaf(50, 40, 50, 6, 12, YELLOW), 50, 40, 11.25), C(50, 40, 19, BROWN), [C(x, y, 2, DBROWN) for x, y in ((44, 34), (56, 34), (50, 41), (43, 48), (57, 48), (50, 29), (38, 41), (62, 41), (50, 53))]]),
        ("Hoa tulip", "tulip,hoa xuân", [L([(50, 56), (50, 108)], GREEN, 6), Leaf(50, 106, 16, 62, 24, GREEN, DGREEN), Leaf(50, 106, 84, 66, 24, GREEN, DGREEN), P("M22 10 L36 24 L50 4 L64 24 L78 10 C86 40 74 62 50 62 C26 62 14 40 22 10 Z", PINK), P("M50 4 L64 24 C66 44 60 58 50 62 C40 58 34 44 36 24 Z", RED)]),
        ("Cành lá", "cành lá,trang trí,olive", [S("M6 96 C34 78 60 52 92 8", DGREEN, 4), [[Leaf(x, y, x - 24, y - 10, 15, GREEN), Leaf(x, y, x + 12, y + 23, 15, LGREEN)] for x, y in ((28, 79), (46, 63), (62, 46), (76, 29))], Leaf(90, 11, 102, -8, 13, GREEN)]),
        ("Lá mùa thu", "mùa thu,lá vàng,lá phong", [L([(50, 74), (50, 104)], BROWN, 5), P("M50 4 L60 24 L76 16 L72 40 L96 36 L84 54 L94 62 L68 72 L70 84 L50 76 L30 84 L32 72 L6 62 L16 54 L4 36 L28 40 L24 16 L40 24 Z", ORANGE), L([(50, 24), (50, 76)], YELLOW, 3), L([(50, 60), (24, 46)], YELLOW, 3), L([(50, 60), (76, 46)], YELLOW, 3)]),
        ("Cây xanh", "cây,môi trường,tree", [E(50, 104, 38, 6, LGREEN), R(43, 66, 14, 38, 3, BROWN), C(50, 32, 30, GREEN), C(28, 52, 22, GREEN), C(72, 52, 22, GREEN), C(50, 58, 20, DGREEN), C(40, 24, 9, LGREEN), C(68, 46, 7, LGREEN)]),
        ("Cây dừa", "cây dừa,biển,mùa hè,du lịch", [E(52, 104, 46, 9, YELLOW), S("M46 104 C54 74 58 56 52 34", BROWN, 9), Leaf(52, 32, 4, 44, 26, GREEN), Leaf(52, 32, 100, 46, 26, GREEN), Leaf(52, 32, 14, 8, 28, DGREEN), Leaf(52, 32, 90, 8, 28, DGREEN), Leaf(52, 32, 56, -4, 22, GREEN), C(46, 38, 7, DBROWN), C(58, 40, 7, DBROWN)]),
        ("Xương rồng", "xương rồng,cây cảnh,cactus", [S("M40 58 H20 V38", GREEN, 13), S("M60 48 H80 V26", GREEN, 13), R(36, 10, 28, 66, 14, GREEN), [L([(x, y), (x, y + 4)], LGREEN, 2.4) for x, y in ((44, 24), (56, 36), (44, 48), (56, 58), (50, 30))], blossom(50, 10, 12, PINK, YELLOW), pot()]),
        ("Mầm cây", "mầm,sống xanh,tái tạo", [S("M50 92 C50 76 48 62 52 48", DGREEN, 6), Leaf(51, 52, 8, 24, 42, GREEN, DGREEN), Leaf(51, 50, 94, 12, 44, LGREEN, GREEN), Wedge(50, 100, 34, 180, 360, BROWN, 14)]),
        ("Mặt trời vui", "mặt trời,nắng,mùa hè", [around(12, lambda i: [G([(43, 18), (50, 0), (57, 18)], ORANGE)]), C(50, 50, 28, YELLOW), face_dots(50, 46, 10), C(33, 55, 4.4, ORANGE), C(67, 55, 4.4, ORANGE)]),
        ("Mây trắng", "mây,trời,cloud", [Cloud(50, 50, 100, SKY), Cloud(50, 48, 88, W), face_dots(50, 52, 10)]),
        ("Mây mưa", "mưa,mùa mưa,thời tiết", [Cloud(50, 32, 100, GRAY), [Drop(x, y, 6, BLUE) for x, y in ((24, 78), (50, 90), (76, 78))]]),
        ("Cầu vồng", "cầu vồng,rainbow", [[A(60, 66, 54 - 10 * i, 180, 360, c, 10.4, cap="butt") for i, c in enumerate((RED, ORANGE, YELLOW, GREEN, BLUE))], Cloud(14, 68, 40, SKY), Cloud(106, 68, 40, SKY)]),
        ("Trăng khuyết", "trăng,đêm,ngủ ngon", [P("M66 4 C34 4 8 28 8 56 C8 84 32 100 56 100 C76 100 92 88 98 72 C70 82 42 66 42 40 C42 24 50 12 66 4 Z", YELLOW), Spark(76, 28, 13, GOLD), Spark(94, 52, 7, GOLD), A(28, 60, 6, 20, 160, INK, 2.4)]),
        ("Núi đồi", "núi,du lịch,phong cảnh", [C(90, 20, 14, YELLOW), G([(0, 92), (40, 20), (80, 92)], DGREEN), G([(40, 92), (78, 38), (116, 92)], GREEN), G([(30.5, 37), (40, 20), (49.5, 37), (44, 34), (40, 41), (35, 34)], W), R(0, 88, 116, 10, 5, LGREEN)]),
        ("Sóng biển", "sóng,biển,mùa hè", [P("M0 60 C10 20 44 8 66 22 C80 32 74 50 62 46 C66 36 52 32 46 40 C36 54 52 70 72 66 C88 62 94 52 112 52 V88 H0 Z", BLUE), S("M6 72 Q20 62 34 72 Q48 82 62 74 Q80 66 106 70", SKY, 5), S("M12 52 C18 32 40 20 58 23", W, 4), C(80, 22, 4, SKY), C(90, 36, 3, SKY)]),
        ("Giọt nước", "giọt nước,nước sạch,tiết kiệm", [Drop(50, 66, 36, BLUE), A(50, 66, 26, 110, 165, SKY, 6), face_dots(50, 66, 11, W)]),
        ("Ngọn lửa", "lửa,nóng,cháy", [P("M52 2 C56 24 86 34 86 66 C86 88 70 104 50 104 C30 104 14 88 14 66 C14 50 24 40 30 32 C30 44 36 50 42 50 C36 32 40 12 52 2 Z", RED), P("M52 40 C58 56 74 62 72 80 C70 94 62 102 50 102 C38 102 28 94 28 80 C28 70 36 62 40 58 C42 66 46 68 50 68 C46 58 48 48 52 40 Z", ORANGE), Drop(50, 88, 12, YELLOW)]),
        ("Bướm", "bướm,butterfly,mùa xuân", [E(28, 34, 28, 24, ORANGE), E(72, 34, 28, 24, ORANGE), E(32, 68, 21, 19, YELLOW), E(68, 68, 21, 19, YELLOW), C(24, 32, 9, YELLOW), C(76, 32, 9, YELLOW), C(32, 69, 6, PINK), C(68, 69, 6, PINK), S("M48 24 Q42 6 32 4", INK, 2.6), S("M52 24 Q58 6 68 4", INK, 2.6), R(44, 22, 12, 62, 6, INK)]),
        ("Ong mật", "ong,mật ong,bee", [E(40, 26, 17, 22, SKY), E(66, 24, 17, 22, SKY), G([(12, 54), (0, 60), (14, 66)], INK), E(54, 60, 44, 30, YELLOW), P("M36 33 C28 48 28 72 36 87 L49 90 C42 72 42 48 49 30 Z", INK), P("M60 31 C66 50 66 70 60 89 L71 85 C78 68 78 52 71 35 Z", INK), C(86, 52, 4, INK), A(84, 62, 7, 30, 140, INK, 2.4), S("M80 34 Q84 20 94 20", INK, 2.6)]),
        ("Mèo con", "mèo,thú cưng,cat", [G([(12, 8), (42, 28), (12, 50)], ORANGE), G([(88, 8), (58, 28), (88, 50)], ORANGE), G([(18, 18), (32, 28), (19, 38)], LPINK), G([(82, 18), (68, 28), (81, 38)], LPINK), E(50, 58, 42, 36, ORANGE), E(50, 70, 20, 15, CREAM), C(34, 52, 5, INK), C(66, 52, 5, INK), G([(45, 63), (55, 63), (50, 69)], PINK), S("M50 69 Q46 77 40 73", INK, 2), S("M50 69 Q54 77 60 73", INK, 2), L([(2, 62), (24, 66)], INK, 2), L([(4, 76), (24, 72)], INK, 2), L([(98, 62), (76, 66)], INK, 2), L([(96, 76), (76, 72)], INK, 2), L([(50, 25), (50, 36)], CRUST, 4)]),
        ("Chó con", "chó,cún,thú cưng,dog", [E(50, 54, 36, 38, TAN), E(14, 40, 13, 27, BROWN), E(86, 40, 13, 27, BROWN), E(50, 70, 24, 18, CREAM), C(36, 46, 5, INK), C(64, 46, 5, INK), Wedge(50, 79, 8, 0, 180, PINK, 11), E(50, 63, 9, 6.4, INK), S("M50 69 V76", INK, 2.4), S("M38 74 Q50 85 62 74", INK, 2.4)]),
    ]


if __name__ == "__main__":
    main()
