#!/usr/bin/env node
/* Turns the update notes in updates/ into the CHANGELOG.md bullet
   and the WHATS_NEW line, then deletes the notes.

   Why: every card PR used to append to the same last lines of README.md (the
   changelog moved to CHANGELOG.md on 2026-12-19) and
   insert at the same top line of WHATS_NEW, so any two open PRs conflicted.
   Now a PR adds its own small file, updates/<anything>.json, which no other
   PR touches. After the PR is merged, .github/workflows/apply-updates.yml runs
   this script on main (plus tools/sync_counts.js) and commits the result.

   A note looks like this (whats_new is optional; give it when the PR adds
   cards or makes a change readers would notice):

     {
       "readme": "Shimano Rapidfire card filled with US 5,012,692 ... Tier v.",
       "whats_new": { "go": "5012692",
                      "en": "Shimano's Rapidfire card now carries its patent ...",
                      "fr": "La fiche du Rapidfire de Shimano porte ..." }
     }

   "drawings" (optional) lists drawings that were changed, however slightly:
     "drawings": [ { "file": "pictures4/US1234567A.png", "change": "Turned 90° clockwise." } ]
   Each becomes one row of docs/drawing-changes.md. A note may hold only
   "drawings"; then it adds no changelog bullet. tools/clean_drawing.py and
   tools/rotate_picture.py write these notes themselves.

   The date is not in the note: it is the day the note is applied (Colorado
   time), which is the day the change went live.

     node tools/apply_updates.js            # apply every note, delete them
     node tools/apply_updates.js --date 2026-12-05   # force the date
   verify_data.js checks the notes' shape on every PR. */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DIR = path.join(ROOT, 'updates');
const DRAWING_LOG = path.join(ROOT, 'docs', 'drawing-changes.md');

function today() {
  const i = process.argv.indexOf('--date');
  if (i > 0) return process.argv[i + 1];
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Denver' }).format(new Date());
}

/* Shape check shared with verify_data.js. Returns a list of problems. */
function checkNote(note, name, isRef) {
  const bad = [];
  if (!note || typeof note !== 'object' || Array.isArray(note)) return [`${name}: not a JSON object`];
  const extra = Object.keys(note).filter(k => !['readme', 'whats_new', 'drawings'].includes(k));
  if (extra.length) bad.push(`${name}: unknown field(s) ${extra.join(', ')} (allowed: readme, whats_new, drawings)`);
  const dr = note.drawings;
  if (dr !== undefined) {
    if (!Array.isArray(dr) || !dr.length) bad.push(`${name}: "drawings" must be a non-empty list of {file, change}`);
    else dr.forEach((d, i) => {
      if (!d || typeof d.file !== 'string' || !/^pictures[^/]*\/[^/|]+$/.test(d.file)) bad.push(`${name}: drawings[${i}].file must be a drawing's path, e.g. pictures4/US1234567A.png`);
      if (!d || typeof d.change !== 'string' || !d.change.trim()) bad.push(`${name}: drawings[${i}].change must say what was changed`);
    });
  }
  // a note that only records drawings needs no changelog bullet
  if (note.readme === undefined && dr !== undefined && note.whats_new == null) return bad;
  if (typeof note.readme !== 'string' || !note.readme.trim()) bad.push(`${name}: "readme" must be a non-empty string`);
  else if (/^\s*-|^\s*\d{4}-\d{2}-\d{2}:/.test(note.readme)) bad.push(`${name}: "readme" is the bullet text only; leave out "- " and the date`);
  const w = note.whats_new;
  if (w != null) {
    if (typeof w !== 'object') bad.push(`${name}: "whats_new" must be an object {go, en, fr}`);
    else {
      for (const k of ['en', 'fr']) if (typeof w[k] !== 'string' || !w[k].trim()) bad.push(`${name}: whats_new.${k} must be a non-empty string`);
      const extraW = Object.keys(w).filter(k => !['go', 'en', 'fr'].includes(k));
      if (extraW.length) bad.push(`${name}: unknown whats_new field(s) ${extraW.join(', ')}`);
      if (w.go != null && (typeof w.go !== 'string' || (isRef && !isRef(w.go)))) bad.push(`${name}: whats_new.go "${w.go}" matches no card`);
    }
  }
  return bad;
}

function readNotes() {
  if (!fs.existsSync(DIR)) return [];
  return fs.readdirSync(DIR).filter(f => f.endsWith('.json')).sort().map(f => {
    const file = path.join(DIR, f);
    let note, err = null;
    try { note = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { err = e.message; }
    return { name: 'updates/' + f, file, note, err };
  });
}

function whatsNewLine(date, w) {
  const q = JSON.stringify;
  const go = w.go ? ` go:${q(w.go)},` : '';
  return `  {date:${q(date)},${go} text:{en:${q(w.en.trim())}, fr:${q(w.fr.trim())}}},`;
}

/* One row of docs/drawing-changes.md. "|" would end the table cell. */
function drawingRow(date, d) {
  const cell = t => t.trim().replace(/\s+/g, ' ').replace(/\|/g, '\\|');
  return `| ${date} | [${cell(d.file)}](../${encodeURI(d.file)}) | ${cell(d.change)} |`;
}

function main() {
  const notes = readNotes();
  if (!notes.length) { console.log('apply_updates: no update notes.'); return; }
  const problems = notes.flatMap(n => n.err ? [`${n.name}: ${n.err}`] : checkNote(n.note, n.name));
  if (problems.length) {
    problems.forEach(p => console.error('::error::' + p));
    process.exit(1);
  }
  const date = today();

  // CHANGELOG.md: bullets go at the end of the file, oldest note first.
  // (Until 2026-12-19 they went at the end of README.md.)
  const readmePath = path.join(ROOT, 'CHANGELOG.md');
  let readme = fs.readFileSync(readmePath, 'utf8').replace(/\s*$/, '\n');
  for (const n of notes) if (n.note.readme) readme += `- ${date}: ${n.note.readme.trim().replace(/\s*\n\s*/g, ' ')}\n`;
  fs.writeFileSync(readmePath, readme);

  // Drawing changes: rows go at the end of the table, which ends the file.
  const rows = notes.flatMap(n => (n.note.drawings || []).map(d => drawingRow(date, d)));
  if (rows.length) fs.appendFileSync(DRAWING_LOG, (fs.readFileSync(DRAWING_LOG, 'utf8').endsWith('\n') ? '' : '\n') + rows.join('\n') + '\n');

  // WHATS_NEW: newest first, so the last note applied ends up on top.
  const wn = notes.filter(n => n.note.whats_new);
  if (wn.length) {
    const htmlPath = path.join(ROOT, 'index.html');
    const html = fs.readFileSync(htmlPath, 'utf8');
    const anchor = 'const WHATS_NEW = [\n';
    const at = html.indexOf(anchor);
    if (at < 0) { console.error('::error::apply_updates: "const WHATS_NEW = [" not found in index.html'); process.exit(1); }
    const lines = wn.slice().reverse().map(n => whatsNewLine(date, n.note.whats_new)).join('\n') + '\n';
    fs.writeFileSync(htmlPath, html.slice(0, at + anchor.length) + lines + html.slice(at + anchor.length));
  }

  for (const n of notes) fs.unlinkSync(n.file);
  console.log(`apply_updates: ${notes.length} note(s) applied for ${date} (${wn.length} What's new line(s), ${rows.length} drawing change(s)).`);
}

module.exports = { checkNote, readNotes, drawingRow };
if (require.main === module) main();
