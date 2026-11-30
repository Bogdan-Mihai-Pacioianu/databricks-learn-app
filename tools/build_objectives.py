# Construiește app/assets/objectives163.js din content/objectives163.json și scrie
# raportul docs/obiective-oficiale.md.
#
# Fișierul generat înlocuiește, la pornire, obiectivele tematice ale examenelor din
# JSON (dbra, dbrp) cu obiectivele oficiale din ghid. Întrebările se aleg la pornire,
# din toată banca examenului (inclusiv cele adăugate de balance161 și enrich157),
# după expresia `kw` a fiecărui obiectiv. Întrebările din același domeniu vin primele;
# raportul arată câte sunt încadrate în alt domeniu decât cel din ghid.
# Domeniul unei întrebări se calculează ca în app.js (examDomainMastery): suprascrierea
# explicită din examQuestionDomainOverrides, altfel numele din q.domains / q.dom, cu aliasuri.
# `domainMoves` mută explicit întrebările al căror enunț se potrivește cu `kw`, acolo unde
# aplicația le încadra altfel decât ghidul.
# Se încarcă după enrich157.js și înainte de app.js.
#
#   python3 tools/build_objectives.py content app/assets docs
import json, os, re, sys

src_dir, assets, docs_dir = sys.argv[1], sys.argv[2], sys.argv[3]
data = json.load(open(os.path.join(src_dir, "objectives163.json"), encoding="utf-8"))

# Încarcă SEED-ul (cards.js) doar ca să valideze legăturile și să calculeze raportul.
raw = open(os.path.join(assets, "cards.js"), encoding="utf-8").read()
seed, _ = json.JSONDecoder().raw_decode(raw, raw.index("{"))
old = {o["id"]: o for o in seed["objectives"]}
overrides = {ex: dict(m) for ex, m in seed.get("examQuestionDomainOverrides", {}).items()}
aliases = {ex: dict(m) for ex, m in seed.get("examDomainAliases", {}).items()}
for ex, m in json.load(open(os.path.join(src_dir, "balance161_overrides.json"), encoding="utf-8")).get("domainAliases", {}).items():
    aliases.setdefault(ex, {}).update(m)
moves = data.get("domainMoves", {})

# Întrebările de examen din 1.48.5 (content/exam158_*.json) intră în bancă la pornire, prin enrich157.js.
extra = {}
for name in sorted(os.listdir(src_dir)):
    if name.startswith("exam158_") and name.endswith(".json"):
        for q in json.load(open(os.path.join(src_dir, name), encoding="utf-8")):
            extra.setdefault(q["exam"], []).append(q)

errors, report, moved_report = [], [], []


def domains_of(ex, q, names):
    if q.get("id") in overrides.get(ex, {}):
        return overrides[ex][q["id"]]
    out = []
    for n in (q.get("domains") or [q.get("dom")]):
        i = names.index(n) if n in names else aliases.get(ex, {}).get(n, -1)
        if i is not None and i >= 0 and i not in out:
            out.append(i)
    return out
DIRECT_MIN = 3


def qtext(q):
    opts = q.get("o") or []
    parts = [q.get("q", ""), q.get("e", "")]
    parts += [o["t"] if isinstance(o, dict) else str(o) for o in opts]
    if "ok" in q:  # format exam158
        parts += [q["ok"]] + [b[0] for b in q.get("bad", [])]
    return "\n".join(parts)


