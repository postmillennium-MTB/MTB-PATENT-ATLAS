# Drawings folder 2 (`pictures2/`)

**New drawings go in this folder.** The original `pictures/` folder grew past
GitHub's 1,000-entry listing limit, which hides files in the web view and blocks
uploads, so the drawings were split in two (2026-11-30):

- `pictures/`: the first 522 files in alphabetical order (up to `US5550599A.png`), plus `thumbs/` and `placeholders/`.
- `pictures2/`: everything after that, and every new upload.

The split is arbitrary (not by patent number) on purpose: you never have to
work out which folder a patent belongs in. Thumbnails stay together in
`pictures/thumbs/` and are named after the drawing (`<name>.webp`), so file
names must stay unique across both folders. A card's `src` is
`pictures2/<file>` for files here and `pictures/<file>` for the older ones.

Keep each folder under about 600 files; `node tools/verify_data.js` prints a
note when one gets close. When this one fills up, start `pictures3/` the same way (done 2026-12-08: new bike drawings go in `pictures3/`; start `pictures4/` when it nears 600).

**2026-12-19:** this folder had reached 720 entries, so its last 131 files in
alphabetical order (from `US9404552B2.png` on) moved to `pictures3/`, and every
card path was updated. It now holds about 590. It stays closed: new uploads go to `pictures3/`.
