#!/usr/bin/env python3
"""Card review, data collection (runs on GitHub's runners, which can reach
patents.google.com and patentimages). Not loaded by index.html.

For shard K of N of the cards in D it:
  - fetches each Google Patents page for every number on the card (num + nums)
    and parses the record with tools/patent_details.parse()
  - downloads that patent's PDF, renders its pages, and scores how well each of
    the card's drawings matches a page (ORB features + RANSAC inliers), so a
    drawing that belongs to another patent stands out
  - records image size of each drawing
Writes out/shard-K.json. Never guesses: a fetch that fails is recorded as such.

  python3 tools/card_review/collect.py K N
"""
import json, os, re, subprocess, sys, time, glob, urllib.request, urllib.error
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools"))
from patent_details import parse  # noqa
from fetch_patent_figure import USER_AGENT  # noqa
import cv2, numpy as np

K, N = int(sys.argv[1]), int(sys.argv[2])
OUT = os.path.join(ROOT, "out"); RAW = os.path.join(OUT, "raw"); os.makedirs(RAW, exist_ok=True)
TMP = "/tmp/cr"; os.makedirs(TMP, exist_ok=True)

A = json.load(open(os.path.join(ROOT, "tools/citation_map/atlas.json")))
lines = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read().split("\n")
s = lines.index("const D = ["); D = []
for ln in lines[s + 1:]:
    if ln == "];": break
    if ln.strip(): D.append(json.loads(ln.strip().rstrip(",")))
assert len(D) == len(A)

def get(url, referer=None, tries=4):
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
            if referer: req.add_header("Referer", referer)
            with urllib.request.urlopen(req, timeout=90) as r:
                return r.status, r.read()
        except urllib.error.HTTPError as e:
            last = e.code
            if e.code == 404: return 404, b""
            time.sleep(5 * (i + 1) * (3 if e.code in (429, 503) else 1))
        except Exception as e:
            last = str(e); time.sleep(5 * (i + 1))
    return last, b""

KINDS = ["", "B1", "B2", "A", "A1", "A2", "B", "E", "S", "S1", "U1", "C", "C1", "B3", "B4", "A3", "A4"]
def page(pid):
    tries = [pid] if re.search(r"[A-Z]\d?$", pid[2:]) else [pid + k for k in KINDS]
    log = []
    for t in tries:
        code, body = get("https://patents.google.com/patent/%s/en" % t)
        log.append("%s:%s" % (t, code))
        if code == 200 and len(body) > 20000:
            return t, body.decode("utf-8", "replace"), log
        time.sleep(1.0)
    return None, None, log

PDF_RE = re.compile(r'https://patentimages\.storage\.googleapis\.com/[^\s"\'<>]+?\.pdf')
orb = cv2.ORB_create(4000)
def feats(img):
    h, w = img.shape[:2]; sc = 1400.0 / max(h, w)
    if sc < 1: img = cv2.resize(img, (int(w * sc), int(h * sc)), interpolation=cv2.INTER_AREA)
    return orb.detectAndCompute(img, None)
bf = cv2.BFMatcher(cv2.NORM_HAMMING)
def score(fa, fb):
    ka, da = fa; kb, db = fb
    if da is None or db is None or len(ka) < 10 or len(kb) < 10: return 0
    ms = bf.knnMatch(da, db, k=2)
    good = [p[0] for p in ms if len(p) == 2 and p[0].distance < 0.75 * p[1].distance]
    if len(good) < 8: return len(good)
    src = np.float32([ka[m.queryIdx].pt for m in good]); dst = np.float32([kb[m.trainIdx].pt for m in good])
    H, mask = cv2.findHomography(src, dst, cv2.RANSAC, 6.0)
    return int(mask.sum()) if mask is not None else 0

def pdf_pages(pid, html, page_url):
    m = PDF_RE.search(html or "")
    if not m: return None, "no pdf link"
    code, blob = get(m.group(0), referer=page_url)
    if code != 200 or blob[:5] != b"%PDF-": return None, "pdf %s" % code
    p = os.path.join(TMP, pid + ".pdf"); open(p, "wb").write(blob)
    pre = os.path.join(TMP, pid + "-pg")
    for f in glob.glob(pre + "*"): os.remove(f)
    subprocess.run(["pdftoppm", "-r", "110", "-gray", "-l", "60", "-png", p, pre], capture_output=True, timeout=600)
    pages = sorted(glob.glob(pre + "*.png"), key=lambda f: int(re.search(r"-(\d+)\.png$", f).group(1)))
    out = []
    for f in pages:
        im = cv2.imread(f, cv2.IMREAD_GRAYSCALE)
        if im is not None: out.append(feats(im))
        os.remove(f)
    os.remove(p)
    return out, "ok %d pages" % len(out)

def card_imgs(d):
    if d.get("imgs"): return [i["src"] for i in d["imgs"]]
    if d.get("img"): return [d["img"]]
    return []

res = {}
for i, (d, a) in enumerate(zip(D, A)):
    if i % N != K: continue
    r = {"i": i, "ref": a["ref"], "ids": {}, "imgs": []}
    imgfeats = []
    for src in card_imgs(d):
        p = os.path.join(ROOT, src); e = {"src": src}
        im = cv2.imread(p, cv2.IMREAD_GRAYSCALE) if os.path.exists(p) else None
        if im is None:
            e["error"] = "missing or unreadable"; imgfeats.append(None)
        else:
            e["w"], e["h"] = int(im.shape[1]), int(im.shape[0]); imgfeats.append(feats(im))
        e["best"] = 0; e["best_id"] = None; e["best_page"] = None
        r["imgs"].append(e)
    for pid in a["ids"]:
        full, html, log = page(pid)
        rec = {"fetch": log, "full": full}
        if html:
            open(os.path.join(RAW, (full or pid) + ".html"), "w", encoding="utf-8").write(html)
            try:
                rec["rec"] = parse(html, full)
                for k in ("abstract", "events"): rec["rec"].pop(k, None)
                rec["rec"]["cites_n"] = len(rec["rec"].pop("cites", []))
                cb = rec["rec"].pop("cited_by", [])
                rec["rec"]["cited_by_n"] = len(cb)
                rec["rec"]["cited_by"] = [x.get("pn") for x in cb]
            except Exception as ex:
                rec["parse_error"] = str(ex)
            if any(f is not None for f in imgfeats):
                pf, msg = pdf_pages(pid, html, "https://patents.google.com/patent/%s/en" % full)
                rec["pdf"] = msg
                if pf:
                    for e, fi in zip(r["imgs"], imgfeats):
                        if fi is None: continue
                        for pn, f in enumerate(pf):
                            sc = score(fi, f)
                            if sc > e["best"]: e["best"], e["best_id"], e["best_page"] = sc, pid, pn + 1
        r["ids"][pid] = rec
        time.sleep(1.0)
    res[a["ref"]] = r
    print(i, a["ref"], [(k, v.get("full")) for k, v in r["ids"].items()], [(e["src"].split("/")[-1], e["best"]) for e in r["imgs"]], flush=True)
json.dump(res, open(os.path.join(OUT, "shard-%d.json" % K), "w"), indent=0, ensure_ascii=False)