for ex, E in data["exams"].items():
    cert = [c for c in seed["certificari"] if c["id"] == ex]
    if not cert:
        errors.append(f"{ex}: certificare inexistentă")
        continue
    cert = cert[0]
    ndom = len(cert["domenii"])
    bank = seed["teste"].get(ex, [])
    dom_names = [d["nume"] for d in cert["domenii"]]
    # Întrebările din exam158 primesc id la construirea enrich157.js; aici le identificăm după enunț.
    pool = bank + [dict(q, id="exam158:" + q["q"]) for q in extra.get(ex, [])]
    for mv in moves.get(ex, []):
        mrx = re.compile(mv["kw"], re.I)
        for q in pool:
            if mrx.search(q.get("q", "")):
                before = domains_of(ex, q, dom_names)
                if sorted(before) != sorted(mv["to"]):
                    overrides.setdefault(ex, {})[q["id"]] = mv["to"]
                    moved_report.append(f"| {ex} | {q['q'][:110]} | {', '.join(str(i + 1) for i in before)} | {', '.join(str(i + 1) for i in mv['to'])} | {mv['reason']} |")
    report.append(f"\n## {cert['nume']}\n\nGhid: {E['guide']} (actualizat {E['guideDate']}). {len(E['objectives'])} obiective oficiale.\n")
    report.append("| # | Obiectiv | Întrebări legate | din care încadrate în alt domeniu | Lecție/exercițiu (din tema veche) | Acoperire |")
    report.append("|---|---|---:|---:|---|---|")
    seen, counter, states = set(), {}, {}
    for x in E["objectives"]:
        d = x["d"]
        if not 0 <= d < ndom:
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
                errors.append(f"{ex} {num}: obiectivul vechi {oid} nu există")
        for title, url in x.get("docs", []):
            if not url.startswith("https://docs.databricks.com/"):
                errors.append(f"{ex} {num}: sursa nu e docs.databricks.com: {url}")
        n = other = 0
        for q in pool:
            if rx.search(qtext(q)):
                n += 1
                # Doar enunțul contează aici: un termen pomenit într-o variantă sau în explicație nu înseamnă că întrebarea e despre obiectiv.
                other += bool(rx.search(q.get("q", ""))) and d not in domains_of(ex, q, dom_names)
        lessons = any(old[o]["lessonIds"] for o in x["from"] if o in old)
        exercises = any(old[o]["exerciseIds"] for o in x["from"] if o in old)
        state = "direct" if (lessons and exercises and n >= DIRECT_MIN) else ("partial" if (n or lessons) else "missing")
        states[state] = states.get(state, 0) + 1
        label = {"direct": "Direct", "partial": "Parțial", "missing": "Lipsă"}[state]
        report.append(f"| {num} | {x['text']} | {n} | {other} | {'da' if lessons and exercises else 'nu'} | {label} |")
    report.append(f"\nTotal: " + ", ".join(f"{k} {v}" for k, v in sorted(states.items())))

if errors:
    sys.exit("EȘEC\n" + "\n".join(errors))

head = ("# Obiectivele oficiale Databricks în aplicație\n\n"
        f"Generat de `tools/build_objectives.py` din `content/objectives163.json` (revizuit {data['reviewedOn']}). Nu edita manual.\n\n"
        "- **Direct:** lecție și exercițiu legate de tema veche și cel puțin 3 întrebări din bancă potrivite cu expresia obiectivului.\n"
        "- **Alt domeniu:** întrebări al căror enunț tratează obiectivul, dar care sunt încadrate în aplicație la alt domeniu decât în ghid (domeniul calculat ca în app.js). Ele contează la scorul altui domeniu. Un obiectiv poate ține legitim de mai multe secțiuni.\n"
        "- **Parțial:** există materiale, dar sub prag. Potrivirea după cuvinte cheie e o estimare: o întrebare găsită nu dovedește că obiectivul e predat complet.\n"
        "- Numărul final se calculează la pornirea aplicației, pe banca completă.\n")
moved = ("\n## Întrebări mutate în domeniul din ghid\n\n| Examen | Întrebare | Domeniu înainte | Domeniu acum | Motiv |\n|---|---|---|---|---|\n"
         + "\n".join(moved_report) + "\n") if moved_report else ""
os.makedirs(docs_dir, exist_ok=True)
open(os.path.join(docs_dir, "obiective-oficiale.md"), "w", encoding="utf-8").write(head + "\n".join(report) + "\n" + moved)

