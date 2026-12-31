# Contributor reference — MTB Patent Atlas

The full contributor guide, moved here from CLAUDE.md on 2026-11-15 so that
sessions load a short CLAUDE.md and open only the section they need from this
file (`grep -n "^#" docs/reference.md`). Nothing was dropped in the move.
Where something here has gone stale, CLAUDE.md and the README's "Data schema"
win; a few known stale lines are corrected in place below:

- `tools/` now has its own `package.json` (Playwright for the smoke test).
  The page itself still has no build step and no runtime dependency.
- Cards take several images through `imgs[]`; the "one `img` field per entry"
  line in the batch workflow predates it.
- The blocked-site list is from September 2026; see CLAUDE.md "What this
  container can reach" for the current state.
- Since 2026-12-04 a PR no longer syncs counts, appends README bullets or
  adds `WHATS_NEW` lines: it adds `updates/<name>.json` and
  `apply-updates.yml` does the rest on `main` (see `updates/README.md`).
  Steps below that say otherwise are superseded.
- Count sync is now `node tools/sync_counts.js`; card wording rules are
  summarised in `docs/card-checklist.md`; expiry arithmetic is
  `node tools/patent_term.js`.

## Who you're building for

Jon (PMR / RedFoxRun) has no coding background and edits through GitHub's web
UI, not a local git client. That has concrete consequences:

- **Deliver complete files, not diffs or snippets.** He pastes whole files
  into GitHub's editor. If a change is large, say what changed and why, then
  hand over the full file (or, in this session, commit and push it directly).
- **Never say "add this line to your CSS/JS."** Make the edit yourself.
- **Explain tradeoffs, not just the answer.** He thinks in costs and
  benefits, not right-answer/wrong-answer. Say what a choice gives up.
- **Never invent a patent number, URL, date, or assignee.** An honest gap
  (`num: null`, `conf: "l"`) beats a plausible-looking fabrication — this
  dataset gets used in advocacy contexts where credibility is the asset.
- **Ask before restructuring.** A refactor that touches the whole file means
  a full re-review on his end. Worth it sometimes; always flag it first.

## The non-negotiables

1. **One file.** `index.html` contains everything — markup, CSS, JS, and the
   entire dataset. No build step, no bundler, no npm, no `package.json`. It
   must keep working when someone just double-clicks it.
2. **It will be iframed.** Every release is embedded on
   postmillenniumrenaissance.com and often in a Pinkbike article (see
   README's "Embedding in Pinkbike" section for the known `position: sticky`
   /`position: fixed` iframe quirk). Don't design a feature that assumes a
   top-level browsing context.
3. **Mobile-first CSS.** Base rules are the phone layout; `@media
   (min-width: …)` adds desktop. Never the reverse.
4. **No committed test suite.** The README's "Tech stack" line describing a
   jsdom harness documents a verification *method* used during development
   sessions, not a checked-in test file — there is no `package.json`, no
   `node_modules`, no test directory in this repo. Don't assume `npm test`
   exists. See **Verifying a change**, below, for what actually exists.

The former non-negotiable #2 capped this project at two Google Fonts total
(Barlow, Barlow Condensed) to keep font-loading weight down for the iframed/
mobile embed case. Removed 2026-09-20 at the user's explicit request — no
longer a hard constraint. Still weigh load weight before adding an external
dependency (this stays a single-file, no-framework, no-CDN-script project
per rule 1 above), but a new Google Font is no longer something that needs
special justification. The four visual themes each now carry their own
display font (Nunito/WMBC, Bitter/COMBA, Anton/CAMBA, IBM Plex Mono/CAMBR)
loaded via the same `<link>` in `<head>`, layered onto `--font-display`
per theme rather than replacing Barlow/Barlow Condensed, which remain the
shared body font and the `:root` fallback.

## File map

