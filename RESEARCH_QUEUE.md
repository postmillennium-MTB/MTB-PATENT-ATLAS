# Research Queue — Candidate Patent Entries

Not yet added to `index.html`. This is a holding pen for candidates Jon
supplied on 2026-09-26, pending verification per CLAUDE.md's sourcing
discipline (web-search confirmation, primary-source check, resolvable
links, honest `conf` tiering) before any of them become real `D` entries.
Items struck through below have since been resolved — see each one's own
note for what was found and whether the atlas changed as a result.

Every patent number below is **as submitted, unverified**. Do not treat any
of them as confirmed — cross-check against Google Patents / USPTO (subject
to this environment's known egress blocks on those hosts — see CLAUDE.md's
"known environment constraint" section) before drafting an entry.

## Likely duplicates of existing atlas entries — reconcile, don't just add

These candidates describe technology already in `D`, but the submitted
patent number and/or credited inventor **doesn't match** what's currently
in the atlas. Each needs a real research pass to figure out whether the
submitted number is a related family member, a plain error in the source
list, or evidence the existing entry needs a correction — not an assumption
either way.

1. ~~**Shimano SPD**~~ — **Resolved 2026-10-06, dead end.** Per Jon's own
   lookup, US 5,125,288 is not bicycle-related at all, so the "Satoshi
   Naito" attribution has nothing behind it and there is no related
   Shimano pedal filing to reconcile. The atlas's existing SPD entry
   (US 5,115,692, Shimano, `conf:"v"`) stands unchanged. Combined with
   item 3 below, the pattern in that submitted list is now clear: its
   patent numbers are unreliable and its inventor names more so.

2. **CamelBak hydration pack** — submitted as Michael Eidson, US 5,060,833
   (1991). **Exact number match** to the atlas's existing entry, which
   already names the patent's inventors as James M. Edison & Arthur D.
   Henderson (Fastrak Systems) and notes CamelBak's own founding story
   credits paramedic Michael Eidson, flagging the "Edison"/"Eidson"
   spelling question as unconfirmed. The submitted text is useful
   supporting color for that existing unconfirmed note (the IV-bag/tube-sock
   prototype detail, the specific race) — fold into the existing entry's
   sourcing rather than creating a second entry.

3. ~~**Hyperglide shifting**~~ — **Resolved 2026-10-06, entry upgraded.**
   The submitted number was right and the submitted inventor was wrong.
   US 4,889,521 is "Multistage sprocket assembly for a bicycle," inventor
   **Masashi Nagano** (not "Nobuo Ozaki"), filed October 24, 1988, granted
   December 26, 1989, assigned to Shimano Industrial Co. Cross-confirmed
   via the EPO family member EP 0313345 (same title) and the Background
   sections of three later Shimano sprocket patents (US 6,923,741,
   US 8,177,670, US 9,376,165), each citing 4,889,521 by number as the
   Hyper Glide assembly. The atlas entry is now `conf:"v"` with that
   number, a corrected grant year (`g:1990` → 1989) and a corrected
   `exp` (2010 → 2008). Google Patents itself was blocked from the
   session that did this, so the primary page was never opened directly —
   a future session with working access should re-check the exact dates.

4. ~~**Trek Y-bike / URT frame**~~ — **Resolved 2026-10-06, dead end.**
   Per Jon's own lookup, US 5,611,557 is not bicycle-related, so it is not
   a third Trek filing in the Y-bike family and there is nothing to
   reconcile. The atlas's existing Y-bike entry (US 5,685,553) stands
   unchanged. **Note for whoever reads this later:** a web-search snippet
   during the 2026-10-06 pass described 5,611,557 as "issued March 18,
   1997 for a bicycle suspension system." That snippet was wrong. It is
   exactly the kind of unsourced secondary summary CLAUDE.md's sourcing
   discipline warns about, and it should not be used to reopen this
   item.

5. ~~**Cannondale Lefty (single-sided strut)**~~ — **Resolved 2026-10-06,
   no change needed.** US 5,957,473 is "Rear suspension bicycle," inventor
   **Mert Lawwill**, granted September 28, 1999, assigned to Schwinn
   Cycling & Fitness — exactly what the atlas already says, and it stays
   in the Lawwill entry's `nums[]` where it is. The submitted attribution
   to Cannondale's Lefty and inventor "James F. Turner" is simply wrong;
   the atlas's existing Lefty entry (US 5,308,099 + 5,509,674) is
   unaffected. Nothing to change in either entry.

6. ~~**Mavic UST tubeless**~~ — **Resolved 2026-10-06, no change needed.**
   US 6,102,485 is not a Mavic patent at all: per Jon's own lookup it is
   assigned to Casio Computer Co. Ltd., which fits the original suspicion
   that the submitted list carried a typo rather than a real second Mavic
   filing. (Search could not independently surface this number's record
   from this environment, so the Casio attribution rests on that lookup
   rather than on a source read here — but it does not change the
   outcome.) The atlas's existing UST entry (US 6,257,676, with 6,443,533
   and 6,641,227 as continuations, Lacombe and Mercat) is correct as it
   stands and needs no edit.

