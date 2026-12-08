#!/usr/bin/env node
/* Writes docs/atlas-cards.csv: one row per card, bike cards (D) and the
   non-bike Rabbit Hole (NB), with the properties each card carries.

     node tools/cards_csv.js            write docs/atlas-cards.csv
     node tools/cards_csv.js --check    exit 1 if the file is out of date

   Reads index.html only; nothing here is loaded by the Atlas at runtime.
   .github/workflows/apply-updates.yml rebuilds the file on main, so it
   follows every merged card change without a PR touching it.

   Ref rule is the same as tools/build_card_pages.js and cardRef() in
   index.html: the patent number, "num-N" when several cards share one, else
   a slug of the English title (NB duplicates get "-nb"). */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'docs', 'atlas-cards.csv');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

function grab(re, label) {
  const m = html.match(re);
  if (!m) { console.error(`Could not locate ${label} in index.html`); process.exit(1); }
  return m[1];
}
const D = eval('let D=[' + grab(/const D = \[([\s\S]*?)\n\];/, 'D') + '\n];D');
const NB = eval('let NB=[' + grab(/const NB = \[([\s\S]*?)\n\];/, 'NB') + '\n];NB');

const en = f => (f == null ? '' : typeof f === 'object' ? (f.en || '') : String(f));
const slug = d => en(d.t).toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
function refsFor(arr, dupSuffix) {
  const counts = {}, seen = {};
  arr.forEach(d => { if (d.num) counts[d.num] = (counts[d.num] || 0) + 1; });
  return arr.map(d => {
    if (!d.num) return slug(d);
    seen[d.num] = (seen[d.num] || 0) + 1;
    if (counts[d.num] <= 1) return d.num;
    return dupSuffix ? d.num + '-nb' : `${d.num}-${seen[d.num]}`;
  });
}

const COLS = ['ref', 'set', 'title', 'patent_number', 'all_numbers', 'jurisdiction', 'type',
  'assignee_inventor', 'brands_inventors', 'category', 'status', 'filed', 'granted', 'expiry_year',
  'has_drawing', 'drawing_count', 'draft', 'confidence', 'no_patent', 'no_patent_kind', 'badges', 'link'];
const CONF = { v: 'verified', m: 'story confirmed, number unverified', l: 'draft' };

function row(d, ref, set) {
  const pics = (d.imgs && d.imgs.length) ? d.imgs.length : (d.img ? 1 : 0);
  const np = d.np != null && d.np !== false;
  return [
    ref, set, en(d.t), d.num || '', (d.nums || []).join(' '), d.j || 'US', d.pt || 'utility',
    d.a || '', (d.who || []).join('; '), d.cat || '', d.st || '', d.y ?? '', d.g ?? '', d.exp ?? '',
    pics ? 'y' : 'n', pics, d.conf === 'l' ? 'y' : 'n', CONF[d.conf] || d.conf || '',
    np ? 'y' : 'n', np ? (d.np === true ? 'no patent' : d.np) : '', (d.b || []).join('; '),
    'https://postmillenniumrenaissance.com/atlas/#p=' + ref,
  ];
}
const q = v => { const s = String(v); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };

const dr = refsFor(D, false), nr = refsFor(NB, true);
const lines = [COLS.join(',')];
D.forEach((d, i) => lines.push(row(d, dr[i], 'bike').map(q).join(',')));
NB.forEach((d, i) => lines.push(row(d, nr[i], 'not a bike').map(q).join(',')));
const out = '﻿' + lines.join('\n') + '\n';  // BOM so Excel reads accents

if (process.argv.includes('--check')) {
  const cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (cur !== out) { console.error('docs/atlas-cards.csv is out of date: run node tools/cards_csv.js'); process.exit(1); }
  console.log('docs/atlas-cards.csv is up to date');
} else {
  fs.writeFileSync(OUT, out);
  console.log(`wrote docs/atlas-cards.csv: ${D.length} bike + ${NB.length} not-a-bike cards`);
}
