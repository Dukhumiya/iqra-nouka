"""Builds src/games/letter-strokes.json: for each Arabic letter, the Amiri outline and the pen
strokes (centre lines, in writing order) that reveal it. Run: python3 scripts/letter-strokes.py
Needs fonttools, brotli, pillow, numpy, scipy, scikit-image. Stroke order is a best effort and
must be confirmed by a qari/teacher; fix a letter through its entry in LETTERS below."""
import json, math, sys
from pathlib import Path
import numpy as np
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
from skimage.morphology import skeletonize

ROOT = Path(__file__).resolve().parent.parent
# letter: (where the pen starts, first direction at a junction start, indexes of strokes to reverse)
LETTERS = {
    "ا": ("top",), "ب": ("right",), "ت": ("right",), "ث": ("right",),
    "ج": ("topleft",), "ح": ("topleft",), "خ": ("topleft",),
    "د": ("top",), "ذ": ("top",), "ر": ("top",), "ز": ("top",),
    "س": ("right",), "ش": ("right",),
    "ص": ("junction", (1, -1)), "ض": ("junction", (1, -1)),
    "ط": ("junction", (1, -1), [2]), "ظ": ("junction", (1, -1), [2]),
    "ع": ("top",), "غ": ("top",),
    "ف": ("junction", (-1, -1)), "ق": ("junction", (-1, -1)),
    "ك": ("topright",), "ل": ("top",),
    "م": ("junction", (-1, -1)), "ن": ("right",),
    "و": ("junction", (-1, -1)), "ه": ("top",), "ي": ("topright",),
}
SCORE = {
    "top": lambda x, y: -y, "right": lambda x, y: x - 0.3 * y, "topright": lambda x, y: x - y,
    "topleft": lambda x, y: -x - y, "left": lambda x, y: -x,
}
SIZE, W, OX, OY = 500, 1300, 400, 800

font = TTFont(ROOT / "public/fonts/amiri-arabic-400-normal.woff2")
font.flavor = None
font.save("/tmp/amiri.ttf")
upm = font["head"].unitsPerEm
scale = SIZE / upm
glyphs, cmap = font.getGlyphSet(), font.getBestCmap()
pil = ImageFont.truetype("/tmp/amiri.ttf", SIZE, layout_engine=ImageFont.Layout.BASIC)

def neigh(p, pix):
    x, y = p
    return [(x + dx, y + dy) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if (dx or dy) and (x + dx, y + dy) in pix]

def prune(pix, limit):
    for _ in range(3):
        for end in [p for p in pix if len(neigh(p, pix)) == 1]:
            walk, cur = [end], end
            while True:
                nxt = [n for n in neigh(cur, pix) if n not in walk]
                if len(neigh(cur, pix)) >= 3 or not nxt:
                    break
                cur = nxt[0]
                walk.append(cur)
            if len(neigh(cur, pix)) >= 3 and len(walk) < limit:
                pix.difference_update(walk[:-1])
    return pix

def trace(pix, hint, first):
    ends = [p for p in pix if len(neigh(p, pix)) == 1]
    if hint == "junction":
        js = [p for p in pix if len(neigh(p, pix)) >= 3]
        start = max(js or ends or pix, key=lambda p: -p[0] - p[1]) if js else max(ends or pix, key=lambda p: SCORE["right"](*p))
    else:
        start = max(ends or pix, key=lambda p: SCORE[hint](*p))
    strokes, seen, path, cur, pending = [], {start}, [start], start, []
    while True:
        nb = [n for n in neigh(cur, pix) if n not in seen]
        if nb:
            if len(path) > 1:
                ref = path[max(0, len(path) - 9)]
                d = (cur[0] - ref[0], cur[1] - ref[1])
            else:
                d = first or (0, 0)
            nxt = max(nb, key=lambda n: ((n[0] - cur[0]) * d[0] + (n[1] - cur[1]) * d[1]) / math.hypot(n[0] - cur[0], n[1] - cur[1]))
            if len(nb) > 1:
                pending.append(cur)
            seen.add(nxt); path.append(nxt); cur = nxt
        else:
            strokes.append(path)
            while pending and not [n for n in neigh(pending[-1], pix) if n not in seen]:
                pending.pop()
            if not pending:
                break
            cur = pending[-1]; path = [cur]
    return [s for s in strokes if len(s) > 6] or strokes[:1]