7. ~~**Tioga Disk Drive wheel**~~ — **Resolved 2026-09-26, no change needed.**
   US 5,064,249 is a real patent, but it's a completely unrelated automotive
   part: "Disc wheel cover" (a hubcap), inventor Hung Chun Mao, filed
   April 9, 1990, granted November 12, 1991 — same era, adjacent number,
   nothing to do with bicycles. Confirms the atlas's existing entry, US
   5,064,250 (Tadashi Yashiro & Takafumi Nishimoto, Sugino/Nippon Steel
   Chemical, "Wheel for light vehicle and disc used therefor," filed
   June 13, 1989, granted November 12, 1991 — same issue date as the
   unrelated 5,064,249, which is presumably why the two got confused
   upstream of this atlas), is correct as-is and needs no change.

## New candidates — nothing currently in the atlas

All 13 "new candidate" entries from this section (Spinergy Rev-X, Kestrel
monocoque, Browning Automatic Transmission, Rolf paired-spoke wheel, Giro
vented EPS helmet, Boone Lennon/Scott DH aero bar, Mantis elevated
chainstays, Mavic Zap, Look clipless pedal, Shimano V-Brake, Biopace,
Mountain Cycle Pro-Stop, and Magic Motorcycle hollow crank) were added to
`index.html` on 2026-09-26 — see the README changelog entry "Added 13
entries from a 26-candidate list..." for what was actually confirmed.

**Most of the originally-submitted patent numbers turned out to be
wrong** — independent web-search verification found several named a
completely different, unrelated invention (details in the README
changelog entry). Corrected real numbers were used where one could be
confirmed; where none could be, the entry shipped honestly with
`num:null` and a low/medium confidence tier rather than guessing. Two
follow-ups worth a future session with working patent-database access:

- The Kestrel entry (now US 4,982,975, Brent J. Trimble) flags a real risk
  of confusion with US 4,513,986, a different, similarly-named "James L.
  Trimble" patent from the same few years — worth confirming neither
  number got swapped.
- The Shimano V-Brake entry (US 5,636,716) credits inventor "M. Sugimoto"
  from a single source, not the "Masanao Ose" name originally submitted —
  needs a second source before that inventor credit is treated as settled.

CamelBak remains out of scope as a new entry — see the duplicates section
above; that submission's detail was folded into the existing entry's own
sourcing note rather than creating a second entry.

- ~~**Bicycle with integrated anti-theft system**~~ — **Added 2026-09-30;
  this note is retained only as provenance.** Shipped as a real `D` entry
  (`num:"20230312034"`, `cat:"wheel"`, `st:"unknown"`, `conf:"m"`, with a
  drawing) — Bassem Ghaly, assignor to 12226448 Canada Inc. The research
  notes below were answered in the entry itself: `y` follows the confirmed
  2020 priority year, `g`/`exp` are left unset rather than guessed because
  the examination status could not be confirmed, and the claimed mechanism
  sits at a wheel spindle, which settled `cat` as `wheel`. The assignee is
  still a numbered holding company with no identified consumer product —
  that gap is stated in the entry's own `w` text.

## From issue #103 — research leads (triaged 2026-10-06)

Moved here from GitHub issue #103 so the leads live with the rest of the
queue. Each was worked as far as this session's blocked-egress constraint
allowed; **none produced a `D` entry**, and the reason is recorded per item
rather than left implied.

1. ~~**Scott Sports SA portfolio**~~ — **Resolved 2026-10-06 as a Patent
   Fight, not a portfolio scan.** The lead was framed as "scan the Justia
   assignee listing," which is a blocked host and looked like a batch job.
   It wasn't. US litigation names patents by their last three digits, and
   the "'679"/"'837" patents in contemporary coverage of the Specialized
   suit are **US 5,509,679 and US 5,678,837** — both already in the atlas
   as the Horst Link entries. Confirmed against the docket Jon supplied:
   **Case 3:04-cv-01496, N.D. Cal., filed April 16, 2004**, both patents
   titled "Rear suspension for bicycles," inventor Horst Leitner; the case
   number corroborates against govinfo's own record
   (`USCOURTS-cand-3_04-cv-01496`). Shipped as a ninth `FIGHTS` entry,
   `specialized-scott`, and US 5,678,837 picked up the `litigated` badge
   it had been missing. **Still genuinely open:** the rest of the Scott
   Sports portfolio was never screened — that part still needs the
   assignee listing, which no source reachable from here provides.



2. ~~**US 11,318,049 B2**~~ — **Added 2026-10-06.** Resolved once Jon
   supplied the bibliographic data the blocked databases would not give up:
   it is "Goggle," inventor Gavin Michael Vos, assigned to VOG — Image
   Police Inc. of Taichung, Taiwan. Confirmed against the patent's own
   front page, pulled via the `Fetch patent figure` workflow: filed
   October 23, 2018 as PCT/CN2018/111340 (published WO 2020/082222), US
   national phase March 26, 2020, granted May 3, 2022 with zero term
   adjustment. It is a roll-off goggle — two reels with a film sheet
   across the lens — whose point of novelty is that the control assembly
   mounts to either reel, so one goggle sets up left- or right-handed.
   Filed under `cat:"tech"`, following the 100% Speedlab protective-eyewear
   entry's precedent for rider-worn eyewear, `conf:"v"`, with Figs. 1 and 2
   wired in (both rotated 90° clockwise from the source sheets). `who` is
   left empty: the assignee is a Taichung company with no identified
   consumer brand, the same handling the Ghaly anti-theft entry got.

