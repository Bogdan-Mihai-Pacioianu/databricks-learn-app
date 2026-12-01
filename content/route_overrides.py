# -*- coding: utf-8 -*-
"""Mută rescrierile pentru întrebările din enrich157.js (id-uri q157-/t158-) din balance165_overrides.json
în fixes164.json: balance161.js rulează înaintea lui enrich157.js, deci nu le-ar găsi; fixes164.js rulează după.
Rulare: python3 content/route_overrides.py
"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
pb, pf = os.path.join(HERE, "balance165_overrides.json"), os.path.join(HERE, "fixes164.json")
B, F = json.load(open(pb, encoding="utf-8")), json.load(open(pf, encoding="utf-8"))
moved = [k for k in B if k.startswith(("q157-", "t158-"))]
for k in moved:
    r = B.pop(k); entry = F.setdefault("question", {}).setdefault(k, {})
    entry["o"] = r["o"]
    if r.get("e_append"):
        entry.setdefault("e_append", r["e_append"])
json.dump(B, open(pb, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(F, open(pf, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("mutate:", len(moved), moved[:5])
