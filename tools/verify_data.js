#!/usr/bin/env node
/* Verifies index.html's D/BRANDS/INVENTORS block: confirms it still parses
   as valid JS, reports the counts README's At-a-glance table needs, and
   checks two classes of gap a parse check alone can't catch, since both
   only ever look at fields that are *present*:

     - required array fields on every D entry (b[], who[])
     - every who[] value actually registered in BRANDS or INVENTORS
     - the card schema (since 2026-12-19): category, status, tier and badge
       keys, sane years, number shapes, both languages, drawing files and
       their alt text, and stray HTML in card text (see "Card schema" below)

   These are hard failures (non-zero exit). See docs/reference.md's 2026-09-27
   incident note for why the b[]/who[] check exists: four pre-existing
   entries shipped with no `b` field at all, which parsed fine and looked
   correct in every check that existed at the time, then crashed
   cardHTML()/passes() the moment a real page rendered one of them --
   breaking search and Rabbit Holes navigation in what looked like two
   unrelated bugs. A missing field doesn't break parsing, only rendering,
   so this script exists specifically to catch what parsing alone can't.

   Bilingual completeness (t/s/w/long still a plain string somewhere) is
   reported but does NOT fail the run -- docs/reference.md documents "English now,
   French later" as an acceptable, deliberate interim state, not an error.

   Unreferenced drawings in pictures/ are reported the same way (see the
   orphan-image block near the bottom): a sheet uploaded through GitHub's
   web UI that no entry's img/imgs points at is invisible to a reader, and
   nothing else notices. Informational, since some extra sheets are left
   unwired on purpose.

   Run standalone: `node tools/verify_data.js` from the repo root, or
   `node verify_data.js` from inside tools/ -- both resolve index.html
   relative to this file, not the working directory. */
const fs = require('fs');
const path = require('path');

