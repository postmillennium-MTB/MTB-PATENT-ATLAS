#!/usr/bin/env python3
"""Make a faint patent drawing bolder, the same way every time.

The full process (when to use it, how to choose, what never to do) is in
docs/drawing-cleanup.md. In short, this tool:

  1. takes the sheet out of the patent PDF at its full scanned size,
  2. turns it upright and cuts it to the figure,
  3. thickens every line evenly (strength 0, 1 or 2),
  4. shrinks it to 1400 px wide if it is wider.

It never draws, erases or moves anything. The only pixels it changes are the
ones touching a line that is already there. The one exception is --dust, off
unless asked for, which removes scanner specks that stand alone on blank paper.

It works in two steps, so nothing on a card changes by accident:

  PREVIEW (default): writes strengths 0, 1 and 2, a before/after picture, a
  check picture and report.txt into clean-out/. No drawing is touched.

    # which part of the sheet? writes the page with a pixel grid on it
    python3 tools/clean_drawing.py US10850799B2 --url <pdf link> --page 6 --rotate cw --show-page
    # try the three strengths on that part
    python3 tools/clean_drawing.py US10850799B2 --pdf sheet.pdf --page 6 --rotate cw --box 218,316,2900,2210
    # no PDF to be had: work from the picture already in the repo (weaker)
    python3 tools/clean_drawing.py pictures4/US1234567A.png

  APPLY: writes one strength into the drawings folder, rebuilds the thumbnail
  if the drawing leads a card, and writes the change note.

    ... same command ... --strength 1 --out pictures4/US10850799B2.png

The PDF link is the "source:" line of <number>.report.txt from the Fetch patent
figure workflow. Without --url or --pdf the tool looks the PDF up itself, which
only works where patents.google.com is reachable (not in the cloud sandbox).

  Which cards have faint drawings?  python3 tools/clean_drawing.py --survey 30

Needs Pillow, numpy and poppler-utils (pdfimages, pdftoppm, pdftotext).
Self-test: python3 tools/test_clean_drawing.py
"""
import argparse
import json
import subprocess
import sys
import tempfile
from pathlib import Path
from urllib.parse import unquote

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

sys.path.insert(0, str(Path(__file__).resolve().parent))
import drawing_note                                        # noqa: E402
import fetch_patent_figure as fetch                        # noqa: E402
from make_thumbs import find_header_band, flatten, thumb_path  # noqa: E402

REPO = Path(__file__).resolve().parent.parent

# These three numbers ARE the look of a cleaned-up drawing. They were recovered
# from the first cards done this way (US 10,668,968, 10,850,799 and 11,649,002,
# PR 622): with them the tool reproduces all ten of those pictures exactly.
FILTER = {0: 1, 1: 3, 2: 5}   # strength -> size of the square each ink dot grows to
MAX_WIDTH = 1400              # px; wider results are shrunk to this
SCAN_DPI = 300                # what USPTO and Google scans come at

PHONE = 390                   # width of a phone screen, in the page's pixels
INK = 128                     # darker than this is ink
MIN_GAP = 12                  # px: smaller white pockets are scan noise, not gaps
MOUTH = 150                   # px: a pocket cut off by thickening is reported up to this size
MANY = 150                    # more marks than this are drawn as dots, not circles
DUST_AREA = 12                # px: a speck no bigger than this...
DUST_CLEAR = 30               # ...with this much blank paper around it is dust
FAINT = 50                    # darkness (see darkness()) below which a drawing reads as faint;
FINE = 62                     # above this it is as dark as most. The middle drawing of the
                              # Atlas scores 65; the ones cleaned up in PR 622 were 42 to 60.
TURN = {"none": 0, "cw": -90, "ccw": 90, "180": 180}


# ---------------------------------------------------------------- the clean-up

def thicken(img, strength):
    """Grow every line by the same amount: 1 px a side at strength 1, 2 px at 2."""
    size = FILTER[strength]
    return img if size == 1 else img.filter(ImageFilter.MinFilter(size))


