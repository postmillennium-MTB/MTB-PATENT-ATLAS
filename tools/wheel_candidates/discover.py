"""Throwaway discovery script (branch claude/wheel-candidates-data, not for merge).
Pool = patents cited by / citing the Atlas's Wheels & Tires cards, plus a few
Google Patents searches. Ranks wheel/tire-titled US patents by Google's
"Cited by" count. Writes tools/wheel_candidates/data/."""
import json, os, re, subprocess, time, html as H, collections, urllib.parse
from concurrent.futures import ThreadPoolExecutor
os.makedirs('raw', exist_ok=True); os.makedirs('data', exist_ok=True)
A = json.load(open('../citation_map/atlas.json'))
def base(p):
    m = re.match(r'^([A-Z]{2}(?:D|RE|PP|H)?\d+)([A-Z]\d?)?$', p)
    return m.group(1) if m else p
def clean(s): return re.sub(r'\s+', ' ', H.unescape(re.sub(r'<[^>]+>', '', s or ''))).strip()
def rows(h, prop):
    out = []
    for m in re.finditer(r'<tr itemprop="%s" itemscope repeat>(.*?)</tr>' % prop, h, re.S):
        r = m.group(1)
        pn = re.search(r'itemprop="(?:publicationNumber|representativePublication)">([^<]+)<', r)
        if not pn: continue
        g = lambda k: (lambda x: clean(x.group(1)) if x else '')(re.search(r'itemprop="%s"[^>]*>(.*?)</(?:td|span)>' % k, r, re.S))
        out.append(dict(pn=pn.group(1).strip(), pd=g('priorityDate'), asg=g('assigneeOriginal'), t=g('title')))
    return out
def get(pid):
    p = 'raw/%s.html' % pid
    if os.path.exists(p) and os.path.getsize(p) > 20000: return open(p, errors='replace').read()
    tries = [pid]
    if not re.search(r'[A-Z]\d?$', pid[2:]): tries += [pid + k for k in ['B2', 'B1', 'A', 'S', 'E', 'A1', 'B']]
    for t in tries:
        r = subprocess.run(['curl', '-sSL', '-m', '90', '-o', p, '-w', '%{http_code}', 'https://patents.google.com/patent/%s/en' % t], capture_output=True, text=True)
        if r.stdout == '200' and os.path.getsize(p) > 20000: return open(p, errors='replace').read()
        time.sleep(0.4)
        if r.stdout in ('429', '503'): time.sleep(20)
    if os.path.exists(p): os.remove(p)
    return None
known = set()
for o in A:
    for i in o['ids']: known.add(base(i))
wheel = [o for o in A if o['cat'] == 'wheel']
wids = sorted({i for o in wheel for i in o['ids']})
print('wheel cards', len(wheel), 'ids', len(wids))
with ThreadPoolExecutor(3) as ex: wp = dict(zip(wids, ex.map(get, wids)))
pool = {}
def add(r, src, card):
    k = base(r['pn'])
    e = pool.setdefault(k, dict(pn=r['pn'], t=r.get('t', ''), pd=r.get('pd', ''), asg=r.get('asg', ''), cards=set(), src=set()))
    if card: e['cards'].add(card)
    e['src'].add(src)
for o in wheel:
    for i in o['ids']:
        h = wp.get(i)
        if not h: continue
        for prop in ['backwardReferencesOrig', 'backwardReferences', 'backwardReferencesFamily']:
            for r in rows(h, prop): add(r, 'cited-by-card', o['t'][:50])
        for prop in ['forwardReferencesOrig', 'forwardReferences', 'forwardReferencesFamily']:
            for r in rows(h, prop): add(r, 'cites-card', o['t'][:50])
print('missing wheel pages', [i for i in wids if not wp.get(i)])
# Google Patents searches (best effort)
QS = ['q=(bicycle)&cpc=B60B&country=US&after=priority:19960101&type=PATENT&num=100',
      'q=(bicycle)&cpc=B60C&country=US&after=priority:19960101&type=PATENT&num=100',
      'q=(bicycle+rim)&country=US&after=priority:19960101&type=PATENT&num=100',
      'q=(bicycle+hub)&country=US&after=priority:19960101&type=PATENT&num=100',
      'q=(bicycle+tire)&country=US&after=priority:19960101&type=PATENT&num=100',
      'q=(bicycle+spoke)&country=US&after=priority:19960101&type=PATENT&num=100',
      'q=(tubeless+bicycle)&country=US&after=priority:19960101&type=PATENT&num=100',
      'q=(bicycle+freewheel)&country=US&after=priority:19960101&type=PATENT&num=100',
      'q=(bicycle+tire+tread)&country=US&after=priority:19960101&type=PATENT&num=100',
      'q=(bicycle+tire+insert)&country=US&after=priority:19960101&type=PATENT&num=100',
      'q=(tire+sealant+bicycle)&country=US&after=priority:19960101&type=PATENT&num=100',
      'q=(presta+valve)&country=US&after=priority:19960101&type=PATENT&num=100',
      'q=(bicycle+thru+axle)&country=US&after=priority:19960101&type=PATENT&num=100',
      'q=(bicycle+freehub)&country=US&after=priority:19960101&type=PATENT&num=100',
      'q=(spoke+nipple)&country=US&after=priority:19960101&type=PATENT&num=100',
      'q=(bicycle+wheel+carbon)&country=US&after=priority:19960101&type=PATENT&num=100',
      'q=(mountain+bike+tire)&country=US&after=priority:19960101&type=PATENT&num=100',
      'q=(bicycle+inner+tube)&country=US&after=priority:19960101&type=PATENT&num=100']