const repoRoot = path.resolve(__dirname, '..');
const htmlPath = path.join(repoRoot, 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');

function extract(re, label) {
  const m = html.match(re);
  if (!m) {
    console.error(`::error::Could not locate ${label} in index.html -- has its shape changed?`);
    process.exit(1);
  }
  return m[1];
}

let D, BRANDS, INVENTORS;
try {
  D = eval('let D=[' + extract(/const D = \[([\s\S]*?)\n\];/, 'the D array') + '\n];D');
  BRANDS = eval('[' + extract(/const BRANDS = \[([\s\S]*?)\];/, 'the BRANDS array') + ']');
  INVENTORS = eval('[' + extract(/const INVENTORS = \[([\s\S]*?)\n\];/, 'the INVENTORS array') + ']');
} catch (e) {
  console.error("::error::Parse failure -- index.html's D/BRANDS/INVENTORS block is not valid JS.");
  console.error(e.stack || e.message);
  process.exit(1);
}

const count = (pred) => D.filter(pred).length;
console.log('Total:', D.length);
console.log('active:', count(d => d.st === 'active'));
console.log('expired:', count(d => d.st === 'expired'));
console.log('pending:', count(d => d.st === 'pending'));
console.log('unknown:', count(d => d.st === 'unknown'));
console.log('litigated:', count(d => (d.b || []).includes('litigated')));
console.log('conf v:', count(d => d.conf === 'v'));
console.log('conf m:', count(d => d.conf === 'm'));
console.log('conf l:', count(d => d.conf === 'l'));
console.log('brands:', BRANDS.length);
console.log('inventors:', INVENTORS.length);

const hardFailures = [];

/* The non-bike Rabbit Hole (const NB in index.html). Same card schema as D,
   but a separate array: NB cards are not counted, searched, matched, charted
   or cited with the bike patents. Checked here: both languages, required
   fields, no number shared with D, unique refs, drawings in pictures-not-a-bike/ that
   exist, optional `why` ({en,fr}, may be empty until Jon writes it), and the
   wording rules. */
let NB = [];
{
  const nbm = html.match(/const NB = \[([\s\S]*?)\n\];/);
  if (!nbm) hardFailures.push('NB (non-bike Rabbit Hole) not found in index.html');
  else {
    try { NB = eval('let NB=[' + nbm[1] + '\n];NB'); } catch (e) { hardFailures.push('NB does not parse: ' + e.message); }
    const dNums = new Set(); D.forEach(d => { if (d.num) dNums.add(d.num); (d.nums || []).forEach(n => dNums.add(n)); });
    const seenRef = new Set();
    NB.forEach((d, i) => {
      const id = `NB[${i}] "${d.t && d.t.en}"`;
      ['t', 's', 'hook'].forEach(f => { if (!d[f] || !d[f].en || !d[f].fr) hardFailures.push(`${id}: ${f} needs en and fr`); });
      if (d.why && typeof d.why !== 'object') hardFailures.push(`${id}: why must be {en, fr}`);
      if (d.cat !== 'nb') hardFailures.push(`${id}: cat must be "nb"`);
      if (!Array.isArray(d.b) || !Array.isArray(d.who)) hardFailures.push(`${id}: b and who must be arrays`);
      if (d.num && dNums.has(d.num)) hardFailures.push(`${id}: number ${d.num} is also a bike card in D (NB must stay separate)`);
      const ref = d.num || d.t.en;
      if (seenRef.has(ref)) hardFailures.push(`${id}: duplicate ref ${ref}`);
      seenRef.add(ref);
      if (!(d.imgs && d.imgs.length) && !d.img) hardFailures.push(`${id}: no drawing`);
      (d.imgs || (d.img ? [{ src: d.img }] : [])).forEach(im => {
        if (!/^pictures-not-a-bike\//.test(im.src)) hardFailures.push(`${id}: drawing ${im.src} must be in pictures-not-a-bike/`);
        else if (!fs.existsSync(path.join(repoRoot, decodeURIComponent(im.src)))) hardFailures.push(`${id}: drawing ${im.src} does not exist`);
      });
      const txt = ['t', 's', 'hook', 'clever', 'w', 'why'].flatMap(f => d[f] ? ['en', 'fr'].map(l => d[f][l] || '') : []);
      const bad = txt.map(t => t.match(/\b(this pass|was not read|the user\b|web search|our search)/i)).find(Boolean);
      if (bad) hardFailures.push(`${id}: process wording "${bad[0]}"`);
    });
    console.log('non-bike Rabbit Hole (NB):', NB.length, 'cards;', NB.filter(d => d.why && d.why.en).length, 'with Jon\'s why');
  }
}

// Schema-integrity: required array fields.
D.forEach(d => {
  const id = d.num || (d.t && (d.t.en || d.t)) || '(untitled)';
  if (!Array.isArray(d.b)) hardFailures.push(`${id}: b is missing or not an array`);
  if (!Array.isArray(d.who)) hardFailures.push(`${id}: who is missing or not an array`);
});

// who[] registration: every value must exist in BRANDS or as an INVENTORS key.
D.forEach(d => {
  const id = d.num || (d.t && (d.t.en || d.t)) || '(untitled)';
  (d.who || []).forEach(w => {
    if (!BRANDS.includes(w) && !INVENTORS.some(i => i.key === w)) {
      hardFailures.push(`${id}: who[] value "${w}" is not registered in BRANDS or INVENTORS`);
    }
  });
});

/* No-patent entries (np). np:true or np:"trademark"|"standard"|"secret" means
   it is confirmed there is no patent, which is different from a num:null entry
   whose patent just hasn't been located. Such an entry can't carry a patent
   number, a grant year, an expiry, or a patent status. See docs/reference.md
   "Entries with no patent". */
const NP_KINDS = [true, 'trademark', 'standard', 'secret'];
D.forEach((d, i) => {
  if (d.np === undefined) return;
  const id = `D[${i}] "${d.t && d.t.en}"`;
  if (!NP_KINDS.includes(d.np)) hardFailures.push(`${id}: np must be true, "trademark", "standard" or "secret" (got ${JSON.stringify(d.np)})`);
  if (d.num || (d.nums && d.nums.length)) hardFailures.push(`${id}: np entry has a patent number`);
  if (d.g != null) hardFailures.push(`${id}: np entry has a grant year (g must be null)`);
  if (d.exp != null) hardFailures.push(`${id}: np entry has an expiry (exp must be null)`);
  if (d.st !== 'unknown') hardFailures.push(`${id}: np entry must have st "unknown" (got "${d.st}")`);
});
// The reverse slip: a title that says there's no patent but no np flag, so the
// card would still say "Filed / Granted pending". "no patent located" style
// titles are the not-yet-found case and are skipped.
const npTitleMisses = D.filter(d => d.np === undefined && d.t && /\(no patent\)|not a patent|not the patent|un-patent|patent-free/i.test(d.t.en)).map(d => d.t.en);
if (npTitleMisses.length) hardFailures.push(`title says no patent but np is not set: ${npTitleMisses.join(' | ')}`);
console.log('no-patent entries (np):', D.filter(d => d.np !== undefined).length);

// No empty filter chips: every BRANDS entry and INVENTORS key must be used by at
// least one entry's who[]. A registered name nothing is tagged with renders a
// Brands/Inventors chip that returns zero results (BMC and SCOR did, because
// they were only ever named in prose, which typed search matches but the chip
// filter does not). Tag an entry or remove the registration.
BRANDS.forEach(b => {
  if (!D.some(d => (d.who || []).includes(b))) hardFailures.push(`BRANDS "${b}" is used by no entry's who[] (would render an empty filter chip)`);
});
INVENTORS.forEach(i => {
  if (!D.some(d => (d.who || []).includes(i.key))) hardFailures.push(`INVENTORS "${i.key}" is used by no entry's who[] (would render an empty filter chip)`);
});

/* Card cross-links: [[card:<ref>|text]] inside s/w/long (see CARD_LINK_RE in
   index.html). <ref> must be a real card's #p= deep-link ref, computed here the
   same way index.html's _REF map does (the patent number, or number-N when a
   number is shared). num:null entries use a title slug. Jon (2026-12-19) allowed
   links to "no patent located" cards too, not only np ones: if such a card later
   gains a number its slug stops resolving, this check fails, and the link gets
   updated then (add a REF_ALIASES entry for old shared URLs). Hard failure on any dead target, so a renumbered or deleted card can't leave
   a link that opens nothing. */
const refOf = new Map();
(() => {
  const counts = {}, seen = {};
  D.forEach(d => { if (d.num) counts[d.num] = (counts[d.num] || 0) + 1; });
  D.forEach(d => {
    if (!d.num) return;
    seen[d.num] = (seen[d.num] || 0) + 1;
    refOf.set(d, counts[d.num] > 1 ? `${d.num}-${seen[d.num]}` : d.num);
  });
})();
const validRefs = new Set(refOf.values());
D.filter(d => !d.num).forEach(d => validRefs.add(d.t.en.toLowerCase()
  .replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)));
const xrefs = [];   // {from: ref|title, to: ref}
D.forEach(d => ['s', 'w', 'long'].forEach(f => {
  const langs = d[f] && typeof d[f] === 'object' ? Object.entries(d[f]) : [];
  langs.forEach(([lang, text]) => {
    for (const m of String(text).matchAll(/\[\[card:([^|\]]+)\|([^\]]+)\]\]/g)) {
      const from = refOf.get(d) || (d.t && d.t.en);
      xrefs.push({ from, to: m[1], where: `${from}.${f}.${lang}` });
      if (!validRefs.has(m[1])) hardFailures.push(`${from}.${f}.${lang}: card link target "${m[1]}" matches no entry`);
    }
  });
}));
/* Cross-links that must exist in BOTH directions and in BOTH languages. Add a
   pair here whenever two cards are deliberately wired to each other, so a later
   edit that drops one side fails CI instead of silently orphaning the other. */
const REQUIRED_CROSSLINKS = [
  ['615003', '667348'],    // Crampon design patents D615,003 <-> D667,348
  ['9701361', '10088020'], // Spot Brand Living Link <-> Gates CenterTrack / Drop-Out
  ['7934739', '11091219'], // Niner CVA <-> Niner MCR full-suspension gravel frame
  ['11155217', '863199'],  // Thule modular hitch rack <-> Thule wheel-cradle design
  ['11155217', '906223'],  // Thule modular hitch rack <-> Thule platform carrier design
  ['863199', '906223'],    // Thule design patents, both directions
];
REQUIRED_CROSSLINKS.forEach(([a, b]) => [[a, b], [b, a]].forEach(([from, to]) => {
  ['en', 'fr'].forEach(lang => {
    if (!xrefs.some(x => x.to === to && x.where.startsWith(from + '.') && x.where.endsWith('.' + lang))) {
      hardFailures.push(`required cross-link missing: card ${from} must link to card ${to} (${lang})`);
    }
  });
}));
/* REF_ALIASES (old #p= refs kept alive after an entry's ref changed): every
   target must be a real card, and no alias may shadow a ref that is live. */