js = """/* Generat de tools/build_objectives.py din content/objectives163.json. Nu edita manual. */
(function () {
  var S = window.SEED, O = %s;
  if (!S || !S.objectives) return;
  var old = {};
  S.objectives.forEach(function (o) { old[o.id] = o; });
  var kept = S.objectives.filter(function (o) { return !O.exams[o.exam]; });
  function text(q) {
    var p = [q.q || "", q.e || ""];
    (q.o || []).forEach(function (o) { p.push(typeof o === "string" ? o : (o.t || "")); });
    return p.join("\\n");
  }
  function union(list, key) {
    var seen = {}, out = [];
    list.forEach(function (o) { (o && o[key] || []).forEach(function (v) { if (!seen[v]) { seen[v] = 1; out.push(v); } }); });
    return out;
  }
  S.examQuestionDomainOverrides = S.examQuestionDomainOverrides || {};
  Object.keys(O.exams).forEach(function (ex) {
    var E = O.exams[ex], bank = (S.teste && S.teste[ex]) || [], ov = S.examQuestionDomainOverrides[ex] = S.examQuestionDomainOverrides[ex] || {};
    var cert = (S.certificari || []).filter(function (c) { return c.id === ex; })[0], counter = {};
    var names = ((cert && cert.domenii) || []).map(function (d) { return d.nume; }), al = (S.examDomainAliases || {})[ex] || {};
    function doms(q) {
      if (ov[q.id]) return ov[q.id];
      var out = [];
      (q.domains || [q.dom]).forEach(function (n) { var i = names.indexOf(n); if (i < 0 && al[n] !== undefined) i = al[n]; if (i >= 0 && out.indexOf(i) < 0) out.push(i); });
      return out;
    }
    ((O.domainMoves || {})[ex] || []).forEach(function (mv) {
      var mrx = new RegExp(mv.kw, "i");
      bank.forEach(function (q) { if (mrx.test(q.q || "")) ov[q.id] = mv.to.slice(); });
    });
    E.objectives.forEach(function (x) {
      counter[x.d] = (counter[x.d] || 0) + 1;
      var rx = new RegExp(x.kw, "i"), src = x.from.map(function (id) { return old[id]; }).filter(Boolean);
      var hits = bank.filter(function (q) { return rx.test(text(q)); });
      hits.sort(function (a, b) { return (doms(a).indexOf(x.d) >= 0 ? 0 : 1) - (doms(b).indexOf(x.d) >= 0 ? 0 : 1); });
      var qs = hits.map(function (q) { return q.id; });
      var lessonIds = union(src, "lessonIds"), exerciseIds = union(src, "exerciseIds");
      var direct = lessonIds.length && exerciseIds.length && qs.length >= %d;
      var missing = [];
      if (!direct) {
        if (qs.length < %d) missing.push("Încă " + (%d - qs.length) + " întrebări scrise legate direct de obiectiv");
        if (!lessonIds.length) missing.push("Lecție dedicată");
        if (!exerciseIds.length) missing.push("Aplicație explicită");
      }
      kept.push({
        id: ex + "-s" + (x.d + 1) + "-o" + counter[x.d], exam: ex, domainIndex: x.d,
        domain: cert && cert.domenii[x.d] ? cert.domenii[x.d].nume : "",
        text: (x.d + 1) + "." + counter[x.d] + " · " + x.text, official: x.official,
        competencies: union(src, "competencies"), coverage: direct ? "direct" : ((qs.length || lessonIds.length) ? "partial" : "missing"),
        missing: missing, cardIds: union(src, "cardIds").slice(0, 6), exerciseIds: exerciseIds, lessonIds: lessonIds,
        questionIds: qs.slice(0, 10), questionCount: qs.length, docs: x.docs || [], guide: E.guide, guideDate: E.guideDate,
        fromTopics: x.from, reviewedOn: O.reviewedOn,
        note: "Obiectiv oficial din ghid. Materialele vin din tema veche asociată; întrebările sunt alese după cuvinte cheie, deci acoperirea e o estimare.",
        verification: "Direct cere lecție, aplicație și minimum 3 întrebări legate."
      });
    });
  });
  S.objectives = kept;
  var a = S.objectiveCoverageAudit;
  if (a && a.states) {
    var states = {}, partial = [];
    kept.forEach(function (o) { states[o.coverage] = (states[o.coverage] || 0) + 1; if (o.coverage !== "direct") partial.push({ id: o.id, text: o.text, missing: o.missing || [] }); });
    a.total = kept.length; a.states = states; a.partial = partial;
  }
})();
""" % (json.dumps(data, ensure_ascii=False, separators=(",", ":")), DIRECT_MIN, DIRECT_MIN, DIRECT_MIN)
open(os.path.join(assets, "objectives163.js"), "w", encoding="utf-8").write(js)
print("ok:", sum(len(E["objectives"]) for E in data["exams"].values()), "obiective")
