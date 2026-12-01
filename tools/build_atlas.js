// Atlas (1.57.0): certificările și domeniile organizate pe capitole și concepte.
//   node tools/build_atlas.js app/assets      → scrie app/assets/atlas163.js și docs/atlas-acoperire.md
// Certificare → capitol (domeniul oficial, cu pondere) → concept (obiectivul oficial) → subconcepte (competențe, termeni).
// Arie tehnică → capitol (deck) → concept (competența) → termeni.
// Întrebările din băncile de examen fără legătură explicită primesc conceptul cel mai apropiat din capitolul lor
// (cuvinte comune cu obiectivul, competențele și termenii lui); legătura e marcată „auto” în raport.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const DIR = path.resolve(process.argv[2] || path.join(ROOT, "app", "assets"));

global.window = {};
for (const f of ["cards.js", "seed-lazy162.js", "balance161.js", "enrich157.js", "fixes164.js"]) {
  const p = path.join(DIR, f); if (fs.existsSync(p)) (0, eval)(fs.readFileSync(p, "utf8"));
}
const S = window.SEED;

// Ariile tehnice: grupuri fixe de decks (ordinea contează în interfață).
const AREAS = [
  ["sql", "SQL, modelare și baze de date", ["sql", "relational", "model", "nosql"]],
  ["python", "Python, algoritmi și cod", ["python", "algo", "engineering"]],
  ["spark", "Spark și performanță", ["spark", "perf"]],
  ["lakehouse", "Lakehouse și formate deschise", ["delta", "iceberg", "openlake", "formats"]],
  ["streaming", "Streaming și evenimente", ["stream", "kafka", "flink"]],
  ["orchestration", "Orchestrare, transformare și integrare", ["orchestrare", "dbt", "api"]],
  ["cloud", "Platforme cloud", ["azure", "fabric", "aws", "gcp", "snow", "kql"]],
  ["quality", "Calitate, securitate și guvernanță", ["quality", "secur", "stats", "products", "finante"]],
  ["infra", "Infrastructură și sisteme", ["docker", "iac", "net", "linux", "distributed"]],
  ["analytics", "Observabilitate, BI și AI", ["obs", "bi", "ai"]],
  ["career", "Carieră și examene", ["interviu", "capcane", "examen", "dp750", "dp700", "dbra", "dbrp", "sparkcert"]],
];

const deckById = {}; S.decks.forEach(d => { deckById[d.id] = d; });
const termsByDeck = {}, termsByComp = {};
S.terms.forEach(t => {
  (termsByDeck[t.deck] = termsByDeck[t.deck] || []).push(t);
  (t.competencies || []).forEach(c => { (termsByComp[c] = termsByComp[c] || []).push(t.id); });
});
const compById = {}; S.competencies.forEach(c => { compById[c.id] = c; });
const questionIds = new Set((S.questions || []).map(q => q.id));
Object.keys(S.teste || {}).forEach(e => S.teste[e].forEach(q => questionIds.add(q.id)));
const lessonIds = new Set((S.lectii || []).map(l => l.id));
const exerciseIds = new Set((S.exercitii || []).map(x => x.id));
const cardIds = new Set(S.cards.map(c => c.id));
// Corecturi editoriale (C3): { "questions": { qid: conceptId }, "concepts": { id: { def, expl, ex, pit, env } } }
const OVR_PATH = path.join(ROOT, "content", "atlas_overrides.json");
const OVR = fs.existsSync(OVR_PATH) ? JSON.parse(fs.readFileSync(OVR_PATH, "utf8")) : {};
const overrideQ = OVR.questions || {};

// ---- cuvinte pentru potrivire
const STOP = new Set("care este sunt pentru prin într intr dintre când cand unde după dupa fără fara acest această aceasta aceste fiecare toate toți toti doar până pana între intre poate trebuie folosești folosesti alegi alege echipa datele date tabel tabelul tabela job-ul pipeline pipeline-ul which what with that this from have your when into each data".split(" "));
function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
function words(s) { return norm(s).split(/[^a-z0-9_]+/).filter(w => w.length >= 4 && !STOP.has(w)); }