def finish(img):
    if img.width <= MAX_WIDTH:
        return img
    return img.resize((MAX_WIDTH, img.height * MAX_WIDTH // img.width), Image.LANCZOS)


# ---------------------------------------------------------------- getting the scan

def scan_from_pdf(pdf, page):
    """The page as it was scanned: the embedded image itself when the page is
    one full-page image, otherwise a render at the scan's resolution."""
    with tempfile.TemporaryDirectory() as tmp:
        rng = ["-f", str(page), "-l", str(page)]
        listing = subprocess.run(["pdfimages", "-list", *rng, str(pdf)],
                                 capture_output=True, text=True, check=True).stdout
        rows = [r.split() for r in listing.splitlines()[2:] if r.strip()]
        if len(rows) == 1 and int(rows[0][3]) >= 1500:
            subprocess.run(["pdfimages", "-png", *rng, str(pdf), f"{tmp}/p"], check=True)
            how = f"native scan, {rows[0][3]} x {rows[0][4]} px"
        else:
            subprocess.run(["pdftoppm", "-r", str(SCAN_DPI), "-gray", "-png", *rng, str(pdf), f"{tmp}/p"], check=True)
            how = f"rendered at {SCAN_DPI} dpi"
        files = sorted(Path(tmp).glob("p*.png"))
        if not files:
            sys.exit(f"error: page {page} of {pdf} gave no picture")
        img = Image.open(files[0]).convert("L")
        img.load()
    # European PDFs store the sheet as a stencil, which comes out as a negative:
    # white lines on black. A drawing sheet is mostly paper, so turn it back.
    if np.asarray(img).mean() < 100:
        img = ImageOps.invert(img)
    return img, how


def ink_box(img):
    return img.point(lambda v: 255 if v < 200 else 0).getbbox()


def auto_box(img):
    """Cut off the "U.S. Patent / Sheet n of m" line and the blank margin."""
    outer = ink_box(img)
    if not outer:
        sys.exit("error: the page is blank")
    top = find_header_band(img.crop(outer).convert("RGB"))
    inner = ink_box(img.crop((outer[0], outer[1] + top, outer[2], outer[3])))
    x0, y0 = outer[0] + inner[0], outer[1] + top + inner[1]
    x1, y1 = outer[0] + inner[2], outer[1] + top + inner[3]
    pad = 24
    # the margin above may reach up to the header line, never into it
    header = ink_box(img.crop((0, 0, img.width, y0))) if top else None
    return (max(0, x0 - pad), max(header[3] if header else 0, y0 - pad), min(img.width, x1 + pad), min(img.height, y1 + pad))


def turn_box(box, size, rotate):
    """Where a box on the page ends up after the page is turned."""
    (x0, y0, x1, y1), (w, h) = box, size
    return {"none": box, "cw": (h - y1, x0, h - y0, x1), "ccw": (y0, w - x1, y1, w - x0),
            "180": (w - x1, h - y1, w - x0, h - y0)}[rotate]


def grid(img, step=200):
    """The page with a labelled pixel grid, for reading off --box."""
    out = img.convert("RGB")
    d = ImageDraw.Draw(out)
    for x in range(0, out.width, step):
        d.line([(x, 0), (x, out.height)], fill=(90, 160, 255), width=2)
        d.text((x + 4, 4), str(x), fill=(200, 0, 0), font_size=34)
    for y in range(0, out.height, step):
        d.line([(0, y), (out.width, y)], fill=(90, 160, 255), width=2)
        d.text((4, y + 4), str(y), fill=(200, 0, 0), font_size=34)
    return out


# ---------------------------------------------------------------- the checks

def components(mask, diagonal):
    """Label connected areas of True. Returns (labels, sizes); 0 = not in one.
    diagonal: whether areas touching only at a corner are one area."""
    h, w = mask.shape
    edge = np.diff(np.pad(mask.astype(np.int8), ((0, 0), (1, 1))), axis=1)
    rows, starts = np.nonzero(edge == 1)
    ends = np.nonzero(edge == -1)[1]
    n = len(rows)
    parent = list(range(n))

    def root(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    first = np.searchsorted(rows, np.arange(h + 1)).tolist()
    s, e, reach = starts.tolist(), ends.tolist(), 1 if diagonal else 0
    for y in range(1, h):
        i, j, iend, jend = first[y - 1], first[y], first[y], first[y + 1]
        while i < iend and j < jend:
            if s[i] < e[j] + reach and s[j] < e[i] + reach:
                a, b = root(i), root(j)
                if a != b:
                    parent[max(a, b)] = min(a, b)
            if e[i] < e[j]:
                i += 1
            else:
                j += 1
    ids = np.unique(np.array([root(i) for i in range(n)], dtype=np.int64), return_inverse=True)[1] + 1 if n else np.zeros(0, int)
    # paint the runs back: +id where a run starts, -id where it ends
    paint = np.zeros((h, w + 1), np.int64)
    np.add.at(paint, (rows, starts), ids)
    np.add.at(paint, (rows, ends), -ids)
    labels = np.cumsum(paint, axis=1)[:, :w]
    return labels, np.bincount(labels.ravel(), minlength=(ids.max() + 1 if n else 1))


def remove_dust(img):
    """Blank out lone specks: tiny, with clear paper all round. A dot in a
    dotted line, a full stop or a shading dot has neighbours, so it stays."""
    ink = np.asarray(img) < INK
    labels, sizes = components(ink, True)
    out, removed = np.array(img), 0
    for i in np.nonzero(sizes <= DUST_AREA)[0]:
        if i == 0:
            continue
        ys, xs = np.nonzero(labels == i)
        y0, x0 = max(0, ys.min() - DUST_CLEAR), max(0, xs.min() - DUST_CLEAR)
        if ink[y0:ys.max() + DUST_CLEAR + 1, x0:xs.max() + DUST_CLEAR + 1].sum() == sizes[i]:
            out[max(0, ys.min() - 1):ys.max() + 2, max(0, xs.min() - 1):xs.max() + 2] = 255
            removed += 1
    return Image.fromarray(out), removed


def darkness(img):
    """How dark the lines look on a phone, 0 to 100: the drawing is shrunk to
    phone size, where a thin line blurs into gray, and the inked spots averaged."""
    size = (PHONE * 2, max(1, round(img.height * PHONE * 2 / img.width)))
    small = np.asarray(img.convert("L").resize(size, Image.BOX), float)
    inked = small < 245
    return float((255 - small[inked]).mean() / 2.55) if inked.any() else 0.0


def boxes_of(labels, wanted):
    """Bounding box of each wanted label."""
    if not len(wanted):
        return []
    ys, xs = np.nonzero(np.isin(labels, wanted))
    lab = labels[ys, xs]
    order = np.argsort(lab, kind="stable")
    ys, xs, lab = ys[order], xs[order], lab[order]
    cuts = np.nonzero(np.diff(lab))[0] + 1
    return [(int(x.min()), int(y.min()), int(x.max()), int(y.max()))
            for x, y in zip(np.split(xs, cuts), np.split(ys, cuts))]


def lost_gaps(before, after):
    """What the thickening did to the white between lines. Two lists of boxes:
    filled  white pockets that are gone (the eye of an 8, the space between two
            hatch lines);
    pinched small pockets that were open and are now cut off (the mouth of a 6,
            which then reads as an 8)."""
    was, sizes = components(np.asarray(before) >= INK, False)
    white = np.asarray(after) >= INK
    left = np.bincount(was[white], minlength=len(sizes))
    gone = np.nonzero((sizes >= MIN_GAP) & (left == 0))[0]
    now, now_sizes = components(white, False)
    # every pocket left was part of one earlier pocket; all but the largest
    # piece of that one have been cut off from it
    parent = np.zeros(len(now_sizes), np.int64)
    parent[now[white]] = was[white]
    largest = np.zeros(len(sizes), np.int64)
    np.maximum.at(largest, parent, now_sizes)
    cut = np.nonzero((now_sizes < largest[parent]) & (now_sizes <= MOUTH))[0]
    return boxes_of(was, gone[gone > 0]), boxes_of(now, cut[cut > 0])


def check_picture(after, filled, pinched):
    """The result with filled gaps circled in red, pinched-off ones in blue."""
    out = after.convert("RGB")
    d = ImageDraw.Draw(out)
    for boxes, color in ((pinched, (0, 90, 230)), (filled, (220, 0, 0))):
        for x0, y0, x1, y1 in boxes:
            if len(boxes) > MANY:   # hatching: circles would hide the drawing
                d.ellipse(((x0 + x1) // 2 - 3, (y0 + y1) // 2 - 3, (x0 + x1) // 2 + 3, (y0 + y1) // 2 + 3), fill=color)
            else:
                d.ellipse((x0 - 14, y0 - 14, x1 + 14, y1 + 14), outline=color, width=4)
    return out


def side_by_side(images, names, width=PHONE * 2):
    """The versions next to each other at phone size (two screen dots per px)."""
    small = [i.convert("L").resize((width, round(i.height * width / i.width)), Image.LANCZOS) for i in images]
    gap, top = 30, 56
    out = Image.new("L", (sum(i.width for i in small) + gap * (len(small) + 1), max(i.height for i in small) + top + gap), 255)
    d, x = ImageDraw.Draw(out), gap
    for i, name in zip(small, names):
        d.text((x, 12), name, fill=0, font_size=30)
        out.paste(i, (x, top))
        x += i.width + gap
    return out


# ---------------------------------------------------------------- command line

def first_drawings():
    res = subprocess.run(["node", str(REPO / "tools" / "first_images.js")], capture_output=True, text=True, check=True)
    return [unquote(s) for s in json.loads(res.stdout)]


def survey(count):
    """Print the faintest cards' lead drawings. Photos and shaded pictures are
    left out by their share of mid-gray; a pale mock-up can still slip in."""
    found = []
    for rel in first_drawings():
        if not (REPO / rel).exists() or rel.endswith(".svg"):
            continue
        img = flatten(ImageOps.exif_transpose(Image.open(REPO / rel))).convert("L")
        a = np.asarray(img)
        if ((a > 40) & (a < 215)).mean() < 0.12:
            found.append((darkness(img), rel))
    found.sort()
    print(f"{sum(d < FAINT for d, _ in found)} of {len(found)} lead drawings score under {FAINT} (faint). The faintest:")
    for d, rel in found[:count]:
        print(f"  {d:3.0f}  {rel}")


def parse_box(text):
    try:
        x0, y0, x1, y1 = (int(v) for v in text.split(","))
    except ValueError:
        raise argparse.ArgumentTypeError("use left,top,right,bottom in px, e.g. 218,316,2900,2210")
    if x1 <= x0 or y1 <= y0 or x0 < 0 or y0 < 0:
        raise argparse.ArgumentTypeError("right/bottom must be larger than left/top")
    return x0, y0, x1, y1


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("what", nargs="?", help="patent number (US10850799B2), or a picture already in the repo")
    ap.add_argument("--pdf", help="patent PDF already on disk")
    ap.add_argument("--url", help="direct link to the patent PDF")
    ap.add_argument("--page", type=int, help="page of the PDF the figure is on (page 1 = front page)")
    ap.add_argument("--rotate", choices=list(TURN), default="none", help="turn the sheet upright first: cw = clockwise")
    ap.add_argument("--box", type=parse_box, help="left,top,right,bottom of the figure, after turning; default: whole sheet without header and margin")
    ap.add_argument("--show-page", action="store_true", help="only write the page with a pixel grid, to read --box off")
    ap.add_argument("--dust", action="store_true", help="also remove specks that stand alone on blank paper")
    ap.add_argument("--strength", type=int, choices=[0, 1, 2], help="with --out: 0 none, 1 normal, 2 strong")
    ap.add_argument("--out", help="APPLY: write the chosen strength to this drawing file")
    ap.add_argument("--survey", type=int, metavar="N", help="only list the N faintest lead drawings in the Atlas (about a minute)")
    ap.add_argument("--preview-dir", default="clean-out", help="where previews go (default clean-out/, not committed)")
    a = ap.parse_args(argv)
    if a.survey:
        survey(a.survey)
        return 0
    if not a.what:
        ap.error("give a patent number or a picture (or --survey N)")
    if a.out and a.strength is None:
        ap.error("--out needs --strength; look at the preview first")
    if a.strength is not None and not a.out:
        ap.error("--strength goes with --out; the preview always shows all three")

    prev = Path(a.preview_dir)
    prev.mkdir(parents=True, exist_ok=True)
    from_picture = Path(a.what).is_file()
    if from_picture:
        if a.page or a.pdf or a.url:
            ap.error("--page, --pdf and --url go with a patent number, not a picture")
        name = Path(a.what).stem
        sheet = flatten(ImageOps.exif_transpose(Image.open(a.what))).convert("L")
        source = f"the picture {Path(a.what).name}, {sheet.width} x {sheet.height} px"
        print("NOTE: working from a finished picture. The patent PDF gives a better result; use this only when there is no PDF.")
    else:
        if not a.page:
            ap.error("--page is needed with a patent number")
        digits, name = fetch.parse_number(a.what)
        pdf = Path(a.pdf) if a.pdf else prev / f"{name}.pdf"
        if not a.pdf and (a.url or not pdf.exists()):
            fetch.download_pdf(digits, name, str(pdf), a.url)
        sheet, how = scan_from_pdf(pdf, a.page)
        source = f"page {a.page} of the patent PDF ({how})"
    # the header line is found on the page as it was printed, then the box turns with it
    whole = auto_box(sheet) if not (from_picture or a.box or a.show_page) else (0, 0, sheet.width, sheet.height)
    whole = turn_box(whole, sheet.size, a.rotate)
    if TURN[a.rotate]:
        sheet = sheet.rotate(TURN[a.rotate], expand=True)

    if a.show_page:
        dest = prev / f"{name}.p{a.page or 0}.grid.png"
        grid(sheet).save(dest)
        print(f"wrote {dest} ({sheet.width} x {sheet.height} px). Read left,top,right,bottom off the grid for --box.")
        return 0

    box = a.box or whole
    if box[2] > sheet.width or box[3] > sheet.height:
        ap.error(f"--box reaches outside the sheet ({sheet.width} x {sheet.height} px)")
    raw, dust = sheet.crop(box), 0
    if a.dust:
        raw, dust = remove_dust(raw)

    if a.out:
        out = Path(a.out)
        existed = out.exists()
        out.parent.mkdir(parents=True, exist_ok=True)
        result = finish(thicken(raw, a.strength))
        result.save(out, optimize=True)
        print(f"wrote {out} ({result.width} x {result.height} px, strength {a.strength})")
        did = [f"from {source}"]
        if TURN[a.rotate]:
            did.append({"cw": "turned 90° clockwise", "ccw": "turned 90° counter-clockwise", "180": "turned upside down"}[a.rotate])
        did.append("cut to %d,%d,%d,%d" % box)
        did.append({0: "lines not thickened", 1: "lines thickened (strength 1)", 2: "lines thickened (strength 2)"}[a.strength])
        if dust:
            did.append(f"{dust} scanner speck{'s' if dust > 1 else ''} removed")
        if result.width != raw.width:
            did.append(f"reduced to {result.width} px wide")
        lead = "Cleaned up" if a.strength or dust else "Taken again"
        if drawing_note.add(out, f"{lead} {', '.join(did)}. Nothing redrawn." + (" Replaces the earlier picture." if existed else "")):
            rel = out.resolve().relative_to(REPO).as_posix()
            if rel in first_drawings() or thumb_path(rel).exists():
                subprocess.run([sys.executable, str(REPO / "tools" / "make_thumbs.py"), "--force", rel], check=True, cwd=REPO)
            else:
                print("not a card's first drawing yet: no thumbnail made (tools/make_thumbs.py once it is)")
        return 0

    # preview
    lines = [f"{name}: {source}", f"box {','.join(map(str, box))}  ({raw.width} x {raw.height} px)  rotate {a.rotate}"
             + (f"  dust removed: {dust}" if a.dust else ""), "",
             "strength  darkness on a phone  small gaps: filled  pinched off"]
    versions, stats = [], []
    for s in FILTER:
        big = thicken(raw, s)
        filled, pinched = lost_gaps(raw, big) if s else ([], [])
        done = finish(big)
        done.save(prev / f"{name}.s{s}.png", optimize=True)
        if s:
            check_picture(big, filled, pinched).save(prev / f"{name}.s{s}.check.png", optimize=True)
        versions.append(done)
        stats.append(darkness(big))
        lines.append(f"{s:^8}  {stats[-1]:>12.0f}  {len(filled):>23}  {len(pinched):>11}")
    lines.append("")
    if stats[0] > FINE:
        lines.append(f"Already as dark as most Atlas drawings (over {FINE}): strength 0 is probably right.")
    elif stats[0] >= FAINT:
        lines.append(f"Borderline ({FAINT} to {FINE}): compare strengths 0 and 1 by eye.")
    else:
        lines.append(f"Faint (under {FAINT}). Start by looking at strength {1 if stats[1] >= FAINT else 2}.")
    lines.append("The numbers only suggest. Look at the check pictures (filled gaps circled in red, pinched-off ones in blue) before choosing.")
    side_by_side(versions, ["0: as scanned", "1: normal", "2: strong"]).save(prev / f"{name}.compare.png", optimize=True)
    report = "\n".join(lines)
    (prev / f"{name}.report.txt").write_text(report + "\n", encoding="utf-8")
    print(report)
    print(f"\npreviews in {prev}/: {name}.compare.png, {name}.s1.check.png, {name}.s2.check.png")
    return 0


if __name__ == "__main__":
    sys.exit(main())
