# -*- coding: utf-8 -*-
"""Corecturi de conținut (1.54.0): întrebări care trimiteau la un fragment absent și denumiri de produse
depășite. Datele: content/fixes164.json, {"question"|"card"|"term": {id: {câmp: text nou}}}; la întrebări,
"o" e lista completă de texte ale variantelor, în ordinea originală (răspunsul corect nu se schimbă).

Generează app/assets/fixes164.js, încărcat după enrich157.js (corectează și conținutul adăugat acolo).
Rulare:  python3 content/fixes164.py app/assets
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
assets = sys.argv[1]
F = json.load(open(os.path.join(HERE, "fixes164.json"), encoding="utf-8"))
for kind, items in F.items():
    if kind in ("lessonReplace", "certTopic"):
        continue
    for i, r in items.items():
        for k, v in r.items():
            texts = v if isinstance(v, list) else [v]
            assert all(isinstance(t, str) and t.strip() for t in texts), (kind, i, k)
            assert not re.search("[şţŞŢ]", "".join(texts)), (kind, i, "sedilă")
# Înlocuirile în lecții se rezolvă aici, pe textul din cards.js, ca în aplicație să ajungă textul final.
src = open(os.path.join(assets, "cards.js"), encoding="utf-8").read()
SEED = json.loads(src[src.index("=") + 1:].strip().rstrip(";"))
lessons = {l["id"]: l for l in SEED.get("lectii", [])}
F["lesson"] = {}
for lid, fields in F.pop("lessonReplace", {}).items():
    for field, pairs in fields.items():
        text = lessons[lid][field]
        for old, new in pairs:
            assert text.count(old) == 1, (lid, field, old)
            text = text.replace(old, new)
        F["lesson"].setdefault(lid, {})[field] = text
js = """/* Generat de content/fixes164.py. Nu edita manual. */
(function () {
  var S = window.SEED, F = %s;
  if (!S || S.fixes164) return;
  var n = { question: 0, card: 0, term: 0, lesson: 0, skipped: [] };
  function apply(list, map, kind) {
    (list || []).forEach(function (x) {
      var r = map[x.id]; if (!r) return;
      Object.keys(r).forEach(function (k) {
        if (k === "o") { if (!x.o || r.o.length !== x.o.length) { n.skipped.push(x.id); return; } r.o.forEach(function (t, i) { x.o[i].t = t; }); }
        else x[k] = r[k];
      });
      n[kind]++;
    });
  }
  var banks = [S.questions || []].concat(Object.keys(S.teste || {}).map(function (k) { return S.teste[k]; }));
  banks.forEach(function (b) { apply(b, F.question || {}, "question"); });
  apply(S.cards, F.card || {}, "card");
  apply(S.terms, F.term || {}, "term");
  apply(S.lectii, F.lesson || {}, "lesson");
  Object.keys(F.certTopic || {}).forEach(function (ex) {
    var c = (S.certificari || []).filter(function (x) { return x.id === ex; })[0]; if (!c) return;
    Object.keys(F.certTopic[ex]).forEach(function (k) { var ij = k.split("."), d = c.domenii[+ij[0]]; if (d && d.subiecte && d.subiecte[+ij[1]] !== undefined) d.subiecte[+ij[1]] = F.certTopic[ex][k]; });
  });
  S.fixes164 = n;
})();
""" % json.dumps(F, ensure_ascii=False, separators=(",", ":"))
open(os.path.join(assets, "fixes164.js"), "w", encoding="utf-8").write(js)
print("fixes164.js:", {k: len(v) for k, v in F.items()})