// ---- certificări
const certs = [], concepts = {}, report = { certs: [], areas: [] };
const weak = []; // legăturile automate nesigure (raportate; ATLAS_WEAK_OUT=fișier le scrie pentru revizuire)
for (const exam of S.certificari) {
  const aliases = (S.examDomainAliases || {})[exam.id] || {}, overrides = (S.examQuestionDomainOverrides || {})[exam.id] || {};
  const objectives = S.objectives.filter(o => o.exam === exam.id);
  const chapters = exam.domenii.map((d, i) => ({ n: d.nume, w: d.pondere || null, c: [], q: [] }));
  // concepte: obiectivele oficiale; examenele fără obiective folosesc subiectele domeniului
  const conceptsOf = chapters.map(() => []);
  exam.domenii.forEach((d, i) => {
    const objs = objectives.filter(o => o.domainIndex === i);
    if (objs.length) objs.forEach(o => conceptsOf[i].push(o.id));
    else (d.subiecte || []).forEach((sub, k) => {
      const id = exam.id + "-d" + (i + 1) + "-s" + (k + 1);
      concepts[id] = { k: "o", t: sub, ex: exam.id, ch: i, sk: [], tm: [], cd: [], ls: [], xs: [], q: [] };
      conceptsOf[i].push(id);
    });
  });
  objectives.forEach(o => {
    const sk = (o.competencies || []).filter(id => compById[id]);
    const tm = [...new Set(sk.flatMap(id => termsByComp[id] || []))];
    concepts[o.id] = { k: "o", t: o.text, ex: exam.id, ch: o.domainIndex, sk, tm,
      cd: (o.cardIds || []).filter(id => cardIds.has(id)), ls: (o.lessonIds || []).filter(id => lessonIds.has(id)),
      xs: (o.exerciseIds || []).filter(id => exerciseIds.has(id)), q: (o.questionIds || []).filter(id => questionIds.has(id)), v: o.reviewedOn || null };
  });
  // profilul de cuvinte al fiecărui concept
  const prof = {};
  const termText = {}; S.terms.forEach(t => { termText[t.id] = t.t + " " + (t.aliases || []).join(" ") + " " + t.d; });
  const cardText = {}; S.cards.forEach(c => { cardText[c.id] = c.q; });
  const lessonTitle = {}; (S.lectii || []).forEach(l => { lessonTitle[l.id] = l.titlu + " " + (l.obiectiv || ""); });
  chapters.forEach((ch, i) => conceptsOf[i].forEach(id => {
    const c = concepts[id];
    prof[id] = new Set(words([c.t, ...c.sk.map(s => compById[s].name), ...c.tm.map(t => termText[t]), ...c.cd.map(x => cardText[x]), ...c.ls.map(x => lessonTitle[x])].join(" ")));
  }));
  // frecvența cuvintelor în examen (cuvintele rare cântăresc mai mult)
  const df = {}; Object.values(prof).forEach(set => set.forEach(w => { df[w] = (df[w] || 0) + 1; }));
  const compToObj = {}; objectives.forEach(o => (o.competencies || []).forEach(c => { compToObj[c] = compToObj[c] || o.id; }));
  const explicit = {}; objectives.forEach(o => (o.questionIds || []).forEach(q => { explicit[q] = o.id; }));
  let total = 0, linked = 0, auto = 0, noChapter = 0;
  for (const q of (S.teste[exam.id] || [])) {
    total++;
    let idx = [];
    (q.domains || [q.dom]).forEach(name => { let i = chapters.findIndex(r => r.n === name); if (i < 0 && aliases[name] !== undefined) i = aliases[name]; if (i >= 0 && idx.indexOf(i) < 0) idx.push(i); });
    if (overrides[q.id]) idx = overrides[q.id].filter(i => !!chapters[i]);
    if (!idx.length) { noChapter++; continue; }
    const ci = idx[0];
    let best = explicit[q.id] || (q.competency && compToObj[q.competency]) || null;
    if (best && concepts[best].ch !== ci && idx.indexOf(concepts[best].ch) < 0) best = null;
    let isAuto = false;
    if (overrideQ[q.id] && concepts[overrideQ[q.id]]) best = overrideQ[q.id];
    else if (!best) {
      isAuto = true;
      const qw = new Set(words([q.q, ...(q.o || []).filter(o => o.ok).map(o => o.t), q.e || q.expl || ""].join(" ")));
      let score = 0, second = 0;
      conceptsOf[ci].forEach(id => { let s = 0; prof[id].forEach(w => { if (qw.has(w)) s += 1 / df[w]; });
        if (s > score) { second = score; score = s; best = id; } else if (s > second) second = s; });
      if (!best && conceptsOf[ci].length === 1) best = conceptsOf[ci][0]; // capitol cu un singur concept
      // 2.5.0 (E3): legătură slabă = puține cuvinte rare comune sau un al doilea concept aproape la fel de potrivit
      if (conceptsOf[ci].length > 1) weak.push({ q: q.id, exam: exam.id, ch: ci, auto: best, cands: conceptsOf[ci], weak: score < 1 || second >= 0.75 * score });
      if (best) auto++;
    }
    if (best) { linked++; const c = concepts[best], list = isAuto ? (c.qa = c.qa || []) : c.q; if (c.q.indexOf(q.id) < 0 && list.indexOf(q.id) < 0) list.push(q.id); }
    else chapters[ci].q.push(q.id);
  }
  chapters.forEach((ch, i) => { ch.c = conceptsOf[i]; });
  certs.push({ id: exam.id, cod: exam.cod, n: exam.scurt, v: exam.formatReviewedOn || null, ch: chapters });
  report.certs.push({ id: exam.id, cod: exam.cod, total, linked, auto, noChapter, chapters: chapters.length, concepts: chapters.reduce((a, c) => a + c.c.length, 0),
    empty: chapters.flatMap(ch => ch.c).filter(id => { const c = concepts[id]; return !c.q.length && !c.cd.length && !c.ls.length; }) });
}

