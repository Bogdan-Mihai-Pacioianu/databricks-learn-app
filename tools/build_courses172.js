// Cursul „Databricks în practică” (2.10.0): validează content/courses172.json și generează app/assets/courses172.js.
//   node tools/build_courses172.js [content/courses172.json] [app/assets]
// Fișierul generat se încarcă după courses145-data.js și adaugă cursul și lecțiile lui în SEED.courses145,
// cu aceleași câmpuri ca unitățile existente, plus structura module → capitole, pașii ghidați (steps),
// tutorialul de laborator (lab) și exersarea care alternează grile și exerciții de cod (drills).
// Orice abatere de la contract oprește construirea (ieșire 1).
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const SRC = process.argv[2] || path.join(ROOT, "content", "courses172.json");
const OUT = process.argv[3] || path.join(ROOT, "app", "assets");
const LEVELS = ["junior", "mid", "senior"];
// câmpurile-text care pot fi scrise ca listă de rânduri în sursă
const JOIN = new Set(["intro", "objective", "understand", "detail", "context", "code", "expected", "explanation", "text", "verify"]);
const errors = [];
const fail = (where, msg) => errors.push(where + ": " + msg);

function joinLines(v, key) {
  if (Array.isArray(v)) {
    if (JOIN.has(key) && v.every(x => typeof x === "string")) return v.join("\n");
    return v.map(x => joinLines(x, null));
  }
  if (v && typeof v === "object") { const o = {}; Object.keys(v).forEach(k => { o[k] = joinLines(v[k], k); }); return o; }
  return v;
}
const text = v => typeof v === "string" && v.trim().length > 0;
const https = rows => Array.isArray(rows) && rows.length > 0 && rows.every(r => Array.isArray(r) && text(r[0]) && /^https:\/\//.test(r[1]));
const sedilla = /[şţŞŢ]/;

function checkMcq(where, x, stats) {
  if (!text(x.q)) fail(where, "întrebare goală");
  if (!Array.isArray(x.o) || x.o.length < 3 || !x.o.every(text)) fail(where, "cel puțin 3 variante nevide");
  else {
    if (new Set(x.o).size !== x.o.length) fail(where, "variante duplicate");
    if (!Number.isInteger(x.correct) || x.correct < 0 || x.correct >= x.o.length) fail(where, "indicele variantei corecte e în afara listei");
    if (!Array.isArray(x.e) || x.e.length !== x.o.length || !x.e.every(text)) fail(where, "fiecare variantă are nevoie de explicație");
    const len = x.o.map(o => o.length), max = Math.max(...len), min = Math.min(...len);
    stats.mcq++;
    if (len[x.correct] === max && len.filter(l => l === max).length === 1) stats.longest++;
    if (len[x.correct] === min && len.filter(l => l === min).length === 1) stats.shortest++;
  }
}
function checkCode(where, x) {
  if (!text(x.prompt) || !text(x.code) || !text(x.explanation)) fail(where, "prompt, cod și explicație obligatorii");
  if (!["sql", "python", "yaml", "json", "text"].includes(x.language)) fail(where, "limbaj necunoscut: " + x.language);
  const marks = (x.code.match(/\[\[(\d+)\]\]/g) || []).map(m => +m.slice(2, -2));
  if (!Array.isArray(x.blanks) || !x.blanks.length) { fail(where, "fără spații de completat"); return; }
  if (marks.length !== x.blanks.length || marks.some((n, i) => n !== i + 1)) fail(where, "marcajele [[1]]…[[n]] trebuie să corespundă, în ordine, listei blanks");
  x.blanks.forEach((b, i) => { if (!Array.isArray(b.answers) || !b.answers.length || !b.answers.every(text)) fail(where + " spațiul " + (i + 1), "răspunsuri acceptate lipsă"); });
}

const raw = JSON.parse(fs.readFileSync(SRC, "utf8"));
const pack = joinLines(raw, null);
const c = pack.course, stats = { mcq: 0, longest: 0, shortest: 0 };
if (!c || !text(c.id) || !text(c.name) || !text(c.intro)) fail("course", "id, nume și introducere obligatorii");
if (!https(c.sources)) fail("course", "surse HTTPS obligatorii");
if (!c.project || !text(c.project.title) || !Array.isArray(c.project.milestones) || !c.project.milestones.length) fail("course", "proiect cu etape obligatoriu");
const units = {}, ids = new Set(), placed = {};
(pack.units || []).forEach(u => {
  if (units[u.id]) fail(u.id, "unitate duplicată");
  units[u.id] = u;
});
const moduleIds = new Set(), chapterIds = new Set();
(c.modules || []).forEach(m => {
  if (moduleIds.has(m.id)) fail(m.id, "modul duplicat");
  moduleIds.add(m.id);
  if (!text(m.title) || !text(m.goal) || !Array.isArray(m.chapters) || !m.chapters.length) fail(m.id, "modulul are titlu, scop și cel puțin un capitol");
  (m.chapters || []).forEach(ch => {
    if (chapterIds.has(ch.id)) fail(ch.id, "capitol duplicat");
    chapterIds.add(ch.id);
    if (!text(ch.title) || !Array.isArray(ch.unitIds) || !ch.unitIds.length) fail(ch.id, "capitolul are titlu și cel puțin o lecție");
    (ch.unitIds || []).forEach(id => {
      if (!units[id]) fail(ch.id, "lecție inexistentă: " + id);
      else if (placed[id]) fail(ch.id, "lecția " + id + " apare în două capitole");
      else placed[id] = { module: m.id, chapter: ch.id };
    });
  });
});
if (!moduleIds.size) fail("course", "cel puțin un modul");
Object.keys(units).forEach(id => {
  const u = units[id], w = id;
  if (!placed[id]) fail(w, "lecția nu e în niciun capitol");
  if (!LEVELS.includes(u.level)) fail(w, "nivel necunoscut: " + u.level);
  ["title", "objective", "understand", "detail"].forEach(k => { if (!text(u[k])) fail(w, k + " gol"); });
  const ex = u.workedExample;
  if (!ex || !text(ex.context) || !text(ex.code) || !text(ex.expected) || !text(ex.explanation)) fail(w, "exemplul lucrat are context, cod, rezultat așteptat și explicație");
  if (!https(u.sources)) fail(w, "surse HTTPS obligatorii");
  if (!Array.isArray(u.steps) || u.steps.length < 3) fail(w, "modul ghidat: cel puțin 3 pași");
  (u.steps || []).forEach((s, i) => {
    if (!text(s.title) || !text(s.text)) fail(w + " pasul " + (i + 1), "titlu și text obligatorii");
    if (!s.check) fail(w + " pasul " + (i + 1), "fiecare pas are o întrebare de verificare");
    else checkMcq(w + " pasul " + (i + 1), s.check, stats);
  });
  if (!u.lab || !Array.isArray(u.lab.steps) || u.lab.steps.length < 3 || !text(u.lab.verify)) fail(w, "tutorialul de laborator: cel puțin 3 pași și verificarea finală");
  ((u.lab && u.lab.steps) || []).forEach((s, i) => { if (!text(s.text)) fail(w + " laborator " + (i + 1), "text gol"); if (s.code !== undefined && !text(s.language)) fail(w + " laborator " + (i + 1), "codul are nevoie de limbaj"); });
  // exersarea: grile și exerciții de cod, alternativ, începând cu o grilă
  const d = u.drills || [];
  if (d.length < 4) fail(w, "exersare: cel puțin 4 itemi");
  d.forEach((x, i) => {
    const where = w + " " + (x.id || "item " + (i + 1));
    if (!text(x.id)) fail(where, "id lipsă");
    else if (ids.has(x.id)) fail(where, "id duplicat");
    else ids.add(x.id);
    if (x.type !== (i % 2 === 0 ? "mcq" : "code")) fail(where, "itemii alternează: grilă, cod, grilă, cod…");
    if (x.type === "mcq") checkMcq(where, x, stats); else if (x.type === "code") checkCode(where, x);
  });
  if (sedilla.test(JSON.stringify(u))) fail(w, "diacritice cu sedilă (ş ţ)");
});
if (sedilla.test(JSON.stringify(c))) fail("course", "diacritice cu sedilă (ş ţ)");
// lungimea variantelor: răspunsul corect nu trebuie să se ghicească după lungime
const share = stats.mcq ? stats.longest / stats.mcq : 0, shortShare = stats.mcq ? stats.shortest / stats.mcq : 0;
if (share > 0.35) fail("grile", "varianta corectă e cea mai lungă în " + Math.round(share * 100) + "% din cazuri (prag 35%)");
if (shortShare > 0.35) fail("grile", "varianta corectă e cea mai scurtă în " + Math.round(shortShare * 100) + "% din cazuri (prag 35%)");

if (errors.length) { console.error("EȘEC build_courses172:\n- " + errors.join("\n- ")); process.exit(1); }

// cursul în contractul courses145 (levels pentru cuprins, progres și numărători) plus modulele
const levels = LEVELS.map(l => ({ id: l, goal: "", unitIds: [] }));
c.modules.forEach(m => m.chapters.forEach(ch => ch.unitIds.forEach(id => levels[LEVELS.indexOf(units[id].level)].unitIds.push(id))));
const course = Object.assign({}, c, { levels: levels.filter(l => l.unitIds.length), course172: true, reviewedOn: pack.reviewedOn });
const outUnits = [];
c.modules.forEach(m => m.chapters.forEach(ch => ch.unitIds.forEach(id => {
  const u = units[id];
  outUnits.push(Object.assign({}, u, { courseId: c.id, module: m.id, chapter: ch.id, practice: [], reviewedOn: u.reviewedOn || pack.reviewedOn, course172: true }));
})));
const data = { version: pack.version, course, units: outUnits };
const apply = `(function (S) {
  var pack = S.courses172, data = S.courses145;
  if (!pack || !data || data.courses.some(function (c) { return c.id === pack.course.id; })) return;
  data.courses.push(pack.course);
  var lessonById = {};
  (S.lectii || []).forEach(function (l) { lessonById[l.id] = l; });
  pack.units.forEach(function (u) {
    data.units.push(u);
    if (lessonById[u.id]) return;
    var l = { id: u.id, modul: "course145-" + u.courseId, deck: "dbra", careerDeck: "dbra", examen: null, titlu: u.title, obiectiv: u.objective,
      explicatie: u.understand, exemplu: { enunt: u.workedExample.context, rezolvare: u.workedExample.explanation }, courseDetail145: u.detail,
      courseExample145: u.workedExample, autoevaluare: [], sources: u.sources, course145: true };
    S.lectii.push(l); lessonById[u.id] = l;
  });
  // lecțiile intră și în căutarea comună, când sosește graful (seed-lazy162.js)
  function graph172(S) {
    var graph = S.knowledgeGraph; if (!graph) return;
    var seen = {}; graph.nodes.forEach(function (n) { seen[n.key] = n; });
    pack.units.forEach(function (u) {
      var key = "lesson:" + u.id; if (seen[key]) return;
      graph.nodes.push({ key: key, kind: "lesson", id: u.id, title: u.title, domains: ["dbra"], certs: [], aliases: [], levels: [u.level], snippet: u.objective, active: true, searchable: true });
      graph.adjacency[key] = [];
    });
  }
  graph172(S); (window.__seedLazyHooks162 = window.__seedLazyHooks162 || []).push(graph172);
})(window.SEED);
`;
const js = "// Generat de tools/build_courses172.js din content/courses172.json. Nu edita manual.\n" +
  "window.SEED.courses172 = " + JSON.stringify(data) + ";\n" + apply;
fs.writeFileSync(path.join(OUT, "courses172.js"), js);
const drills = outUnits.reduce((n, u) => n + u.drills.length, 0), steps = outUnits.reduce((n, u) => n + u.steps.length, 0);
console.log(`courses172.js: ${c.modules.length} module, ${chapterIds.size} capitole, ${outUnits.length} lecții, ${steps} pași ghidați, ${drills} itemi de exersare.`);
console.log(`Grile (${stats.mcq}): corecta e cea mai lungă în ${Math.round(share * 100)}%, cea mai scurtă în ${Math.round(shortShare * 100)}%.`);