| Path | Contents |
|---|---|
| `index.html` | Everything: `<head>` meta/SEO tags (lines ~1–20), `<style>` (~21–400), body markup (~402–503), `<script>` (~504–end) — which itself opens with the data registries (`CATS`, `BRAND_HQ`, `BADGES`, `BADGE_TIPS`, `INVENTORS`, `BRANDS`, then the `D` array of patent entries, then `FIGHTS`) before the rendering/filtering logic. **Line numbers drift with every edit — `grep -n` for the constant name rather than trusting a remembered line number.** |
| `README.md` | Full public documentation: at-a-glance stats table, feature tour, data schema reference, confidence-tier and sourcing rules, methodology, with a pointer to `CHANGELOG.md`, the chronological changelog that's the closest thing this repo has to commit history in prose (moved out of the README on 2026-12-19). |
| `RESEARCH_QUEUE.md` | **The repo's system of record for leads not yet in `D`.** Candidate patents, submitted numbers that conflict with existing entries, and research leads triaged out of GitHub issues. Resolved items are struck through in place with a note on what was found and whether the atlas changed, rather than deleted — the dead ends are the point, since the same wrong number tends to get resubmitted. Jon files leads as GitHub issues (that's what's convenient from the web UI); a session's job is to triage the issue into this file and close it, so there is one durable home and not two that drift apart. Check this file before starting a research pass — a lead you're about to chase may already be recorded here as resolved or as a known dead end. |
| `tools/` | Repo tooling, not runtime: `fetch_patent_figure.py` (downloads a patent PDF, picks out the drawing sheets, crops the margin and the "U.S. Patent / Sheet n of m" header, emits candidate PNGs plus a report of the PDF's own front page), `verify_data.js`/`smoke_test.js` (the parse/schema/bilingual check and the real-browser smoke test — see **Verifying a change** below), `package.json` (Playwright as a dev dependency for the smoke test only — `tools/node_modules` is gitignored), and `tools/README.md` documenting all of it. Paired with two `workflow_dispatch`/automatic GitHub Actions jobs: `.github/workflows/patent-figure.yml` (figure fetching, manual) and `.github/workflows/verify-data.yml` (the two checks above, automatic on every PR and push to `main`). Deliberately stops short of choosing which figure to use or writing `imgAlt` — both are editorial. Nothing here is loaded by `index.html`; deleting the directory changes nothing a reader sees, so it does not breach the single-file rule. `make_thumbs.py` + `first_images.js` (build the card thumbnails in `pictures/thumbs/` — see the `pictures/` row; paired with `.github/workflows/thumbs.yml`, which opens a PR with new thumbnails after a push to `main` that touches `pictures/` or `index.html`, and which like the other workflows is untested until its first real run). |
| `pictures2/` | Second drawings folder (2026-11-30): GitHub truncates a folder over 1,000 entries, so the drawings were split alphabetically at `US5550599A.png` (`pictures/` keeps the first 522, `pictures2/` the rest). `pictures2/` filled up too; on 2026-12-19 its last 131 files (from `US9404552B2.png` on) moved to `pictures3/`, which leaves `pictures2/` under 600. `pictures3/` reached 581 files on 2026-12-22, so **new uploads go to `pictures4/`** (start `pictures5/` when it nears ~600; `ls pictures4 | wc -l` to check); a card's `src` names the folder the file is in; file names stay unique across all the drawing folders (thumbnails are keyed by name). Non-bike drawings live in `pictures-not-a-bike/`. Keep each folder under ~600 files. |
| `pictures/` | Patent drawing images referenced by individual entries' `img` field. Two naming patterns coexist: `US<number><kindcode>.png` (e.g. `US7665929B2.png` — the majority pattern) and a few bare-number files from an earlier pass (`9102378.png`). Prefer the full `US<number><kind>.png` form for anything new. **`pictures/thumbs/<name>.webp`** (added 2026-10-09) holds a ≤400 px WebP of each entry's *first* drawing (`imgs[0]`, else `img`), generated by `python3 tools/make_thumbs.py` — trims the white margin, drops the "U.S. Patent / Sheet n of m" header band when it detects one, never picks a different sheet. The card views in `index.html` load these, not the full-size files (the first drawings alone are 64 MB); a missing thumbnail falls back to the full-size drawing, so a gap costs speed, not correctness, and `verify_data.js` lists it. Don't hand-edit files in `thumbs/`; regenerate. **Because the first drawing is the thumbnail, the order of an entry's `imgs[]` is now visible in every list view** — put the most recognisable figure first. `pictures/placeholders/` is where art for entries with *no* drawing goes (see `PLACEHOLDER_IMG`). |
| `favicon.ico`, `favicon-32x32.png`, `apple-touch-icon.png` | Site favicons. No reason to touch these for a data addition. |
| `p/<ref>/index.html`, `404.html` | **Generated per-card link-preview pages (added 2026-11-12). Never edit by hand.** One page per card (and per `REF_ALIASES` old ref) with that card's title, description (`hook`, else `s` minus docket-history openers and process-narration sentences) and first drawing in its `og:`/`twitter:` tags; it forwards the reader to `SHARE_BASE_URL#p=<ref>`. The card's Share button copies this address (`CARD_PAGE_BASE_URL`/`cardShareUrl()` in `index.html`). Built by `node tools/build_card_pages.js` (`--check` to test, `--refs` for the ref list); `.github/workflows/card-pages.yml` opens an "Update card link pages" PR after `index.html` changes on `main`. `404.html` forwards a `p/<ref>/` with no page yet to `#p=<ref>`, so a new card's link works before that PR is merged. The generator copies `cardRef()`'s rule; `smoke_test.js` fails if they ever disagree, so change both together. |
| `social-preview.png` | The `og:image`/`twitter:image` social-card asset (1000×852), referenced by absolute URL in `index.html`'s `<head>`. Not loaded by the page's own runtime code — only fetched by link-preview bots. |
| `citations/index.html` | **Patent Citation Map (added 2026-11-13). Generated; edit `tools/citation_map/src.html`, not this file.** A standalone single-file page: each connected Atlas card is a dot, a line joins two cards when a patent on one cites a patent on the other per Google Patents, dots sized by how many Atlas cards cite them, with a by-filing-year layout, an "outside the Atlas" toggle and two ranked tables. English only, one neutral look (not the four themes). **Since 2026-11-14 the same map is also the Atlas's Citations tab** (`#tab=cite`; `renderCite()` and the `CITE` state object, just before `renderFights()`; CSS classes `cm-` prefixed; chrome strings are the `cmap*` keys in `T`, not `cite*`, which belong to "cite this entry"). The tab reads the `CITE_MAP` line in `index.html` (card refs, links, outside patents) and takes titles, categories and years live from `D`, so it follows the four themes and French. `CITE_MAP` is generated: rebuild it with `tools/citation_map/update_atlas_tab.py`, never by hand. **The tab's map is 3D (2026-11-14):** a force layout in x/y/z drawn on a 2D canvas with hand-written yaw/pitch rotation and perspective (`citeProj`), no library; drag rotates, Shift/right-drag pans, wheel/pinch zooms, arrow keys rotate, and the web layout auto-spins until touched. The by-year layout keeps x = filing year and rotates the depth. The standalone page is still 2D. `TAB_ICON_ONLY` lists the tabs drawn as an icon with no visible word (Fights, Match, Citations); their label span stays in the button for screen readers. `smoke_test.js` opens the tab and fails on a `CITE_MAP` ref that names no card. Layout (2026-11-14): at 900 px and wider the details panel sits below the map in two columns and a `.cm-sel` chip over the map names the selection; a Rotate / Move dots toggle (`CITE.tool`, `data-cm-tool`, overlaid bottom-left on the map so phones find it) lets a drag on a dot pull it through the layout (`citeUnproj`, `n.held`). `smoke_test.js` fails when a `CITE_MAP.ext` patent matches an Atlas card (stale build). **Controls added since (2026-12-17 to 12-21):** a View control (`CITE.view` map|metro|blueprint|trail, `CITE_VIEWS`, key `pmr-patent-atlas-constellation-view`, hash `&view=`; Metro is a flat layout built by `citeMetroLayout` that hides outside patents and uses the Lucide `diagram-sankey` icon), a Grid switch (`#cmGrid`), Stay put / Spring back for dropped dots, a Spread out / Put back button on the selection chip (`citeSpread`), and three small buttons under Fit: Back (`#cmBack`, `CITE.back`, `CITE_BACK_MAX` 30), Forward (`#cmFwd`, `CITE.fwd`, cleared by any fresh pick) and a relabel button (`#cmLbl`, `citeRelabel`, shown only when more than `CITE_RELABEL_MIN` = 25 dots are highlighted; each press names the next best-ranked unseen set, same size as the first page). The standalone page is kept for links already shared. Its data block is a snapshot taken on the date shown on the page, so it does not follow `D` automatically: rebuild with the steps in `tools/citation_map/README.md` (needs `patents.google.com` reachable). It links to cards as `SHARE_BASE_URL#p=<ref>`, so a changed ref leaves a dead link there until the next rebuild. Carries the same license comment and `.pmr-license` footer as every other page. |
| `match/index.html` | **A redirect only, since 2026-10-23.** Patent Match (pair a patent drawing with its description) now lives inside `index.html` as the **Match** tab (`#tab=match`; `renderMatch()` and the `MG` state object, next to `renderFights()`; CSS under "Patent Match view", every class `mg-` prefixed; chrome strings are the `match*` keys in `T`). It reads `D` live through `matchPool()` (every entry with a drawing and an `s` or `w`), so there is no `MATCH_DATA` snapshot to regenerate any more; do not recreate one. The description shown is `matchTeaser()`: the first `MATCH_TEASER_MAX` (200) characters of the entry's own `s` (else `w`) with card-link markup stripped, cut at a word boundary. That is still the known quality gap: it often leads with filing details instead of the mechanism; hand-written teasers would need a new optional entry field and Jon's OK. This file stays because `postmillenniumrenaissance.com/atlas/match` (a wrapper page in the `pmr-website` repo) and older shared links point at it; it forwards to `../index.html#tab=match`, adding `&lang=fr` if the old page's `pmrMatchLang` preference was French. `tools/smoke_test.js` plays a full round on the Match tab. **Game modes (added 2026-11-13):** `MATCH_MODES` is the chip row (`{key, tkey, lede, render, restart}`; `key` is the `#mode=` link value, so renaming one breaks links). Pairs stays first and default. Guess the decade, Timeline and Daily drawing read `gamePool()`, which drops drafts, `np` cards, duplicate drawings and every file stem in `GAME_HIDDEN_DRAWINGS` (end of the data block): thumbnails that still show a printed date or patent number. If you re-crop one of those thumbnails, take it off the list; if a new drawing's thumbnail shows a date or number, add it. Game images use `gamePicMissing`, never `thumbFallback` (the full sheet shows the date). The Daily drawing is a date-hashed pick that excludes the day's `patentOfTheDay()`; its streak lives in `localStorage` (`DAILY_STORAGE_KEY`) as a convenience only. `smoke_test.js` plays one round of each. |

## The data model

Everything a reader sees comes from four things defined near the top of the
`<script>` block, in this order: `CATS`, `BRAND_HQ`, `BADGES`/`BADGE_TIPS`,
`INVENTORS`, `BRANDS`, the `D` array, and `FIGHTS`. `grep -n "const CATS\|const D = \|const FIGHTS"`
to relocate them — they move as the file grows.

### The atlas is bilingual (English/French) — every text field is `{en, fr}`

As of a language-switcher feature merged 2026-09-10, every reader-facing text
field — `t`, `s`, `w`, `imgAlt` on `D` entries; `title`, `sub`, `stakes`,
`outcome` on `FIGHTS`; the `CATS`/`BADGES`/`BADGE_TIPS`/`STATUS_WORD`/
`NATOFFICE.full`/`JUR_LANG` registries — is stored as `{en: "...", fr: "..."}`,
not a plain string:

```js
t: {en:"Title (US 1,234,567)", fr:"Titre (US 1 234 567)"},
```

Fields that are **not** translated and stay plain strings: `a` (assignee,
mostly proper nouns), `num`/`nums`/`j`/`pt`/`cat`/`st`/`exp`/`b`/`who`/`conf`/
`img` (all codes or file paths, not prose), and on `FIGHTS`, `combatants`/
`era` (same reasoning).

**By design, proper nouns and assignee names are left untranslated in the
French text too.** Company, brand, product, person, and place names, and the
names of cited documents (a patent's own title, an article title), stay in
their original form inside `fr` strings exactly as they appear in `en` — "Trek,"
"Horst Link," "Split Pivot," "Spoke & Blossom's *Gear Profile*." This is a
deliberate rule, not a gap a translation pass should "fix": a patent's quoted
title is its identity on the record, and translating a brand or an assignee
would break search and make the entry harder to match against the USPTO or
Google Patents. A common noun *around* a proper name is still translated ("the
Rocky Mountain rear-suspension patent" → "le brevet de suspension arrière
Rocky Mountain"). When reviewing French text, don't flag an untranslated proper
noun as an omission.

**Read a field with `tx(field)`**, never `field` directly or `field.en`
directly — `tx()` returns the current-language string, falls back to English
if the current language's translation is missing, and — critically —
**returns the value unchanged if it's still a plain string**, so an entry
added before this feature (or before you've written its French) renders
correctly rather than breaking:

```js
function tx(field){
  if(field==null) return field;
  if(typeof field==="object") return field[state.lang] ?? field.en ?? "";
  return field; // not yet converted to {en,fr} — render the plain string as-is
}
```

Use `txEN(field)` instead of `tx()` only for the handful of places that must
stay stable across a language switch: the deep-link/DOM-id slug (`_REF`) and
the literal English substrings `FIGHTS[].cards` matches titles against
(`fightCardMatches`). `catLabel()`/`badgeLabel()`/`badgeTip()`/`statusWord()`/
`natOfficeFull()`/`jurLangName()` are the equivalent accessors for those
registries. Chrome strings (buttons, labels, tooltips — not entry data) live
in a separate `T = {en:{...}, fr:{...}}` object read via `t(key, ...args)`.

**A page-level banner** (`MT_UNREVIEWED = true`, shown via `#mtBanner`) tells
readers the French entry text is AI-drafted and hasn't been checked by a
French speaker against the English original — this is the atlas's own
"never inflate certainty" discipline applied to itself, and it says so in
both languages. **Do not remove the banner or flip `MT_UNREVIEWED` to
`false`** without an actual review pass confirming the French is accurate.
The banner text (`mtBannerText`, in both `T.en` and `T.fr`) hardcodes the
current entry count ("all N patent entries") — it's a hardcoded count string
like the four described in **Keeping counts in sync** below, and needs to
move in step with them.

**When adding a new entry:** write both `en` and `fr` from the start —
that's the current convention, decided explicitly when this note was last
updated (ask the user again if it's been a while and the codebase's own
practice looks like it's drifted). Writing English-only and leaving French
to a later pass is not an error — `tx()`'s fallback renders it correctly —
but it reopens the exact gap a full translation pass just closed, so treat
it as a deliberate exception to flag in the changelog, not a shortcut to
take by default.

### `D` — the patent entries (this is what you'll edit most)

```js
{
  y: 1996,                    // year filed (required)
  g: 1997,                    // year granted, or null if still pending
  t: {en:"Title (US 1,234,567)", fr:"Titre (US 1 234 567)"}, // headline patent number in the title when one exists
  a: "Assignee / inventor",   // free text, shown on the card — NOT translated (see above)
  num: "1234567",             // primary patent number — plain digits, no commas, no "US" prefix
  nums: ["1234567","7654321"],// OPTIONAL — only when a real portfolio needs multiple linked numbers
  sn: ["US20060197306"],         // OPTIONAL — search only, never shown: publication/application numbers the text no longer prints
  pt: "design",               // OPTIONAL — omit for utility patents; "design" changes the exp-term math
  cat: "susp",                // susp | fork | drive | wheel | comp | emtb | frame | transport
  st: "active",               // active | expired | pending | unknown
  exp: 2017,                  // estimated expiry year, or null — see the expiration rule below
  j: "DE",                    // OPTIONAL — omit entirely for US filings; see the jurisdiction table below
  np: true,                   // OPTIONAL — confirmed no patent exists; true | "trademark" | "standard" | "secret" — see "Entries with no patent" below
  b: ["litigated"],           // zero or more of: licensor | acquired | givenaway | litigated | priorart
  who: ["Trek"],              // filter tags — every value MUST already exist in BRANDS or INVENTORS
  conf: "v",                  // v = verified | m = story confirmed, number unverified | l = draft
  hook: {en:"…", fr:"…"},     // OPTIONAL — one-line opener, EN ≤120 / FR ≤140 chars (verify_data.js hard-checks); written only from this card's own s/w, no new facts, no process narration, no investment/"moat" language. Shown on tiles, card tops, auto rabbit holes and the per-card link previews
  clever: {en:"…", fr:"…"},   // OPTIONAL — "The clever bit": one sentence on how the mechanism works, EN ≤200 / FR ≤240 (verify_data.js hard-checks); written only from this card's own s/w/long, no new facts, no markup. Shown first in the open card. Not for lawsuits, design patents or company-history cards
  s: {en:"Factual summary...", fr:"Résumé factuel..."},   // 1–3 sentences: what the patent covers and its history
  w: {en:"Why it matters...", fr:"Pourquoi c'est important..."} // editorial payoff — what changed because of this patent
  // img: "pictures/US1234567A.png",   // OPTIONAL — only if a drawing was actually sourced and viewed — NOT translated
  // imgAlt: {en:"…", fr:"…"},         // required alongside img — describe what figure/number is shown, both languages
  // searchUrl: "https://patents.google.com/?inventor=Jane+Doe", // OPTIONAL — see below — NOT translated
  // recordUrl: "https://euipo.europa.eu/eSearch/#details/designs/015091656-0001", // OPTIONAL — direct link to an official record Google Patents doesn't index (EU RCDs); wins over searchUrl — NOT translated
  // long: {en:"…", fr:"…"},           // OPTIONAL — see below — a deeper narrative, rendered as an inline <details> disclosure below w
}
```

### Entries with no patent

Two different situations both have `num: null`, and the card must not blur them:

1. **Patent not yet located** (may or may not exist). `num: null`, no `np`,
   usually `conf: "l"`. The card keeps "Filed / Granted" and the Google
   Patents search link, because a patent may still turn up. Titles say so
   plainly when useful ("no patent located", "numbers unknown").
2. **Confirmed no patent.** Set `np`. Use it only when a primary source says
   so: the maker or inventor directly (Hadley, Banshee), an open-standard
   publication (ISIS, Boost), a registered trademark in place of a patent (GT
   Triple Triangle), or the company's stated trade-secret policy (Garbaruk).
   "Our searches found nothing" alone is case 1, not case 2.

`np` values: `true` (plain no patent), `"trademark"`, `"standard"` (open
standard) or `"secret"` (trade secret). An `np` entry must have `num: null`,
no `nums`, `g: null`, `exp: null`, `st: "unknown"`; `y` is the product's
introduction year, not a filing year. Do not add "(no patent)" / "(sans
brevet)" to the title: the "no patent" pill carries that (ISIS precedent). A
title may still say what it is instead ("— the trademark, not the patent").
Images are the maker's own drawings or marketing art with a visible source
caption and no patent link. The card then shows
"Introduced" / "Patent: none (…)" instead of "Filed" / "Granted", a "no patent"
pill instead of "unknown", no Google Patents link, and cites as "no patent".
`verify_data.js` enforces the field rules, and fails a title that says "(no
patent)", "not a patent", "not the patent", "un-patent" or "patent-free"
without `np`.

**`searchUrl`** overrides the card's auto-built "Search related patents on
Google Patents" link with a specific URL you supply. The auto-built version
(no `num`, US jurisdiction) constructs a query from the assignee name and
title — a reasonable default, but sometimes a hand-picked query finds the
right person or company far better than that guess can, most obviously an
inventor-name search (`?inventor=First+M.+Last`) for a `num:null` entry
where the actual patent hasn't been identified yet but the *inventor* is
known — added first for Joe Breeze's JBX1 entry, whose real name (Joseph T.
Breeze) differs from how he's credited (`a: "Joe Breeze"`), so the
auto-built query would never have found it. `searchUrl` wins over every
other branch of that link's logic, including a numbered/`nums` entry — set
it deliberately, and update or remove it if a real patent number gets added
to the same entry later, since nothing checks the two stay in sync
automatically.

**`nogp: true`** keeps a card's number but shows no Google Patents link, on
the card or under its drawings. Use it only when Google files a different
document under the same number: the 1869 Meyer wheel card (FR 86,705) shares
its number with a 1966 French patent on Google Patents.

**Before finalizing `img`/`imgs` on any entry, check `pictures/` for every
number in that entry's `num` and `nums[]`, not just the one you were pointed
at — and only after your checkout has been synced with `origin/main`.** A
`ls pictures/` against a stale tree answers "what did I have at session
start," not "what is in the repo": on 2026-10-09 the DT Swiss US 10,343,741
entry was added reporting "no drawing yet" when two sheets had been uploaded
the day before, because the check ran before the sync (the fetch's own file
list showed them, unread). Sync first (workflow step 0), then run the check,
then read the `pictures/` lines of the fetch/merge file list.

**Don't rely on this per-entry check alone.** An upload can land for an entry
that *already exists without an image* and that nobody is editing — the
Hypershell exoskeleton entry shipped without its two sheets, both already in
`pictures/`, for exactly that reason. So at the start of any data session,
also run `node tools/verify_data.js` and read its **unreferenced drawings**
block (it lists every file in `pictures/` that no entry's `img`/`imgs`
references, split into patents with no wired-in sheet and extra sheets of
patents that have one). Wire in or knowingly skip each one, and note a
deliberate skip in the changelog — some extra sheets are left out on purpose,
which is why the check is informational and doesn't fail CI. Jon sometimes uploads several sheets for a single patent directly
through GitHub's web UI ahead of a data session, without saying so in the
request — the base file (`<NUM><KIND>.png`) plus numbered variants
(`.1.png`, `.2.png`, `.3.png`, ...). A session that only looks up the sheet
it was explicitly told about will miss the rest. Run
`ls pictures/ | grep -i <NUM>` for each number the entry touches (the
2026-09-30 session that added Lauf's foundational patent found one used
sheet and missed three more sitting in `pictures/` under the same number —
caught a session later only because Jon asked directly). This applies on
every entry that touches a patent number, new or existing — an entry can
gain a newly-uploaded sheet between sessions with no other signal that it
happened. If multiple sheets show genuinely different embodiments (e.g. a
patent's own drawings covering both a front and a rear application), that's
itself evidence for how broadly the patent's claims reach — worth reflecting
in `s`, not just in which sheets get wired into `imgs[]`.

**`long`** is a second, deeper layer of narrative for the rare entry that has
more well-sourced substance than `s`/`w` should carry on their own — added
2026-09-26 for cases like a patent's own Background section naming an
earlier, unpatented product as prior art, or a company history documented
across multiple independent articles. It renders as a native `<details>`
disclosure at the bottom of the card body (same zero-JS-to-open pattern as
the multi-number `.gp-list` block and the share menu — see the comment above
`.share-menu` in `index.html`), so it costs nothing on cards that don't use
it and needs no new JavaScript to open/close. Write multiple paragraphs by
separating them with a literal `\n\n` in the string; single-paragraph is
fine too.

**This is an escape valve, not a new default.** The **Prose style: avoid AI
tells** rules below — especially "say it once," don't pad a gap, don't
restate a caveat — apply to `long` exactly as they apply to `s`/`w`; a
`long` field is not permission to relax them because there's now more room.
Most entries should never have one. Reach for it only when there's genuine
additional substance (a documented legal/technical angle, a company history
worth telling in the founders' own words) that would otherwise force `s`/`w`
to either omit something worth keeping or bloat the default card view for
every reader — not as a place to dump biographical color that doesn't
actually serve the entry's point just because a source happened to include it.

**Linking one card to another:** write `[[card:<ref>|link text]]` inside `s`, `w`
or `long` (both languages). `<ref>` is the target's `cardRef()` — its `num`, or
`num-N` if two entries share a number — i.e. the `#p=` deep-link string. The
card renders an in-page link (`a.card-xref`, handled by one delegated click
listener that calls `jumpToCard`); search, the Rabbit Holes blurb and Patent
Match see only the link text (`stripCardLinks`). `num:null` entries are linked by
their title slug: confirmed no-patent (`np`) cards (Jon, 2026-11-17) and, since
2026-12-19, "no patent located" cards too. If one later gains a number its slug
stops resolving, `verify_data.js` fails, and the link is updated (add a
`REF_ALIASES` entry for shared URLs). Don't hand-write `<a href="#p=…">` — it
bypasses both the dead-link check and the click handler. `verify_data.js`
hard-fails on any token whose target doesn't exist and on any pair in its
`REQUIRED_CROSSLINKS` list missing a direction or a language; `smoke_test.js`
clicks those pairs in a real browser (keep its `XLINK_PAIRS` in step). When you
wire a new pair on purpose, add it to both lists.

**Linking to an outside page:** `[[link:https://…|link text]]` in `s`/`w`/`long`,
same rules as the card token (stripped to plain text in search, Rabbit Holes and
Patent Match). `https` only, hard-checked by `verify_data.js`. It does not check
that the URL resolves; confirm that yourself before adding one. It renders as
`a.card-ext` (new tab), never `a.card-xref`: the card-link click listener cancels
`a.card-xref` clicks, so sharing the class made a plain click show the "entry has
moved" note instead of opening the page (fixed 2026-12-21; `smoke_test.js` now
clicks the Europe guide link on the easyLOOP card).

**Changing an entry's `num` changes its deep link.** A `num:null` entry's `#p=`
ref is a title slug; once it gets a number the ref becomes the number (and a
renamed title or a merged entry changes it too). Every old ref people have
shared would then open nothing. Add `"old-ref":"new-ref"` to `REF_ALIASES` in
`index.html` (next to `cardRef`) in the same edit; `jumpToCard()` resolves it,
and `verify_data.js` fails on a dead alias target or one shadowing a live ref.

**Expiration rule (`exp`):**
- Filed **on or after June 8, 1995** (the post-GATT rule, which covers nearly
  everything in this dataset): `exp = filing year + 20`.
- Filed **before June 8, 1995** — this is the sub-case this note itself got
  wrong until 2026-10-06, so read it properly. It is not one rule, it is
  three, and it applies to far more of this dataset than the old text
  claimed (it said "exactly three times so far (the Schwinn entries)";
  the real figure is 57 single-patent entries):
  - **Utility patent still in force on June 8, 1995** — i.e. grant year + 17
    lands in 1995 or later. This covers essentially everything in the atlas
    filed from the late 1970s on. Under 35 U.S.C. §154(c) the term is the
    **greater** of `grant year + 17` and `filing year + 20` (see
    [MPEP 2701](https://www.uspto.gov/web/offices/pac/mpep/s2701.html)).
    Take the later of the two. GATT gave these patents whichever term was
    longer, so reaching for `grant + 17` by reflex *understates* any patent
    that issued less than three years after it was filed — which is most of
    them. The old one-line version of this rule is exactly why ~21 entries
    shipped with an `exp` that was off by two years or more.
  - **Utility patent that had already expired before June 8, 1995** — grant
    year + 17 lands in 1994 or earlier. Every 19th- and early-20th-century
    entry in the atlas is here. §154(c) never reached these patents, so the
    term is simply `grant year + 17`, the law of their own day. Do **not**
    apply the "greater of" test to them; it hands a patent years it never
    actually had, which is the same class of error in the opposite
    direction.
  - **Design patents (`pt:"design"`) sit outside §154(c) entirely**, and
    before October 1, 1982 there was no single design term to compute: the
    applicant *elected* 3½, 7, or 14 years at filing and paid a fee to
    match. A pre-1982 design patent's `exp` therefore **cannot be derived
    from the grant year at all** — read it off the record, or leave the best
    available estimate and say in the entry that the term was an election.
    The Schwinn Sting-Ray banana seat (`US D204,121`, granted 1966,
    `exp: 1970`) is a 3½-year election, not a miscalculation — don't
    "correct" it to grant + 14. Design patents from applications filed
    between October 1, 1982 and May 12, 2015 run a flat 14 years from grant;
    filed on or after May 13, 2015, 15 years from grant.
  - Because the atlas stores *years*, not dates, all of the above is
    year-level arithmetic and carries an inherent ±1 ambiguity against the
    real docket dates. That's accepted and consistent across the dataset —
    `tools/verify_data.js` reports entries that don't match the formula so
    the inconsistency stays visible, but it does **not** hard-fail, because
    a documented exception (a design-term election, a bundled portfolio
    whose `exp` tracks its newest member) is legitimate.
- **Continuations inherit their parent application's filing date**, not their
  own later one — the 20-year clock runs from the earliest non-provisional
  U.S. filing in the priority chain (a provisional alone doesn't count). Two
  WickWerks/RampWerks chainring patents share a title and inventor but sit in
  *separate* continuation lineages rooted in 2006 and 2011 respectively —
  computing `exp` from each one's own later filing year (2017/2014) would
  have overstated both terms by roughly a decade. When a continuation's
  ancestry is documented in its own text (a "Ser. No." trail, a stated
  priority date), use the earliest one for `exp`, not the specific document's
  own filing date, and say so in the entry's own `s`/`w` text — this is
  exactly the kind of thing a reader has no way to sanity-check themselves.
- `exp` isn't decorative: it drives the **Going free soon** filter and the
  Stats-view watchlist automatically for any `active` entry expiring within
  two years. Getting it wrong misfires a real feature, not just a label.

**`num` formatting** — plain digits, no punctuation, no country/type prefix
baked in except where the prefix *is* the number's identity:

| Type | Store as | Renders as |
|---|---|---|
| Standard US grant | `"7334846"` | US 7,334,846 |
| US design patent (single `num`) | `"1140680"` + `pt:"design"` | US D1,140,680 |
| US design patent (inside `nums[]`) | `"D896132"` | US D 896,132 |
| US reissue | `"RE45684"` | US RE 45,684 |
| Foreign, 2-letter prefix | `"EP3111109"` | EP 3,111,109 |
| Foreign, 3-letter prefix | `"TWI386342"` | TWI 386,342 |
| WO (PCT) publication | `"WO2025003104"` | WO 2025/003,104 |
| US published application (no grant yet) | `"20190136918"` | US 20190136918 |
| **EU Registered Community Design (RCD)** | **`num: null`, always** | cite the RCD number(s) in `s` prose instead |
| **Pre-1916 British patent** | **`num: null`, always** | cite the number ("No. NNNN of YYYY") in `s` prose instead |

**Pre-1916 British patents are a second exception, same shape as the EU RCD
one.** Before the Patents and Designs Act 1907 took effect (1916 in
practice), UK patents were numbered sequentially *within each calendar
year*, restarting at 1 every January — "No. 2236 of 1870" and a modern
"No. 2236" (this atlas's `numLink()`/`patentUrl()` only handle the
post-1915 forever-incrementing scheme) are two completely different
patents. Storing the bare number would auto-generate a Google Patents link
to a real but *wrong* 20th/21st-century GB patent — worse than no link,
since a wrong link reads as confirmed when it isn't. Keep `j:"GB"` (still
correct for search/filter purposes) and `num: null`, and cite the
year-qualified number in prose ("British patent No. 2236, taken out August
11, 1870") the same way an EU RCD's number lives in `s` rather than `num`.
The 1870 Starley & Hillman wheel entry is the first case of this in the
dataset — if EPO/Espacenet ever exposes a working per-record deep link for
this pre-1916 numbering scheme, wiring it in would be a genuine code
change, same call as the EU RCD deep-link idea above.

**EU RCDs are a real exception to "always fill `num` when you have a real
number."** An EUIPO Registered Community Design (format `NNNNNNNNN-NNNN`) is
an industrial-design registration, not a utility or design *patent* — a
different legal instrument, administered by EUIPO rather than a patent
office, and not indexed by Google Patents at all. `numLink()`/`patentUrl()`
are Google-Patents-only and have no branch for this format; forcing the raw
number into `num` produces a wrong, dead link rather than a merely
oddly-formatted one. Use `j:"EU"` (distinct from `j:"EP"`, which is the EPO —
*patents*) to get a generic "search EUIPO" link via `NATOFFICE.EU`, keep
`num: null`, and cite the actual RCD number(s) in the entry's own `s` text. A
real per-record EUIPO deep link (parsing the `NNNNNNNNN-NNNN` format into a
proper eSearch URL) would be a genuine, worthwhile code change — flag it as
a design decision rather than doing it inline with a data addition.

**Design patents are stored differently depending on which field they live in,
and getting it backwards produces a broken link both ways.** A single `num` on a
`pt:"design"` entry holds *bare digits* — the rendering code prepends the `D`
itself, for the display label and for the Google Patents URL (which needs
`USD1140680`, not `US1140680`). Writing `num:"D1140680"` alongside `pt:"design"`
doubles it into `DD1140680`; that has been caught twice. Inside a `nums[]` array
the opposite holds: `numLink()` format-sniffs each entry independently and has no
per-entry `pt`, so a design patent there carries its own `D` (see OneUp's
`"D896132"`). All three consumers of the single-`num` form — the Google Patents
button, the "cite this entry" string, and the figure caption's "view full patent"
link — now read one hoisted `numForUrl`/`numPretty` pair rather than recomputing
the prefix; the figure-caption link was the copy that got forgotten, and pointed
design entries at the wrong patent until 2026-09-17.

The `numLink`/`patentUrl` functions in the script detect these prefixes and
build both the display label and the outbound Google Patents / national
patent office link automatically — don't hand-format a number in `t` or `s`
beyond the human-readable version in prose; the stored `num` is what the UI
actually uses.

### Confidence tiers (`conf`) — an honesty mechanism, not decoration

- **`"v"`** — verified against a primary source: USPTO, Google Patents, a
  manufacturer's own virtual patent-marking page, or a court filing.
- **`"m"`** — the technology/story is solid but the specific number wasn't
  independently re-verified this pass, OR the entry deliberately stands in
  for a trade-secret/patent-pending strategy rather than incomplete research
  (WRP, EXT, Forbidden, the GoPro bundles, etc. are `"m"`/`"l"` for that
  reason, not because nobody looked).
- **`"l"`** — draft: existence confirmed, number not yet located, or the
  research pass didn't get far enough to firm anything up.

**Never upgrade a tier to make the dataset look more complete than the
verification actually was.** If a pass didn't re-check a number, it stays
`"m"` even if it happens to be correct. An honest `num: null` beats a
plausible but unconfirmed number.

### Registries — must be updated *before* an entry can reference them

| Registry | What it's for | Rule |
|---|---|---|
| `BRANDS` | Company names for `who[]` and the Brands filter tab | Every company named in a new entry's `who[]` must already be a string in this array, or add it there first. |
| `INVENTORS` | Named individuals for `who[]` and the Inventors filter tab, as `{label, key}` | Only add a person here if they're a recurring, notable figure worth a standalone filter chip — a one-off corporate engineer credited in `a` doesn't need an `INVENTORS` entry (see e.g. `Duhane Lam`, credited in the Rocky Mountain entry's `a` field but not filter-tagged). When in doubt, look for precedent among similar existing entries before adding a name here. |
| `BRAND_HQ` | Maps a `BRANDS`/`INVENTORS` key to a state/country, purely so state/region search and the Colorado panel work without the entry's own prose spelling out the location | Deliberately partial — only add when you've actually confirmed the HQ location. The Colorado panel link also fires on prose: `isColorado` in `cardHTML` matches "Colorado" and a few Colorado town names in an entry's `a`/`s`/`w`, so an out-of-state invention with a Colorado moment (a world title won at Durango) should name the town, not the state. |
| `CATS` | The nine category labels (`susp fork drive wheel comp emtb frame transport tech`) | The "Tech" question (README's own note on it) resolved 2026-09-12: `tech` ("Cameras & Wearables") holds rider-worn camera/data-capture accessories genuinely orthogonal to the bike's own systems — action cams, smart-helmet electronics, ride telemetry. It does NOT mean "anything electronic": a system that controls how the bike itself functions (Di2, AXS, Flight Attendant, a drive-unit motor) stays in its functional category even though it's electronic. Don't add a tenth category without the same scrutiny the README's note gives the ninth — it touches `CAT_COLORS` (below) and the filter-tab row. |
| `CAT_COLORS` | Maps each `CATS` key to a hex color, used only by the Stats tab's "Patents by category, over time" chart | An 8-hue colorblind-safety-validated categorical palette (fixed hue order, checked with a Delta-E/contrast validator against this tool's actual light chart surfaces) for the 8 original categories, plus a 9th entry for `tech` that is deliberately NOT a competing hue — it's a neutral gray, the dataviz method's own prescribed handling for an overflow/thin category rather than stretching an 8-hue-capped palette to 9. If a 10th category is ever added, it also gets the gray-"Other" treatment, not a re-validated 9- or 10-hue palette — re-tier only the original 8 if you ever swap two of *their* colors, and re-run the validator if you ever restyle this chart. |
| `BADGES` / `BADGE_TIPS` | The five entry badges (`licensor acquired givenaway litigated priorart`) and their tooltip text | Adding a sixth badge is a bigger structural change — it touches the Stats view and the filter-tab row. Flag it as a design decision rather than doing it inline with a data addition. |
| `FIGHTS` | Named rivalry groupings shown in the Patent Fights view | Add `{key, title, sub, combatants[], era, stakes, outcome, cards[]}`. `cards[]` takes patent-number strings or distinctive title substrings — `fightCardMatches()` scans `D[]` and auto-generates the tap-to-jump chips, so you don't hand-wire card references. |
| `SEARCH_SYNONYMS` | Search-only synonym groups (added 2026-09-21) — see the dedicated section below | Extends what the search box matches; never changes a card's own text or what a category filter chip means. |
| `VIEW_MODES` / `PLACEHOLDER_IMG` | The card-list views and the no-drawing placeholder (added 2026-10-09) | `VIEW_MODES` is the registry behind the four-button toggle in the results row: `{key, tipKey, icon}` for `grid` (Contact sheet), `plate` (Specimen plate), `tint` (Tinted plate) and `text` (No images, the original list). A view is one entry here, CSS under `#timeline[data-view="key"]` (the "Card views" block at the end of `<style>`), and a `viewXTip` string in both `T.en` and `T.fr`. Defaults: grid at 640 px and wider, plate below (`VIEW_DESKTOP_DEFAULT`/`VIEW_PHONE_DEFAULT`); a reader's own pick is remembered in `localStorage` and wins. `render()` stamps `#timeline` with the current view; the `text` view renders no `.thumb` at all so it downloads no images. Open/close of a card goes through `setCardOpen()` (the grid view moves an opened card to the front of its row so the full-width card leaves no hole) — don't toggle `.open` directly. `PLACEHOLDER_IMG` maps a `CATS` key (or `default`) to a file in `pictures/placeholders/`; `null` uses the built-in typographic tile. The comment above it lists the slot sizes the art has to fit (square 400×400 px recommended). |
| `RABBIT_HOLES` | Hand-written story cards for the top of the Atlas (home) tab — `{title, blurb, go, img?, imgAlt?, kicker?, pin?}`, or a **guided tour** `{tour, title, blurb, stops:[{card, next:{en,fr}}]}` (added 2026-11-12), schema documented in the comment above it in `index.html` | Jon's to curate. A tour rides on the landing-theme list mechanism (`listTheme` holds the tour key; `passes()`/`render()` restrict and order by stops; Previous/Next and Back unchanged); `#tour=<key>` links open it, so changing a key breaks shared links. Each `next` sentence must be supported by the two cards it joins. `verify_data.js` fails a stop matcher that hits zero or two entries. Title/blurb are reader-facing prose and follow the same sourcing and prose-style rules as `s`/`w`. `go` must point at something real (a `card` matcher is resolved with `fightCardMatches()`, same as `FIGHTS[].cards`). Empty is valid — slots then fill automatically from verified entries with drawings. |
| `LANDING_THEMES` / `LANDING_WALL_TILES` | The theme chips and image wall at the very top of the Atlas tab (added 2026-10-26) — `{key, label:{en,fr}, match:{cat?, yFrom?, yTo?, st?, badge?, np?, cards?}}`, schema in the comment above it in `index.html` | The wall only ever shows entries with a drawing, and a theme with fewer than `LANDING_WALL_MIN` (6) drawn entries hides its own chip rather than show a blank tile; one with 6-8 shows a 6-tile wall (2 full rows) at every width, as `no-patent` does. The plain URL opens the first theme in the list (list order is priority order); `?start=<key>`/`#start=<key>` picks one (the wrapper page on postmillenniumrenaissance.com forwards only the hash). A `cards` list is an editorial claim about every card in it ("weird", "dead end"), so pick only entries whose own `s`/`w` supports it. `verify_data.js` hard-fails on a `cards` matcher that finds no entry or one without a drawing; `smoke_test.js` checks tiles, chips and links. Changing a `key` breaks links already shared with it. **Show all (2026-12-22):** a button beside Shuffle puts the theme's whole pool on the wall, oldest first (state `landingAllKey`, keyed by theme so another chip ends it; `Show fewer` restores the same random few, Shuffle collapses and re-rolls). The phone layout hides tiles 7+ (`.lw-tile:nth-child(n+7)`), so the expanded grid un-hides them; a theme of 9 or fewer hides the button at widths where all its tiles already show (`data-fits`). |
| `--tex-mask` / `--tex-ink` / `--tex-opacity` (CSS, "Page texture" block at the end of `<style>`) + `footerTexture` | The recolorable carpet-pattern wash behind `main` (not the header, which has its own `header::before` texture). The mask is a data URI from the PMR textures library (`pmr-website/textures`) | If you swap the pattern, update the `footerTexture` credit in both `T.en` and `T.fr` to name the new source patent, and say "adapted from" for any pattern the library marks `adapted`. The data URI is deliberate: a relative `mask-image` file renders nothing from a double-clicked file. |
| `COMPARE_SETS` | The "compare" panel that sits side by side on a few sibling patents' cards (added 2026-12-30 for three Shimano chainring patents), `{title, intro, note, items:[{card, src, label, text, alt}]}` | For separate patents that look alike, not for members of one family (those share a card). One 4:3 picture per patent, cropped from its own figure with the claimed detail colored; `note` names the figures and says the color is added. Each line must be supported by that patent's text. A card can be in one set only. `verify_data.js` checks cards, pictures and both languages. |
| `LINKAGE_MODELS` | The "See it move" animated patent drawings (added 2026-10-23), one entry per card, keyed by `card` (its `cardRef`) | Every coordinate is measured off the patent sheet named in `sheet`, in that image's pixels. Don't place a pivot by eye from a photo or a geometry chart: the point of the viewer is that it is the patent's own figure moving. Check a new model the way the first two were checked: the instant center the pivots produce should land on the sheet's own instant-center mark if it has one. Reproduce only the reference numerals the sheet prints, where it prints them. A model with no scale (`mmPerUnit:null`) shows travel as a percentage; give one only when it can be derived and say how in `note`. The SPHP model is the one that draws a whole bike (`shapes` with `holes`, `chains`, `rest`, `follow`, `flat`, `pathAngle`, `pivotHeight`, all documented in the comment above `LINKAGE_MODELS`); its pivots are pixels of the Fig. 1 sheet and its scale is the 29 × 2.5 tire, while its `shapes` are traced from the Spartan HP manual's frame picture (p. 5) and fitted to those pivots. It is a flat side view (`flat:true`): no Side/3D buttons, no drag-to-turn. `DeVinciHP/` holds the patent PDF and notes behind it. Since 2026-12-07 the viewer also takes single-pivot rear ends (`follower:null`), a strut hung on a frame link (`slide`), an axle on the driver link (`icFixed`), sheets drawn at full compression (`drawn:"compressed"`) and left-facing sheets (`faces:"left"`). Those models (Trek Y-bike, Klein, Cannondale, Ellsworth ICT, Rocky Mountain) are measured on 300 dpi sheets pulled from the patent PDFs, kept in `pictures2/linkage/` (reference only, not card images); where the sheet has no IC mark, check the model against the patent's own numbers instead (stated angles, dimension tables, stroke or chainstay-length graphs) and say which in `note`. A drawing whose linkage hits a dead point before useful travel (Lesage FR 2,774,966 as labelled) is flagged to Jon, not forced. Since 2026-12-08 those five move the sheet itself: `sprites` cuts the 300 dpi sheet into transparent PNGs per moving body (`pictures2/linkage/<patent>-<part>.png`), made by `tools/sprite_sheet.py` from a spec in `tools/sprite-specs/` (polygons, circles, white regions and lines per body, in sheet pixels; leftover ink is the frame; `frame_patch` redraws a straight tube edge the sheet hides behind a moving part). Bodies `shockA`/`shockB` carry a shock's two halves, `slide`/`hang` Klein's strut. Rerun the script after changing a spec, then paste its output into the model's `sprites`. Sprite models are flat (side view only). `smoke_test.js` opens every model's viewer and checks sprite images load. |
| `WHATS_NEW` (+ Patent of the day, Recently expired) | The "What's new" panel on the Atlas tab: `{date:"YYYY-MM-DD", text:{en,fr}, go?:cardRef}`, newest first, `WHATS_NEW_SHOWN` (5) shown. Same block: `patentOfTheDay()` (date-hashed pick, no state) and `recentlyExpired()` | Add a line when a change a reader would notice goes live; keep it one sentence, no edit-history wording. A `go` ref must be a live `cardRef`. Recently-expired wording stays "expired" / "estimated expiry", never "free to copy". The reader-facing suggestion and correction links were removed 2026-11-14 at Jon's request, pending a Google form he will add; the `.github/ISSUE_TEMPLATE/` forms remain for anyone filing on GitHub directly, and issues still get triaged into `RESEARCH_QUEUE.md`. |
| `HOME_SEARCH_SUGGESTIONS` / `HOME_SEARCH_ROTATING` | The "Popular" one-tap search chips under the Atlas tab's big search box, `{label:{en,fr}, q}` — the second list feeds the single rotating chip at the front of that row | Each chip shows a live count from the real `passes()` predicate, so check a new `q` doesn't balloon through a `SEARCH_SYNONYMS` group before adding it (that's how the "post" false positive was found). |

If a brand/inventor chip you expect doesn't show up in the filter row after
an edit, the most likely cause is a `who[]` value that doesn't exactly match
a `BRANDS` string or an `INVENTORS` `key` — check for a typo or a missing
registration before assuming something else broke.

### `SEARCH_SYNONYMS` — widening the search box without touching entry text

`passes()` (the search/filter predicate) splits a typed query into words and
requires each word to be found somewhere on the card — see the comment on
that function for why it works per-word rather than as one glued phrase.
`SEARCH_SYNONYMS` sits on top of that: a flat array of small word groups,
e.g. `["wheel","hub","spoke","freehub","rim","driver body"]`. When a query
word belongs to a group, the search also accepts any *other* word in that
same group appearing on the card, so the relationship works **in either
direction** — searching "spoke" matches a card that only says "wheel," and
searching "wheel" matches a card that only says "spoke," because both
queries expand against the same group rather than one word pointing at
another. This is why the structure is a list of groups, not a `word ->
word[]` map: a directional map would need two entries (one each way) to get
the symmetric behavior a reader actually expects, and would silently drift
out of sync the moment someone added one side without the other.

**This registry only affects what the search box matches.** It never adds a
word to any card's own `t`/`s`/`w`/displayed text, and it has nothing to do
with `CATS`/category filter chips — a `wheel`-category filter still means
exactly what `CATS.wheel` says, synonym groups don't touch it.

**When to add a group or a word to one:**
- The words have to be genuinely the same real-world thing or tightly
  coupled to it in this dataset — a freehub *is* part of a wheel, a
  derailleur *is* part of a drivetrain. Don't add a group for two things
  that are merely often mentioned near each other.
- A word can legitimately belong to more than one group (`damper` is real
  fork vocabulary and real rear-shock vocabulary) — put it in both rather
  than forcing one group to cover two different concepts.
- Keep groups small and specific. A group is doing more harm than good the
  moment a search using it starts surfacing a card that isn't actually
  about the thing being searched for — that's a false positive this
  registry exists to avoid creating, not to introduce.
- This is a search convenience, not a data-integrity mechanism — it doesn't
  need the same sourcing rigor as a `D` entry, but a bad group still
  degrades a reader's trust in search results, so treat a new group as
  worth a second look before committing, the same as any other registry
  change.

## Sourcing discipline

This dataset gets used in advocacy and public writing, where a fabricated
detail is a credibility loss, not just a data error. In order of priority
when adding or touching an entry:

1. **Web-search the invention/company/patent to confirm it's real.**
2. **Confirm any URL actually resolves** before it goes in prose or a link.
   Never carry a link forward from a list without checking it yourself.
3. **Prefer primary sources**: USPTO, Google Patents, a manufacturer's own
   virtual patent-marking page, or a court filing, over secondhand coverage.
4. **Check third-party marketing claims against the primary record.** A
   product marketed as solving a problem doesn't mean the seller holds a
   patent on the mechanism they claim; a similar-sounding patent title isn't
   necessarily the same invention.
5. **When you can't verify something, say so** — tier it honestly (`"m"` or
   `"l"`), or leave it out and name the gap rather than guessing.
6. **Report what you couldn't confirm**, in the changelog entry you write for
   the change, so an unverified claim is a visible, known gap rather than
   something that quietly reads as settled fact.

### Prose style: avoid AI tells

Every honesty requirement above (name the gap, state the tier, say what
wasn't confirmed) has to be met in **plain, professional, concise prose** —
being honest about a gap is not license to write three sentences about it.
This applies to `s`/`w` on `D` entries and to changelog bullets alike; it
does not apply to this file's own contributor-facing voice.

- **Don't narrate the research process.** "This pass," "this session," "this
  session's WebSearch access," "independently confirmed this pass" — none of
  that belongs in reader-facing text. A reader doesn't care which session did
  the work; they care what's confirmed and what isn't. Write the *state* of
  the fact ("confirmed against the manufacturer's marking page" / "unconfirmed
  — no primary source located"), not the *story* of how you got there.
- **Don't say what was or wasn't read.** "Neither front page was read," "the
  claims were not read," "confirmed from the PDF's own front page," "the lapse
  date was not seen": all describe the research, not the patent. Jon flagged
  this wording as reading like AI. State the fact ("US 12,403,979 is the
  parent"), or state the gap as a fact about the record ("no grant is on
  record," "the priority chain is unconfirmed"), and stop.
- **Don't refer to "the user."** Jon is not a third party to this dataset —
  he's its author. If a fact came from him directly rather than a document,
  say what kind of source it is ("per the founder's own account," "per the
  assignee's public statement," or just fold it into the sentence as a plain
  claim) rather than narrating "the user confirmed X." If it matters *that a
  person* said it (as opposed to a document), name Jon or the actual person,
  not a generic role label.
- **Don't over-explain a gap.** State the unconfirmed fact, state why it's
  unconfirmed in a half-sentence if that's useful context (a blocked source,
  a name collision), and stop. A gap worth flagging is worth one clean
  sentence, not a paragraph defending the tier assignment.
- **Cut hedge-stacking and meta-commentary about the atlas itself.** Sentences
  like "distinguishing them is part of what this atlas exists to do" or "a
  useful teaching point" editorialize about the *project* rather than the
  *patent*. `w` is allowed real editorial voice — see below — but it should
  land on the invention, the company, or the technology, not on this
  dataset's own epistemics.
- **Watch for compounding qualifiers.** "Likely," "plausibly," "may," "could
  reasonably be assumed to," stacked two or three to a sentence, is a
  speculative-sounding tell even when each individual hedge is accurate. Pick
  the one hedge the sentence needs and cut the rest, or restructure as a
  flat statement of what's known plus one flat statement of what isn't.
- **Say it once.** Don't restate the same caveat in both `s` and `w`, or
  re-explain a conclusion the previous sentence already reached.

**`w` is where Jon's own voice belongs — but only when he actually has
something to add.** A personal aside, a domain judgment call, a "this is the
detail that actually matters to a rider/mechanic/advocate" — that's the
right kind of injected personality, and it's welcome. Don't manufacture it
by default on every entry; a factual `w` with no personal angle is a
perfectly normal `w`. When Jon does add a personal take in a session, keep
it in his voice (direct, technical, opinionated where warranted) rather than
smoothing it into the same neutral-AI register as `s`.

Before shipping a new or edited `s`/`w`, do one pass specifically hunting for
these tells — it's a distinct check from fact-verification, and a factually
correct entry can still read as generated rather than written.

### A known environment constraint: blocked patent-site fetches

Sessions in this environment run behind a network egress proxy that has, in
practice, blocked direct fetches to `patents.google.com`, `www.google.com`,
`www.freepatentsonline.com`, `patents.justia.com`, and `uspto.report`. Don't
assume this is fixed by the time you're reading this — check first — but
plan for it.

A 2026-09-17 session probed this properly and found it wider than the list
above: `image-ppubs.uspto.gov`, `patentsgazette.uspto.gov`, `api.patentsview.org`
and `search.patentsview.org`, `worldwide.espacenet.com`, `register.epo.org`,
`patentscope.wipo.int`, `dockets.justia.com`, `www.patsnap.com`, and even
`singletracks.com` (which mirrors some eGrant PDFs) all returned **403 at
CONNECT** — an organization egress-policy denial, not a transient failure.
Two things worth knowing before you spend a session's budget on this:

- **`WebFetch` is blocked on the same hosts as `curl`.** It is not a way around
  the proxy; it returns `EGRESS_BLOCKED`. `WebSearch` is the only external
  source that works, because it does not egress from the sandbox at all.
- **Don't try to route around a 403.** `/root/.ccr/README.md` says to report a
  policy denial rather than retry it. The right move is to say plainly that the
  primary source was unreachable, tier accordingly, and — for figures — use the
  `Fetch patent figure` GitHub Actions workflow (see `tools/README.md`), which
  runs on GitHub's runners where egress is open.

Given that:

- **`WebSearch` still works and its result snippets often quote the blocked
  page's own content directly** (title, filing/grant dates, inventor names,
  patent number). Cross-confirm a fact across two or more independent search
  queries before trusting it, since a single snippet can be wrong or stale.
- If a fact only comes from search-snippet cross-confirmation rather than a
  page you actually opened and read, that's a real constraint on
  verification depth — tier the entry accordingly (usually still `"v"` if
  multiple independent snippets agree on the specific number/date/inventor,
  but say in the changelog that the primary-source page itself was blocked
  and couldn't be directly read, so a future session with working access
  should double-check it).
- Try alternate hosts if one primary source is blocked (a manufacturer's own
  patent/marking page is sometimes reachable when the aggregator isn't).
- Never silently fall back to guessing when a fetch is blocked — say so.

## Workflow: sourcing a batch of new entries (Jon hasn't named specific patents)

This is the process for a request like "add 10 more entries" — as opposed to
Jon handing over a specific patent number or Google Patents link, which skips
straight to *Workflow: adding one or more new patent entries* below. Follow
these steps in order every time; don't improvise a different shape for this
request from one session to the next.

1. **Source candidates, screening for duplicates as you go.** Search for
   real inventions/patents against category gaps, assignees not yet in
   `BRANDS`, and general MTB-patent research — not just whatever surfaces
   first. For every candidate, check it against the existing `D` array by
   `num` *and* by title/assignee (a fuzzy match, not just an exact string),
   because a continuation or reissue can share a title/inventor with an
   entry already in the atlas while being a legally distinct filing (see
   the WickWerks/RampWerks continuation-lineage note above) — and because a
   "new" patent can turn out to be the same invention already covered under
   a different number. Drop anything that doesn't hold up as a genuinely
   real, distinct, unlisted patent per *Sourcing discipline* above — don't
   pad the list with a guess to hit a round number.
2. **Present a numbered list of up to 10 candidates before writing anything.**
   For each: title, patent number, assignee, filing/grant year, proposed
   `cat`, proposed `conf` tier (call it honestly — a first-pass find is
   usually `m` or `l`, not `v`, until sourced further), and whether a usable
   drawing/figure sheet is realistically available (most utility and design
   patents have one; some process/software patents don't). Note briefly why
   anything considered got rejected as a duplicate or unverifiable, so the
   screening in step 1 is visible rather than invisible. If honest sourcing
   only turns up fewer than 10 clean candidates, present fewer — a short
   list of real entries beats a full list padded with weak ones.
3. **Wait for Jon's direction on which candidates to proceed with**, and on
   images. For each entry he selects for a figure, fetch it via the
   `Fetch patent figure` GitHub Actions workflow (`tools/fetch_patent_figure.py`
   — direct fetches to patent sites are blocked in-session, see *A known
   environment constraint* above), then present the candidate sheets/crops
   from its report and propose a specific sheet, crop, and `imgAlt` — don't
   pick and commit a figure unilaterally, since sheet selection and `imgAlt`
   wording are editorial calls that belong to Jon per `tools/README.md`. The
   `D` schema has one `img` field per entry; if a case genuinely seems to
   need two images, flag that as a schema question rather than inventing a
   workaround (e.g. don't silently repurpose `long` as an image slot).
4. **Write, verify, and changelog each approved entry** by following
   *Workflow: adding one or more new patent entries* below in full, starting
   at its step 1 (candidates are already verified for existence in step 1
   above, but still confirm the number/date/inventor precisely before
   writing the object) — including the count-sync step, which is easy to
   forget when several entries land in one batch.
5. **Run the browser smoke test** (see *Verifying a change* below) before
   opening the PR — not just the Node parse/schema/bilingual checks. A batch
   add is exactly the change most likely to exercise a part of the file a
   narrower edit wouldn't have touched, and it's also the moment a
   pre-existing latent bug elsewhere in `D` is most likely to surface and
   get (wrongly) blamed on the new entries — as happened 2026-09-27, where
   four *pre-existing* entries missing `b:[]` were surfaced by, but not
   caused by, a batch add, and were initially reported as two seemingly
   unrelated bugs (search, then Rabbit Holes) before the shared root cause
   was found. Running the smoke test once, right before opening the PR,
   catches this class of issue regardless of which entries actually
   introduced it.
6. **Open a pull request; do not push to `main`.** State in the PR
   description: which entries were added, the tier assigned to each and why,
   any gaps that couldn't be verified, which count-sync locations were
   touched, and that the browser smoke test was run (or, if it genuinely
   couldn't be — no Playwright/Chromium available in that session's
   environment — say so explicitly rather than letting the omission read as
   an oversight). Push to `main` only when Jon explicitly asks for that
   separately.

## Workflow: adding one or more new patent entries

0. **`git fetch origin main` and diff against it before touching anything** —
   don't assume your local checkout (or this file's schema description) is
   current. This repo is edited by multiple concurrent sessions and directly
   through GitHub's web UI; a 12-commit gap containing a full schema change
   (see the bilingual section above) landed on `main` once already without
   this session noticing until it went looking. A stale local file doesn't
   just risk a bad merge — it risks writing an entry against a schema that's
   no longer accurate. Merge or fast-forward to it (don't just fetch), and
   read the file list for `pictures/` — new uploads are the usual surprise.
1. **Verify** per *Sourcing discipline* above: real invention, real
   number/date/inventor, resolvable link.
2. **Decide placement in `D`.** Entries are *not* strictly chronological —
   they're grouped thematically within each `cat`, often clustered next to
   related entries from the same company or the same underlying story (see
   e.g. the Shimano brake cluster around the Servo Wave / Ice Tech entries).
   Find the most relevant existing entry and insert near it; check the
   surrounding `/* ---- Section Name ---- */` comment banners for the
   category's rough grouping.
3. **Title starts with the brand name whenever there is one** (Jon's call, 2026-10-14): "Shimano Ice Tech clad disc brake rotor (US 9,234,553)", not "Ice Tech clad disc brake rotor (US 9,234,553)". Use the brand as the company or product line is known ("Niner CVA suspension", "Fox Live Valve"); skip it when the entry has no single brand (a lone inventor, a historical patent, a multi-brand technology like Horst Link or VPP, a lawsuit titled by its parties). Write the French title brand-first too. Existing entries are being brought into line gradually; a title change on a `num:null` entry changes its deep link, so add the `REF_ALIASES` entry in the same edit.
   Write the object following the schema above. Match the existing prose
   style: `s` is factual (what it covers, filing/grant history, the
   mechanism in concrete terms); `w` is the editorial payoff (why a reader
   should care, what it changed, how it connects to other entries). See
   **Prose style: avoid AI tells**, below — it applies to every `s`/`w`
   you write, not just new entries.
4. **Register any new brand/inventor** in `BRANDS`/`INVENTORS` (and
   `BRAND_HQ` if the location is confirmed) *before* referencing it in
   `who[]` — see the registries table above.
5. **Run the verification script** (below) to confirm the file still parses
   and to get the real updated counts — don't hand-compute them. Also run
   the **schema-integrity check** (same section) — it catches a field your
   new entry forgot (`b`, `who`) that the parse check alone won't, since a
   *missing* field doesn't break parsing, only rendering. For anything
   beyond a single entry — and always for a batch add — also run the
   **browser smoke test** in that same section before committing; it's the
   only check that actually executes `cardHTML()`/`passes()` against your
   edit rather than just inspecting the data shape.
6. **Sync every place a total/count is hardcoded** (all of these must move
   together — this exact class of drift has bitten this repo twice before):
   - `README.md` → the "At a glance" table (total, active, expired, pending,
     litigated, verified, medium, draft, brands, inventors, jurisdictions —
     whichever your change actually affected) and the intro-paragraph patent
     count.
   - `index.html` → six hardcoded strings that do **not** derive from
     `D.length` at render time: the `<meta name="description">` tag, the
     `<meta property="og:description">` tag, the `<meta name="twitter:description">`
     tag, `T.en.shareText` and `T.fr.shareText` (the Share menu text, one per
     language since the bilingual conversion — it used to be a single
     `SHARE_TEXT` constant), and `T.en.mtBannerText`/`T.fr.mtBannerText` (the
     French-translation-disclosure banner, which also states the entry count
     — easy to miss since it reads as a disclaimer, not a counter).
7. **Add a changelog bullet** via an `updates/` note, which lands at the end of `CHANGELOG.md` (append
   at the end — it's chronological, oldest-to-newest, and the section header
   date doesn't need to be bumped for every entry; that's established
   practice in this file already). State plainly what was added, the
   confidence tier and why, and anything that couldn't be verified.
8. **Commit and push** per the git conventions below.

## Verifying a change

There's no committed test suite, but there are two real, runnable checks in
`tools/` — `tools/verify_data.js` (parses `D`/`BRANDS`/`INVENTORS`, recomputes
the README table's counts, and checks data-integrity rules the parse alone
can't) and `tools/smoke_test.js` (a real headless-browser check that actually
exercises search and Rabbit Holes navigation). Both are also documented in
`tools/README.md`, and both now run **automatically** via
`.github/workflows/verify-data.yml` on every PR and every push to `main` — but
still run them yourself before committing, rather than waiting to find out
from CI, since by then the bad state is already pushed.

```bash
node tools/verify_data.js
```

prints the README-table counts (total, active/expired/pending/unknown,
litigated, confidence tiers, brands, inventors), then runs two hard-failing
checks (non-zero exit) plus one informational one:

- **Parses `D`/`BRANDS`/`INVENTORS` as valid JS.** A thrown error means a
  syntax mistake in the edit (a missing comma, an unclosed string, a stray
  brace) — a parse failure in `D` breaks the entire page, not just one card.
- **Schema-integrity: every entry has `b[]` and `who[]` as real arrays**, and
  every `who[]` value is actually registered in `BRANDS` or `INVENTORS`.
- **Bilingual completeness** (`t`/`s`/`w`/`long` still a plain string
  somewhere) — reported, not a hard failure, since "English now, French
  later" is a documented, deliberate, acceptable interim state, not an error.

**Why the schema-integrity check exists (2026-09-27 incident, don't remove
without re-reading this):** four pre-existing entries (Spinergy Rev-X, Giro
vented helmet shell, Look clipless pedal, Trimble X-Frame) had shipped with
no `b` field at all — not even `b:[]`. `cardHTML()` rendered badge pills
with an unguarded `d.b.map(...)`, and `passes()`'s badge-filter check did an
unguarded `d.b.includes(...)`. Neither the parse check nor the bilingual
check catches a *missing* field — both only look at fields that are
present. The result: any render that included one of those four entries
threw `TypeError: Cannot read properties of undefined (reading 'map')`
**mid-render**, silently truncating or blanking the results with no visible
error to the reader. This broke two features that looked unrelated and were
reported as two separate bugs before the shared root cause was found: (1)
search — any query matching one of the four (`wheel`, `spoke`, `helmet`,
`pedal`, `frame` — all common words) returned a truncated list; (2) Rabbit
Holes — *every single click* failed, because tapping one calls
`jumpToCard()`, which switches to the unfiltered "All" tab, and the
unfiltered list always contains all four broken entries. Fixed by adding
`b:[]` to all four entries, and by hardening the two unguarded reads to
`d.b||[]` (matching a defensive pattern the search hay-building code
already used one function over) so a future entry missing `b[]` degrades
gracefully instead of crashing the whole page — confirmed directly:
re-introducing a missing `b[]` after that fix still gets caught by
`verify_data.js` as a data gap, but no longer crashes `smoke_test.js`,
because the render-level fallback now holds. **The lesson for schema
changes generally:** when adding a new array field to the `D` schema (or
auditing an old one), grep for every place that reads it and confirm each
site tolerates the field being absent — a `||[]` fallback is cheap; a
silent full-page crash from one bad entry touching every reader who
searches or browses is not.

```bash
cd tools && npm install && cd ..   # once per checkout — installs Playwright
node tools/smoke_test.js
```

This is a **real browser**, not static analysis — Chromium pre-installed at
`/opt/pw-browsers/chromium` in this repo's usual dev sandbox, or Playwright's
own bundled browser otherwise (what CI installs). It loads the actual file,
clicks the first Rabbit Hole (which always renders the full, unfiltered
`D` list — the single strongest whole-file check available, since it
touches every entry on one click), then searches a batch of broad
category-word terms chosen for *collision risk with any pre-existing
entry*, not just words a recent change happens to contain — that's what
actually found the incident above; a Node-only check that only ever
inspects `D` and never executes the code that reads it cannot. Any
non-empty error array, or a suspiciously low card count, means something
crashed mid-render — treat it the same as a thrown error from
`verify_data.js`, not as a cosmetic issue.

`smoke_test.js` also exercises the **card views** (added 2026-10-09): the default view at desktop and phone widths, that each of the four views renders every card without errors (and that `text` renders no thumbnails), that all first-drawing thumbnails load from `pictures/thumbs/`, that the grid view's open/close of a card leaves the order intact, that the chosen view is remembered, and that the toggle is labelled in French. If it fails on thumbnails after you add an entry with a drawing, run `python3 tools/make_thumbs.py` and commit `pictures/thumbs/`. `verify_data.js` lists the same gap, informationally, under **card thumbnails**.

**CI sampling (2026-12-05):** the smoke test's Brands/Inventors chip loop dominated the ~50-minute run, so on a pull request it clicks `CHIP_SAMPLE` = 20 chips spread across the list, the starting point moving each day. Pushes to `main`, the nightly 08:00 UTC run and `workflow_dispatch` set `SMOKE_FULL=1` and click every chip; run it locally with `SMOKE_FULL=1 node tools/smoke_test.js` for a full pass. `verify_data.js` checks every chip name against the data on every run.

Run `smoke_test.js` at least once per session that touches `D`,
`cardHTML()`, `passes()`, or any render/navigation code — and always before
opening a PR for a batch add, per that workflow's own step above.

## Git conventions for this repo

- Work on the task-specific branch you were given (or create one) — never
  push data changes straight to `main`.
- Commit messages: describe what entry/entries were added or changed, the
  tier assigned and why, and any count/registry files touched as a
  consequence. Follow whatever attribution footer your current session's
  instructions specify — that's session-scoped, not a fixed convention to
  hardcode here.
- Don't rewrite history on a branch you didn't create, and don't force-push
  over someone else's commits.

## Periodic audit checklist (for larger reviews, not every small addition)

When asked to review or clean up rather than just add an entry, run all seven:

1. **Data separation** — is every fact above the `D`/registries block and
   every rendering decision below it? Watch for a label or threshold that
   leaked into a render function instead of living in the data.
2. **Repetition** — is a brand/patent-number/title typed more than twice in
   ways that could drift apart? Derive from one field where possible.
3. **Hard-coded values** — a magic number buried in a function (a pixel
   breakpoint, a debounce delay, a color) should be a named constant near
   its use with a comment saying what it controls.
4. **Comment coverage** — does every non-obvious block explain *why*, not
   just *what*? (`STATUS_COLOR_VAR`'s comment, for instance, explains it
   exists only because one inline-styled bar needs a raw color string —
   that's the bar to clear.)
5. **Naming** — do constant and field names say what they're for without
   requiring a trace-through?
6. **Extensibility** — can the next obvious addition (one more patent, one
   more brand, one more Patent Fight) be made as a single, localized edit?
   If not, that's a signal the relevant registry needs widening, not that
   the next contributor should hand-roll around it.
7. **Schema completeness** — run the schema-integrity check in *Verifying a
   change* against every entry in `D`, not just the ones a recent session
   touched (it caught four entries missing `b[]` entirely — see that
   section's incident note — that had sat undetected for an unknown number
   of prior sessions because nothing had ever checked for a field's
   *absence*, only for wrong values in fields that were present). While
   here, grep for every read site of any array field (`b`, `who`, `nums`,
   `imgs`) and confirm each one tolerates the field being missing (`||[]`
   or an equivalent guard) — a bare `d.field.map(...)`/`.includes(...)` is
   a latent full-page crash waiting for one old entry to trigger it.

## Icons

**When an icon is called for or requested, use Lucide** (https://lucide.dev/icons/).
It is the icon set for every PMR tool, and the Atlas already uses it throughout.

- **Inline SVG only.** Paste the icon's SVG into the page. No CDN script, icon font
  or npm package: the single-file rule (non-negotiable #1) applies to icons too.
- **Copy the SVG from lucide.dev and keep its attributes**: `xmlns`,
  `width="24" height="24" viewBox="0 0 24 24"`, `fill="none"`,
  `stroke="currentColor"`, `stroke-width="2"`, `stroke-linecap="round"`,
  `stroke-linejoin="round"`. Add `class="lucide lucide-<icon-name>"`,
  `aria-hidden="true"` and `focusable="false"`. Do not edit the path data.
- **Color and size come from CSS**, not the SVG: the stroke is `currentColor`, so the
  icon follows the text color and every theme for free; see the `.icon-inline` rule
  for sizing next to a label.
- **Accessibility:** the SVG is decorative, so the button or link carries the name
  (`aria-label` / `data-i18n-aria-label`), never the icon.
- **Declare it once.** Icons used in more than one place live as `ICON_*` constants in
  the script (grep `const ICON_`), not copied into both `T.en` and `T.fr`.
- **Keep an icon out of any element with `data-i18n`.** `applyStaticI18n()` sets
  `textContent` on those, which turns an embedded `<svg>` into literal text on screen.
  Put the icon in a sibling span instead. The comment above the `ICON_*` constants
  explains the failure.
- **Never hand-draw an icon or invent path data.** If Lucide has no suitable icon,
  say so and ask Jon.
- **Emoji:** use Lucide, not an emoji, for any new icon. Some existing buttons still
  carry an emoji (e.g. the share menu); they were swapped to Lucide "icon by icon,
  requested directly", so don't replace the rest unprompted.

## What not to do

- Don't add a framework, bundler, or `package.json` — the single file is the
  point, not an accident of history.
- Don't split CSS/JS into separate files.
- Don't invent a patent number, filing date, inventor name, or URL under any
  circumstance — an honest gap is always the correct fallback.
- Don't upgrade a `conf` tier to make a pass look more thorough than it was.
- Don't add a ninth category, a sixth badge, or restructure the `D` schema
  without flagging it as a design decision first — these ripple into the
  Stats view, filter-tab row, and every existing entry's assumptions.
- Don't draw an icon by hand, add an icon font, or load an icon library from a CDN: icons are inline Lucide SVGs (see **Icons**).
- Don't silently skip the count-sync step (README table + the four
  `index.html` strings) — this is the single most common way this repo's
  data and its own self-description drift apart.

## License and notice (do not remove)

This repo is all rights reserved (`LICENSE`; Jon switched from PolyForm Noncommercial in December 2026). The notice, word for word: "© 2026 Post Millennium Renaissance. All rights reserved. Patent documents and third-party images are not covered." Every edit and rebuild must keep: that line at the top of `LICENSE`; the © comment right after the doctype of each HTML page; and the visible `.pmr-license` footer on each page. Do not remove, reword or hide them, and do not bring PolyForm back: it is named only in the note about earlier copies. New pages get the same footer. Third-party material keeps its own license: never relicense it, and keep its notices. Jon holds the copyright and decides any license change.

## Gazette theme and text-size dial (added 2026-12-01)

A fifth look beside WMBC / COMBA / CAMBA / CAMBR. Everything is scoped to `html[data-theme="gazette"]`; the CSS sits between the `GAZETTE-START` / `GAZETTE-END` comments at the end of `<style>` (fonts first, then rules), so the other four themes are untouched. The swatch is `.sw-gazette` (`data-set="gazette"`) in the header; the theme click handler is the same one as the other four.
- **Fonts:** Fraunces, Archivo Narrow and IBM Plex Mono (all SIL OFL 1.1; licence in `/Gazette/OFL.txt`), embedded as Latin + French woff2 subsets (about 157 KB of the file). `font-display:swap`; nothing loads from a CDN.
- **Status marks** never rely on colour: `.st-dot` is a solid dot (active), hollow ring (expired), half-filled dot (pending), dashed diamond (unknown), a dash (no patent); the word is still shown on the open card and in the legend.
- **Text-size dial:** `GAZETTE_SIZES` (script, just above "Language switch") is the one registry: key, scale, label `{en,fr}`, size of the "A" on its button. `setGazetteSize()` writes `--gz-scale` on `<html>`; Gazette multiplies every `--fs-*` token and the Constellation's px sizes by it. The dial (`#gzSize`, built by `buildGazetteDial()`) is hidden by CSS unless Gazette is on. The choice is saved in localStorage under `pmr-patent-atlas-gazette-size`; the theme choice itself is not saved by any theme.
- **Known limits:** the Constellation's in-canvas labels and the Match/Cite canvas text are drawn at fixed pixel sizes and do not follow the dial; the title keeps one size at every step.
- To add a size step: one line in `GAZETTE_SIZES`.

## Non-bike Rabbit Hole (`NB`, added 2026-12-04)

Patents from outside the bike world that Jon likes live in their own array,
`const NB = [` (right after `D`), one strict-JSON card per line, same schema as
`D` with `cat:"nb"`, `b:[]`, `who:[]`, plus optional `why:{en,fr}`: Jon's own
"Why I like it" note, rendered as its own paragraph when present. Never write
`why` for him. `w` is optional on NB cards (the "Why it matters" line is
skipped when empty).

- Drawings go in `pictures-not-a-bike/` (verify_data.js fails on an NB drawing elsewhere).
  Thumbnails still go to `pictures/thumbs/`; `first_images.js` includes NB.
- NB is not in `D`, so it stays out of the card counts / sync_counts, search,
  chips, stats, Match, Patent of the day, What's new, the Constellation and the
  landing wall. Don't add NB cards to WHATS_NEW.
- Reached by the pinned RABBIT_HOLES entry with `go:{tab:"nb"}` and `strip:[…]`
  (an invisible tab key: `#tab=nb`), and by `#p=<ref>`: jumpToCard() switches to
  the NB list for an NB ref. Refs follow the `_REF` rule within NB.
- `tools/entry.js add` only writes into D: add NB cards by hand (one line each).
- verify_data.js: both languages, cat, no number shared with D, unique refs,
  drawings exist in pictures-not-a-bike/, wording. smoke_test.js: the hole opens exactly
  the NB cards, search never finds them, #p= opens one.
- build_card_pages.js makes p/<ref>/ link pages for NB cards too.

### Drawing folders (2026-12-08)

`pictures/` and `pictures2/` are full (~600 files; on 2026-12-19 the last 131 files of `pictures2/`, from `US9404552B2.png` on, moved to `pictures3/` to bring it back under 600). `pictures3/` is full too (581 files, 2026-12-22). New bike drawings go in `pictures4/` (start `pictures5/` when it passes ~600). The non-bike Rabbit Hole drawings live in `pictures-not-a-bike/`. Thumbnails stay in `pictures/thumbs/`; file names must be unique across all folders.
