// Conținutul în engleză (D2–D5): export pe loturi, validare și construirea fișierului încărcat doar în engleză.
//   node tools/i18n_content.js export <tip> <dir> [mărime]   → <dir>/<tip>_in_<n>.json (doar ce nu e tradus încă)
//   node tools/i18n_content.js check <tip> <in.json> <out.json> → validează un lot tradus
//   node tools/i18n_content.js build app/assets               → app/assets/i18n-en-content167.js + raport de acoperire
// Tipuri: questions (băncile de examen + SEED.questions), terms, cards, lessons; din 2.6.0 și scen, scenmods, cases; din 2.7.0 și exercises, sqllab, pylab, lessonobj; din 2.8.0 și course, courseunit, coursefix, atelier.
// Traducerile stau în content/i18n/en-content/<tip>.json, ca { id: { câmp: text } }; la întrebări, id-ul canonic
// (fără sufixul examenului) acoperă toate copiile aceleiași întrebări.
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), DIR = path.join(ROOT, "app", "assets"), SRC = path.join(ROOT, "content", "i18n", "en-content");
global.window = {};
for (const f of ["cards.js", "seed-lazy162.js", "balance161.js", "enrich157.js", "fixes164.js"]) (0, eval)(fs.readFileSync(path.join(DIR, f), "utf8"));
const S = window.SEED;
const suffix = new RegExp("-(" + Object.keys(S.teste || {}).join("|") + ")$");
const canon = id => String(id).replace(suffix, "");

const CASE_FIELDS = ["titlu", "context", "mediu", "presupuneri", "date", "sarcini", "rezultat", "criterii", "indicii", "solutie", "verificat"];
const TYPES = ["questions", "terms", "cards", "lessons", "scen", "scenmods", "cases", "exercises", "sqllab", "pylab", "lessonobj",
  "course", "courseunit", "coursefix", "atelier"];
// datele cursurilor și ale Atelierului, citite ca JSON (fără să ruleze codul care le aplică peste SEED)
const jsonAfter = (file, marker) => { const t = fs.readFileSync(path.join(DIR, file), "utf8"), i = t.indexOf(marker) + marker.length;
  return JSON.parse(t.slice(i, t.indexOf("\n", i)).trim().replace(/;$/, "")); };
const courseData = () => jsonAfter("courses145-data.js", "window.SEED.courses145 =");
const atelierData = () => jsonAfter("atelier159.js", "window.ATELIER159 =");
// câmpurile-text (șiruri nevide sau liste de șiruri) ale unui obiect, în ordinea dată
function pickFields(o, fields) { const y = {}; fields.forEach(k => { const v = o[k];
  if (typeof v === "string" && v) y[k] = v; else if (Array.isArray(v) && v.length && v.every(z => typeof z === "string")) y[k] = v.slice(); }); return y; }
