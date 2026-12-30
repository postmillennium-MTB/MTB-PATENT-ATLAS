# Update notes

One small JSON file per pull request, so PRs never edit the same lines.

A PR that adds or changes cards **does not** edit the end of `README.md`, the
top of `WHATS_NEW` in `index.html`, or any count (README "At a glance", meta
tags, share and banner text). Instead it adds one file here, named after the
change (`huffy-d319612.json`, `batch-20.json`; any name, just unique):

```json
{
  "readme": "Huffy gear shifting console, design patent US D319,612 (filed 1989, granted 1991, expired 2005). Tier v (verified on Google Patents).",
  "whats_new": {
    "go": "D319612",
    "en": "New card: Huffy's gear shifting console, a 1991 design patent",
    "fr": "Nouvelle fiche : la console de changement de vitesse de Huffy, un brevet de dessin de 1991"
  }
}
```

- `readme`: the changelog bullet text, without `- ` or the date. It is appended to `CHANGELOG.md` (the field keeps its old name).
- `whats_new`: required when the PR adds cards (`verify_data.js` fails
  otherwise); optional for other changes readers would notice. `go` is the
  ref of one card the line opens.
- `drawings`: for a drawing that was changed, however slightly. A list of
  `{"file": "pictures4/US1234567A.png", "change": "Turned 90° clockwise."}`;
  each becomes a row of `docs/drawing-changes.md`. `tools/clean_drawing.py` and
  `tools/rotate_picture.py` write these notes themselves
  (`drawing-<name>.json`), and `tools/drawing_note.py` writes one for any other
  change. Such a note needs no `readme` text; add it when the change is worth a
  changelog line.
- No date: the date is the day the note is applied on `main`, which is the day
  the change went live (Colorado time).

After merge, `.github/workflows/apply-updates.yml` runs
`tools/apply_updates.js` (writes the bullet and the What's new line, deletes
the note) and `tools/sync_counts.js` (every count), checks the result and
commits it to `main`. This README is the only file that stays in the folder.