const aliasBlock = html.match(/const REF_ALIASES = (\{[\s\S]*?\n\});/);
if (!aliasBlock) hardFailures.push('REF_ALIASES not found in index.html');
else {
  const aliases = eval('(' + aliasBlock[1] + ')');
  // A num:null card's live ref is its title slug (same formula as index.html's
  // _REF). Cross-links may point only at np ones, but an alias may point at any: renaming a
  // num:null entry changes its slug, and the old shared link has to land on it.
  const slugRefs = new Set(D.filter(d => !d.num).map(d => d.t.en.toLowerCase()
    .replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)));
  Object.entries(aliases).forEach(([from, to]) => {
    if (!validRefs.has(to) && !slugRefs.has(to)) hardFailures.push(`REF_ALIASES "${from}" -> "${to}": target matches no entry`);
    if (validRefs.has(from) || slugRefs.has(from)) hardFailures.push(`REF_ALIASES "${from}" is a live card ref; remove the alias`);
  });
  console.log('ref aliases:', Object.keys(aliases).length, '(all targets resolve)');
}
// External links in prose: [[link:URL|text]] must be https (anything else, or a
// malformed token, would render as a broken or unsafe link).
D.forEach(d => ['s', 'w', 'long'].forEach(f => {
  const o = d[f] && typeof d[f] === 'object' ? d[f] : {};
  Object.entries(o).forEach(([lang, text]) => {
    for (const m of String(text).matchAll(/\[\[link:([^|\]]*)\|([^\]]*)\]\]/g)) {
      if (!/^https:\/\/[^\s"<>]+$/.test(m[1]) || !m[2].trim()) {
        hardFailures.push(`${d.num || d.t.en}.${f}.${lang}: bad [[link:…]] token "${m[0]}" (needs an https URL and link text)`);
      }
    }
  });
}));
console.log('card cross-links:', xrefs.length, '(all targets resolve)');

/* Landing wall themes (LANDING_THEMES): every hand-picked card must resolve
   to an entry with a drawing (hard failure -- a picked entry with no drawing
   is silently dropped from the wall, so the pick is a typo or a stale ref),
   and a theme with fewer drawn entries than LANDING_WALL_MIN is reported:
   index.html hides that chip rather than show a blank tile (one with
   LANDING_WALL_MIN to LANDING_WALL_TILES-1 shows a 6-tile wall). */
{
  const themesSrc = html.match(/const LANDING_THEMES = \[([\s\S]*?)\n\];/);
  const tilesSrc = html.match(/const LANDING_WALL_TILES = (\d+);/);
  const minSrc = html.match(/const LANDING_WALL_MIN = (\d+);/);
  if (!themesSrc || !tilesSrc || !minSrc) hardFailures.push('LANDING_THEMES / LANDING_WALL_TILES / LANDING_WALL_MIN not found in index.html');
  else {
    const themes = eval('[' + themesSrc[1] + '\n]');
    const tiles = Number(tilesSrc[1]), min = Number(minSrc[1]);
    const drawn = d => (d.imgs && d.imgs.length) || d.img;
    const en = f => (f && typeof f === 'object') ? f.en : f;
    const cardMatches = c => D.filter(d => d.num === c || (d.nums || []).includes(c) || String(en(d.t)).includes(c));
    const keys = new Set();
    const sizes = [];
    themes.forEach(th => {
      if (keys.has(th.key)) hardFailures.push(`LANDING_THEMES: duplicate key "${th.key}"`);
      keys.add(th.key);
      const m = th.match || {};
      let base = D;
      if (m.cards) {
        m.cards.forEach(c => {
          const hit = cardMatches(c);
          if (!hit.length) hardFailures.push(`LANDING_THEMES "${th.key}": card "${c}" matches no entry`);
          else if (!hit.some(drawn)) hardFailures.push(`LANDING_THEMES "${th.key}": card "${c}" has no drawing`);
        });
        base = [...new Set(m.cards.flatMap(cardMatches))];
      }
      const n = base.filter(d => drawn(d) && (!m.cat || d.cat === m.cat) && (m.yFrom == null || d.y >= m.yFrom) &&
        (m.yTo == null || d.y <= m.yTo) && (!m.st || d.st === m.st) && (!m.badge || (d.b || []).includes(m.badge)) && (!m.np || d.np)).length;
      sizes.push(`${th.key} ${n}${n < min ? ` (under ${min}: chip hidden)` : n < tiles ? ' (6-tile wall)' : ''}`);
    });
    console.log('\nlanding wall themes, drawn entries (informational):', sizes.join(', '));
  }
}

