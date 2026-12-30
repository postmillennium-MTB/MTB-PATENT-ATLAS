#!/usr/bin/env python3
"""Write down that a drawing was changed, however slightly.

Jon's rule (2026-12-30): any drawing that is cleaned up or modified, even
slightly, is noted. The record is docs/drawing-changes.md. A pull request does
not edit that file (two open PRs would conflict); it carries a small note,
updates/drawing-<name>.json, and tools/apply_updates.js moves the note into the
record after the merge.

tools/clean_drawing.py and tools/rotate_picture.py call add() themselves. For a
change made any other way (another program, a hand edit, a sharper scan
uploaded over an old one), write the note by hand:

    python3 tools/drawing_note.py pictures4/US1234567A.png "What was changed, in plain words."
"""
import json
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent


def add(picture, change):
    """Append one change to the note for this drawing; returns the note's path."""
    path = Path(picture).resolve()
    try:
        rel = path.relative_to(REPO).as_posix()
    except ValueError:
        return None  # not a drawing in this repo (a test or a preview)
    note = REPO / "updates" / f"drawing-{path.stem}.json"
    data = json.loads(note.read_text(encoding="utf-8")) if note.exists() else {"drawings": []}
    data["drawings"].append({"file": rel, "change": change})
    note.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"noted in updates/{note.name}")
    return note


if __name__ == "__main__":
    if len(sys.argv) != 3 or not sys.argv[2].strip():
        sys.exit(__doc__)
    if not Path(sys.argv[1]).is_file():
        sys.exit(f"error: {sys.argv[1]} not found")
    if add(sys.argv[1], sys.argv[2].strip()) is None:
        sys.exit("error: that file is not in this repo")
