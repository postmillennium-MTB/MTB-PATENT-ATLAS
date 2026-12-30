#!/usr/bin/env python3
"""Self-test for clean_drawing.py. No network, no patent files; a few seconds.

    python3 tools/test_clean_drawing.py
"""
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
import clean_drawing as c  # noqa: E402

failed = 0


def check(name, ok):
    global failed
    failed += not ok
    print(("PASS  " if ok else "FAIL  ") + name)


def paper(w, h):
    img = Image.new("L", (w, h), 255)
    return img, ImageDraw.Draw(img)


def ink(img):
    return np.asarray(img) < c.INK


# thickening: even, and only next to existing ink
img, d = paper(60, 60)
d.line([(30, 10), (30, 50)], fill=0)
for s, width in ((0, 1), (1, 3), (2, 5)):
    check(f"strength {s} makes a 1 px line {width} px wide", ink(c.thicken(img, s))[30].sum() == width)
check("thickening never removes ink", bool((ink(c.thicken(img, 1)) >= ink(img)).all()))
check("blank paper stays blank", not ink(c.thicken(paper(40, 40)[0], 2)).any())

# a European sheet stored as a negative comes out as black lines on white
with tempfile.TemporaryDirectory() as tmp:
    neg = Image.new("L", (1800, 2400), 0)
    ImageDraw.Draw(neg).line([(200, 200), (1600, 2200)], fill=255, width=6)
    neg.save(f"{tmp}/neg.pdf", resolution=300)
    sheet, _ = c.scan_from_pdf(Path(tmp) / "neg.pdf", 1)
    check("a negative sheet is turned back to black on white", 200 < np.asarray(sheet).mean() < 255)

# size
check("a wide drawing is shrunk to 1400 px", c.finish(paper(2800, 1000)[0]).size == (1400, 500))
check("a narrow drawing keeps its size", c.finish(paper(900, 2000)[0]).size == (900, 2000))

# filled gaps: a small eye closes and is reported, a large one is not
img, d = paper(200, 100)
d.rectangle((20, 20, 27, 27), outline=0, width=2)    # 4 x 4 white eye
d.rectangle((100, 20, 160, 80), outline=0, width=2)
check("strength 1 keeps both openings", c.lost_gaps(img, c.thicken(img, 1)) == ([], []))
check("strength 2 fills the small one and says where", c.lost_gaps(img, c.thicken(img, 2)) == ([(22, 22, 25, 25)], []))

# a mouth pinched shut: a box open on one side by 2 px, like the top of a 6
img, d = paper(100, 100)
d.rectangle((30, 30, 45, 45), outline=0, width=2)
d.rectangle((44, 37, 45, 38), fill=255)
filled, pinched = c.lost_gaps(img, c.thicken(img, 1))
check("an opening pinched shut is reported", filled == [] and pinched == [(33, 33, 42, 42)])

# connected areas: corner-touching pixels are one area only when asked
m = np.zeros((4, 4), bool)
m[0, 0] = m[1, 1] = m[3, 3] = True
check("areas touching at a corner", len(c.components(m, True)[1]) - 1 == 2 and len(c.components(m, False)[1]) - 1 == 3)
u = np.array([[1, 0, 1], [1, 0, 1], [1, 1, 1]], bool)
check("a U shape is one area", c.components(u, False)[1].tolist() == [2, 7])

# dust: the lone speck goes, the dotted line stays
img, d = paper(300, 200)
d.point((250, 150), fill=0)
for x in range(20, 120, 8):
    d.rectangle((x, 40, x + 1, 41), fill=0)
out, n = c.remove_dust(img)
check("--dust removes the lone speck only", n == 1 and ink(out).sum() == ink(img).sum() - 1)

# the page header goes, the figure stays; boxes follow the page when it turns
img, d = paper(2560, 3300)
for x in (300, 1000, 1700):
    d.rectangle((x, 180, x + 450, 215), fill=0)
d.rectangle((600, 700, 1900, 2500), outline=0, width=4)
box = c.auto_box(img)
check("header line cut off, whole figure kept", box == (576, 676, 1925, 2525))
for turn, angle in c.TURN.items():
    turned = img.rotate(angle, expand=True).crop(c.turn_box(box, img.size, turn))
    straight = img.crop(box).rotate(angle, expand=True)
    check(f"box follows the page, rotate {turn}", turned.size == straight.size and turned.tobytes() == straight.tobytes())

# darkness: a thin line reads lighter than a thick one
thin, d = paper(2700, 1500)
d.line([(100, 100), (2600, 1400)], fill=0, width=2)
check("thin lines score fainter than thick ones", c.darkness(thin) < c.FAINT < c.darkness(c.thicken(c.thicken(thin, 2), 2)))

print(f"\n{'all passed' if not failed else str(failed) + ' FAILED'}")
sys.exit(1 if failed else 0)