/* Card hooks (`hook`, the one-line opener on tiles, card tops and rabbit
   holes): optional, but when present it needs both languages, EN at most
   HOOK_MAX characters (FR gets HOOK_MAX_FR, since French runs longer), and
   card-link markup is not allowed (it is shown as plain text). */
{
  const HOOK_MAX = 120, HOOK_MAX_FR = 140;
  let n = 0;
  D.forEach(d => {
    if (d.hook == null) return;
    n++;
    const id = d.num || (typeof d.t === 'object' ? d.t.en : d.t);
    if (typeof d.hook !== 'object' || !d.hook.en || !d.hook.fr) { hardFailures.push(`${id}: hook must be {en, fr}`); return; }
    if (d.hook.en.length > HOOK_MAX) hardFailures.push(`${id}: hook.en is ${d.hook.en.length} chars (max ${HOOK_MAX})`);
    if (d.hook.fr.length > HOOK_MAX_FR) hardFailures.push(`${id}: hook.fr is ${d.hook.fr.length} chars (max ${HOOK_MAX_FR})`);
    if (/\[\[|</.test(d.hook.en + d.hook.fr)) hardFailures.push(`${id}: hook contains markup`);
  });
  console.log(`\ncard hooks: ${n} of ${D.length} entries`);
}

/* "The clever bit" (`clever`): optional one-sentence mechanism line shown at
   the top of an open card. Same rules as hooks, longer limits: both
   languages, EN at most 200 characters, FR at most 240, no markup. */
{
  const CLEVER_MAX = 200, CLEVER_MAX_FR = 240;
  let n = 0;
  D.forEach(d => {
    if (d.clever == null) return;
    n++;
    const id = d.num || (typeof d.t === 'object' ? d.t.en : d.t);
    if (typeof d.clever !== 'object' || !d.clever.en || !d.clever.fr) { hardFailures.push(`${id}: clever must be {en, fr}`); return; }
    if (d.clever.en.length > CLEVER_MAX) hardFailures.push(`${id}: clever.en is ${d.clever.en.length} chars (max ${CLEVER_MAX})`);
    if (d.clever.fr.length > CLEVER_MAX_FR) hardFailures.push(`${id}: clever.fr is ${d.clever.fr.length} chars (max ${CLEVER_MAX_FR})`);
    if (/\[\[|</.test(d.clever.en + d.clever.fr)) hardFailures.push(`${id}: clever contains markup`);
  });
  console.log(`clever bits: ${n} of ${D.length} entries`);
}

/* Guided tours (RABBIT_HOLES entries with `tour`): every stop must match
   exactly one entry (a matcher that hits two would silently pick the first),
   every stop but the last needs its `next` sentence in both languages, a tour
   has 6-12 stops, and a tour key can't reuse a landing-theme key (both live in
   the same #theme / #tour URL slot in index.html). */
{
  const holesSrc = html.match(/const RABBIT_HOLES = \[([\s\S]*?)\n\];/);
  const themesSrc = html.match(/const LANDING_THEMES = \[([\s\S]*?)\n\];/);
  if (!holesSrc) hardFailures.push('RABBIT_HOLES not found in index.html');
  else {
    const holes = eval('[' + holesSrc[1] + '\n]');
    const themeKeys = new Set(themesSrc ? eval('[' + themesSrc[1] + '\n]').map(t => t.key) : []);
    const en = f => (f && typeof f === 'object') ? f.en : f;
    const cardMatches = c => D.filter(d => d.num === c || (d.nums || []).includes(c) || String(en(d.t)).includes(c));
    const keys = new Set(), out = [];
    holes.filter(h => h.tour).forEach(h => {
      const k = h.tour;
      if (keys.has(k)) hardFailures.push(`RABBIT_HOLES: duplicate tour key "${k}"`);
      if (themeKeys.has(k)) hardFailures.push(`RABBIT_HOLES: tour key "${k}" is also a LANDING_THEMES key`);
      keys.add(k);
      if (!h.title || !h.title.en || !h.title.fr || !h.blurb || !h.blurb.en || !h.blurb.fr) hardFailures.push(`tour "${k}": title and blurb need en and fr`);
      const stops = h.stops || [];
      if (stops.length < 6 || stops.length > 12) hardFailures.push(`tour "${k}": ${stops.length} stops (want 6-12)`);
      stops.forEach((s, i) => {
        const hit = cardMatches(s.card);
        if (hit.length !== 1) hardFailures.push(`tour "${k}" stop ${i + 1}: "${s.card}" matches ${hit.length} entries (needs exactly 1)`);
        const last = i === stops.length - 1;
        if (!last && !(s.next && s.next.en && s.next.fr)) hardFailures.push(`tour "${k}" stop ${i + 1}: next sentence missing (en and fr)`);
      });
      out.push(`${k} ${stops.length}`);
    });
    console.log('guided tours (stops):', out.join(', ') || 'none');
  }
}

/* Compare panels (COMPARE_SETS): every item must be a live card's headline
   number, its picture must exist, and every text needs both languages. */
{
  const src = html.match(/const COMPARE_SETS = \[([\s\S]*?)\n\];/);
  if (!src) hardFailures.push('COMPARE_SETS not found in index.html');
  else {
    const sets = eval('[' + src[1] + '\n]'), seen = new Set();
    const two = f => f && f.en && f.fr;
    sets.forEach(s => {
      const k = (s.title && s.title.en) || '(untitled)';
      if (!two(s.title) || !two(s.intro) || !two(s.note)) hardFailures.push(`compare set "${k}": title, intro and note need en and fr`);
      s.items.forEach(i => {
        if (D.filter(d => d.num === i.card).length !== 1) hardFailures.push(`compare set "${k}": card ${i.card} matches no single entry`);
        if (seen.has(i.card)) hardFailures.push(`compare set "${k}": card ${i.card} is in two sets`);
        seen.add(i.card);
        if (!fs.existsSync(path.join(repoRoot, i.src))) hardFailures.push(`compare set "${k}": missing picture ${i.src}`);
        if (!two(i.label) || !two(i.text) || !two(i.alt)) hardFailures.push(`compare set "${k}" ${i.card}: label, text and alt need en and fr`);
      });
    });
    console.log(`compare sets: ${sets.length} (${seen.size} cards)`);
  }
}

/* Card wording rules (docs/card-checklist.md; CLAUDE.md "Sourcing and wording").
   Reader-facing text states facts about the patent, never the research
   behind it: no "this pass", "was not read", "the user", "web search",
   and no investment language. Hard failure: every live card passed this when
   it was added (2026-11-15), so a hit is a new slip, not old debt. Kept to
   phrases with no innocent reading; "front page" alone is fine in an imgAlt
   that describes the drawing. */
const WORDING_BANNED = /\b(this pass|this session|previous session|(?:was|were|is|are) not read|(?:was|were) (?:read|checked|seen) (?:in|during)|not yet read|the user\b|our search(?:es)?|we (?:found|could not|couldn.t|checked|searched)|independently confirmed|web ?search|search (?:snippet|result)s?|blocked (?:fetch|page|site)|moat|investment thesis|investors? should)|\b(cette session|cette passe|n'a pas été lue?|n'ont pas été lu(?:e?s)?|recherche web)/i;
const WORDING_FIELDS = ['t', 's', 'w', 'long', 'hook', 'clever', 'imgAlt'];
D.forEach(d => {
  const id = d.num || (d.t && d.t.en) || '(untitled)';
  const texts = [];
  WORDING_FIELDS.forEach(f => { if (d[f] && typeof d[f] === 'object') ['en', 'fr'].forEach(l => texts.push([`${f}.${l}`, d[f][l]])); });
  (d.imgs || []).forEach((im, i) => ['alt', 'caption'].forEach(f => { if (im[f]) ['en', 'fr'].forEach(l => texts.push([`imgs[${i}].${f}.${l}`, im[f][l]])); }));
  texts.forEach(([where, t]) => {
    const m = typeof t === 'string' && t.match(WORDING_BANNED);
    if (m) hardFailures.push(`${id}: ${where} has process/investment wording "${m[0]}" (see docs/card-checklist.md)`);
  });
});

/* One card per line: tools/entry.js and tools/atlas_data.js find cards by
   line, so every line inside D must be exactly one JSON object. */
try { require('./atlas_data').loadAtlas(htmlPath); }
catch (e) { hardFailures.push(`D must hold one JSON object per line (tools/entry.js relies on it): ${e.message}`); }

/* Hand-written counts (README table + intro, meta tags, share and banner
   text). Since 2026-12-04 a pull request leaves them alone: after a merge,
   .github/workflows/apply-updates.yml runs tools/sync_counts.js on main, so
   two open PRs no longer fight over the same lines. Here a stale count is
   only reported, unless COUNTS_STRICT=1 (set by that workflow, which must
   leave main with every count right). A count pattern that stops matching
   always fails. */
{
  const r = require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'sync_counts.js'), '--check'], { encoding: 'utf8' });
  const out = (r.stdout + r.stderr).trim();
  if (/pattern not found/.test(out)) hardFailures.push('sync_counts.js: a count pattern no longer matches\n' + out);
  else if (r.status !== 0 && process.env.COUNTS_STRICT === '1') hardFailures.push('hand-written counts are out of date -- run: node tools/sync_counts.js\n' + out);
  else if (r.status !== 0) console.log('\ncounts: some hand-written counts differ from the data; they are synced on main after merge (informational).');
  else console.log('\ncounts: all current.');
}

/* Brand-first titles (informational): a card tagged with a brand whose
   English title does not start with any of its who[] names. Many are
   deliberate (lone inventors, lawsuits, multi-brand technologies). */
const notBrandFirst = D.filter(d => d.who && d.who.length && d.t && d.t.en &&
  !d.who.some(w => d.t.en.toLowerCase().startsWith(String(w).toLowerCase().split(/[ /]/)[0])));
console.log(`\ntitles not starting with a who[] name (informational; brand-first rule): ${notBrandFirst.length}`);

console.log('\nschema-integrity issues:', hardFailures.length ? hardFailures : 'none');

// Bilingual completeness -- informational only, does not fail the run.
const notBilingual = [];
D.forEach(d => ['t', 's', 'w', 'long'].forEach(f => {
  if (d[f] != null && typeof d[f] !== 'object') notBilingual.push([d.num || d.t, f]);
}));
console.log('still-plain-string fields (informational, not blocking):',
  notBilingual.length ? notBilingual : 'none');

/* Patent-term check -- informational only, like the bilingual check above, and
   for the same reason: a mismatch can be a documented exception rather than an
   error, so hard-failing would just train people to ignore the run.

   Scope is deliberately narrow: single-number, non-design, PRE-1995 filings.
   That is exactly the set docs/reference.md's "Expiration rule (exp)" section got wrong
   until 2026-10-06. The old one-line rule said flatly "filed before June 8,
   1995 -> grant + 17" and omitted the other half of 35 U.S.C. 154(c): a patent
   still in force on June 8, 1995 gets the GREATER of grant+17 and filing+20
   (MPEP 2701). Reaching for grant+17 alone understates every patent that issued
   less than three years after filing -- which was ~21 entries.

   Deliberately NOT checked, because a mismatch there is usually legitimate and
   the noise would drown the signal:
     - post-1995 filings. Continuations inherit the PARENT application's filing
       date (see docs/reference.md), so exp != y+20 is normal and expected for them, and
       they're common enough after 1995 to make the check useless there.
     - design patents, spotted by pt:"design" OR a D-prefixed num. They sit
       outside 154(c), and a pre-1982 design term was ELECTED by the applicant
       at 3.5/7/14 years, so it cannot be derived from the grant year at all.
     - num:null era/estimate entries ("Freehub cassette hub"), where exp is an
       editorial estimate for a technology rather than one patent's real term.
     - multi-patent bundles (nums[] > 1), whose exp tracks the newest member. */
const preGattExp = d => {
  const fromGrant = d.g + 17;
  // 154(c) reaches it only if it was still alive on 1995-06-08 (or issued later).
  return (fromGrant >= 1995 || d.g >= 1995) ? Math.max(fromGrant, d.y + 20) : fromGrant;
};
const expIssues = [];
D.forEach(d => {
  if (!d.num) return;
  if (d.pt === 'design' || /^D/.test(String(d.num))) return;
  if ((d.nums || []).length > 1) return;
  if (typeof d.y !== 'number' || typeof d.g !== 'number' || typeof d.exp !== 'number') return;
  if (d.y >= 1995) return;
  const want = preGattExp(d);
  if (d.exp !== want) expIssues.push(`${d.num}: exp ${d.exp}, rule gives ${want} (y:${d.y} g:${d.g})`);
});
console.log('\npre-1995 patent-term mismatches (informational, not blocking):',
  expIssues.length ? expIssues : 'none');

/* Orphan-image check -- informational only. Lists drawings in pictures/ that
   index.html never references. Jon uploads sheets through GitHub's web UI
   ahead of (or between) data sessions, so a sheet can land for an entry that
   already exists without an img, or for a patent that has no entry yet; a
   session that only greps for the number it was told about never sees it.
   Two groups, because they mean different things:
     - "no sheet wired in": none of this patent's files is used anywhere --
       most likely a missed drawing for an existing entry, or a lead for a
       new one.
     - "extra sheet(s)": another sheet of the same patent IS wired in, so the
       entry has a drawing but may be missing a second embodiment.
   Files are grouped by name with any ".N" sheet suffix removed, so
   US4942778A.png and US4942778A.1.png count as one patent. */
const IMG_EXT = /\.(png|jpe?g|webp|gif|svg)$/i;
const picDir = path.join(repoRoot, 'pictures');
/* Drawings are split across folders so none passes GitHub's 1,000-entry
   listing limit. pictures/, pictures2/ and pictures3/ are full; new uploads go to pictures4/. */
const PIC_DIRS = ['pictures', 'pictures2', 'pictures3', 'pictures4', 'pictures-not-a-bike'];  // pictures-not-a-bike/ = the non-bike Rabbit Hole (NB); pictures3/ and pictures4/ = bike drawings
const usedImgs = new Set([...html.matchAll(/(?:pictures[0-9]*|pictures-not-a-bike)\/([^"'\\\s]+)/g)].map(m => m[1]));
const patentKey = f => f.replace(IMG_EXT, '').replace(/\.\d+$/, '');
const usedKeys = new Set([...usedImgs].map(patentKey));
const orphanNone = [], orphanExtra = [];
const picFiles = [];
PIC_DIRS.forEach(dn => {
  const dir = path.join(repoRoot, dn);
  if (!fs.existsSync(dir)) return;
  const all = fs.readdirSync(dir);
  if (all.length > 600) console.log(`  NOTE: ${dn}/ holds ${all.length} entries (keep under ~600; GitHub's web view truncates at 1,000)`);
  all.filter(f => IMG_EXT.test(f)).forEach(f => picFiles.push({ dn, f }));
  if (dn === 'pictures') {
    /* pictures/ is closed at the files in tools/pictures_original.txt; new drawings go in pictures4/. */
    try {
      const orig = new Set(fs.readFileSync(path.join(repoRoot, 'tools', 'pictures_original.txt'), 'utf8').split('\n').filter(Boolean));
      const added = all.filter(f => IMG_EXT.test(f) && !orig.has(f));
      if (added.length) console.log(`  WARNING: new drawing(s) in pictures/ -- move to pictures4/: ${added.join(', ')}`);
    } catch (e) { /* list missing: skip */ }
  }
});
{
  /* A file name must be unique across both folders (thumbnails are keyed by name),
     and each card's src must name the folder the file is really in. */
  const seen = new Map();
  picFiles.forEach(({ dn, f }) => { if (seen.has(f)) { console.error(`ERROR: ${f} exists in both ${seen.get(f)}/ and ${dn}/`); process.exitCode = 1; } seen.set(f, dn); });
  [...html.matchAll(/(pictures[0-9]*|pictures-not-a-bike)\/([^"'\\\s]+)/g)].forEach(m => {
    let f; try { f = decodeURIComponent(m[2]); } catch (e) { f = m[2]; }
    if (/^(thumbs|placeholders)\//.test(f)) return;
    if (seen.has(f) && seen.get(f) !== m[1]) { console.error(`ERROR: index.html points at ${m[1]}/${f} but the file is in ${seen.get(f)}/`); process.exitCode = 1; }
  });
}
picFiles.map(x => x.f).filter(f => !usedImgs.has(f)).sort()
  .forEach(f => (usedKeys.has(patentKey(f)) ? orphanExtra : orphanNone).push(f));
console.log('\nunreferenced drawings in pictures/ (informational, not blocking):',
  (orphanNone.length || orphanExtra.length) ? '' : 'none');
/* A drawing named after a family member listed in some card's nums[] belongs
   to that card (README "Patent families and continuations"), so say which
   card: it is either a figure to add there or a duplicate of one it has. */
const famKey = f => patentKey(f).toUpperCase().replace(/^US/, '').replace(/^(\d{11})[A-Z]\d?$/, '$1').replace(/^(D?\d{5,8})[A-Z]\d?$/, '$1').replace(/^(?!\d)([A-Z]{2,3}\d+)[A-Z]\d?$/, '$1');
const famOwner = new Map();
D.forEach(d => (d.nums || []).forEach(n => {
  const k = String(n).toUpperCase().replace(/^US/, '').replace(/^(?!\d)([A-Z]{2,3}\d+)[A-Z]\d?$/, '$1');
  if (!famOwner.has(k)) famOwner.set(k, d.num || (d.t && d.t.en) || d.t);
}));
const famNote = f => { const o = famOwner.get(famKey(f)); return o && String(o) !== famKey(f) ? `${f} (family card ${o})` : f; };
if (orphanNone.length) console.log('  no sheet wired in (' + orphanNone.length + '):', orphanNone.map(famNote).join(', '));
if (orphanExtra.length) console.log('  extra sheet(s) of a patent that has a drawing (' + orphanExtra.length + '):', orphanExtra.join(', '));

/* Card thumbnails (pictures/thumbs/) -- informational, never blocking.
   index.html shows the first drawing of each entry as a small picture and
   falls back to the full-size file when its thumbnail is missing, so a gap
   here costs speed, not correctness. thumbName() must match thumbSrc() in
   index.html and thumb_path() in tools/make_thumbs.py. Run
   `python3 tools/make_thumbs.py` to fill gaps (the "Make thumbnails"
   workflow does it after an upload). Orphans are thumbnails whose drawing is
   no longer any entry's first one. */
const thumbName = src => decodeURIComponent(src).split('/').pop().replace(/\.[^.]+$/, '') + '.webp';
const firstDrawings = [...new Set(D.concat(NB).map(d => (d.imgs && d.imgs.length ? d.imgs[0].src : d.img)).filter(Boolean))];
const thumbDir = path.join(picDir, 'thumbs');
const haveThumbs = new Set(fs.existsSync(thumbDir) ? fs.readdirSync(thumbDir) : []);
const wantThumbs = new Set(firstDrawings.map(thumbName));
const noThumb = firstDrawings.filter(s => !haveThumbs.has(thumbName(s)));
const orphanThumbs = [...haveThumbs].filter(f => !wantThumbs.has(f)).sort();
console.log('\ncard thumbnails (informational, not blocking):',
  `${firstDrawings.length - noThumb.length} of ${firstDrawings.length} first drawings have one`);
if (noThumb.length) console.log('  missing (' + noThumb.length + '), run python3 tools/make_thumbs.py:', noThumb.join(', '));
if (orphanThumbs.length) console.log('  no longer used (' + orphanThumbs.length + '):', orphanThumbs.join(', '));

/* "What's new" must keep up with new cards (Jon, 2026-11-28: seven batches
   of cards shipped without a WHATS_NEW line and the live strip stayed a week
   old). The newest CHANGELOG.md bullet that adds cards ("N cards",
   "new card") must not be newer than the newest WHATS_NEW date. Hard failure. */
{
  const readme = fs.readFileSync(path.join(repoRoot, 'CHANGELOG.md'), 'utf8'); // the changelog left README.md on 2026-12-19
  const cardBullets = [...readme.matchAll(/^- (\d{4}-\d{2}-\d{2}):([^\n]*)/gm)]
    .filter(m => /\b\d+ cards\b|\bnew cards?\b|\(\d+ cards?,/i.test(m[2])).map(m => m[1]);
  const wnBlock = (html.match(/const WHATS_NEW = \[([\s\S]*?)\n\];/) || [])[1] || '';
  const wnDates = [...wnBlock.matchAll(/date:"(\d{4}-\d{2}-\d{2})"/g)].map(m => m[1]);
  const newestCards = cardBullets.sort().pop(), newestWN = wnDates.sort().pop();
  if (newestCards && newestWN && newestCards > newestWN) {
    console.error(`::error::CHANGELOG.md adds cards on ${newestCards} but the newest WHATS_NEW line is ${newestWN}: add a WHATS_NEW line (date, {en,fr}, go: a new card) at the top of the array.`);
    hardFailures.push('whats-new behind CHANGELOG.md');
  } else console.log(`\nwhat's new: newest line ${newestWN}, newest card bullet ${newestCards || 'none'}`);
}

/* Update notes (updates/*.json): one small file per PR that carries its
   README bullet and What's new line; applied on main after merge by
   tools/apply_updates.js. Check their shape here so a bad note fails the PR,
   not the run on main. */
const { checkNote, readNotes } = require('./apply_updates');
{
  const isRef = r => validRefs.has(r) || D.some(d => d.num && (d.num === r || (d.nums || []).includes(r))) ||
    D.some(d => !d.num && d.t && d.t.en && d.t.en.toLowerCase()
      .replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) === r);
  const notes = readNotes();
  const bad = notes.flatMap(n => n.err ? [`${n.name}: ${n.err}`] : checkNote(n.note, n.name, isRef));
  bad.forEach(b => hardFailures.push('update note ' + b));
  console.log(`\nupdate notes waiting to be applied: ${notes.length}${bad.length ? `, ${bad.length} problem(s)` : ''}`);

  /* A PR that adds cards must say so on the What's new strip: either a new
     note with whats_new, or (old style) a new WHATS_NEW line. Compared with
     BASE_REF (default origin/main); skipped when git can't see it. */
  const base = process.env.BASE_REF || 'origin/main';
  const git = args => require('child_process').spawnSync('git', args, { cwd: repoRoot, encoding: 'utf8', maxBuffer: 64 << 20 });
  const baseHtml = git(['show', `${base}:index.html`]);
  if (baseHtml.status === 0) {
    const numsOf = text => new Set(text.split('\n').map(l => {
      try { const d = JSON.parse(l.trim().replace(/,$/, '')); return d.num || (d.t && d.t.en); } catch (e) { return null; }
    }).filter(Boolean));
    const lines = h => h.split('\n');
    const dBlock = h => { const L = lines(h), a = L.indexOf('const D = ['); let b = a + 1; while (b < L.length && L[b] !== '];') b++; return L.slice(a + 1, b).join('\n'); };
    const before = numsOf(dBlock(baseHtml.stdout)), after = numsOf(dBlock(html));
    const added = [...after].filter(k => !before.has(k));
    if (added.length) {
      const baseNotes = new Set((git(['ls-tree', '--name-only', base, 'updates/']).stdout || '').split('\n').filter(Boolean));
      const newNoteWithWN = notes.some(n => !baseNotes.has(n.name) && n.note && n.note.whats_new);
      const wnLines = h => ((h.match(/const WHATS_NEW = \[([\s\S]*?)\n\];/) || [])[1] || '').split('\n').filter(l => l.trim()).length;
      const newWNLine = wnLines(html) > wnLines(baseHtml.stdout);
      if (!newNoteWithWN && !newWNLine) {
        console.error(`::error::This change adds ${added.length} card(s) (${added.slice(0, 5).join(', ')}) but no update note with "whats_new". Add updates/<short-name>.json (see updates/README.md).`);
        hardFailures.push('new cards without a What\'s new note');
      } else console.log(`new cards vs ${base}: ${added.length}, What's new covered`);
    } else console.log(`new cards vs ${base}: none`);
  } else console.log(`new cards: ${base} not available, skipped (set BASE_REF to compare)`);
}

/* Every changed drawing is written down (docs/drawing-changes.md). Runs where
   git can see main; CI has its own run in drawings-folder.yml. */
{
  const r = require('./check_drawing_notes').unnoted();
  if (r && r.missing.length) {
    console.error('::error::Drawing(s) changed without a note: ' + r.missing.join(', ') + '. Add one with python3 tools/drawing_note.py <file> "<what was done>".');
    hardFailures.push('drawing changed without a note');
  } else console.log(r ? 'changed drawings: all noted' : 'changed drawings: nothing to compare with, skipped');
}

/* Card schema (added 2026-12-19, code audit). Values the page only reads
   correctly when they are one of a fixed set, and facts that can't both be
   true. Each of these passes on every card today, so a failure means a new
   slip, not old debt. Keep the lists in step with the comment at the top of
   the data block in index.html ("======== DATA ========") and CATS. */
{
  const CAT_KEYS = new Set(['susp', 'fork', 'drive', 'wheel', 'comp', 'emtb', 'frame', 'transport', 'tech']);
  const ST_KEYS = new Set(['active', 'expired', 'pending', 'unknown']);
  const CONF_KEYS = new Set(['v', 'm', 'l']);
  const BADGE_KEYS = new Set(['licensor', 'acquired', 'givenaway', 'litigated', 'priorart']);
  const PT_KEYS = new Set(['design', 'trademark']);
  const NP_VALUES = new Set([true, 'trademark', 'standard', 'secret']);
  const THIS_YEAR = new Date().getUTCFullYear();
  const FIRST_YEAR = 1800;
  /* Number shapes in use (plain digits, D-designs, RE-reissues, 11-digit US
     publications, office prefixes such as EP/DE/TWI with optional kind codes).
     The point is to catch a typo -- a comma, a space, "US 1,234" -- not to
     validate the number itself, which only the patent record can do. */
  const NUM_RE = /^(US)?(D?\d{5,8}|RE\d{4,6}|(19|20)\d{9}(A\d)?|\d{6,12}(U\d)?|[A-Z]{2,3}I?\d{5,12}([A-Z]\d?)?)$/;
  const TEXT_REQUIRED = ['t', 's', 'w', 'hook'];
  const schema = [];
  D.forEach(d => {
    const id = d.num || (d.t && (d.t.en || d.t)) || '(untitled)';
    if (!CAT_KEYS.has(d.cat)) schema.push(`${id}: cat "${d.cat}" is not a category key`);
    if (!ST_KEYS.has(d.st)) schema.push(`${id}: st "${d.st}" is not active|expired|pending|unknown`);
    if (!CONF_KEYS.has(d.conf)) schema.push(`${id}: conf "${d.conf}" is not v|m|l`);
    (d.b || []).forEach(x => { if (!BADGE_KEYS.has(x)) schema.push(`${id}: badge "${x}" is not a badge key`); });
    if (d.pt != null && !PT_KEYS.has(d.pt)) schema.push(`${id}: pt "${d.pt}" is not design|trademark`);
    // tool: hidden marker for repair/maintenance tool cards (Jon, 2026-12-19). Not shown
    // anywhere on the page and not a category: a tagged card keeps its own cat (most are
    // "comp"; Peaty's inflator is "wheel", Specialized SWAT is "frame").
    // intro: y is the year the design appeared (no patent located), so the card says "Introduced".
    if (d.intro != null && (d.intro !== true || d.num || d.np || d.g != null || d.exp != null)) schema.push(`${id}: intro must be true or omitted, with num, g and exp null and no np`);
    if (d.tool != null && d.tool !== true) schema.push(`${id}: tool must be true or omitted`);
    // bikepacking: hidden tag (Jon, 2026-12-20) on racks, bags, pannier mounts, trailers and
    // other carry gear; passes() adds the word to the search text so a search finds them.
    if (d.bikepacking != null && d.bikepacking !== true) schema.push(`${id}: bikepacking must be true or omitted`);
    if (d.note !== undefined && !(d.note && typeof d.note === 'object' && d.note.en && d.note.fr)) schema.push(`${id}: note must be {en, fr} with both filled`);
    if (d.np != null && !NP_VALUES.has(d.np)) schema.push(`${id}: np must be true, "trademark", "standard" or "secret"`);
    if (!Number.isInteger(d.y) || d.y < FIRST_YEAR || d.y > THIS_YEAR) schema.push(`${id}: y (filed) ${d.y} is not a year between ${FIRST_YEAR} and ${THIS_YEAR}`);
    if (d.g != null && (!Number.isInteger(d.g) || d.g < d.y || d.g > THIS_YEAR)) schema.push(`${id}: g (granted) ${d.g} must be a year, not before y ${d.y}, not after ${THIS_YEAR}`);
    if (d.exp != null && (!Number.isInteger(d.exp) || d.exp < d.y)) schema.push(`${id}: exp ${d.exp} must be a year, not before y ${d.y}`);
    if (d.st === 'pending' && d.g != null) schema.push(`${id}: st "pending" but has a grant year (${d.g})`);
    [d.num, ...(d.nums || [])].filter(n => n != null).forEach(n => {
      if (typeof n !== 'string' || !NUM_RE.test(n)) schema.push(`${id}: number "${n}" is not in a known shape (plain digits, no spaces or commas)`);
    });
    if (d.nums && d.num && !d.nums.includes(d.num) && !d.nums.includes('D' + d.num)) schema.push(`${id}: nums[] should include the headline num`);
    TEXT_REQUIRED.forEach(f => { if (!d[f] || typeof d[f] !== 'object' || !d[f].en || !d[f].fr) schema.push(`${id}: ${f} needs both en and fr`); });
    const figs = d.imgs || (d.img ? [{ src: d.img, alt: d.imgAlt }] : []);
    figs.forEach(f => {
      if (!f.src || !fs.existsSync(path.join(repoRoot, decodeURIComponent(f.src)))) schema.push(`${id}: drawing file ${f.src} does not exist`);
      if (!f.alt || !f.alt.en || !f.alt.fr) schema.push(`${id}: drawing ${f.src} needs alt text in en and fr`);
    });
    /* Raw HTML in card text: only a few inline tags are expected (span carries
       the pull-quote styling on one card), and a raw
       <a> that opens a new tab must carry rel="noopener". Prefer the
       [[link:https://…|text]] token, which the link check above covers. */
    const txt = ['t', 's', 'w', 'hook', 'clever', 'long'].flatMap(f => d[f] && typeof d[f] === 'object' ? [d[f].en || '', d[f].fr || ''] : []);
    txt.forEach(t => {
      (t.match(/<\/?([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g) || []).forEach(tag => {
        const name = tag.replace(/^<\/?/, '').split(/[\s>]/)[0].toLowerCase();
        if (!['a', 'b', 'i', 'em', 'strong', 'br', 'sup', 'sub', 'span'].includes(name)) schema.push(`${id}: unexpected HTML tag ${tag.slice(0, 40)}`);
        if (name === 'a' && !tag.startsWith('</')) {
          if (/\son\w+=/i.test(tag) || /javascript:/i.test(tag)) schema.push(`${id}: link with script in it: ${tag.slice(0, 60)}`);
          if (/target="_blank"/.test(tag) && !/rel="[^"]*noopener/.test(tag)) schema.push(`${id}: new-tab link without rel="noopener": ${tag.slice(0, 60)}`);
        }
      });
    });
  });
  if (schema.length) { console.error('card schema problems:'); schema.forEach(x => console.error('  ' + x)); hardFailures.push(...schema); }
  else console.log('card schema: ok (categories, statuses, tiers, badges, years, number shapes, both languages, drawings and their alt text, HTML in text)');

  /* Informational: the same patent number on two cards. The README's family
     rule is one card per family, but a portfolio card and a single-patent
     card can overlap on purpose, so this is Jon's call, not a failure. */
  const owner = new Map(); const dup = [];
  D.forEach((d, i) => [d.num, ...(d.nums || [])].filter(Boolean).forEach(n => {
    if (owner.has(n) && owner.get(n) !== i) dup.push(`${n} (on "${(D[owner.get(n)].t.en || '').slice(0, 40)}" and "${(d.t.en || '').slice(0, 40)}")`);
    else owner.set(n, i);
  }));
  console.log('\nsame number on two cards (informational, not blocking):', dup.length ? dup : 'none');

  /* Informational: expired before the expiry year with no word in the card
     text about why (lapsed fees, abandonment, disclaimer, court ruling). */
  const early = D.filter(d => d.st === 'expired' && d.exp > THIS_YEAR && !/laps|fee|maint|abandon|disclaim|invalid|withdr|expired early|non-payment|tomb|taxe|déchu|caduc/i.test(JSON.stringify([d.s, d.w, d.long]))).map(d => `${d.num || d.t.en}: exp ${d.exp}`);
  console.log('expired before exp with no reason in the text (informational, not blocking):', early.length ? early : 'none');

  /* Informational: links to http:// (not https) inside raw <a> tags. */
  const httpLinks = [];
  D.forEach(d => { const m = JSON.stringify([d.s, d.w, d.long]).match(/href=\\?"http:\/\/[^"\\]+/g); if (m) httpLinks.push(`${d.num || d.t.en}: ${m.map(x => x.replace(/^href=\\?"/, '')).join(', ')}`); });
  console.log('http:// (not https) links in card text (informational, not blocking):', httpLinks.length ? httpLinks : 'none');
}

if (hardFailures.length) {
  console.error(`\n::error::${hardFailures.length} schema-integrity issue(s) found -- see list above.`);
  process.exit(1);
}
console.log('\nData checks passed.');
