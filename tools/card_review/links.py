#!/usr/bin/env python3
"""Check every URL written in a card resolves. Writes out/links.json."""
import json, os, re, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
lines = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read().split("\n")
s = lines.index("const D = ["); urls = {}
for ln in lines[s + 1:]:
    if ln == "];": break
    if not ln.strip(): continue
    d = json.loads(ln.strip().rstrip(","))
    for u in re.findall(r'https?://[^\s"\\)|<>]+', json.dumps(d, ensure_ascii=False)):
        urls.setdefault(u.rstrip(".,;"), []).append(d.get("num") or d["t"]["en"])
out = {}
for u, refs in urls.items():
    r = subprocess.run(["curl", "-s", "-o", "/dev/null", "-L", "-m", "45", "-A", "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36", "-w", "%{http_code} %{url_effective}", u], capture_output=True, text=True)
    out[u] = {"result": r.stdout, "cards": refs}
    print(u, r.stdout, flush=True)
os.makedirs(os.path.join(ROOT, "out"), exist_ok=True)
json.dump(out, open(os.path.join(ROOT, "out/links.json"), "w"), indent=1, ensure_ascii=False)
