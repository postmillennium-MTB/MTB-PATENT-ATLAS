# MTB Patent Atlas

**Mountain bike invention from 1869 to today — who patented it, who fought over it, and when each patent expired or is estimated to expire.**

[![MTB Patent Atlas: timeline, search and Patent of the Day](docs/readme-hero.png)](https://postmillenniumrenaissance.com/atlas)

🔗 **Live:** [postmillenniumrenaissance.com/atlas](https://postmillenniumrenaissance.com/atlas)

- **What it is:** An interactive timeline of mountain bike intellectual property: 1191 entries (patents, applications and a few inventions confirmed never patented) spanning 1869 to 2026, in nine categories, with litigation views, a stats dashboard and five visual themes. One HTML file that opens in any browser.
- **Who it's for:** riders, engineers, journalists and trail advocates who want to know who invented the parts on their bike and which patents are probably still in force.
- **Languages:** English and French, switchable in the header.

📁 **Repo:** [github.com/postmillennium-MTB/MTB-PATENT-ATLAS](https://github.com/postmillennium-MTB/MTB-PATENT-ATLAS) · Also on [GitHub Pages](https://postmillennium-mtb.github.io/MTB-PATENT-ATLAS/)
✍️ A RedFoxRun / PostMillennium MTB project.

## Accuracy policy

**The Atlas makes no claim of accuracy.** It is an ongoing project that contains judgment calls (which patents to include, how to group a patent family, which drawing to show, how to put a claim in plain words) and likely numerous omissions. Many relevant patents are not here, and the cards that are here can be wrong. Nothing here is legal or investment advice.

What it aims for: dates, numbers, inventors and claims are checked against the patent text or Google Patents where that is possible, and when a source disagrees with a press article or an earlier version of a card, the patent record wins. A patent number that can't be confirmed stays blank instead of guessed. Each card carries a confidence tier (verified, medium, draft), and the table below shows how many sit at each. "Verified" means the patent number was checked against the record; it does not mean every sentence on the card is right.

## How a card is structured

One card per patent family. The parent, or the granted member that best matches the product, is the headline number; continuations and foreign counterparts sit on the same card as a collapsed list. A member gets its own card only when it adds new matter, covers a different mechanism, was litigated or licensed on its own, or has its own story ([full family rules](#patent-families-and-continuations)).

- **Title:** brand first, then the product or idea, then the number, for example "Fox inertia-valve damper + adjustable pressure-relief (US 9,746,049)".
- **Text:** a hook, a plain-language summary (`s`), a "why it matters" (`w`), and links to related cards. Every text field exists in English and French.
- **Dates and status:** filing year, grant year, estimated expiry and status (active, expired, pending, unknown) describe the whole family, and the card says when members differ.
- **Confirmed no patent (`np: true`):** inventions that were never patented, such as open standards, trademarks and trade secrets, get a card with no number and no expiry, so the Atlas shows ideas no patent ever covered. That doesn't make them free of every right: a trademark can still protect a name, and a trade secret stays its owner's.
- **Dated "What's new" entry:** every change that adds cards also adds a dated line to the What's new strip on the Atlas tab, so the strip always shows the latest additions. A check fails when it falls behind.

## What gets a card (scope)

The Atlas is a curated selection, and what goes in is Jon's call. The rules he applies:

- **Bike-related inventions.** Mountain bike parts and the bicycle mechanics behind them, plus what riders carry, wear or mount (racks, cameras, helmet electronics, tools). A patent from another field, such as motorcycles, gets a card only when a bike design grew out of it.
- **Patents and applications, one card per family** (see *How a card is structured*). A pending or abandoned application can be a card when it tells part of the story.
- **Batches** come from a citation-ranked list: US granted, priority date 1996 or later, cited by later patents, clearly bike-related, with drawings readable at full size. A candidate with an open question (a status or date problem, a weak drawing, a claim too general, a tangled family, a car or motorcycle patent) is set aside in `RESEARCH_QUEUE.md` rather than guessed.
- **Cards without a patent, by Jon's judgment.** Some cards cover something no patent covers because it matters to the story: open standards (Boost, ISIS Drive), a trademark (GT Triple Triangle), trade secrets, and distinctive designs whose makers filed nothing that can be found, such as the Rocksled leading-link fork and Laurence Smith's In-Series front suspension. A card is marked confirmed no patent (`np`) only when that is established; otherwise its title says "no patent located" and it sits at a lower confidence tier.
- **Not a bike.** A small, separate set of non-bike patents Jon finds interesting sits behind the "Not a bike" rabbit hole and is left out of every count, search, chart and the Constellation. Those cards live in their own `NB` array right after `D` (same card shape, drawings in `pictures-not-a-bike/`) and open from that rabbit hole, from `#tab=nb` or from a card link; `docs/reference.md` has the rules.

## What the Atlas does not do

- **It is not legal advice or a freedom-to-operate opinion.** An expired patent on a card doesn't mean a product is free to copy: other patents, design registrations and trademarks can still apply.
- **It is not a live feed of the patent office.** Status and expiry come from the record as read when a card was written or reviewed, plus estimated terms (see *Methodology*). A patent can lapse, be challenged or be reassigned after that.
- **It does not catalogue whole portfolios.** It is a curated, MTB-relevant selection; most companies hold far more patents than appear here.
- **It does not judge infringement or validity.** Where a card or a Patent Fight mentions a ruling, it reports what a court or the patent office decided, and nothing more.
- **Its counts and charts don't measure the industry.** They count cards in this Atlas.

## Corrections

Spotted a wrong number, date, status or name? [Open a GitHub issue with the "Correct a card" form](https://github.com/postmillennium-MTB/MTB-PATENT-ATLAS/issues/new?template=correct-card.yml). To suggest a patent the Atlas is missing, use the [Suggest a patent form](https://github.com/postmillennium-MTB/MTB-PATENT-ATLAS/issues/new?template=suggest-patent.yml). Corrections are checked against the patent record before a card changes, and the record wins.

---

## At a glance

| | |
|---|---|
| **Total entries** | 1191 |
| **Year range** | 1869 – 2026 |
| **Active patents** | 451 |
| **Expired patents** | 676 |
| **Pending applications** | 38 |
| **Confirmed no patent** | 12 |
| **Status unknown** | 14 |
| **Litigated entries** | 37 |
| **Patent Fights (named rivalries)** | 9 |
| **Brands** | 301 |
| **Named inventors** | 80 |
| **Non-US jurisdictions** | 14 (AU, CN, DE, EP, ES, EU, FR, GB, IT, NZ, PL, SE, TW, WO) |
| **Verified entries** | 1138 |
| **Medium confidence** | 20 |
| **Draft / in progress** | 33 |

The five status rows (active, expired, pending, confirmed no patent, status unknown) add up to the total. "Status unknown" covers leads whose patent, or whose legal status, hasn't been confirmed. "Active" and "expired" are the Atlas's reading of the record, mostly from estimated expiry dates (see *Methodology*), not a legal opinion.

The card total in the intro and this table is one number, rewritten from the data by `node tools/sync_counts.js`, which runs on `main` after every merge. For live, always-current numbers — plus a category breakdown and a most-patented-names leaderboard — see the statistics on the **Atlas** tab (the landing view) in the tool itself, which recompute from the data on every load.

---

## What's in it

### Nine categories
Rear Suspension · Forks & Damping · Drivetrain · Wheels & Tires · Components · E-MTB & Electronics · Frame & Standards · Bike Transport · Cameras & Wearables

### 🔍 Search
Free-text search checks the title, assignee, summary (`s`), "why it matters" (`w`), patent numbers (headline and family members), brand/inventor tags, each tagged brand's headquarters location, category, status, badges, jurisdiction and the filing, grant and expiry years. Title, summary and "why it matters" are searched in both languages at once, so switching languages mid-session never breaks a query already typed. The one-line hook, the "how it works" line (`clever`), the longer write-up (`long`) and drawing descriptions are shown on cards but are not searched.

A multi-word query matches each word independently, wherever it appears on the card, not as one glued-together phrase — searching "SRAM XD" finds a card whose title says "XD" and whose assignee field says "SRAM," even though those two words never sit next to each other in that order. A compound name still matches spaced or joined ("Bike Yoke" finds "BikeYoke", "One Up" finds "OneUp").

Search also understands a small set of **synonym groups** for common mountain bike components and concepts — searching "spoke" also finds a card that only says "wheel," "hub," "freehub," or "rim," and vice versa, since the relationship works in either direction. Current groups: wheel/hub/spoke/freehub/rim/driver body, fork/stanchion/damper/telescopic, suspension/shock/linkage/damper/bath/plush, drivetrain/derailleur/chainring/cassette/shifting/chain, dropper/seatpost (not a bare "post", which also matched "post-GATT" and French "postérieur"), brake/caliper/rotor, tire/tyre/tubeless/insert, pedal/cleat, frame/chassis. This only widens what a *search* matches — it never adds a word to a card's own displayed text, and a category filter chip still means exactly what its label says. See `SEARCH_SYNONYMS` in `index.html` (and "Registries" in `docs/reference.md`) to add a group.

### 📈 Patents-per-era bar chart
A scrubber above the filter bar renders the dataset as a tappable bar chart, bracketed by year. Two toggles sit side by side in the top-right of the scrubber:

- **MTB / ALL** — **MTB** (default) scopes the chart to 1980–present, mountain biking's own era; **ALL** widens it back to the full dataset, including the pre-1980 entries, from 19th-century bicycle mechanics to the 1970s, that predate the sport. This only changes what the chart displays — the timeline's own card list underneath is never filtered by it, so switching back to MTB doesn't hide any entry, just the chart's own axis.
- **1yr / 2yr / 5yr** — the bracket size (one button that cycles 1 → 2 → 5):
  - **1yr** (default) — every year gets its own bar
  - **2yr** — two-year brackets, a middle ground between dense and coarse
  - **5yr** — half-decade buckets (e.g. 1995–1999, 2000–2004 are each a single bar), for a zoomed-out view of eras

Tapping any bar jumps straight to that era's section in the timeline. Bars carry a tooltip with the exact count; a subset get a visible year label underneath, thinned automatically on narrow screens so labels never collide. Where two or more brackets in a row have no entries (this happens in the pre-1980 decades on the ALL range, for example between 1938 and 1948), a dashed gap marker breaks the axis rather than drawing the two eras as if they were adjacent.

### 🎞 See it move
Eight suspension cards carry a closed "in motion" disclosure under their drawings: Split Pivot (US 7,717,212), the Orion suspension (US 7,661,503), Devinci's Split Pivot High Pivot (US 11,845,509), the Trek Y-bike (US 5,685,553), Klein's frame suspension (US 6,109,636), Cannondale's four-bar (US 5,791,674), Ellsworth ICT and Rocky Mountain's link-and-swing-arm design (US 7,216,883). Each has a travel slider, a play button and readouts for wheel travel, leverage ratio and the instant center. Split Pivot and Orion redraw a patent figure as a line drawing and have a side/3D toggle; the other six are flat side views, and five of them (all but SPHP) move cut-outs of the patent sheet's own drawing. The SPHP card's version, built from Jon's original axle-path page, draws the whole bike, with the frame traced from the Devinci Spartan HP technical manual (page 5) and fitted to the patent's pivots, and is the only one in the atlas where the mouse drives the rear axle along its path: move over the drawing and the axle follows, with the instant center, shock stroke, axle-path angle and main-pivot height updating as it goes. Travel runs to 160 mm on a 29 × 2.5 tire scale. The patent PDF, the Spartan HP spec sheet and the page's text live in the [`DeVinciHP/`](https://github.com/postmillennium-MTB/MTB-PATENT-ATLAS/tree/main/DeVinciHP) folder. The viewers are defined by `LINKAGE_MODELS` in `index.html`; the comment above it explains every field, and "Registries" in `docs/reference.md` points to it.

### ⚔ Patent Fights view
A dedicated tab frames the industry's nine major disputes as named rivalries — not just a filtered list, but head-to-head case cards showing the combatants, what the fight was actually about, how it ended, and tappable chips that jump directly to the affected patent cards in the timeline:

1. **Weagle v. Trek** — the concentric-pivot war (Split Pivot vs. ABP)
2. **Fox v. SRAM** — bleed-valve and damper fight, transferred to the US District Court in Colorado. The Atlas describes it as still live; check the docket for its current status.
3. **SRAM v. the Industry** — narrow-wide chainring claims against Race Face, Fox, Praxis, Wolf Tooth
4. **Stan's v. Specialized** — Bead Socket Technology tubeless rim patent
5. **Specialized v. Scott USA** — the FSR four-bar case (2004–2005) over the two Horst Leitner patents, settled with Scott agreeing not to import the Genius into the US (a settlement term, not a court order)
6. **Speedplay v. Bebop** — founder-license pedal case, Federal Circuit (2000)
7. **Spot v. Gates** — belt-drive Drop-Out dropout royalty suit in Denver District Court. The Atlas has described it as active since July 2026; check the court docket for its current status before citing it.
8. **Knolly v. Intense** — seat-tube geometry patent; Intense raised prior art, and Knolly dropped the suit in May 2021 with no ruling on validity
9. **RampWerks v. absoluteBLACK** — ramped/oval chainring patents, voluntarily dismissed without prejudice June 2026

### 🧩 Patent Match (the Match tab)
A matching game, next to Fights: pair each real patent drawing with the description of what it covers. 6 or 9 pairs a round, a category filter, an optional timer that starts on the first tap, and the same EN/FR switch and five themes as the rest of the atlas. Once a drawing is matched it shows its title and an **Open the card →** link to the full entry. The pool is read live from the atlas's own entries (every entry with a drawing and a summary, any confidence tier, drafts included), so a new entry joins the game the moment it is added. Each description is the opening ~200 characters of the entry's own summary, cut at a word boundary, so some lead with filing details rather than the mechanism. The old address, `postmillenniumrenaissance.com/atlas/match` (`match/index.html`), forwards to this tab. Three more games share the tab (chip row at the top): **Guess the decade** (pick a drawing's filing decade), **Timeline** (put six drawings in filing order) and **Daily drawing** (one drawing a day, the same for everyone, with clues and a streak). Those three leave out drafts, no-patent cards and the drawings whose thumbnail prints its own date (`GAME_HIDDEN_DRAWINGS`).

### 🧭 Atlas tab (the landing view)
The first tab, and what a plain visit opens on. Built to get a reader searching, from top to bottom:
- **Pick a rabbit hole:** story cards, each showing a patent drawing, the year, the title and a one-line teaser. Tapping one opens that entry. Cards come from `RABBIT_HOLES` (hand-written, optionally pinned) first, and the rest of the row is filled with random entries that have a drawing and a "why it matters" (any confidence tier), so the row changes on each visit. Three show on screen at a time (one on phones, peeking the next). The row starts with 30 cards and adds 30 more each time you near its end, until every eligible card has appeared — prev/next arrows next to the heading step through it one card at a time, and it auto-advances every 5 seconds on its own (pausing while you're hovering or focused on it, and skipped entirely if your system has "reduce motion" on).
- **"Who invented your bike?":** a large search box whose placeholder rotates through example searches, plus "Popular" chips (`HOME_SEARCH_SUGGESTIONS`) that each show a live match count.
- The category-over-time chart (tap any colour to jump), **Start from a brand** chips, and then the full statistics section described below.
- **Four invitation cards**, below Most-patented names: still in force, expired, went to court and expiring soon. Each opens its list (or the Patent Fights tab).

Shared links keep working. `#tab=stats` opens this tab, and older filter links without a `tab=` parameter still open on the Category tab.

### 📅 Patent of the day
A block on the Atlas tab shows one card a day: its first drawing, filing year, title and one-line teaser (the card's `hook`, or else the first sentence of its "why it matters"), with an **Open the card →** button. The rules, all in `patentOfTheDay()` in `index.html`:

- **Who can be picked:** any card with a drawing, except confirmed-no-patent cards (they aren't a patent) and draft cards (`conf: "l"`). Medium-confidence cards can be picked. If no card qualified, it would fall back to any card with a drawing.
- **How it's picked:** not by hand. Each eligible card gets a score from a hash of the date and the card's ref (its patent number), and the lowest score wins. Everyone who opens the Atlas on the same date sees the same card, and nothing is stored. Adding a card changes the pick only on the days the new card happens to win.
- **Pins:** `POTD_PINS` can fix a card to a date (`{"YYYY-MM-DD": "<card ref>"}`). A pinned card still needs a drawing. One pin is set, for 2026-12-06.
- **When it changes:** at midnight on the reader's own clock, not at one worldwide time, so readers in different time zones can see different cards for part of a day.

Being picked says nothing about a card's importance or accuracy; the pick is arbitrary by design.

### ✦ Patent Constellation (the Constellation tab)
A map of how the cards cite each other: each connected card is a dot, a line joins two cards when a patent on one cites a patent on the other (per Google Patents), and dots are sized by how many Atlas cards cite them. The tab's map is 3D (drag to rotate, Shift/right-drag to pan, wheel or pinch to zoom, arrow keys rotate) and has a by-filing-year layout and an "outside the Atlas" toggle. A Back button under Fit in the zoom controls returns to the dot selected before the current one (it appears once a second dot is picked, remembers up to 30 steps, and resets on a category filter or when the map is opened from a card), and a Forward button beside it redoes the step Back just undid (picking a new dot clears it). A third button, a route arrow, appears only while more than 25 dots are highlighted (a selection's links, a search or a category filter): each press names a different set of dots, best-ranked unseen first, and starts over once every dot has had a turn. A **View** control switches the map's look: Map (the default), Metro (a flat transit-style diagram, dragged through the years, with outside patents hidden), Blueprint and Trail map; the choice is remembered on the device and carried in the link as `&view=`. A Grid switch adds a drafting grid behind the map (not in Metro or Trail), "Stay put / Spring back" sets what a dragged dot does when let go, and a selected dot with two or more links gets a "Spread out" button that fans its neighbours apart ("Put back" undoes it). In Metro it works along the lines instead: every neighbour stays on its own category line (and at its own year, unless a phone cannot fit them at a readable zoom, when the empty gaps between them are shortened), takes its own row so the names do not collide, and the view zooms to frame the named ones. On desktops 1000px and wider the map and its details panel widen past the text column (up to 1240px) so labels crowd less; on phones under 640px the map runs edge to edge. The standalone 2D page lives at `citations/index.html`. The tab opens with `#tab=cite` (the key kept so old links work) and follows the themes and French. The data line `CITE_MAP` is generated by `tools/citation_map/update_atlas_tab.py`, never by hand; it is rebuilt after merges by the citation-map workflow, or on the PR branch when that workflow cannot open a PR.

#### What's on the map (inclusion rules)
These are the rules the build scripts in `tools/citation_map/` apply today. They are written down here so they can be judged and changed on purpose; changing one means editing the script named, not this text.

- **Which cards are dots.** A card is drawn only if at least one of its patents (headline `num` or any member of `nums[]`) cites, or is cited by, a patent on another card, per that patent's Google Patents page (`graph.py`). Left off: cards with no patent number, numbers Google Patents has no page for, and cards whose citations all point outside the Atlas. A citation between two patents on the same card is dropped.
- **Solid and dashed lines.** A line is solid ("exact") when the cited document is the other card's own patent or another publication of the same application, and dashed ("family") when it is a relative in the same patent family, or the citation itself comes from Google's family-level citation table. Examiner-added citations count; the tab's notes say how many exact links rest only on them.
- **Which outside patents appear.** A patent with no Atlas card is kept only if it touches **10 or more cards that are on the map** (`MIN = 10` in `build_data.py`). Two lists are built: patents the cards cite ("cited") and patents that cite the cards ("citing"). Only citations a patent lists directly count, not Google's family-level rows. Publications with the same title and priority date are merged into one dot, and an outside patent with no date is dropped.
- **The 400 cap.** Before the 10-card rule is applied, `graph.py` keeps only the **top 400 outside patents in each list**, ranked by how many cards cite them (the `eb[:400]` and `ef[:400]` slices). Ties at the cut fall by list order. In the cited list that cap bites first: on the 2026-12-19 map the 400th patent was cited by 17 cards, so every outside patent cited by 10 to 15 cards was cut before the 10-card rule saw it, and the map shows 399 cited outside patents (each cited by 16 to 29 map cards) where the 10-card rule alone would allow 782. The citing list does not reach 400, so the cap changes nothing there (83 either way).
- **Why the cited list is lopsided.** Many Fox Factory continuation cards share one long reference list, so a single family can lift hundreds of outside patents past the threshold at once. On the 2026-12-19 data, 709 of the 782 cited outside patents that reach 10 cards would fall below 10 without the Fox cards.
- **The outside toggle.** Outside patents are hidden until "Show patents outside the atlas" is pressed (off by default, both in the tab and on `citations/index.html`). Turning it on adds them as their own dots (marked "not in the atlas" in the key) with lines to the cards they touch; the tab never draws them in its metro layout. Picking one from the "Cited often, not in the atlas" table turns the toggle on. That table lists the 15 most-cited outside patents whether the toggle is on or not.

### 📊 Statistics (on the Atlas tab)
The lower part of the Atlas tab turns the raw dataset into a live dashboard (there is no separate Stats tab any more; old `#tab=stats` links open the Atlas tab): total/active/expired/litigated counts, a status-split bar, entries-by-category, a **patents-by-category-over-time chart** (below), a **litigation-over-time chart** (the same brackets, split litigated vs. not), and a most-patented-names leaderboard (brands and inventors combined, top 12). Every bar is tappable — clicking a category or a name jumps straight into the filtered timeline. Nothing here is hand-maintained; it's all computed from `D` at render time, so it can't drift out of sync the way a written-out stats table can. **The leaderboard counts atlas entries, not real-world patent holdings** — its own intro text says so, because for a handful of names (GoPro, SRAM, Shimano, Fox) the gap is large: this atlas deliberately catalogs a curated, MTB-relevant subset rather than a company's entire portfolio (see *Bundled entries*, below), so a low bar next to a famous name means "lightly represented here," not "holds few patents."

### 📈 Patents by category, over time
A stacked bar chart in the Atlas tab's statistics, bucketed into fixed 5-year brackets from 1980 onward, independent of the top-of-page scrubber's 1/2/5-year toggle (the two charts serve different questions — the top chart is "how much activity in this era," this one is "what kind"). A **Count / Share** toggle switches between two readings of the same data: Count (the default) scales each bar's height to the number of Atlas cards filed in that bracket, so a busy era's bar is visibly taller; Share holds every bar at full height and shows only the category mix, so you can compare composition across eras — e.g. rear-suspension's early dominance giving way to newer categories — without volume differences drowning out the comparison. Either way, each colored segment is one of the eight core categories plus a ninth, "Cameras & Wearables," sized to its share; hovering a segment shows its exact count and era in a tooltip, and a legend below the chart maps every color to its category name so identity never depends on guessing a hue. The eight core category colors are a fixed, validated categorical palette (checked for colorblind-safe adjacent-pair separation, not picked by eye); "Cameras & Wearables" deliberately does *not* get a competing 9th hue — the palette method this atlas follows caps at 8 fixed hues by design, so the newest, thinnest category renders as a neutral gray "Other"-style segment instead of stretching the palette. Segments are separated by a thin gap in the surface color rather than a border, so touching categories stay visually distinct without adding ink that isn't data. Entries filed before 1980 (several dozen, from 19th-century bicycle mechanics to 1970s motorcycle suspension and the first mountain bike frames) aren't dropped from the chart; they're folded into one leading "**\<1980**" bar, so the regular grid stays dense and readable without a real entry disappearing from the total.

**These charts show the Atlas's coverage, not the industry's filing volume.** Every count is a count of cards in this Atlas. Which patents get added is a choice (recent batches have favoured patents with a priority date of 1996 or later), so a taller bar means more cards here, not necessarily more inventing then.

### ⏳ Expiring soon
A dedicated Status filter (its chip reads **Expiring soon**) surfaces active patents estimated to expire within the next two years. Qualifying cards carry an amber "⏳ expires [year]" pill. The Atlas says "expired", never "free": an expired patent doesn't mean a product is free to copy (see *What the Atlas does not do*). The same list appears in the Atlas tab's statistics (below Most-patented names) as a tap-to-jump watchlist. Because it goes by the estimated expiry year and the card's status, a patent that has ended early on the record (a terminal disclaimer, or an unpaid fee the card doesn't show yet) can still appear here; the patent record is what counts.

### 🔗 URL reflects the current view — and two ways to share it
Every filter combination, search term, active tab, and individual card has its own URL — the browser's address bar updates automatically as you filter and browse, and reloading or bookmarking a page returns to the same view. Individual cards resolve by patent number (or a title slug for unverified entries), so a URL can point at one specific patent. Two things put that mechanism one click away: a **🔗 Share** button in the filter toolbar (next to Surprise Me) opens a small dropdown — Copy link, or post straight to X, Facebook, or Reddit, each pre-filled with the *current* URL including whatever filters/search/open card are active — and every card also carries its own small send-icon **copy-link button** beside the expand/collapse toggle, which copies a direct link to that one entry regardless of what's currently filtered. "Copy link" and the per-card buttons share one clipboard helper that falls back through `navigator.clipboard` → a hidden-textarea `execCommand("copy")` → a manual-copy `prompt()`, since the Clipboard API is frequently blocked inside the cross-origin iframe this tool is designed to run in. The three platform options are plain share-intent link-outs (`https://x.com/intent/...` and equivalents) opened in a small popup — no SDK, no Web Share API, no added dependency. The toolbar menu is a native `<details>` (same zero-JS-to-open pattern as the "All N patents on Google Patents" disclosure on multi-patent cards) and closes itself after a click, on Escape, or on an outside click.

### 🎲 Surprise me
Jumps to a random card from whatever's currently visible (respects active filters), opens it, and scrolls it into view. A low-effort way to surface entries from deep in a catalogue of several hundred entries that most visitors would otherwise never scroll to. The button also gives itself a subtle shimmer at a random interval (roughly every 20–90 seconds) as a passive hint that it's interactive — it never interrupts a click and turns itself off for anyone with reduced-motion preferences set.

### 📍 Colorado MTB Innovation panel
A slide-in explainer auto-linked from cards involving Colorado-connected brands (Spot, Gates, MRP, Revel, Reeb). Covers the CBF/Revel licensing story, the Spot v. Gates suit, and the Fox v. SRAM jurisdictional transfer to Colorado. Minimizes to a persistent tab; reopens with one tap. Esc key or overlay-click also minimizes.

### Five distinct visual themes
Each theme has its own structural personality — not just a different color, but different corner radii, node shapes, card borders, typography weight, and header treatment. The theme switcher lives at the top of the header, directly under the PMR link, so it's the first thing available on both desktop and mobile before scrolling into the rest of the tool:

| Theme | Club | Personality | Typeface |
|---|---|---|---|
| **WMBC** | Wisconsin Mountain Bike Coalition | Clean trail / topographic — soft 14px rounded corners, round nodes, green gradient header | Anta |
| **COMBA** | Colorado Off-Road Mountain Bicyclists | Vintage editorial print — warm cream, sharp 3px corners, square nodes, flat earthy header | Anta |
| **CAMBA** | California Mountain Bike Association | Bold racing / high-contrast — 0px sharp corners, hard offset shadows, square pills, red left-edge accent on litigated cards | Anta |
| **CAMBR** | Chicago Area Mountain Bike Riders | Technical blueprint — navy structure, orange accents, 6px corners, mono-forward | Anta |
| **GAZETTE** | (none; a fifth look added 2026-12-01) | Newsprint — paper, ink rules, big serif headlines, square corners, shape-coded status marks; has a five-step text-size dial (Small to Video) | Fraunces / Archivo Narrow / IBM Plex Mono |

Since the typeface unification, WMBC, COMBA, CAMBA and CAMBR all use one font, **Anta** (`--font-anta`), for headings, body and mono text alike; only Gazette sets its own three (`--font-display`, `--font-body`, `--font-mono`). All fonts are embedded in `index.html` as base64 WOFF2, so the page loads no font from a CDN. The font files and their OFL licences are kept in `Anta/`, `Gazette/` and `SpecialElite/`.

### 🌐 Language switcher (English / French)
An EN/FR toggle sits in the header next to the theme switcher. Every piece of UI chrome — filter labels, tabs, buttons, tooltips, the Atlas tab statistics and Patent Fights copy, the footer, and the Colorado MTB Innovation panel — is fully translated. **The French text for the patent write-ups themselves (titles, hooks, summaries, "how it works" lines, "why it matters" analysis and drawing descriptions) is AI-drafted and has not yet been checked by a French speaker against the English original** — a banner says so on-page for as long as that's true, and stays until a real review happens. This is a deliberate, disclosed tradeoff, not an oversight: patent-law and suspension-engineering terminology is exactly the kind of text where a wrong word is worse than no word, so it's flagged rather than presented as finished. Every entry has a drafted French version as of the latest pass — the 7 that briefly rendered English-only under French (added to `main` while the initial translation branch was in flight: the three absoluteBLACK EU design entries, the two WickWerks/RampWerks chainring patents, the RampWerks v. absoluteBLACK litigation entry, and the Shimano Ice Tech rotor) were caught up in a follow-up pass rather than left as a permanent gap. New entries added from here forward are expected to ship bilingual from the start; the `tx()` reader still falls back to English for any field that isn't, so a future gap stays an honest one rather than a rendering bug. Language choice is remembered per-browser via `localStorage` (a preference only — the tool works fine with it empty), the page opens in English by default, and every deep link (`#p=...`) and Patent Fights jump-link resolves to the same card regardless of which language is active. A bare `#fr` or `#en` in the URL — e.g. `.../MTB-PATENT-ATLAS/#fr`, or the same on a page that embeds the atlas in an iframe pointed at that URL — opens directly in that language and updates the saved preference, so it works as a shareable/embeddable link, not just a same-session toggle. It combines with the other deep-link params too (`#cat=susp&lang=fr`), using `lang=fr`/`lang=en` instead of the bare form in that case.

**Proper nouns and assignee names are left untranslated, by design.** In the French text, company, brand, product, person, and place names — and the titles of cited patents and articles — appear exactly as in the English original. A patent's title is its identity on the record, and translating an assignee or brand would make an entry harder to match against USPTO or Google Patents. The surrounding common nouns are translated normally. An untranslated name in the French version is intentional, not a missed translation.

### 🖼 Card views — four ways to look at the same list
A four-button toggle in the results row (Category, Status, Story, Inventors, Brands, All and Favorites tabs) switches how cards look. **Grid** is a contact sheet: tiles of each entry's first drawing, with the year and status over the picture; opening a tile gives a full-width card. **Plates** puts a small framed drawing beside each title. **Tinted** puts a large drawing on a panel colored by the entry's category, so the Story and All tabs pick up the nine category colors. **No images** is the original text list and downloads no images. The default is Grid at 640 px wide and up and Plates below that; a reader's own choice is remembered in their browser. Entries with no drawing show a patent-drawing-style tile of bike parts that alternates by calendar date: `default-even.webp` on even dates of the month, `default-odd.webp` on odd ones (set as `PLACEHOLDER_IMG.default` in `index.html`). The built-in typographic tile (year and category) is what shows if that setting is emptied. The pictures are small WebP copies in `pictures/thumbs/` made by `tools/make_thumbs.py`, not the full-size drawings.

### Scrollable filter tabs
The top-level tabs are Atlas (the landing view) · Category · All · Fights · Match · Constellation, plus Favorites. Category opens a sub-menu of Category · Status · Story · Inventors · Brands pills. The Inventors and Brands rows (the long ones) have left/right scroll arrows that appear only when content overflows, soft fade-edge cues, and a "Show all" button that wraps everything onto multiple lines for full at-a-glance access.

### International patent office links
Entries with non-US filings carry a jurisdiction tag and link out to the relevant national patent office (DPMA, UK IPO, INPI, PRV, EPO/Espacenet, IP Australia, CIPO, UPRP) or to the direct Google Patents record when available. Taiwan's 3-letter TWI prefix and US reissue patents (RE-prefix) are handled automatically by the link-building logic. `j:"EU"` is a deliberately separate jurisdiction from `j:"EP"`: EPO/Espacenet covers European *patents*, while EUIPO (linked for `EU`) administers Registered Community Designs — an industrial-design registration, not a utility patent. EUIPO designs aren't indexed by Google Patents at all, so `EU` entries always carry `num:null` and cite their RCD numbers (format `NNNNNNNNN-NNNN`) in prose instead of a per-record link.

### PMR link
A "PMR ↗" button in the header top-right returns to [postmillenniumrenaissance.com](https://www.postmillenniumrenaissance.com), the parent site for this and the rest of the PMR tool suite.

---

## Named inventors

Some of the people with their own filter chip. The full list is the `INVENTORS` registry in `index.html`, shown as the Inventors row in the tool, and the table above gives its size.

Canfield (Lance & Chris) · Dave Weagle · Horst Leitner · Joe Breeze · Josh Angell · Paul Turner · Jo Klieber · David Earle · Wayne Lumpkin · Gavin Vos · Cal Phillips · Richard Bryne · Brian Scura · Charles Curnutt · Damon Madsen · Scot Breithaupt · Sam Garrett · Adam Krefting · Benedikt Skulason · Owen Pemberton · Mic Williams · Bill Shook · Frank W. Schwinn · Frank P. Brilando · McKay H. Davis · Jim Busby · Mert Lawwill · Tony Ellsworth · Gary Ewing · Doug Bradbury · Cedric Eveleigh · Wayne Sicz · John Rader · John Castellano · Stefan Sack · Joseph N. Newsom · Alan Coté · Manuel Martínez Guillén · Hugh McLeay · Keith Scott · Kent Eriksen · Robert L. Seals · Steve Smilanick · John J. Tower · William S. Kelley · John G. Blount · Alexander H. Mackinnon · Stuart M. Gage · Charlie Cunningham · Alexander P. Morrow · Raphael Schlanger · Brent Trimble · Bruce Browning · Jim Gentes · Jean Beyl · Rolf Dietrich

---

## Every card in one table

[`docs/atlas-cards.csv`](docs/atlas-cards.csv) lists every card, bike cards and the non-bike Rabbit Hole, one row each: ref, bike or not a bike, title, patent numbers, jurisdiction, category, status, filed, granted, expiry year, has drawing (y/n), draft (y/n), confidence, no-patent (y/n), badges and a link to the card. GitHub shows it as a sortable table, and it opens in Excel or Numbers. It is rebuilt on `main` after every card change by `tools/cards_csv.js`; don't edit it by hand.

## Where drawings live

Patent drawings are in **`pictures/`**, **`pictures2/`**, **`pictures3/`** and **`pictures4/`**. GitHub's web view truncates a folder with more than 1,000 entries and stops accepting uploads to it, so on 2026-11-30 the drawings were split. `pictures/` holds the first 522 files (up to `US5550599A.png`) and is closed; `pictures2/` filled up after that and is closed too. On 2026-12-19 the last 131 files of `pictures2/` (from `US9404552B2.png` on) moved to `pictures3/`, bringing `pictures2/` back under 600. `pictures3/` reached 581 files on 2026-12-22, so new drawings go to `pictures4/` from that day.

- **New bike drawings go in `pictures4/`.** A card's image path names the folder its file is in (`pictures4/US1234567A.png`).
- A drawing uploaded to `pictures/` by mistake still works, but a check on every upload (**Drawings folder check** in the Actions tab) shows a warning so it can be moved.
- Thumbnails stay together in `pictures/thumbs/`, named after the drawing, so a file name must be unique across all the drawing folders.
- **Changed drawings are on record.** Every drawing that was cleaned up, turned or otherwise modified, even slightly, is listed with what was done in [`docs/drawing-changes.md`](docs/drawing-changes.md). Nothing was redrawn: a clean-up only thickens the lines already in the patent's scan. The set process is in [`docs/drawing-cleanup.md`](docs/drawing-cleanup.md); to use it, ask Claude to "clean up the drawing on this card".
- Each folder should stay under about 600 files; `node tools/verify_data.js` notes it when one gets close. Start `pictures5/` when `pictures4/` nears 600. Non-bike drawings live in `pictures-not-a-bike/`.

---

## Tech stack

Single HTML file at runtime: no build step, no framework, no CDN script, and no font download (the typefaces are embedded as base64 WOFF2). Opens directly in a browser or deploys as-is to GitHub Pages. `tools/` holds dev-only scripts with their own `package.json` (Playwright), which the page never loads. Three checks run in CI on every change: `node tools/verify_data.js` (parse, schema, registries, links, wording, counts, drawings), `node tools/smoke_test.js` (a real browser exercising search, rabbit holes, views, tabs, themes, the Match games and deep links) and `node tools/quality_check.js` (load speed on a slowed phone profile, missing files, console errors and accessibility; missing files and console errors fail the run, while timings, contrast and focus rings are only reported in the job summary). To keep a pull request's run short, the smoke test clicks a sample of 20 brand and inventor chips there (the starting point moves each day); pushes to `main`, the nightly 08:00 UTC run and a manual run click every chip (`SMOKE_FULL=1`), and `verify_data.js` checks every name against the data either way.

A Content Security Policy in the page's `<head>` lets it load only its own files: scripts and styles are inline, images and fonts come from the repo or are embedded, and network requests (`connect-src`) are off. In practice the Atlas page itself sends nothing anywhere and carries no analytics or tracking. A page that embeds it (the PMR site, Pinkbike) has its own policies. GitHub Actions also open follow-up PRs for card thumbnails, card link-preview pages and the citation map (see `docs/reference.md`).

---

## Embedding in Pinkbike or similar platforms

The page works as a standalone link or an `[IFRAME]` embed. Pinkbike's embed syntax:

```
[IFRAME width=text height=1100 mobileHeight=1800 src="https://postmillennium-mtb.github.io/MTB-PATENT-ATLAS/"]
```

**Known limitation:** `position: sticky` (filter bar) and `position: fixed` (Colorado panel) resolve against the *iframe's* own viewport, not the host page. Inside a fixed-height iframe, the sticky filter bar scrolls away when the reader scrolls the article page and doesn't return without manually scrolling inside the iframe. On mobile this is the most noticeable friction point. A `?embed=1` mode that wraps the atlas in its own internal scroll container would fix this cleanly and is a planned improvement. Test in an actual iframe before publishing.

**Deep links inside an iframe:** the visible browser address bar always reflects wherever this document is actually loaded from — the standalone `github.io` URL, or the iframe's own address when embedded — never the parent page that embeds it. That's a consequence of how the hash-routing is written (this document can only rewrite its own `location` via `history.replaceState`, not a cross-origin parent's), and it's the right behavior for that mechanism specifically: it's the only URL that resolves correctly on its own without any cooperation from whatever page is embedding it. If the browser blocks URL rewriting inside a sandboxed iframe (some embed contexts do), the tool degrades gracefully: filtering and browsing still work, only the "address bar reflects current view" behavior is skipped.

**Share, copy-link, and cite-this-entry links are a separate mechanism** from the address-bar behavior above, and deliberately don't follow it: every "📋 Copy link," per-card share button, and "cite this entry" link is built against a fixed `SHARE_BASE_URL` constant (`https://postmillenniumrenaissance.com/atlas/`) rather than this document's own address, so what a reader actually copies or shares is always the on-brand postmillenniumrenaissance.com URL — never the raw `github.io` implementation detail — regardless of whether the page happens to be running standalone or embedded when they click it. This works because pmr-website's own `/atlas/index.html` already reads its own `location.hash` on load and appends it straight onto this tool's iframe `src`, so a link like `https://postmillenniumrenaissance.com/atlas/#p=maestro-suspension` opens that page, which loads the atlas into its iframe with that same hash, which this tool's own existing deep-link logic then reads exactly as it would from a bare `github.io` link. That forwarding only runs once, on that page's own initial load, so it resolves a fresh share link correctly but does not live-sync the parent page's own address bar while someone browses around inside an already-open embed — the address-bar paragraph above still applies to that case.

**"Show all" links (added 2026-12-23):** an open card's facts strip ends with a small *Show all* cell naming the card's brand tags (`who[]`, up to three, each only when another card shares it) and its category, e.g. *Show all: GT · Rear Suspension*. A click opens the Category tab with just that chip on, the same list as tapping the chip by hand, and pushes a history entry so Back returns to the card. Each link's `href` is the shareable `SHARE_BASE_URL#tab=brand&brand=GT` (or `#tab=cat&cat=susp`, `#tab=inv&inv=…`) form, so open-in-new-tab and copy-link work too. Brands come from the registered `who[]` tags, never from the free-text assignee, so a subsidiary or old company name groups wherever the card's tags put it. The hidden `tool` and `bikepacking` tags are not offered. Code: `showAllHTML()` / `openShowAll()` in `index.html`.

**These links carry the current language, too.** All three deep-link builders (`citeUrl`, the per-card share button, and `syncHash()`, which the general Share menu and the browser's own address bar both read from) append `&lang=fr` whenever `state.lang` isn't the English default — the same form `langFromHash()` reads, so a link copied while reading in French opens in French. English is still the unmarked default (a plain `#p=slug` link, still the overwhelmingly common case, doesn't grow a redundant `&lang=en`).

---

## Data schema

All content lives in the `D` array near the top of the `<script>` block. Each entry is a plain JavaScript object:

```js
{
  y: 1996,                    // year filed: earliest non-provisional US filing in the chain (np cards: year introduced)
  g: 1997,                    // year granted, or null if pending / never granted
  t: {en:"Brand Product (US 1,234,567)", fr:"Brand produit (US 1 234 567)"}, // brand first; headline number in the title when there is one
  a: "Assignee / inventor",   // plain string, shown on the card, not translated
  num: "1234567",             // headline patent number — plain digits, no commas, no prefix; null when none is known
  nums: ["1234567","7654321"],// OPTIONAL: headline first, then the family members or portfolio patents (see Patent families)
  pt: "design",               // OPTIONAL: "design" changes the term rule and the number prefix
  cat: "susp",                // susp | fork | drive | wheel | comp | emtb | frame | transport | tech
  tool: true,                 // OPTIONAL, hidden: marks a repair/maintenance tool card (stands, multi-tools, truing, pumps, plug tools, cleaners, storage). keeps its own cat; not shown on the page
  bikepacking: true,          // OPTIONAL, hidden: an extra label, not a category. Racks, bags, pannier mounts, trailers, hydration and storage gear that serves bikepacking as well as everyday mountain biking. The card keeps its own cat and shows in every regular view; the tag only lets a search for "bikepacking" find it
  st: "active",               // active | expired | pending | unknown
  exp: 2017,                  // estimated expiry year from tools/patent_term.js (see Methodology), or null
  j: "DE",                    // OPTIONAL: omit entirely for US filings
  np: true,                   // OPTIONAL: confirmed no patent exists (not merely unlocated); true, or "trademark" | "standard" | "secret" — see CLAUDE.md "Entries with no patent"
  b: ["litigated"],           // licensor | acquired | givenaway | litigated | priorart
  who: ["Trek"],              // brand/inventor filter tags — must exist in BRANDS or INVENTORS
  conf: "v",                  // v = verified | m = story confirmed, number not confirmed against the record | l = draft / early lead
  hook: {en:"…", fr:"…"},     // one-line opener, EN ≤120 / FR ≤140 chars, drawn only from the card's own s/w; shown on tiles, card tops, rabbit holes and link previews
  clever: {en:"…", fr:"…"},   // OPTIONAL: one sentence on how the mechanism works (not for lawsuits, design patents or company-history cards)
  s: {en:"…", fr:"…"},        // factual summary: what the patent covers and its history
  w: {en:"…", fr:"…"},        // editorial payoff — what changed because of this patent
  imgs: [{src:"pictures3/US1234567A.png", alt:{en,fr}, caption:{en,fr}}], // drawings, clearest first (older cards use img + imgAlt)
  long: {en,fr}, searchUrl, recordUrl // OPTIONAL, rare
  note: {en,fr},                // OPTIONAL: Jon's own first-person note, shown first in the card ("A note from Jon:"); only Jon's words
}
```

Every reader-facing text field is `{en, fr}`; the code reads it with `tx()`.

`exp` also drives the **Expiring soon** filter and the Atlas tab's watchlist automatically — active entries with `exp` within two years of the current year surface there with no extra tagging needed.

**Linking one card to another.** Inside `s`, `w` or `long`, write `[[card:<ref>|link text]]`, where `<ref>` is the target card's deep-link ref (its patent number, e.g. `667348`, the same string as `#p=667348`; `<number>-2` etc. when two entries share a number). The card renders it as an in-page link that opens and highlights the target, and search, the Rabbit Holes teaser and Patent Match see only the link text. `node tools/verify_data.js` fails if any token points at a ref that matches no entry (so a renumbered or deleted card can't leave a dead link), and `REQUIRED_CROSSLINKS` in that file pins pairs that must link both ways, in both languages; `tools/smoke_test.js` clicks each of those links in a real browser and checks the target opens. Entries with `num:null` have only a title-slug ref and shouldn't be link targets.

A single entry can also stand in for a whole product family rather than one specific filing — several GoPro entries do this deliberately (see *Bundled entries*, below) rather than adding a card per patent in a 1,600+ patent portfolio.

### Patent number formatting

Store numbers as plain digit strings with no commas, spaces, or `US` prefix. The `numLink` / `patentUrl` functions detect prefixes and format display labels automatically:

**Design patents are the one place this trips people up.** Store the number as *bare digits* and set `pt:"design"`; the rendering code prepends the `D` itself, for both the display label and the Google Patents URL (which needs `USD1140680`, not `US1140680`). Storing `"D1140680"` *and* `pt:"design"` doubles the prefix into a broken `DD1140680` link — that exact mistake has been caught here twice. The `nums` array is the exception: entries in it are format-sniffed individually by `numLink()`, so a design patent inside a `nums` list *does* carry its own `D` (see OneUp's `"D896132"`).

| Type | Store as | Displays as | Example |
|---|---|---|---|
| Standard US grant | `"7334846"` | US 7,334,846 | Stan's BST |
| US design patent | `"1140680"` + `pt:"design"` | US D1,140,680 | Garrett in-axle tool |
| US reissue patent | `"RE45684"` | US RE 45,684 | Manitou |
| 2-letter country prefix | `"EP3111109"` | EP 3,111,109 | MRP Wave Ring |
| 3-letter country prefix | `"TWI386342"` | TWI 386,342 | Manitou Taiwan |
| WO publication | `"WO2025003104"` | WO 2025/003,104 | KOM Xeno Hub |
| US application | `"20190136918"` | US 20190136918 | Bill Shook ratchet ring |

### Confidence tiers

The `conf` field is an honesty mechanism, not cosmetic metadata:

- **`"v"`** — verified: patent number independently confirmed against a primary source (USPTO, Google Patents, a manufacturer's own virtual-marking page, or court filings)
- **`"m"`** — medium: the technology and story are confirmed, but the specific number has not been confirmed against a primary source
- **`"l"`** — draft: existence confirmed, but the number and key details are not yet confirmed

Since September 2026 the `"m"` tier renders two different labels, because it covers two different situations and showing one label for both was actively misleading — a card carrying a real patent number still read "patent number unverified", which a reader reasonably takes to mean the number itself is doubtful. `confLabel()` branches on whether a number is actually present. Since November 2026 the labels read: **"story confirmed · patent number not found"** when `num`/`nums` are empty (the number is the gap), **"number not yet confirmed against the patent record"** when a number is there (what is missing is a primary-source check, or the entry deliberately stands in for a portfolio), and **"early lead · details unconfirmed"** for `"l"`. Hovering the label shows a one-line explanation of what "checked against the patent record" means. `"v"` cards show no label. This is wording only — the stored tiers are untouched.

Several entries (EXT, Forbidden, Lauf's pivotless suspension, Antidote, OPEN BAR, and the bundled GoPro category entries) are intentionally tagged `"m"` or `"l"` because the underlying companies operate on a deliberate patent-pending or trade-secret strategy, the entry stands in for an entire portfolio rather than one filing — not because of incomplete research. When adding entries, prefer an honest `"m"`/`"l"` over inflating to `"v"`.

### Bundled entries

A handful of entries represent a *category* of patents rather than a single filing: three GoPro cards (image processing and field of view, hardware and acoustics, data and telemetry) and two Sotto Group cards. Separate from these, many "portfolio" cards (Fox, Hayes, MRP, OneUp and others) list several specific patents in `nums[]`; those are ordinary multi-patent cards, tiered like any other. Use this pattern when a company's IP position matters to the story but individually cataloguing a 1,000+ patent portfolio would swamp the rest of the dataset. Bundled entries cite one representative patent number where a specific filing is genuinely the best example, and are tagged `conf: "m"` or `"l"`, since no single number fully verifies the bundle.

### Patent families and continuations

One invention often ends up as several patent documents: the first US application (the **parent**), later US **continuations** that claim other parts of the same disclosure, a **divisional** split off when the examiner said the parent claimed two inventions, and foreign **counterparts** (EP, WO, CN…) that claim the same priority date. Together they are one **family**. Yeti's Link Suspension System is a typical one: US 9,102,378 (filed 2011, granted 2015), continuations US 9,561,834 (filed 2015) and US 10,343,742 (filed 2017), a 2019 continuation application US 2020/0079464 A1 that was abandoned, plus EP 2,605,953 and WO 2012/024697. All of them share the August 20, 2010 priority date.

The Atlas rules for families:

1. **One card per family.** Members get their own card only under rule 7.
2. **Always look up the rest of the family.** When a card is added from one number, Claude checks the record's family before writing it: the "Family" line in the figure workflow's `details.md`, and on Google Patents the *Worldwide applications* list plus the *Parent/Child applications* tables (continuation, divisional, continuation-in-part). Jon only ever needs to give one link.
3. **The headline number (`num`) is the parent, or the granted member that best matches the product.** Not simply the newest. The newest member is often a pending or abandoned application, and the parent sets the priority date and usually the expiry, so headlining the newest can mislead on both. When the parent never granted, use the first granted member; when nothing in the family granted, use the most recent live application. The headline number goes in the title and is the card's link address (`#p=<num>` and `p/<num>/`).
4. **Other members go in `nums[]`, headline first, and show as one collapsed line** on the card. What goes in:
   - every granted US member and any pending US application;
   - at most one foreign counterpart per office, the granted version (EP B1 over EP A1; WO only when nothing else outside the US exists);
   - **not** the pre-grant publication of an application that later granted (US 2017/0151996 A1 *is* US 10,689,062, the same filing, so listing both counts one patent twice);
   - **not** abandoned applications, which are named in `s` instead (they say something about the family's history, but nothing a reader can use).
   A card whose only document is an application keeps that application as `num`.
5. **Dates and status describe the family, with differences spelled out.**
   - `y` = filing year of the earliest non-provisional US application in the chain (the existing continuation rule). The priority date, if earlier (a provisional or foreign filing), goes in `s`.
   - `g` = grant year of the headline number.
   - `exp` = the latest expiry of any granted member still in force, from `tools/patent_term.js`. Continuations share the parent's 20-year clock, so they usually differ only by patent term adjustment, a terminal disclaimer or an unpaid fee. When members end in different years, `s` says which ends when (the Yeti Rear Suspension System card is the model: three members expired together in 2025, one did not).
   - `st` = `active` if any granted member is in force; `pending` if none granted but an application is live; `expired` once every granted member has ended (or every application was abandoned).
6. **Drawings.** Continuations reuse the parent's specification, so their drawings are usually identical: put each figure on the card once, taken from the headline patent. Use a later member's figure only when it is new (a continuation-in-part or a divisional with new drawings), or when it is the only clear copy. Name the file after the document it came from (`US9561834B2.png`, never renamed to the headline number) and say so in the caption ("Fig. 3 from US 9,561,834"). Drawings Jon uploads under any family member's number belong to that family's card; `node tools/entry.js pics <any member>` lists the drawings for all of the card's numbers, and `verify_data.js` names the card when an unused drawing's number is one of its family members, so a duplicate sheet is easy to spot and leave out.
7. **When a family member earns its own card.** Any one of these:
   - it is a **continuation-in-part** that adds new matter (Yeti's Switch Infinity, US 9,821,879, grew out of the Link Suspension family as a CIP and is its own card);
   - its claims cover a **different mechanism or product** from the headline patent;
   - it was **asserted in a lawsuit, licensed or sold** on its own (the two WickWerks/RampWerks continuation cards);
   - it has its **own story** worth a card: a different inventor list, a different owner, a famous product.
   A family member with its own card is left out of the parent card's `nums[]`, and the two cards link to each other with `[[card:…]]`.
8. **Search, links and the citation map** already treat every number in `nums[]` as the card: search finds the card by any member's number, `entry.js find`/`show` accept any member, `patent_details.py` reports a member as "already in the Atlas", and the citation map counts a citation to any member as a citation to the card. Count totals count cards, not documents, so adding family members to a card never changes them.

### Adding a card

The step-by-step process lives outside this file so it stays current: **`CLAUDE.md`** (the short operating guide) and **`docs/card-checklist.md`** and **`docs/reference.md`** (full detail). In outline: check for duplicates and patent families (`node tools/entry.js find`), fetch the facts and drawings with the *Fetch patent figure* workflow, write the card with `tools/entry.js add`, make thumbnails (`tools/make_thumbs.py`), run `node tools/verify_data.js` and `node tools/smoke_test.js`, and add one small note file in `updates/` carrying the changelog bullet and the What's new line (see `updates/README.md`). Then open a pull request. After it is merged, a GitHub workflow writes the bullet, the dated `WHATS_NEW` line and every count on `main`, so open pull requests never fight over the same lines.

### Adding a new brand or inventor

Every value used in an entry's `who[]` array must already exist in `BRANDS` (companies) or `INVENTORS` (named individuals, `{label, key}` pairs) near the top of the script. If a chip doesn't appear in the filter row, the missing registration here is the first place to check.

### Adding a new Patent Fight

Add an object to the `FIGHTS` array with: `key`, `title`, `sub`, `combatants[]`, `era`, `stakes`, `outcome`, and `cards[]`. The `cards[]` array takes patent number strings or distinctive title substrings; `fightCardMatches()` scans all `D[]` entries and auto-generates tap-to-jump chips for every match.

### A note on card identity

Each rendered card gets an HTML `id` of `p-<patent number>` (or a slugified title if there's no number), used by both the deep-link and surprise-me features to jump to a specific entry. Adding a new patent doesn't require touching this — the id is generated automatically from existing fields at render time (`cardRef()`; two cards that share a number get `-2`, `-3`). When a card's ref changes (a title-slug card gains a number, a title is renamed, cards are merged), add `"old-ref":"new-ref"` to `REF_ALIASES` in the same change so links people have shared keep working; `verify_data.js` checks the aliases.

---

## Methodology and sourcing

Compiled from USPTO and Google Patents records, manufacturer virtual-marking pages (Fox, Wolf Tooth, Hayes Bicycle Group, MRP, Shimano, Manitou, and others), court filings, and industry reporting (Pinkbike, BikeRadar, Bicycle Retailer, Singletracks, MTBR, Singletrack World, Vital MTB, Escape Collective).

Primary-source verification is preferred throughout. Where verification wasn't possible, entries carry an honest confidence label rather than inflated certainty. This includes checking third-party product claims against the primary patent record rather than taking them at face value — a product marketed under a "chin mount" name, for instance, doesn't necessarily mean the seller holds a patent on the mechanism, or that a patent with a similar-sounding title is actually the same invention.

**Expiry dates are estimates.** A card's expiry year (`exp`) is worked out from its filing and grant dates by `tools/patent_term.js`, following US patent-term law (the full reasoning is under "Expiration rule" in `docs/reference.md`):

- **Utility patents filed on or after June 8, 1995:** 20 years from the earliest non-provisional US filing, plus any patent term adjustment printed on the patent.
- **Utility patents filed before June 8, 1995 and still in force on that date:** the later of grant + 17 years and filing + 20 years. This covers more than a hundred cards, not just a few old ones.
- **Utility patents that had already expired by June 8, 1995:** grant + 17 years, the law of their day.
- **Design patents:** 14 years from grant if filed from October 1, 1982 to May 12, 2015, and 15 years if filed later. Before October 1982 the applicant chose 3½, 7 or 14 years, so the term has to be read off the record.
- **Pending applications:** filing + 20 years, the date the term would end if a patent is granted.

These are US rules. Non-US cards follow their own office's term rules, and their year is a rougher estimate. The arithmetic can't see a terminal disclaimer, which can end a patent sooner, and the year is a calendar year, not an exact date.

**Patents that lapsed for unpaid fees.** A US patent ends early when its owner stops paying maintenance fees (due 3½, 7½ and 11½ years after grant). On those cards, the expiry year shown is Google Patents' anticipated expiration, the date the term would have ended had the fees been paid, and the card's text says the patent lapsed for fees. The status still reads expired. So a card marked expired can show an expiry year that is still in the future, and the "Expired in" list on the Atlas tab, which goes by the expiry year, lists such a patent under its full-term year rather than the year it actually lapsed. (This rule dates from December 19, 2026.)

The patent office's record is what counts. **Nothing here is legal or investment advice.**

Corrections, additional patents, and better sourcing are welcome — open an issue or PR.

---

## Recent updates

The full change history, from July 2026 to today, is in **[CHANGELOG.md](CHANGELOG.md)**. New entries are added there automatically after each merge.

---

## A note on the "Tech" category question (resolved 2026-09-12)

This was an open question from July 2026 through mid-September: every entry then fit the existing eight categories (`susp fork drive wheel comp emtb frame transport`), including the GoPro entries, split across `comp` (image processing, stabilization, hardware/acoustics) and `emtb` (telemetry). The tradeoffs as they stood at the time:

**For a new category:** GoPro doesn't cleanly fit "Components" (a physical bike part) or "E-MTB & Electronics" (motor/battery systems specifically) — it's neither. Future camera-and-sensor entries would have a clearer home, and the Stats view's category breakdown would more accurately reflect where the dataset's weight sits as this area grows.

**Against, at the time:** only 5 entries fell in this space (4 GoPro bundles + the chin mount) — thin enough that a dedicated filter tab risked reading as a single-brand category. A ninth category was also a real identity change: the README, meta description, and site tagline all described "eight categories."

**The decision, once made:** add `tech` ("Cameras & Wearables") as a ninth category. By the time this was acted on, two more entries (Forcite smart-helmet electronics, multi-camera wireless sync) had joined the space, growing it from 5 to 7 — past the point where folding it into an existing category was honest categorization rather than a shrug. The scope test applied when migrating: does the invention control/modify how the *bike itself* functions (shifting, damping, dropper actuation, motor drive, braking)? If yes, it stayed in its functional category regardless of being electronic — Di2, AXS, Flight Attendant, Bosch drive units, and every other electronically-actuated bike system already in the atlas were checked against this and **none moved**. Only entries that are rider-worn camera/data-capture accessories genuinely orthogonal to the bike's own systems qualified: all 7 GoPro-family entries (image processing/FOV, stabilization, hardware/acoustics, Forcite electronics, multi-camera sync, GPS telemetry, and the chin mount).

**Implementation, as it played out:** category rendering *was* fully data-driven from `CATS` as this note predicted — the filter chip, card pills, and "Entries by category" Stats bar all picked up the new category with zero code changes beyond the registry entry itself, and the filter-tab row's existing horizontal-scroll behavior (already relied on for the longer Inventors/Brands rows) absorbed the 9th chip without any mobile-crowding fix needed. The one piece this note didn't anticipate: the Stats tab's "Patents by category, over time" chart, added after this note was first written, color-codes category identity — and that palette method is structurally capped at 8 hues (see `CAT_COLORS`'s own comment in `index.html`). `tech` renders there as a neutral gray "Other"-style segment instead of a 9th competing hue, which is that method's own prescribed handling for exactly this situation, not a workaround.

---

## Roadmap (ideas, not promises)

Ideas on the list. None is scheduled and any may change or never ship.

- **Patent Clock:** a year slider where every drawing flips from locked to free as its patent expires, with a running count.
- **More Match modes:** a Guess the brand round alongside the existing decade, timeline and daily games.
- **More See it move:** the animated linkage viewer extended beyond its current eight designs, plus a two-up race comparing axle paths side by side.
- **Constellation:** a mini map and a share image of the current view.

## License

© 2026 Post Millennium Renaissance. All rights reserved. Patent documents and third-party images are not covered.

Earlier copies: versions of this repository published before this notice were offered under the PolyForm Noncommercial License 1.0.0. Copies already obtained under that license keep the rights it gave them. See [LICENSE](LICENSE).

**Credits.** Created by Jon (RedFoxRun / Post Millennium Renaissance), who decides what goes in, makes the judgment calls and reviews changes before they merge. Research, card text, the French translation and most of the code are drafted with Claude, Anthropic's AI model, working in this repository; commits from Claude sessions carry a Claude co-author line. Some card images are AI-made illustrations, labelled on the card as not patent drawings. Patent drawings come from the published patent documents, which are public records, and each card links back to its patent. Drawings marked as illustrations or sketches are labelled on the card and are not patent drawings.

Facts, figures and quotations taken from third-party studies and sources remain the property of their authors. This notice covers only this project's own code, selection and arrangement of material, and original text. Third-party components keep their own licenses.