// ---- arii tehnice
const areas = [], inArea = new Set();
for (const [id, name, decks] of AREAS) {
  const chs = [];
  for (const d of decks) {
    if (!deckById[d]) continue; inArea.add(d);
    const comps = S.competencies.filter(c => c.deck === d);
    comps.forEach(c => {
      const tm = termsByComp[c.id] || [];
      concepts[c.id] = concepts[c.id] || { k: "s", t: c.name, d: c.deck, tm: [...new Set([c.term, ...tm].filter(Boolean))],
        cd: (c.cards || []).filter(x => cardIds.has(x)), q: (c.questions || []).filter(x => questionIds.has(x)),
        sc: c.scenario || null, src: c.sources || [], v: c.reviewedOn || null };
    });
    const covered = new Set(comps.flatMap(c => concepts[c.id].tm));
    const rest = (termsByDeck[d] || []).filter(t => !covered.has(t.id)).map(t => t.id);
    chs.push({ d, n: deckById[d].name, c: comps.map(c => c.id), tm: rest });
  }
  areas.push({ id, n: name, ch: chs });
  report.areas.push({ id, n: name, decks: chs.length, concepts: chs.reduce((a, c) => a + c.c.length, 0), terms: chs.reduce((a, c) => a + c.tm.length, 0) });
}
// C4 (1.59): Mediul de lucru — câte un capitol pe platformă (content/workspace167.json), concepte practice bilingve.
const WS_PATH = path.join(ROOT, "content", "workspace167.json"), wsTitles = {};
if (fs.existsSync(WS_PATH)) {
  const ws = JSON.parse(fs.readFileSync(WS_PATH, "utf8")), chs = [];
  ws.forEach(pl => {
    wsTitles[pl.name.ro] = pl.name.en;
    pl.concepts.forEach(c => {
      wsTitles[c.t.ro] = c.t.en;
      concepts[c.id] = { k: "w", t: c.t.ro, pl: pl.id, x: { def: c.def, expl: c.expl, env: c.env, pit: c.pit, ex: c.ex }, src: c.src || [], v: c.verifiedOn || "2026-11-23" };
    });
    chs.push({ d: pl.id, n: pl.name.ro, c: pl.concepts.map(c => c.id), tm: [] });
  });
  wsTitles["Mediul de lucru"] = "Workspace";
  areas.push({ id: "workspace", n: "Mediul de lucru", ch: chs });
  report.areas.push({ id: "workspace", n: "Mediul de lucru", decks: chs.length, concepts: chs.reduce((a, c) => a + c.c.length, 0), terms: 0 });
}

