"""Cites / cited-by counts per card, for the Atlas's Ratio page (CITE_RATIO).

Reads atlas.json (extract.js) and pages.json (parse.py), so it needs the same
downloaded Google Patents pages as the rest of this folder. For each card it
counts the distinct patents listed under "Patent Citations" (cites) and
"Cited By" (cited by) across every number the card carries, leaving out family
relatives and the card's own publications. A card whose pages were never
read, or whose pages carry no citation tables at all, is left out rather
than counted as zero.   Writes ratio.json:  python3 build_ratio.py
"""
import json, os, re
A = json.load(open('atlas.json')); P = json.load(open('pages.json'))
def base(p):
    m = re.match(r'^([A-Z]{2}(?:D|RE|PP|H)?\d+)([A-Z]\d?)?$', p)
    if m: return m.group(1)
    m = re.match(r'^(TWI\d+)', p)
    return m.group(1) if m else p
rows, skipped = [], []
for o in A:
    if not o['ids'] or o.get('np'): continue
    back, fwd, own, seen = set(), set(), set(), 0
    for pid in o['ids']:
        pg = P.get(pid)
        if not pg: continue
        seen += 1
        own |= set(pg['own'])
        back |= {base(r['pn']) for r in pg['back'] if not r['fam']}
        fwd |= {base(r['pn']) for r in pg['fwd'] if not r['fam']}
    if not seen:
        skipped.append((o['ref'], 'unread')); continue
    back -= own; fwd -= own
    rows.append([o['ref'], len(back), len(fwd)])
json.dump(dict(date=os.environ.get('CITE_DATE') or __import__('datetime').date.today().isoformat(), rows=rows, skipped=skipped), open('ratio.json', 'w'), separators=(',', ':'))
print(len(rows), 'cards;', len(skipped), 'unread:', skipped[:20])
