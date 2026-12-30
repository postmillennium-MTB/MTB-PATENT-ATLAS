#!/usr/bin/env node
/* Every change to an existing drawing must be written down (Jon, 2026-12-30:
   "even slightly"). This compares the drawings folders with an earlier commit
   and names each drawing whose file changed without a note.

     node tools/check_drawing_notes.js              # against where this branch left main
     node tools/check_drawing_notes.js --base <ref> # against another commit
     node tools/check_drawing_notes.js --warn       # report, but don't fail

   A note is a "drawings" entry in any updates/*.json (tools/clean_drawing.py
   and tools/rotate_picture.py write them; tools/drawing_note.py writes one by
   hand) or a new line naming the file in docs/drawing-changes.md.

   It cannot see a change made BEFORE a drawing was first added: a new sheet
   that was turned or cleaned up arrives as a new file. The tools note those;
   anything else is on whoever adds it (docs/card-checklist.md). */
'use strict';
const path = require('path');
const { spawnSync } = require('child_process');
const { readNotes } = require('./apply_updates');

const ROOT = path.join(__dirname, '..');
const git = args => spawnSync('git', ['-c', 'core.quotepath=off', ...args], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 });
const arg = name => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };

/* Returns {base, missing: [paths]} or null when git can't compare. */
function unnoted(baseRef) {
  let base = baseRef;
  if (!base) {
    const mb = git(['merge-base', 'origin/main', 'HEAD']);
    if (mb.status !== 0) return null;
    base = mb.stdout.trim();
  }
  const diff = git(['diff', '--name-only', '--no-renames', '--diff-filter=M', base, '--', ':(glob)pictures*/*']);
  if (diff.status !== 0) return null;
  const changed = diff.stdout.split('\n').filter(f => /\.(png|jpe?g|webp|gif|svg)$/i.test(f));
  const noted = new Set(readNotes().flatMap(n => ((n.note || {}).drawings || []).map(d => d.file)));
  const log = git(['diff', '--unified=0', base, '--', 'docs/drawing-changes.md']).stdout || '';
  const added = log.split('\n').filter(l => l.startsWith('+')).join('\n');
  return { base, missing: changed.filter(f => !noted.has(f) && !added.includes(`[${f}]`)) };
}

module.exports = { unnoted };
if (require.main === module) {
  const warn = process.argv.includes('--warn');
  const r = unnoted(arg('--base'));
  if (!r) { console.log('drawing notes: nothing to compare with, skipped.'); process.exit(0); }
  if (!r.missing.length) { console.log('drawing notes: every changed drawing is noted.'); process.exit(0); }
  r.missing.forEach(f => console.log(`::${warn ? 'warning' : 'error'} title=Drawing changed without a note::${f} was changed. Say what was done: python3 tools/drawing_note.py ${f} "Turned 90° clockwise."`));
  process.exit(warn ? 0 : 1);
}