// legăturile inverse: în ce obiective apare o competență
Object.keys(concepts).forEach(id => { const c = concepts[id]; if (c.k === "o") c.sk.forEach(s => { if (concepts[s]) (concepts[s].u = concepts[s].u || []).push(id); }); });

// textele editoriale ale conceptelor (definiție, explicație, exemplu, greșeli, mediul de lucru), în ro și en
const badOvr = Object.keys(OVR.concepts || {}).filter(id => !concepts[id]).concat(Object.keys(overrideQ).filter(q => !concepts[overrideQ[q]]));
Object.keys(OVR.concepts || {}).forEach(id => { if (concepts[id]) concepts[id].x = OVR.concepts[id]; });
if (badOvr.length) { console.error("atlas_overrides.json: id-uri necunoscute:", badOvr.slice(0, 10).join(", ")); process.exitCode = 1; }

// termeni accesibili: din competențe, din capitole sau din obiective
const reachable = new Set();
Object.values(concepts).forEach(c => (c.tm || []).forEach(t => reachable.add(t)));
areas.forEach(a => a.ch.forEach(ch => ch.tm.forEach(t => reachable.add(t))));
const orphanTerms = S.terms.filter(t => !reachable.has(t.id)).map(t => t.id + " (" + t.deck + ")");
const missingDecks = S.decks.filter(d => (termsByDeck[d.id] || []).length && !inArea.has(d.id)).map(d => d.id);

// D2: titlurile în engleză (content/i18n/en-atlas.json, { "titlu ro": "title en" })
const EN_PATH = path.join(ROOT, "content", "i18n", "en-atlas.json");
const enAll = Object.assign({}, wsTitles, fs.existsSync(EN_PATH) ? JSON.parse(fs.readFileSync(EN_PATH, "utf8")) : {});
const titles = new Set(); certs.forEach(c => { titles.add(c.n); c.ch.forEach(ch => titles.add(ch.n)); });
areas.forEach(a => { titles.add(a.n); a.ch.forEach(ch => titles.add(ch.n)); }); Object.values(concepts).forEach(c => titles.add(c.t));
const en = {}; let enMissing = 0;
titles.forEach(t => { if (enAll[t] && enAll[t] !== t) en[t] = enAll[t]; else if (!enAll[t] && /[ăâîșțĂÂÎȘȚ]/.test(t)) enMissing++; });
const atlas = { v: 1, certs, areas, c: concepts, en };
const reviewLeft = weak.filter(w => !overrideQ[w.q]), weakLeft = reviewLeft.filter(w => w.weak);
if (process.env.ATLAS_WEAK_OUT) fs.writeFileSync(process.env.ATLAS_WEAK_OUT, JSON.stringify(reviewLeft, null, 1));
const out = "// Generat de tools/build_atlas.js — nu edita manual.\nwindow.ATLAS163 = " + JSON.stringify(atlas) + ";\n";
fs.writeFileSync(path.join(DIR, "atlas163.js"), out);

