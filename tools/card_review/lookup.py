#!/usr/bin/env python3
"""Card review: fetch the Google Patents records listed in
tools/card_review/lookup.txt (one id per line) and write out/lookup.json.
Branch only, not for merge. Never guesses: a failed fetch is recorded."""
import json, os, re, sys, time, urllib.request, urllib.error
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools"))
from patent_details import parse  # noqa
from fetch_patent_figure import USER_AGENT  # noqa

def get(url, tries=4):
    last = None
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": USER_AGENT}), timeout=90) as r:
                return r.status, r.read()
        except urllib.error.HTTPError as e:
            last = e.code
            if e.code == 404: return 404, b""
            time.sleep(5 * (i + 1) * (3 if e.code in (429, 503) else 1))
        except Exception as e:
            last = str(e); time.sleep(5 * (i + 1))
    return last, b""

KINDS = ["", "B1", "B2", "A", "A1", "A2", "B", "E", "S", "S1", "U1", "C", "C1", "B3", "B4", "A3", "A4"]
os.makedirs(os.path.join(ROOT, "out"), exist_ok=True)
res = {}
for pid in [l.strip() for l in open(os.path.join(ROOT, "tools/card_review/lookup.txt")) if l.strip() and not l.startswith("#")]:
    tries = [pid] if re.search(r"[A-Z]\d?$", pid[2:]) else [pid + k for k in KINDS]
    log, out = [], None
    for t in tries:
        code, body = get("https://patents.google.com/patent/%s/en" % t)
        log.append("%s:%s" % (t, code))
        if code == 200 and len(body) > 20000:
            d = parse(body.decode("utf-8", "replace"), t)
            for k in ("events", "cites"): d.pop(k, None)
            d["cited_by"] = [x.get("pn") for x in d.get("cited_by", [])]
            out = d; break
        time.sleep(1)
    res[pid] = {"fetch": log, "rec": out}
    print(pid, log[-1], out and out["title"], flush=True)
    time.sleep(1)
json.dump(res, open(os.path.join(ROOT, "out/lookup.json"), "w"), indent=0, ensure_ascii=False)
