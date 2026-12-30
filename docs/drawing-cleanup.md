# Making a faint drawing clear

The set process for a patent drawing whose lines are too thin or gray to read
on a card, so nobody has to work it out again. It improves the **scan**. It
never changes what the patent shows.

**Jon starts it by saying**, in any words, something like:

- "Clean up the drawing on this card" (with the card's link or patent number)
- "The lines on US 9,988,122 are too faint, make them bolder"
- "Which cards have the faintest drawings?"

A Claude session then does the steps below, shows him before and after, and
opens a pull request. He merges.

![Four patent drawings before and after a strength 1 clean-up](drawing-cleanup/before-after.png)

## What it may and may not do

| Allowed | Never |
|---|---|
| Start from a better scan of the same figure | Draw, extend, straighten or trace a line |
| Turn the sheet upright, cut off the header and margin | Join a broken line or close a gap on purpose |
| Thicken **every** line by the same amount | Thicken or darken one part only |
| Shrink the finished picture to 1400 px wide | Erase, move or retype a label or reference number |
| Remove specks standing alone on blank paper (`--dust`, off by default) | Add color or shading, or run it through an AI image tool |

If a drawing can't be made readable within the left column, leave it, use
another figure, or set the patent aside in `RESEARCH_QUEUE.md`.

## When a drawing needs it

Run the preview and read the **darkness** number: how dark the lines look once
the drawing is shrunk to a phone screen, 0 to 100. The middle Atlas drawing
scores 65.

| Darkness as scanned | Do |
|---|---|
| Under 50 | Faint. Clean it up. |
| 50 to 62 | Borderline. Compare strengths 0 and 1 by eye; keep 0 if it reads fine. |
| Over 62 | Leave the lines alone. If it still looks poor, the problem is something else: too small, wrong figure, low-resolution copy. |

The number is a guide and the eye decides: it runs high when bold labels sit on
a pale drawing (Fig. 2 of US 10,668,968 scored 60 and was still faint).

`python3 tools/clean_drawing.py --survey 30` lists the faintest lead drawings.

## Steps

1. **Get the patent PDF.** The scan inside it (300 dpi, 2560 x 3300 px) is the
   best source there is. Its link is the `source:` line of
   `<number>.report.txt` from the **Fetch patent figure** workflow. Older runs
   are still on the `patent-figures/*` branches. From the cloud sandbox,
   patents.google.com is blocked but that patentimages link downloads.
   *No PDF?* Give the tool the picture in the repo instead. The result is
   rougher, because that copy was already shrunk once.
2. **Find the figure.** Page 1 of the PDF is the front page.
   ```bash
   python3 tools/clean_drawing.py US10850799B2 --url <pdf link> --page 7 --rotate cw --show-page
   ```
   writes the page with a pixel grid. Read off left, top, right, bottom for
   `--box`. With one figure on the sheet, skip this: the tool cuts off the
   header and margin itself.
3. **Preview.** Nothing on a card changes yet.
   ```bash
   python3 tools/clean_drawing.py US10850799B2 --pdf clean-out/US10850799B2.pdf --page 7 --rotate cw --box 218,316,2900,2210
   ```
   In `clean-out/`: `.compare.png` (strengths 0, 1 and 2 side by side at phone
   size), `.s1.check.png` and `.s2.check.png` (every small gap that filled in is
   circled in red, every small opening that got pinched shut in blue; dots
   instead of circles when there are more than 150) and `.report.txt`.
4. **Choose the lowest strength that reads well.** 1 is right nearly always.
   2 is for the rare scan still under 50 at strength 1. Then look at the check
   picture, at full size:
   - **Every reference number still reads as itself.** This is the real danger:
     go through the circled ones one by one. At strength 2 the mouth of each 6
     in Fig. 2A of US 9,004,137 closes, so 36 reads like 38 and 46 like 48:

     ![36 and 46 at the three strengths; at strength 2 they look like 38 and 48](drawing-cleanup/too-strong.png)
   - **No two parts have merged:** thin walls, seals, threads and hatching keep
     white between them. Hundreds of blue marks are normal in hatching. A
     filled gap inside a thread or a dark corner is fine.
     One between two parts the card talks about is not.
   - **Dashed and dotted lines still look dashed and dotted.**

   If strength 1 fails any of these, use strength 0 from the PDF, or a tighter
   `--box` so the figure is shown larger. That often helps more than thickening.
5. **Apply.** Same command, plus the choice and the drawing's file:
   ```bash
   ... --strength 1 --out pictures4/US10850799B2.png
   ```
   This writes the drawing, rebuilds its thumbnail if it leads a card, and
   writes the change note `updates/drawing-<name>.json`. Commit all three. For
   an existing drawing keep its file name and folder, so no card text changes.
   Same figure, same numerals, so the alt text stays right; if you changed the
   figure or the cut, check it.
6. **Pull request** with before and after pictures. Jon merges.

## The record of changed drawings

Any drawing that is changed, **even slightly**, is written down (Jon,
2026-12-30). The list is [`drawing-changes.md`](drawing-changes.md).

- `clean_drawing.py` and `rotate_picture.py` write the note themselves.
- Changed it some other way? `python3 tools/drawing_note.py <file> "<what was done>"`.
- After the merge the note becomes a row in the list, by itself.
- A pull request that changes an existing drawing without a note fails a check.

Cutting off the page margin and the "U.S. Patent / Sheet 1 of 5" line, and
shrinking a sheet to fit the page, happens to nearly every drawing in the
Atlas, so that alone is not listed.

## Undoing it

The earlier picture is never lost: open the drawing on GitHub, **History**, and
the version before the change is there. From a session:

```bash
git log --oneline -- pictures4/US10850799B2.png            # find the change
git checkout <that commit>^ -- pictures4/US10850799B2.png  # bring back the version before it
python3 tools/make_thumbs.py --force pictures4/US10850799B2.png
python3 tools/drawing_note.py pictures4/US10850799B2.png "Put back to the version before the clean-up."
```

For a drawing that was cleaned up before it was first added, run its row in the
list again with `--strength 0`: the page and the cut are written there.

## Where the settings come from

The look was set by the first three patents done this way: US 10,668,968, US
10,850,799 and US 11,649,002 (PR 622, Dec 24, 2026). The settings weren't
written down then. They were recovered on Dec 30 by matching the published
pictures against the patent PDFs, and the tool reproduces all ten exactly,
pixel for pixel: the native scan, each ink dot grown by one pixel on every side
(a 3 x 3 minimum filter), then Lanczos-shrunk to 1400 px when wider. The
contrast step PR 622 mentions left no trace: these scans are pure black and
white already.

Tried on Dec 30 at strength 1, darkness before and after:

| Drawing | As scanned | Strength 1 | Verdict |
|---|---|---|---|
| US 11,473,644 Fig. 1 (on a card) | 30 | 62 | Much clearer. Strength 2 clogs the hatching. |
| US D615,003 Fig. 1 (on a card) | 31 | 57 | Much clearer. |
| US 9,988,122 Fig. 1 (on a card) | 41 | 65 | Clearer. |
| US 9,004,137 Fig. 2A (set aside) | 68 | 80 | Not faint: the PDF scan is fine as it is. |
| US 7,815,055 Fig. 1 (set aside) | 78 | 84 | Not faint: the PDF scan is fine as it is. |