// ---- raport
const L = ["# Acoperirea Atlasului", "", "Generat de `tools/build_atlas.js`. Ținta: ≥ 98% din întrebările din băncile de examen legate de un concept; fiecare termen accesibil.", "",
  "## Certificări", "", "| Examen | Capitole | Concepte | Întrebări | Legate de concept | din care automat | Fără capitol | Concepte fără material |", "|---|---|---|---|---|---|---|---|"];
let T = 0, LK = 0;
report.certs.forEach(r => { T += r.total; LK += r.linked;
  L.push(`| ${r.cod} | ${r.chapters} | ${r.concepts} | ${r.total} | ${r.linked} (${r.total ? Math.round(r.linked / r.total * 1000) / 10 : 0}%) | ${r.auto} | ${r.noChapter} | ${r.empty.length} |`); });
const pct = T ? Math.round(LK / T * 1000) / 10 : 100;
L.push("", `**Total:** ${LK} din ${T} întrebări legate de un concept (${pct}%).`, "", "## Arii tehnice", "", "| Arie | Capitole (decks) | Concepte (competențe) | Termeni fără competență |", "|---|---|---|---|");
report.areas.forEach(r => L.push(`| ${r.n} | ${r.decks} | ${r.concepts} | ${r.terms} |`));
L.push("", "## Goluri", "", `- Termeni inaccesibili din Atlas: ${orphanTerms.length}${orphanTerms.length ? " — " + orphanTerms.slice(0, 20).join(", ") : ""}`,
  `- Decks cu termeni, dar fără arie: ${missingDecks.length ? missingDecks.join(", ") : "niciunul"}`,
  `- Concepte de certificare fără întrebări, carduri și lecții: ${report.certs.reduce((a, r) => a + r.empty.length, 0)}`);
report.certs.filter(r => r.empty.length).forEach(r => L.push(`  - ${r.cod}: ${r.empty.join(", ")}`));
fs.writeFileSync(path.join(ROOT, "docs", "atlas-acoperire.md"), L.join("\n") + "\n");
console.log(`atlas163.js: ${(out.length / 1024).toFixed(0)} KB · ${Object.keys(concepts).length} concepte · legături automate nesigure ${weakLeft.length} · titluri fără engleză ${enMissing} · întrebări legate ${pct}% · termeni inaccesibili ${orphanTerms.length} · decks fără arie ${missingDecks.length}`);
if (pct < 98 || orphanTerms.length || missingDecks.length) process.exitCode = 1;
// 2.9.0: aceeași regulă ca în tools/test_atlas.js (E3), verificată aici, fără browser, ca să pice la construire,
// nu abia în testul Playwright: în capitolele cu mai multe concepte, fiecare întrebare are o legătură revizuită
// în content/atlas_overrides.json („questions”: { qid: conceptId }), nu doar una automată.
const autoMulti = [];
certs.forEach(cert => cert.ch.forEach(ch => { if ((ch.c || []).length > 1) ch.c.forEach(id => (concepts[id].qa || []).forEach(q => autoMulti.push(q + " → " + id))); }));
const autoAll = Object.values(concepts).reduce((n, c) => n + (c.qa || []).length, 0);
if (autoMulti.length) {
  console.error(`EȘEC: ${autoMulti.length} legături automate nerevizuite în capitole cu mai multe concepte. ` +
    "Adaugă-le în content/atlas_overrides.json → questions (propunerea automată e după săgeată):");
  autoMulti.slice(0, 40).forEach(x => console.error("  " + x));
  if (autoMulti.length > 40) console.error(`  … încă ${autoMulti.length - 40}`);
  process.exitCode = 1;
}
if (autoAll >= 300) { console.error(`EȘEC: prea multe legături automate (${autoAll}); limita din test_atlas.js e 300.`); process.exitCode = 1; }