3. ~~**TQ Systems — EP 2,582,571 B1**~~ — **Resolved 2026-10-06, entry
   added.** The single blocker was the proprietor, which no reachable
   source confirmed — it had come only from the submitted link's query
   string. Settled by running the patent through the `Fetch patent figure`
   workflow, which reaches the EPO document server from GitHub's runners
   where this sandbox cannot: the B1 front page reads **"(73) Proprietor:
   TQ-Systems GmbH, 82229 Seefeld (DE)"**, inventor **Jürgen Jäkel**. Also
   confirmed there: application 11795288.7, filed June 17, 2011 as
   PCT/IB2011/052659 (WO 2011/158220), priorities DE 10 2010 017 412 and
   DE 10 2010 036 833, grant published October 19, 2016, IPC in B62M 6/xx
   (electric bicycles). Added as its own `emtb` entry at `conf:"v"` rather
   than folded into the pin-ring gearbox entry, since it claims control
   logic (cut motor torque for the duration of a shift) rather than
   mechanism. **Generalisable lesson:** the figure workflow is not just for
   drawings — its front-page report is the way to read bibliographic data
   off any patent this environment's egress policy blocks.

4–5. **Starley background reading, and the Hadland & Lessing *Bicycle Design*
   piece** — no action needed or taken. Both are secondary-source background,
   useful for enriching the existing 1870 Starley & Hillman entry or for
   sourcing early entries, and neither is a primary source to cite directly in
   an `s` field. Left as reading, which is what the issue already called them.

## Mavic leads (added 2026-10-06, from Jon)

