# Obiectivele oficiale din ghidurile de examen (2.9.0).
#   python3 tools/build_objectives.py content app/assets docs
# Citește content/objectives168.json și scrie:
#   - app/assets/objectives168.js: window.SEED.officialObjectives168, încărcat după fixes164.js;
#   - docs/obiective-oficiale.md: raportul de acoperire.
# Obiectivele oficiale sunt un strat separat: nu înlocuiesc SEED.objectives (conceptele din Hartă, cu legăturile
# și fișele lor din atlas_overrides.json). Fiecare obiectiv oficial trimite la conceptele vechi din care vin
# lecțiile și exercițiile (`from`), iar întrebările se aleg la pornire din banca examenului, după `kw`.
import json, os, re, sys

src_dir, assets, docs_dir = sys.argv[1], sys.argv[2], sys.argv[3]
data = json.load(open(os.path.join(src_dir, "objectives168.json"), encoding="utf-8"))
raw = open(os.path.join(assets, "cards.js"), encoding="utf-8").read()
seed, _ = json.JSONDecoder().raw_decode(raw, raw.index("{"))
old = {o["id"]: o for o in seed["objectives"]}

# Întrebările din exam158_* și exam166_* intră în bănci la pornire, prin enrich157.js.
extra = {}
for name in sorted(os.listdir(src_dir)):
    if re.match(r"exam1(58|66)_.*\.json$", name):
        for q in json.load(open(os.path.join(src_dir, name), encoding="utf-8")):
            extra.setdefault(q["exam"], []).append(q)

DIRECT_MIN = 3
errors, report, out = [], [], {}


def qtext(q):
    parts = [q.get("q", ""), q.get("e", "")]
    parts += [o["t"] if isinstance(o, dict) else str(o) for o in (q.get("o") or [])]
    if "ok" in q:
        parts += [q["ok"]] + [b[0] for b in q.get("bad", [])]
    return "\n".join(parts)


for ex, E in data["exams"].items():
    cert = [c for c in seed["certificari"] if c["id"] == ex]
    if not cert:
        errors.append(f"{ex}: certificare inexistentă")
        continue
    cert = cert[0]
    pool = seed["teste"].get(ex, []) + extra.get(ex, [])
    report.append(f"\n## {cert['nume']}\n\nGhid: {E['guide']} (actualizat {E['guideDate']}). {len(E['objectives'])} obiective oficiale.\n")
    report.append("| # | Obiectiv | Întrebări legate | Lecție și exercițiu (din conceptele asociate) | Acoperire |")
    report.append("|---|---|---:|---|---|")
    seen, counter, states = set(), {}, {}
    for x in E["objectives"]:
        d = x["d"]
        if not 0 <= d < len(cert["domenii"]):
            errors.append(f"{ex}: domeniu invalid {d}")
            continue
        counter[d] = counter.get(d, 0) + 1
        num = f"{d + 1}.{counter[d]}"
        if x["official"] in seen:
            errors.append(f"{ex}: obiectiv dublat: {x['official'][:60]}")
        seen.add(x["official"])
        try:
            rx = re.compile(x["kw"], re.I)
        except re.error as err:
            errors.append(f"{ex} {num}: regex invalid ({err})")
            continue
        for oid in x["from"]:
            if oid not in old or old[oid]["exam"] != ex:
                errors.append(f"{ex} {num}: conceptul {oid} nu există")
        for _, url in x.get("docs", []):
            if not url.startswith("https://docs.databricks.com/"):
                errors.append(f"{ex} {num}: sursa nu e docs.databricks.com: {url}")
        n = sum(1 for q in pool if rx.search(qtext(q)))
        lessons = any(old[o]["lessonIds"] for o in x["from"] if o in old)
        exercises = any(old[o]["exerciseIds"] for o in x["from"] if o in old)
        state = "direct" if (lessons and exercises and n >= DIRECT_MIN) else ("partial" if (n or lessons) else "missing")
        states[state] = states.get(state, 0) + 1
        label = {"direct": "Direct", "partial": "Parțial", "missing": "Lipsă"}[state]
        report.append(f"| {num} | {x['text']} | {n} | {'da' if lessons and exercises else 'nu'} | {label} |")
    report.append("\nTotal: " + ", ".join(f"{k} {v}" for k, v in sorted(states.items())))

if errors:
    sys.exit("EȘEC\n" + "\n".join(errors))

head = ("# Obiectivele oficiale Databricks în aplicație\n\n"
        f"Generat de `tools/build_objectives.py` din `content/objectives168.json` (revizuit {data['reviewedOn']}). Nu edita manual.\n\n"
        "- **Direct:** lecție și exercițiu în conceptele asociate din Hartă și cel puțin 3 întrebări din bancă potrivite cu expresia obiectivului.\n"
        "- **Parțial:** există materiale, dar sub prag. Potrivirea după cuvinte cheie e o estimare: o întrebare găsită nu dovedește că obiectivul e predat complet.\n"
        "- Conceptele din Hartă (SEED.objectives) rămân neschimbate; obiectivele oficiale sunt un strat separat, afișat pe pagina examenului.\n")
os.makedirs(docs_dir, exist_ok=True)
open(os.path.join(docs_dir, "obiective-oficiale.md"), "w", encoding="utf-8").write(head + "\n".join(report) + "\n")

js = """/* Generat de tools/build_objectives.py din content/objectives168.json. Nu edita manual. */
(function () {
  var S = window.SEED, O = %s;
  if (!S || S.officialObjectives168) return;
  var old = {};
  (S.objectives || []).forEach(function (o) { old[o.id] = o; });
  function text(q) {
    var p = [q.q || "", q.e || ""];
    (q.o || []).forEach(function (o) { p.push(typeof o === "string" ? o : (o.t || "")); });
    return p.join("\\n");
  }
  function union(list, key) {
    var seen = {}, res = [];
    list.forEach(function (o) { (o && o[key] || []).forEach(function (v) { if (!seen[v]) { seen[v] = 1; res.push(v); } }); });
    return res;
  }
  var all = [];
  Object.keys(O.exams).forEach(function (ex) {
    var E = O.exams[ex], bank = (S.teste && S.teste[ex]) || [], counter = {};
    E.objectives.forEach(function (x) {
      counter[x.d] = (counter[x.d] || 0) + 1;
      var rx = new RegExp(x.kw, "i"), src = x.from.map(function (id) { return old[id]; }).filter(Boolean);
      var qs = bank.filter(function (q) { return rx.test(text(q)); }).map(function (q) { return q.id; });
      var lessonIds = union(src, "lessonIds"), exerciseIds = union(src, "exerciseIds");
      all.push({ id: ex + "-s" + (x.d + 1) + "-o" + counter[x.d], exam: ex, d: x.d, num: (x.d + 1) + "." + counter[x.d],
        text: x.text, official: x.official, from: x.from, docs: x.docs || [], questionIds: qs,
        lessonIds: lessonIds, exerciseIds: exerciseIds, guide: E.guide, guideDate: E.guideDate, reviewedOn: O.reviewedOn,
        coverage: lessonIds.length && exerciseIds.length && qs.length >= %d ? "direct" : ((qs.length || lessonIds.length) ? "partial" : "missing") });
    });
  });
  S.officialObjectives168 = all;
})();
""" % (json.dumps(data, ensure_ascii=False, separators=(",", ":")), DIRECT_MIN)
open(os.path.join(assets, "objectives168.js"), "w", encoding="utf-8").write(js)
print("ok:", sum(len(E["objectives"]) for E in data["exams"].values()), "obiective oficiale")