def rdp(pts, eps):
    if len(pts) < 3:
        return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    n = math.hypot(x2 - x1, y2 - y1) or 1
    i, dmax = max(((i, abs((x2 - x1) * (y1 - p[1]) - (x1 - p[0]) * (y2 - y1)) / n) for i, p in enumerate(pts[1:-1], 1)), key=lambda t: t[1])
    return rdp(pts[: i + 1], eps)[:-1] + rdp(pts[i:], eps) if dmax > eps else [pts[0], pts[-1]]

out, debug = {}, []
for ch, (hint, *rest) in LETTERS.items():
    first = rest[0] if rest else None
    name = cmap[ord(ch)]
    svg = SVGPathPen(glyphs)
    glyphs[name].draw(TransformPen(svg, (1, 0, 0, -1, 0, 0)))
    bp = BoundsPen(glyphs)
    glyphs[name].draw(TransformPen(bp, (1, 0, 0, -1, 0, 0)))
    bx0, by0, bx1, by1 = bp.bounds
    img = Image.new("L", (W, W), 0)
    ImageDraw.Draw(img).text((OX, OY), ch, font=pil, fill=255, anchor="ls")
    mask = np.array(img) > 128
    ys, xs = np.nonzero(mask)
    px0, py0 = xs.min(), ys.min()
    to_units = lambda p: (round(bx0 + (p[0] - px0) / scale), round(by0 + (p[1] - py0) / scale))
    labels, n = ndimage.label(mask, structure=np.ones((3, 3)))
    comps = sorted(range(1, n + 1), key=lambda i: -(labels == i).sum())
    body, marks = comps[0], sorted(comps[1:], key=lambda i: -ndimage.center_of_mass(labels == i)[1])
    width = 0.0
    strokes = []
    for k, i in enumerate([body] + marks):
        comp = labels == i
        thick = 2 * ndimage.distance_transform_edt(comp).max()
        width = max(width, thick)
        sy, sx = np.nonzero(skeletonize(comp))
        pix = prune(set(zip(sx.tolist(), sy.tolist())), thick * 0.9)
        if len(pix) < 8:
            cy, cx = ndimage.center_of_mass(comp)
            strokes.append([(cx - 2, cy), (cx + 2, cy)])
        else:
            found = trace(pix, hint if k == 0 else "topright", first if k == 0 else None)
            # A one-stroke letter is always written from the end the hint names.
            if k == 0 and len(found) == 1 and hint in SCORE and SCORE[hint](*found[0][-1]) > SCORE[hint](*found[0][0]):
                found[0].reverse()
            strokes += found
    for i in rest[1] if len(rest) > 1 else []:
        strokes[i].reverse()
    paths = []
    for s in strokes:
        pts = [to_units(p) for p in rdp(s, 1.2)]
        length = sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts, pts[1:]))
        paths.append({"d": "M" + "L".join(f"{x} {y}" for x, y in pts), "l": max(round(length), 40)})
    out[ch] = {"box": [round(v) for v in (bx0, by0, bx1, by1)], "d": svg.getCommands(), "w": round(width / scale * 1.35), "s": paths}
    debug.append((ch, mask[py0 - 20 : ys.max() + 20, px0 - 20 : xs.max() + 20], [[(p[0] - px0 + 20, p[1] - py0 + 20) for p in s] for s in strokes]))

side = max(max(v["box"][2] - v["box"][0], v["box"][3] - v["box"][1]) for v in out.values()) + 2 * max(v["w"] for v in out.values())
for v in out.values():
    x0, y0, x1, y1 = v.pop("box")
    v["vb"] = [round((x0 + x1) / 2 - side / 2), round((y0 + y1) / 2 - side / 2), round(side)]
(ROOT / "src/games/letter-strokes.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n")

if "--debug" in sys.argv:
    cell = 330
    sheet = Image.new("RGB", (7 * cell, 4 * cell), "white")
    colors = ["#d00", "#06c", "#0a0", "#c0c", "#f80", "#088"]
    for i, (ch, m, strokes) in enumerate(debug):
        im = Image.fromarray(np.where(m, 215, 255).astype("uint8")).convert("RGB")
        dr = ImageDraw.Draw(im)
        for j, s in enumerate(strokes):
            dr.line(s, fill=colors[j % 6], width=5)
            x, y = s[0]
            dr.ellipse((x - 12, y - 12, x + 12, y + 12), fill=colors[j % 6])
            dr.text((x - 5, y - 8), str(j + 1), fill="white")
        im.thumbnail((cell - 10, cell - 10))
        sheet.paste(im, ((i % 7) * cell + 5, (i // 7) * cell + 5))
    sheet.save("/tmp/strokes-debug.png")
print(len(out), "letters;", (ROOT / "src/games/letter-strokes.json").stat().st_size, "bytes")