function sources(type) {
  const out = {};
  if (type === "questions") {
    const add = q => { const k = canon(q.id); if (out[k] || !q.q) return;
      out[k] = { q: q.q, o: (q.o || []).map(o => (o.w ? { t: o.t, w: o.w } : { t: o.t })) }; if (q.e) out[k].e = q.e; };
    Object.values(S.teste || {}).forEach(b => b.forEach(add)); (S.questions || []).forEach(add);
  } else if (type === "terms") {
    S.terms.forEach(t => { const x = { d: t.d }; if (t.detail) x.detail = t.detail; if (t.example) x.example = t.example;
      if (t.check && t.check.q) { x.cq = t.check.q; x.ca = t.check.a || ""; } out[t.id] = x; });
  } else if (type === "cards") {
    S.cards.forEach(c => { out[c.id] = { q: c.q, a: c.a }; });
  } else if (type === "lessons") {
    (S.lectii || []).forEach(l => { const x = {}; ["titlu", "obiectiv", "explicatie", "exemplu", "rezumat", "capcana"].forEach(k => { if (typeof l[k] === "string" && l[k]) x[k] = l[k]; }); out[l.id] = x; });
  } else if (type === "scen") {
    // 2.6.0: scenariile (enunț, întrebare, variante cu explicația greșelii, explicație, varianta „ce-ar fi dacă”)
    const opts = o => (o || []).map(x => (typeof x.w === "string" && x.w ? { t: x.t, w: x.w } : { t: x.t }));
    const part = x => { const y = {}; ["s", "q"].forEach(k => { if (typeof x[k] === "string" && x[k]) y[k] = x[k]; }); y.o = opts(x.o); if (typeof x.e === "string" && x.e) y.e = x.e; return y; };
    ((S.scen && S.scen.scenarios) || []).forEach(x => { const y = Object.assign({ titlu: x.titlu }, part(x)); if (x.v && x.v.q) y.v = part(x.v); out[x.id] = y; });
  } else if (type === "scenmods") {
    ((S.scen && S.scen.modules) || []).forEach(m => { const y = {}; ["nume", "scurt", "final"].forEach(k => { if (typeof m[k] === "string" && m[k]) y[k] = m[k]; }); out[m.id] = y; });
  } else if (type === "cases") {
    (S.caseStudies || []).forEach(c => { const y = {};
      Object.assign(y, pickFields(c, CASE_FIELDS)); out[c.id] = y; });
  } else if (type === "exercises") {
    // 2.7.0: exercițiile (aceleași câmpuri ca studiile de caz)
    (S.exercitii || []).forEach(c => { out[c.id] = pickFields(c, CASE_FIELDS); });
  } else if (type === "sqllab") {
    // 2.7.0: laboratoarele SQL — doar textul; solution, distractors și SQL-ul setului de date rămân neschimbate
    const L = S.lab || {};
    if (L.dataset) out["dataset"] = pickFields(L.dataset, ["desc", "note"]);
    (L.exercises || []).forEach(x => { out[x.id] = pickFields(x, ["titlu", "task", "explain"]); });
  } else if (type === "pylab") {
    // 2.7.0: laboratoarele Python — doar textul; starter, solution, date și expresiile testelor rămân neschimbate
    ((S.pylab && S.pylab.exercises) || []).forEach(x => {
      const y = pickFields(x, ["titlu", "concepte", "task", "hints", "explain"]);
      if (x.teste && x.teste.length) y.teste = x.teste.map(t => ({ nume: t.nume }));
      if (x.decizie) { y.decizie = pickFields(x.decizie, ["intrebare", "explicatie"]); y.decizie.optiuni = (x.decizie.optiuni || []).map(o => ({ t: o.t })); }
      if (x.variatie) { y.variatie = pickFields(x.variatie, ["enunt", "hints", "explain"]); if (x.variatie.teste && x.variatie.teste.length) y.variatie.teste = x.variatie.teste.map(t => ({ nume: t.nume })); }
      if (x.diagnostic && x.diagnostic.length) y.diagnostic = x.diagnostic.map(d => ({ mesaj: d.mesaj }));
      out[x.id] = y;
    });
  } else if (type === "lessonobj") {
    // 2.7.0: câmpurile-obiect din lecții: exemplul rezolvat, greșelile, autoevaluarea, textul suplimentului
    (S.lectii || []).forEach(l => { const y = {};
      if (l.exemplu) { const e = pickFields(l.exemplu, ["enunt", "rezolvare"]); if (Object.keys(e).length) y.exemplu = e; }
      if (Array.isArray(l.greseli) && l.greseli.length && l.greseli.every(v => typeof v === "string")) y.greseli = l.greseli.slice();
      if (Array.isArray(l.autoevaluare) && l.autoevaluare.length) y.autoevaluare = l.autoevaluare.map(a => ({ q: a.q, a: a.a }));
      if (l.supplement140 && typeof l.supplement140.text === "string" && l.supplement140.text) y.supplement140 = { text: l.supplement140.text };
      if (Object.keys(y).length) out[l.id] = y; });
  } else if (type === "course" || type === "courseunit" || type === "coursefix") {
    // 2.8.0: unitățile de curs (courses145-data.js): cursurile, unitățile și corecturile de material
    const C = courseData();
    if (type === "course") C.courses.forEach(c => { const y = pickFields(c, ["name", "intro"]);
      y.levels = (c.levels || []).map(l => pickFields(l, ["goal"]));
      if (c.project) { y.project = pickFields(c.project, ["title", "context", "guide"]);
        y.project.milestones = (c.project.milestones || []).map(m => pickFields(m, ["deliverable", "acceptance", "failureCases", "environment"])); }
      out[c.id] = y; });
    else if (type === "courseunit") C.units.forEach(u => { const y = pickFields(u, ["title", "objective", "understand", "detail", "projectStep"]);
      if (u.workedExample) y.we = pickFields(u.workedExample, ["context", "explanation"]);
      y.practice = (u.practice || []).map(p => pickFields(p, ["prompt", "hints", "explanation", "checks", "environment"]));
      out[u.id] = y; });
    else C.materialCorrections.forEach(f => { const y = pickFields(f, ["definition", "detail", "example"]);
      if (f.practice) { if (f.practice.prompt) y.pp = f.practice.prompt; if (f.practice.solution) y.ps = f.practice.solution; if (f.practice.expected) y.pe = f.practice.expected; }
      out[f.kind + ":" + f.id] = y; });
  } else if (type === "atelier") {
    // 2.8.0: Atelierul (atelier159.js): abilități, exerciții (doar textul; șabloanele și codul rămân), fișe, etichete
    const A = atelierData(), ow = o => (o.why ? { t: o.t, why: o.why } : { t: o.t });
    A.skills.forEach(k => { out["skill:" + k.id] = pickFields(k, ["title", "summary"]); });
    A.exercises.forEach(e => { const y = pickFields(e, ["prompt", "hint", "explanation", "impact"]), p = e.payload || {};
      if (e.type === "tradeoff" && p.options) y.options = p.options.map(ow);
      if (e.type === "diagnose") { if (p.hypotheses) y.hypotheses = p.hypotheses.map(ow); if (p.tests) y.tests = p.tests.map(ow); }
      if (e.type === "order" && p.steps) y.steps = p.steps.slice();
      out["ex:" + e.id] = y; });
    A.cards.forEach(c => { out["card:" + c.id] = pickFields(c, ["title", "body"]); });
    out.tags = Object.assign({}, A.tags);
  } else throw new Error("tip necunoscut: " + type);
  return out;
}
const done = type => { const p = path.join(SRC, type + ".json"); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : {}; };
const texts = x => { const a = []; (function walk(v) { if (typeof v === "string") a.push(v); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === "object") Object.values(v).forEach(walk); })(x); return a; };