slog = []
for q in QS:
    u = 'https://patents.google.com/xhr/query?url=' + urllib.parse.quote(q, safe='') + '&exp='
    r = subprocess.run(['curl', '-sSL', '-m', '60', u], capture_output=True, text=True)
    n = 0
    try:
        j = json.loads(r.stdout)
        for cl in j['results']['cluster']:
            for it in cl['result']:
                pt = it['patent']; pn = pt['publication_number']
                add(dict(pn=pn, t=clean(pt.get('title', '')), pd=pt.get('priority_date', ''), asg=clean(pt.get('assignee', ''))), 'search:' + q.split('&')[0], None); n += 1
    except Exception as e:
        slog.append('%s: %s %s' % (q, type(e).__name__, r.stdout[:200]))
    slog.append('%s -> %d' % (q, n)); time.sleep(1)
KW = re.compile(r'wheel|rim\b|rims\b|tire|tyre|hub|spoke|nipple|valve|freewheel|free wheel|freehub|axle|bead|inner tube|sealant|inflat|ratchet|tread|skewer|quick.release|pneumatic|clincher|tubular', re.I)
def is_us_granted(pn):
    return re.match(r'^US(RE|D)?\d{4,8}[ABSE]\d?$', pn) and not re.match(r'^US20\d{9}', pn)
cand = []
for k, e in pool.items():
    if k in known: continue
    if not is_us_granted(e['pn']): continue
    if e['pd'] and e['pd'][:4].isdigit() and int(e['pd'][:4]) < 1996: continue
    if not KW.search(e['t'] or ''): continue
    cand.append(e)
cand.sort(key=lambda e: (-len(e['cards']), e['pn']))
cand = cand[:1100]
print('pool', len(pool), 'candidates', len(cand))
with ThreadPoolExecutor(2) as ex: cp = list(ex.map(lambda e: get(e['pn']), cand))
for k in range(3):
    miss = [i for i, h in enumerate(cp) if not h]
    print('retry pass', k, 'missing', len(miss))
    if not miss: break
    time.sleep(60)
    for i in miss: cp[i] = get(cand[i]['pn']); time.sleep(1)
out = []
for e, h in zip(cand, cp):
    d = dict(pn=e['pn'], title=e['t'], prio=e['pd'], asg=e['asg'], wheel_cards=sorted(e['cards']), src=sorted(e['src']))
    if h:
        fwd = rows(h, 'forwardReferencesOrig') or rows(h, 'forwardReferences')
        ffam = rows(h, 'forwardReferencesFamily')
        fam = {base(r['pn']) for r in rows(h, 'docdbFamily')} | {base(r['pn']) for r in rows(h, 'applications')}
        imgs = re.findall(r'<meta itemprop="full" content="([^"]+)"', h)
        st = re.search(r'itemprop="status"[^>]*>(.*?)</', h, re.S)
        gr = re.search(r'<meta name="DC.date" content="([^"]+)" scheme="issued"', h)
        cpc = sorted(set(re.findall(r'<span itemprop="Code">([^<]+)</span>', h)))
        inv = re.findall(r'<meta name="DC.contributor" content="([^"]+)" scheme="inventor"', h)
        t = re.search(r'<meta name="DC.title" content="([^"]*)"', h)
        d.update(fetched=True, cited_by=len(fwd), cited_by_family=len(ffam), figs=len(imgs), status=clean(st.group(1)) if st else '',
                 granted=gr.group(1) if gr else '', family_in_atlas=sorted(fam & known), family=sorted(fam)[:30], inventors=inv,
                 cpc=[c for c in cpc if re.match(r'^(B60B|B60C|B62J|B62K|B62M|F16D|B29D|F16K|B62L)', c)][:15], title=clean(t.group(1)) if t else e['t'])
    else:
        d.update(fetched=False, cited_by=-1)
    out.append(d)
out.sort(key=lambda d: -d['cited_by'])
json.dump(dict(out=out, search_log=slog, missing_wheel=[i for i in wids if not wp.get(i)]), open('data/candidates.json', 'w'), indent=1)
with open('data/candidates.tsv', 'w') as f:
    f.write('cited_by\tcited_by_fam\tpn\tprio\tfigs\tstatus\twheel_cards\tfam_in_atlas\tasg\ttitle\tcpc\n')
    for d in out:
        f.write('\t'.join(str(x) for x in [d['cited_by'], d.get('cited_by_family', ''), d['pn'], d['prio'], d.get('figs', ''), d.get('status', ''), len(d['wheel_cards']), ','.join(d.get('family_in_atlas', [])), d['asg'], d['title'], ','.join(d.get('cpc', []))]) + '\n')
print('\n'.join(slog))
print('done', len(out))