The **X-Tend e-bike motor platform is already in the atlas** — US 12,434,786
plus US 12,325,488 in `nums[]`, `conf:"v"`, catalogued as a 15-patent family
and crediting Jean-Pierre Mercat. No new entry needed. Two things that would
still improve it: it currently has **no figure**, and the
[BicycleRetailer piece on Mavic's motor patent trail](https://www.bicycleretailer.com/product-tech/2024/02/14/industry-patent-watch-mavics-minimalist-motor-has-long-patent-trail)
is a usable secondary source for the entry's history that nothing in the
entry cites yet.

Three further Mavic candidates, none screened against `D` yet and none
verified — these need the batch-sourcing workflow (candidate list, Jon
picks, then write):

- **R2R spoke lacing** — continuous carbon-fibre spokes running from one
  side of the rim straight through the hub to the other, per
  [Bike Europe](https://www.bike-eu.com/3274/mavic-patents-spoke-lacing-technology).
  Would be a `wheel` entry. Note the atlas already holds Mavic wheel
  entries (UST, ISM/FORE) plus other continuous/composite-spoke art, so
  screen against those for overlap before treating it as distinct.
- **iTgMax** — a laser treatment of the braking surface on carbon rims.
  `wheel`. No patent number in hand.
- **Mektronic (1999) wireless group** — would pair with the atlas's
  existing Mavic Zap entry, which is still `num:null`/`conf:"m"` with no
  US number located. [Disraeligears' Mavic page](https://www.disraeligears.co.uk/site/documents_-_mavic.html)
  is the suggested starting point. Finding a real number for either Zap or
  Mektronic would let that existing entry move off `"m"`, which is the
  higher-value outcome of the three.

## Scott Sports portfolio — screening material (2026-10-06)

The one part of issue #103 still genuinely open. The assignee listings are
on blocked hosts, so no session here can enumerate the portfolio; this is
what could be established from outside them.

**Pull the listing from two pages, not one** — older filings sit under the
US entity:

- `patents.justia.com/assignee/scott-sports-sa`
- `patents.justia.com/assignee/scott-usa-inc`

**Candidates, verified 2026-10-06 against the records Jon pulled.** Neither
is in `D`; both screened by number and by title/assignee. Two corrections to
the first pass are folded in — the fork shaft had *granted* since the
publication that first surfaced, and the two helmet numbers turned out to be
one family, not two candidates:

1. **Eccentric bicycle fork shaft — US 10,926,827 B2.** Inventor Ricco
   Süsse, assignee Scott Sports SA. DE priority 2017; US application
   16/133,886 filed September 18, 2018; published as US 2019/0092417 A1 on
   March 28, 2019; **granted February 23, 2021**. Status active, adjusted
   expiration **2039-08-03**. The claim: a fork shaft whose cylindrical
   segment sits eccentric to the steering axis, the eccentricity pointing
   opposite the direction of travel — offset, and therefore trail, set by
   where that eccentric sits rather than by the fork crown. Ready to write;
   note the `exp` is **2039, not 2038** — a filing+20 of 2038-09-18 plus
   patent term adjustment. State the PTA in the entry explicitly rather than
   landing on 2039 by coincidence, the same handling the Star Ratchet EXP
   entry got.

2. **Protective helmet with a shell and a movable visor — US 2023/0136136 A1
   (= EP 4 125 480 A1).** Inventors Anatole Dehéselle and Mathilde Lamaud,
   assignee Scott Sports SA. One invention, two family members: US
   application 17/914,517 and EP application 21700933.1, both filed
   January 19, 2021; US publication May 4, 2023, EP publication February 8,
   2023. **Both still pending** — so `st:"pending"`, `g:null` and `exp:null`
   per the schema's pending handling, and the US publication number is the
   one to put in `num`. The visor detaches and re-seats via fastening
   elements on the shell, holding either over the face opening or parked on
   the shell outside it, with flexible elements on each side keeping it
   captive.

**Excluded: US 11,083,239.** Surfaced in a Scott helmet search and flagged
then as unconfirmed; it is **Bauer Hockey LLC**, a hockey visor system, not
Scott and not mountain biking. Not a portfolio item at all — recorded here
so the same search result doesn't resurface it as one.

US 9,039,026 also surfaced once as a possible "bicycle suspension system"
hit and could not be verified at all on re-search. It is recorded here only
so a future session does not spend budget rediscovering it; do not treat it
as a Scott number.

**Subject areas reported for the portfolio** (useful for screening the real
listing): protective helmets with movable visors, handlebar stems with
integrated cable guidance, cycling power meters, shock absorbers, eccentric
fork shafts, bicycle wheels, and frame components.

**Pre-exclude when screening** — already in `D`: US 10,071,786 (Scott/Bold
integrated hidden-shock frame) and US 4,750,754 (Boone Lennon aero bar /
Scott DH bar). Also note US 5,509,679 and US 5,678,837 are Scott-adjacent
through the `specialized-scott` fight but are Specialized's patents, not
Scott's.

**Highest-value target in the whole portfolio:** the atlas's **TwinLoc
simultaneous lockout** entry is `num:null`, `conf:"l"`, crediting Scott
generally with no number. Finding its patent upgrades an existing draft-tier
entry rather than adding a new one — the same reasoning that makes Mektronic
the pick among the Mavic leads.

## Trek IsoSpeed (resolved 2026-10-07)

1. ~~**US 8,210,554 as "the key IsoSpeed patent" (inventor "Mark Cole")**~~ —
   **Resolved 2026-10-07, dead end.** A WheelBased summary gives this number,
   title "Decoupled Seat Tube" and inventor Mark Cole. Google Patents' record
   for US 8,210,554 B2 is "Bicycle frame having a multiple step and lap joint"
   (David Guzik, Christopher Pomering; Trek; filed 2009-07-09, granted
   2012-07-03), a frame-joint patent unrelated to IsoSpeed. Do not resubmit.
   The IsoSpeed entry now cites US 10,086,899 / 10,351,192 / 10,676,145
   ("Adjustable compliance bicycle", Hartung and Moechnig).
2. **Open lead: the original 2012 Domane decoupler patent.** The family above
   dates from 2015 provisionals and 2016 filing, after the 2012 launch, and
   covers the adjustable version. A pre-2016 Trek filing may exist; not found.
   Also unchecked: US 11,242,111 (same "Adjustable compliance bicycle" family
   per search results) and US 10,150,530 ("Rigid frame with high-compliance
   seat tube and internal cable routing", Trek, per a Golden.com listing).

## Continental MTB patents (added 2026-10-13, from Jon)

Source was an unattributed summary of Continental's MTB tire patent base,
submitted alongside the atlas's existing "Continental MTB construction
patents" entry (`conf:"l"`). One number held up; the rest did not.

- **US 7,968,635** — confirmed (Continental AG, "Tire compositions and
  components containing free-flowing filler compositions", filed 2006-12-28,
  granted 2011-06-28, from a joint research agreement with GE's silicones
  unit). General tire-compound patent. Cited in the Continental entry's `s`
  with the caveat that nothing ties it to the Kryptotal/Argotal/Xynotal/
  Hydrotal compounds. Promote to a numbered entry only if that link is found.
- ~~**US 12,397,590 B2**~~ — **Resolved 2026-10-13.** Jon supplied the Google
  Patents record: "Pneumatic tyre for a two-wheeled vehicle", Continental Reifen
  Deutschland GmbH, granted 2025-08-26. The Continental entry is now numbered
  on it. Its link to MTB tires is still unconfirmed.
- **DE 20 2020 104 281 U1**, **EP 3,174,738 A1** — submitted in the same
  line. No search turned up a record for either (EP 3,174,738 returns unrelated
  results). Unverified.
- **DE 20 2015 000 366 U1 / EP 0,484,831** — submitted as bead-reinforcement and
  tubeless-interface patents. Not found; an EP 0,484,xxx number would date from
  about 1991, which doesn't fit a 2015 German utility model, so the pairing looks
  malformed. Unverified.
- The summary's claims about ply layouts, TPI and the SuperSoft/Soft/Endurance
  compounds being trade secrets have no cited source. Treat as unsourced.

## Niner leads (added 2026-10-13, from Jon)

- MCR 9 RDO discontinuation (submitted as November 2023) — not confirmed.
- ~~United Wheels pause (2026)~~ — **Resolved 2026-10-13.** Reported May 19–20, 2026 by Bicycle Retailer, Pinkbike, BikeRadar and others; now in the CVA entry.
- Assignment of US 7,934,739 itself to UWHK not yet seen; only 8,590,914's
  record was checked.

## Shimano V-Brake patent (added 2026-10-16)

- The atlas's former "V-Brake" entry (US 5,636,716) turned out to describe a four-bar link driven by a cantilever brake; its text never uses the name V-Brake. The patent that actually covers the single-cable linear-pull V-Brake (introduced c. 1991) is not yet identified. Search Shimano filings of 1989–1991 by title ("Bicycle brake device", "Brake assembly") and confirm the claim language before adding an entry.

## Citation-map leads (added 2026-11-13, picked by Jon)

Found by counting which patents with no Atlas card are cited by, or cite, the
most Atlas cards (`tools/citation_map/`, Google Patents citation tables read
2026-11-13). Jon chose these 17 from that ranking. Numbers, titles, assignees
and priority dates are as Google Patents' citation tables list them; none has
had its own front page verified, a drawing chosen, or its bike relevance
confirmed beyond the title. "Cards" is how many Atlas cards the patent links to.

### New cards (14)

Rear suspension
1. **US 5,791,674** — "Bicycle suspension system", Cannondale Corporation, priority 1997-03-13. Cited by 27 cards.
2. **US 5,226,674 + US 5,205,572** — "Cycle rear suspension system", Schwinn Bicycle Company, priority 1991-08-27. Cited by 21 cards. One card for the pair unless the two turn out to cover different designs.
3. **US 7,100,930** (published as US 2005/0057018 A1) — "Bicycle rear suspension system", Neal Tate Saiki, priority 2003-09-15. Cited by 21 cards.
4. **US 5,217,241** — "Bicycle suspension system", Ocean State International Inc., priority 1990-09-18. Cited by 19 cards.

Forks & damping
5. **US 5,186,481** — "Bicycle with improved front fork wheel suspension", RockShox, priority 1991-04-03. Cited by 8 cards.
6. **US 5,456,480** — "Fork suspension with variable hydraulic damping", RockShox, priority 1994-06-06. Cited by 8 cards.
7. **US 5,580,075** — "Bicycle fork suspension with exchangeable spring unit", RockShox, priority 1994-06-06. Cited by 8 cards.
8. **US 6,105,988** — "Adjustable suspension system having positive and negative springs", RockShox, priority 1997-07-16. Cited by 7 cards.
9. **US 5,996,746** — "Adjustable twin tube shock absorber", RockShox, priority 1997-07-03. Cited by 6 cards.
10. **US 6,260,832** — "Shock absorber with adjustable compression and rebound", Marzocchi S.p.A., priority 1997-12-17. Cited by 6 cards.

Check 5 to 10 against the existing RockShox and Marzocchi cards first (RS-1 fork US 4,971,344; "Marzocchi damping & hub portfolio"); some may belong on a card that already exists.

Drivetrain
11. **US 3,969,947** — "Tapered tooth sprocket", Gehl Company, priority 1975-05-22. Cited by 6 cards. Companion to the existing Gehl alternating-width sprocket card (US 4,174,642); cross-link the two.
12. **US 9,033,833 + US 9,327,792 + US 10,207,772** — "Gear transmission and derailleur system", Paha Designs, LLC, priority 2011-01-28. The family cites 9 cards.

Bike transport
13. **US 5,526,971** — "Bicycle rack", Steven S. Despain, priority 1994-05-06. Cited by 5 cards.

Rear suspension, recent
14. **US 12,617,488** — "Two-wheeled vehicle with configurable idler", Yeti Cycling, LLC, priority 2021-09-09. Cites 28 cards. Check against the existing Yeti 6-bar idler card (US 2025/0376238) before adding: same 2021 family is possible.

### Numbers that probably belong on existing cards (3)

15. **US 5,628,524 + reissue US RE39,159** — "Bicycle wheel travel path for selectively applying chainstay lengthening effect and apparatus for providing same", Outland Design Technologies (the reissue is listed to Santa Cruz Bicycles), priority 1995-01-25. Cited by 25 cards. Likely belongs with the Outland Virtual Pivot Point card (US 5,553,881). Confirm the relationship before adding it to `nums[]`; the card's `exp` and text may need to follow.
16. **US 5,409,249 + US 5,441,292** — "Bicycle rear suspension system", GT Bicycles, priority 1993-09-15. Cited by 25 cards. Likely belongs with "GT RTS / LTS suspension era" (US 5,259,637 + 5,306,036 + 6,056,307 + EP 0,825,098).
17. **US 5,244,224** — "Rocker arm rear suspension bicycle", GT Bicycles, priority 1992-05-14. Cited by 21 cards. Same GT card as 16.

**Update 2026-11-14:** items 1 to 14 now have cards (items 1 to 4 in the earlier rear-suspension batch; 5 to 14 in the second batch, 437 → 448). Items 15 to 17 were handled as follows: US 5,628,524 + RE 39,159 became its own card (a continuation-in-part between US 5,553,881 and US 6,206,397, not a duplicate of either); US 5,409,249, 5,441,292 and 5,244,224 were added to the GT RTS / LTS card. Item 14 (US 12,617,488) is a separate family from the Yeti six-bar idler card, not a duplicate. Item 12's Paha family is one card. Item 11's Gehl sprocket is a farm-equipment patent with no bicycle content.

### Second list: ranked from the citation network (queued 2026-11-14 at Jon's request; DONE 2026-11-15: 15 cards, 448 → 463)

Patents with no card that the most Atlas cards link to, after the first 17 leads were carded (482 candidates left, 346 of them rear suspension; full CSV in the project files at `citation-map/candidates-not-in-atlas.csv`). Numbers, titles, assignees and priority years are as Google Patents lists them; none has had its front page read. "Links" is how many Atlas cards the patent links to.

Rear suspension
- **US 5,335,929** "Bicycle frame", Miyata Industry, 1992. 19 links.
- **US 5,332,246** "Single sided cycle rear suspension system with vertical wheel travel", Buell Motor Company, 1992 (17 links), with **US 4,058,181** "Motorcycle suspension systems", Erik F. Buell, 1976 (16 links). One story; the Schwinn card already points at Buell.
- **US 4,679,811** "Bicycle rear suspension system", Jerry N. Shuler, 1986. 18 links.
- **US 7,581,743** (published US 2007/0108725 A1) "Bicycle rear wheel suspension system with controlled variable shock rate", Santa Cruz Bicycles, 2005 (18 links), and the sibling application **US 2010/0102531 A1** (11 links).
- **US 6,102,421** "Rear suspension for a bicycle", Schwinn Cycling & Fitness, 1996. 18 links.
- **US 5,354,085** "Sprung bicycle", Otto Gally, 1990. 16 links.
- Early frames (a cluster for the "before MTB" tour): **US 712,784** Ellis "Bicycle-frame" (1902, 12 links), **US 944,795** Leet "Frame for motor-cycles, bicycles, and the like" (1908, 11 links), **US 1,298,958** Johnston "Bicycle-frame" (1917, 10 links).
- Further high-link rear-suspension patents, not shortlisted: US 6,969,081 (ATB Sales), US 6,543,799 / 6,698,780 (Shimano), US 6,244,610 (Kramer-Massow), US 7,216,883 (Rocky Mountain), US 5,409,248 (Williams), US 6,131,934 (Sinclair), US 4,582,343 (Waugh), US 5,611,557 (Farris, already queued above).

Forks and damping
- **US 6,095,541** "Adjustable gas spring suspension system", RockShox, 1997. 5 links. Pairs with the RockShox US 6,105,988 card.
- **US 5,848,675** "Damping apparatus for bicycle forks", Answer Products, 1996. 5 links.
- **US 5,332,068** "Self contained automatic terrain condition adjusting shock absorber", Richardson Technologies, 1990. 5 links.

Components
- **US 2006/0152045 A1** "Bicycle seat post", Shimano, 2005. 4 links.

Pre-MTB motorcycle roots (same idea as the Simons fork card): US 4,322,088 (Honda, 1979, 14 links), US 3,917,313 (Bultaco, 1973, 13 links).

Carded 2026-11-15, one card each except Buell (US 5,332,246 + 4,058,181) and Santa Cruz (US 7,581,743 + 8,272,657, the granted form of US 2010/0102531 A1); Google Patents titles replace the ones above where they differed (Buell: "…vertical wheel mounting means"). The Shimano application (US 2006/0152045 A1, "Bicycle seat post", Okajima & Yoshimatsu) is listed as abandoned. Drawings, all wired in: `US5335929A`, `US5332246A`, `US4058181A`, `US4679811A`, `US7581743B2` (also covers US 2010/0102531 A1, which prints the same figures), `US6102421A`, `US5354085A`, `US712784A`, `US944795A`, `US6095541A`, `US5848675A`, `US5332068A`, `US4322088A`, `US3917313A`, `US20060152045A1`. No drawing exists for Johnston US 1,298,958 (the printed patent is text only). When a card is written, wire `img` and write `imgAlt` from the sheet; the Shimano application PDF has no text layer, so its title and assignee still need a check against Google Patents.

Carded 2026-11-15 (third batch, Atlas 474): ATB/Whyte US 6,969,081, Bridgestone US 5,370,411, Kramer-Massow US 6,244,610, Rocky Mountain US 7,216,883, Shimano US 6,543,799 + 6,698,780, Voss US 10,618,595 + 10,723,410, Trek US 7,703,785, Specialized US D958,702, Giant US 8,152,191, Lesage FR 2,774,966, Williams US 5,409,248.

Carded 2026-11-15 (bike racks, Atlas 484): the ten rack patents linked from the most rack cards: Rogers US 3,921,869, Berchman US 4,171,077, Red Rock US 5,647,521, Phillips US 6,406,051, Hilk US 6,435,523, McLemore US 6,491,195, Softride US 7,815,083, Hammond US 9,862,439, Preston WO 2003/064214, Walstrom US 2001/0035446. Next in line (2-3 rack cards link them): Loken US 2014/0151421, Shaver US 5,996,870, Yakima US 10,300,865 and 10,857,949, Yakima US 12,420,719, Thule US 12,673,619, QuietKat US 2024/0075885.

The full ranking (501 patents linked to four or more cards) was delivered to
Jon as a spreadsheet, not committed; rebuild it from `graph.py`'s output if
needed. The three Yeti patents already on hold (US 10,766,563, 12,077,241,
12,145,684) rank at the top of the "cites the most Atlas cards" side.

## Process reminder for whoever picks this up

Follow CLAUDE.md's full workflow, not just this list — in particular:
web-search each invention/number/inventor combination independently (don't
trust the submitted summaries as pre-verified), confirm links resolve,
decide `conf` tier honestly based on what was actually confirmed, register
any new `BRANDS`/`INVENTORS` entries before referencing them, source or
skip images per the "pictures in each entry when possible" preference (two
where a good second figure exists), write both `en`/`fr` from the start,
and run the count-sync step (README + the six hardcoded `index.html`
strings) once anything is actually added.

## Next citation-ranking leads (2026-11-15, after the nine-card batch)

Still uncarded, by number of Atlas cards that cite or are cited by them: Specialized US 11,945,539 and the Trvstper suspension family (US 10,196,106 and about 25 siblings, plus design patents), Specialized US 2009/0001685 and design USD 593,457, Pratt US 4,421,337, Lapierre US 2006/0061059, Chang US 2005/0253357, Christini US 2004/0061305, Felt US 7,066,481, Beyond Beryllium US 5,772,228, Farris US 5,611,557, Kulhawik US 5,356,165. Yeti US 10,766,563, 12,077,241 and 12,145,684 stay on hold at Jon's request.

Update (2026-11-15, after the eleven-card batch): carded now are the Trvstper and Specialized trailing-link fork bundles, Specialized US 2009/0001685, Pratt US 4,421,337, Christini US 2004/0061305, Farris US 5,611,557, Kulhawik US 5,356,165, Toyota vibration isolation (US 12,679,493 + 12,565,274), Voss "Vehicle component" (US 10,457,349 + 10,870,461), Ashton US 1,283,030 and the abandoned Yeti continuation US 2020/0039603. Still open: Specialized design USD 593,457, Lapierre US 2006/0061059, Chang US 2005/0253357, Felt US 7,066,481, Beyond Beryllium US 5,772,228.

## Time Bicycles leads (2026-11-21)

Added as cards: US 9,174,701 (pedal), US 11,034,406 (fork leg damper), US 5,857,690 (two-piece molded frame), US 7,237,787 (fork pivot headset).

Still open, no number found:
- Braided carbon sock + resin transfer molding (Time's BCS process, "patented high tech processes" on its site). US 5,857,690 shows braided carbon on foam cores in an injection mold but claims the two-piece layout only.
- TIME Quickset (site: "another TIME patent that integrates the steering cups into the structure during the molding process"). US 7,237,787 is the nearest filing; it does not name Quickset.
- Aktiv fork: Time says it applied for three patents. Only US 11,034,406 found.
- Not carded, Time-assigned: WO 2000/030,923 (stem fixed on fork pivot, ceased), US 6,431,574 / WO 1999/015,395 (composite fork pivot, lapsed 2018 term end), WO 2003/051,708 (headset spacer unit, unread).

## Set aside from batches (2026-12-11)

Candidates skipped during the batch-of-7 runs because each needs a decision
first. Check here before picking batch candidates; a set-aside number is not
a dead end, just not a mechanical add.

- **Families to untangle:** Fox continuations US 9,556,925 / 10,697,514 / 10,821,795; Fox 9,797,467 vs 9,186,950; Answer 6,505,719 / 6,386,567; Fox 8,205,730 (four later continuations); Fox 10,018,239 (priority 2002, filed 2015); Fox 10,900,539 (priority 2005, filed 2014); Fox 12,122,205 (priority 2009, filed 2018, large family); Specialized 10,246,155 (priority 2011, filed 2018); Fox 9,150,075 (five-member family, priority 2008 but filed 2013); 6,880,846 (continuation-in-part of Answer 6,386,567, above).
- **Status, date or reissue questions:** Shimano 7,341,532; Shimano 6,409,281 (ceased, reissued as RE39,528); Shimano 8,137,223 (priority 2007 but filed 2008); Race Face 8,820,192; Shimano 5,771,757 (Google Patents counts its expiry from the 1996 priority date, but it was filed in 1997).
- **Drawing problems:** Woodside 5,899,478 / 6,152,472; Cannondale 7,140,628; Shimano 8,900,078 (drawings show the bike, not the derailleur); Hive 12,233,975 (fetched pages are citation lists, no drawing); D3 Innovation 12,024,253 and White/Gambera 5,779,580 (drawings are prior art); Parigian 6,527,289 (Fig. 1 is a motorcycle); 12,466,508, 12,510,129, 12,429,106, 12,491,407, 12,496,867 and 12,429,074 (no drawing PDF on the record); 6,471,610 (its only full drawing is labeled prior art).
- **Other judgment calls:** Fox 8,464,850; Fox 9,963,181; GT i-Drive 6,099,010; SRAM eTap 8,909,424; Shimano 7,207,912; K2 6,164,424; chain ring protector 7,066,856; Fox 10,933,710 (too general); Fox 11,718,137 / 11,840,120 / 12,330,459 (shocks described for vehicles in general, no bike shown).
- **Tool batches (2026-12-19):** Andrew Lang (Cycloc) bicycle storage 7,815,055 and Voegeli tubeless wheel stand 9,004,137 (drawings too faint); Louis Chuang tool combination RE37,210 (reissue of 5,711,042; the figure workflow could not fetch its PDF); Durham wall workstand 5,702,006 (priority 1995, lapsed for fees); Wheelsmith spoke tensiometer 4,706,508 and Hozan wheel misalignment detector 10,527,408 (each cited once).
- **Wheels & Tires batches (2026-12-19):** Shimano disc brake hub 6,371,252 (ceased, reissued as RE42,986). Skipped as not bike wheels: Active Control Experts damper and valve 6,427,812; Kaylynn chemical-transfer valve 6,032,691; Schrader tire-pressure valve 6,005,480; Impact Forge vehicle axle 6,059,378; Herrera automotive wheel lock 6,116,700; SKF car wheel hub 6,076,896.
- **Not bike patents (skip):** Honda 6,179,098, 8,260,496, 7,340,334; Bosch 7,931,132; Öhlins 7,975,814; Fox sway bar 10,981,429; KYB 7,441,638 / 7,744,097 (motorcycle); Cloyes 6,761,657; Fox sway-bar links 11,634,003 / 12,083,850 / 12,522,042 / 12,545,072; Future Motion 9,598,141; motorcycle chain guide 5,679,084; Honda 7,828,125 / 8,215,463; 6,598,893 (motorcycle drawings); 12,138,977 (car drawings).
- **Batches 38-40 (2026-12-22):** Archer Components 11,110,993 (priority 2017, filed 2019, and Google's expiry falls before filing + 20); Fox 9,108,485 and 8,770,592 (large continuation families); Shimano 10,759,483 (family shares a 2015 filing with US 10,676,146, but its adjusted expiry is 2039); Specialized saddle adjustment 9,616,954 and 10,710,662 (two families from the same priority day); SRAM seat post 11,649,002 and 10,668,968 (faint drawings); Amos frame 6,837,506 (rough hand sketch); Speedplay/Wahoo pedal-cleat 8,857,292 (may belong on the Bryne / Speedplay later-patents card); O'Connor adjustable geometry 8,931,794 (current owner differs from the earlier Industries Rad card); Giant 9,540,067 (drawings are block diagrams). Shimano derailleur 11,535,339 (three granted US members plus a pending application to sort out); SRAM suspension 12,024,257 (large family); Specialized damper 9,500,254 (filed 2015 from a 2006 priority); Specialized adjustable suspension 10,850,799 (faint drawings). Fox main piston boost valve 11,448,283 is a vehicle damper with no bike drawn (not bike).
- **Batches 38-40, follow-up (2026-12-25):** the faint-drawing patents (SRAM 10,668,968 and 11,649,002, Specialized 10,850,799) and the family patents Fox 9,108,485, Specialized 9,500,254, 9,616,954 and 10,710,662, Shimano 11,535,339 and SRAM 12,024,257 now have cards (six family cards in all). Still set aside: Fox 8,770,592 (a vehicle shock; the text never mentions a bicycle and the drawings show none) and Shimano 10,759,483 (front page shows 1,249 days of adjustment but also a terminal disclaimer, and its sibling US 10,676,146 is listed by Google Patents as expiring 2035-10-01, so the true expiry needs the file wrapper). Fox 8,684,388 and the other numbers on that line were not part of this follow-up.
- **To check later, at Jon's request (2026-12-25):**
  - **Shimano 10,759,483** (electrical seatpost assembly, Hara and Shirai, filed 2015-10-01, granted 2020-09-01). Front page: 1,249 days of adjustment (which gives 2039-03-03, the date Google Patents shows) and a terminal disclaimer. Its sibling US 10,676,146 (a continuation filed 2019-06-05) is shown by Google Patents as expiring 2035-10-01. To settle: the file wrapper for 14/873,149 (which patent the disclaimer names), then run `tools/patent_term.js`. Build one card with both numbers in `nums[]` once the expiry is known.
  - **Fox 8,770,592** (suspension with hydraulic preload adjust, Cox, filed 2013-02-04, PTA 0, expires 2033-02-04). The text never says bicycle and the four drawing sheets show a vehicle shock with a power-steering-fluid block diagram. To settle: decide whether a vehicle-shock patent with no bicycle belongs in the Atlas (the same question as Fox 11,448,283), or find a later family member (US 9,248,717, 9,623,716, 9,969,236, 10,336,151, 11,001,120 or 12,145,415) whose text or drawings do name a bicycle.
- **7-batch run (2026-12-23), swapped out for stronger picks:** cited by few later patents: Enve impact-resistant rim 9,981,500 (1); Selle Royal adjustable seat post 10,479,431 (6); 4iiii glued-on power meter 10,060,738 (7); Specialized magnetic shock-position sensor 10,094,683 (7); SRAM multi-gear cassette 9,260,158 (10); Trek wheel with uneven spoke lacing 7,874,625 (11); Shimano rotor lock ring 9,334,910 (11); SRAM rear derailleur 10,981,625 (12); ABUS folding-lock joint 9,217,265 (12); Thomson stem clamp joint 7,407,176 (14). SRAM cantilever brake with pad control 5,743,284 (20) lost its place to a stronger brake patent. All were read and have usable records, so they are fair picks for a later batch.
- **Batches 48-50 (2026-12-26), set aside:** Rotor ovoid chainrings 7,749,117 (claim 1 is limited to road bicycles); chain guide 6,533,690 (fetched Figs. 1-4 are all labeled prior art); internal cable routing 7,000,936 (hand-lettered numerals); 5,772,228 (priority 1995); 5,901,974 (a family member is already carded); Pole EP 3,953,243 and EP 3,953,245 (European only, no US grant).
- **Batches 48-50 (2026-12-26), good picks for a later batch** (later citing patents in brackets): Radius Engineering 6,340,509 (47, some figures are prior art); Specialized 8,979,110 (39, three-member family) and 9,616,966 (34); Pedrini 7,044,347 (38); Schlanger 5,941,135 (37); Storck 6,202,506 (36); Montague 5,975,551 (31); Thule 6,296,162 (23); Specialized 7,125,030 (16); Light & Motion 8,070,308 (13); SKS 6,331,011 (12); Zipp 7,114,785 and 6,991,298.
- **Batches 51-57 (2026-12-30), set aside:** Fox Racing helmet 7,207,071 (claim 1 says motorcycle helmet). Priority 1995, so outside the 1996 rule: 5,607,367; 5,671,936; 5,725,226; 5,725,227; 5,765,446; 5,766,106; 5,785,335; 5,806,379; 5,819,599; 5,876,054; 6,220,581. Weak drawings: 5,809,844; 6,340,074; 6,874,387; 6,886,894; 7,681,947; 7,722,129; 8,762,077. Thudbuster follow-up 5,833,255 (its parent 5,489,139 has a card). Road only: 7,891,687. Left alone because they were already queued on Dec 28: 11,518,469 and 3,193,305.
- **Batches 51-57 (2026-12-30), good picks for a later batch:** 5,791,203; 5,997,104; 6,030,052; 6,044,508; 6,062,450; 6,085,611; 6,095,691; 6,117,032; 6,151,999; 6,331,011; 6,347,689; 6,349,800; 6,425,464; 6,751,819; 6,829,965; 6,852,060; 6,968,986; 6,983,947; 6,988,740; 7,114,785; 7,308,791; 7,562,940; 8,505,393; 8,882,618; 9,334,910.
