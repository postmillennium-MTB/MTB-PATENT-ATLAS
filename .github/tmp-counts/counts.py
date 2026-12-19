# One-off: how many outside patents the Constellation would show with no 400 cap.
# Run from tools/citation_map after extract/fetch/parse and graph_full.py (graph.py with the cap lifted).
import json,collections,re,sys
A=json.load(open('atlas.json'));GF=json.load(open('graph_full.json'))
T={o['i']:o for o in A}
edges=GF['edges']
conn=sorted({e['s'] for e in edges}|{e['d'] for e in edges})
idx={i:k for k,i in enumerate(conn)}
fox={o['i'] for o in A if any('fox' in str(w).lower() for w in (o.get('who') or []))}
foxc={idx[i] for i in fox if i in idx}
def build(eb,ef,MIN):
    ext=[];seen={}
    def addx(x,kind):
        key=(x['t'].lower().strip(),x['pd']) if x['t'] and x['pd'] else x['b']
        cards=[idx[c] for c in x['cards'] if c in idx]
        if key in seen:
            k=seen[key]
            if ext[k]['k']==kind: ext[k]['c']=sorted(set(ext[k]['c'])|set(cards)); return
        seen[key]=len(ext)
        ext.append(dict(pn=x['pn'],t=x['t'].rstrip('. '),a=x['asg'],y=int(x['pd'][:4]) if x['pd'][:4].isdigit() else None,k=kind,c=cards))
    for x in eb:
        if x['n']>=MIN: addx(x,'cited')
    for x in ef:
        if x['n']>=MIN: addx(x,'citing')
    return [x for x in ext if len(x['c'])>=MIN and x['y']]
out={}
print('cards',len(A),'connected',len(conn),'edges',len(edges),'fox cards',len(fox),'fox on map',len(foxc))
print('outside patents seen at all: cited',len(GF['eb']),'citing',len(GF['ef']))
cur=build(GF['eb'][:400],GF['ef'][:400],10)
c=collections.Counter(x['k'] for x in cur)
print('TODAY (cap 400, min 10): cited',c['cited'],'citing',c['citing'],'bytes',len(json.dumps(cur,ensure_ascii=False,separators=(',',':'))))
out['today']=dict(c)
for MIN in (10,12,15,20,25):
    ext=build(GF['eb'],GF['ef'],MIN)
    r={}
    for k in ('cited','citing'):
        xs=[x for x in ext if x['k']==k]
        nonfox=[x for x in xs if len(set(x['c'])-foxc)>=MIN]
        mostly=[x for x in xs if len(set(x['c'])&foxc)*2>len(x['c'])]
        r[k]=dict(n=len(xs),still_without_fox=len(nonfox),only_via_fox=len(xs)-len(nonfox),majority_fox=len(mostly))
    r['bytes']=len(json.dumps(ext,ensure_ascii=False,separators=(',',':')))
    out[MIN]=r
    print('NO CAP, min',MIN,json.dumps(r))
# distribution of citing-card counts for cited outside patents (connected cards only)
h=collections.Counter()
for x in build(GF['eb'],GF['ef'],1):
    if x['k']!='cited': continue
    n=len(x['c']); b='1' if n==1 else '2-4' if n<5 else '5-9' if n<10 else '10-15' if n<16 else '16-19' if n<20 else '20+'
    h[b]+=1
print('cited outside patents by number of citing cards (after dedup):',dict(h))
# the 400th entry in the raw ranking
eb=GF['eb']; print('raw ranking: #400 has n =',eb[399]['n'] if len(eb)>399 else None,'; entries with n>=10:',sum(1 for x in eb if x['n']>=10),'; n>=16:',sum(1 for x in eb if x['n']>=16))
print('FOX CARDS ON MAP:',sorted(T[i]['ref'] for i in fox if i in idx))
json.dump(out,open('counts.json','w'))