function check(src, out) {
  const err = [];
  Object.keys(out).forEach(k => { if (!src[k]) err.push("id în plus: " + k); });
  Object.keys(src).forEach(k => {
    const a = src[k], b = out[k];
    if (!b) { err.push("lipsește: " + k); return; }
    const shape = v => JSON.stringify(v, (key, val) => (typeof val === "string" ? "" : val));
    if (shape(a) !== shape(b)) { err.push(k + ": alte câmpuri sau alt număr de variante decât sursa"); return; }
    const ta = texts(a), tb = texts(b);
    ta.forEach((s, i) => {
      const t = tb[i] || "";
      if (!t.trim()) { err.push(k + ": text gol"); return; }
      // blocurile de cod se copiază identic (pot avea comentarii în română), deci nu intră în verificarea diacriticelor
      if (/[ăâîșțşţĂÂÎȘȚ]/.test(t.replace(/```[\s\S]*?```/g, ""))) err.push(k + ": diacritice românești: " + t.slice(0, 50));
      if ((s.match(/`/g) || []).length !== (t.match(/`/g) || []).length) err.push(k + ": cod `inline` diferit: " + t.slice(0, 50));
      const blocks = x => (x.match(/```[\s\S]*?```/g) || []).join("\n");
      if (blocks(s) !== blocks(t)) err.push(k + ": blocurile de cod trebuie copiate identic");
      if (s.length > 40) { const r = t.length / s.length; if (r < 0.55 || r > 1.7) err.push(k + ": lungime suspectă (" + r.toFixed(2) + ")"); }
    });
  });
  return err;
}

const [mode, a1, a2, a3] = process.argv.slice(2);
if (mode === "export") {
  const src = sources(a1), have = done(a1), size = Number(a3) || 100;
  const ids = Object.keys(src).filter(k => !have[k]);
  fs.mkdirSync(a2, { recursive: true });
  let n = 0;
  for (let i = 0; i < ids.length; i += size) {
    n++; const o = {}; ids.slice(i, i + size).forEach(k => { o[k] = src[k]; });
    fs.writeFileSync(path.join(a2, a1 + "_in_" + n + ".json"), JSON.stringify(o, null, 1));
  }
  console.log(a1 + ": " + ids.length + " de tradus în " + n + " loturi (" + Object.keys(have).length + " deja traduse)");
} else if (mode === "check") {
  const src = JSON.parse(fs.readFileSync(a2, "utf8")), out = JSON.parse(fs.readFileSync(a3, "utf8"));
  const err = check(src, out);
  console.log(err.slice(0, 40).join("\n") || "fără erori");
  console.log("traduse: " + Object.keys(src).filter(k => out[k]).length + " din " + Object.keys(src).length);
  process.exitCode = err.length ? 1 : 0;
} else if (mode === "merge") {
  // node tools/i18n_content.js merge <tip> <in.json> <out.json>: adaugă în content/i18n/en-content/<tip>.json doar itemii valizi
  const src = JSON.parse(fs.readFileSync(a2, "utf8")), out = JSON.parse(fs.readFileSync(a3, "utf8")), have = done(a1);
  let n = 0, bad = 0;
  Object.keys(src).forEach(k => { if (!out[k]) return; if (check({ [k]: src[k] }, { [k]: out[k] }).length) { bad++; return; } have[k] = out[k]; n++; });
  fs.mkdirSync(SRC, { recursive: true });
  const sorted = {}; Object.keys(have).sort().forEach(k => { sorted[k] = have[k]; });
  fs.writeFileSync(path.join(SRC, a1 + ".json"), JSON.stringify(sorted, null, 1) + "\n");
  console.log(a1 + ": +" + n + " (respinse " + bad + ") · total " + Object.keys(sorted).length);
} else if (mode === "build") {
  const all = {}, cov = [];
  for (const type of TYPES) {
    const src = sources(type), have = done(type), ok = {};
    Object.keys(have).forEach(k => { if (src[k] && !check({ [k]: src[k] }, { [k]: have[k] }).length) ok[k] = have[k]; });
    all[type] = ok;
    cov.push(type + " " + Object.keys(ok).length + "/" + Object.keys(src).length);
  }
  const js = "// Generat de tools/i18n_content.js — conținutul în engleză, încărcat doar când limba aplicației e engleza.\nwindow.I18N_EN_CONTENT167 = " + JSON.stringify(all) + ";\n";
  fs.writeFileSync(path.join(a1 || DIR, "i18n-en-content167.js"), js);
  console.log("i18n-en-content167.js: " + (js.length / 1048576).toFixed(2) + " MB · " + cov.join(" · "));
} else {
  console.log("folosire: export|check|build — vezi antetul fișierului");
  process.exitCode = 2;
}
