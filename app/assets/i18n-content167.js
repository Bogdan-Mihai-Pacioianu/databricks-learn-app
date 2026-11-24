// Conținutul în engleză (D2–D5): când limba aplicației e engleza, textele traduse din
// window.I18N_EN_CONTENT167 (i18n-en-content167.js, încărcat doar în engleză) înlocuiesc textele românești din SEED.
// Ce nu e încă tradus rămâne în română și primește marcajul ro167 (aplicația arată eticheta „RO”).
(function () {
  var S = window.SEED, C = window.I18N_EN_CONTENT167, T = window.__t;
  if (!S || !T || T.lang !== "en") return;
  C = C || {};
  var Q = C.questions || {}, TM = C.terms || {}, K = C.cards || {}, LS = C.lessons || {};
  var suffix = new RegExp("-(" + Object.keys(S.teste || {}).join("|") + ")$");
  function question(x) {
    if (!x || !x.id) return;
    var t = Q[String(x.id).replace(suffix, "")];
    if (!t || !t.o || (x.o || []).length !== t.o.length) { x.ro167 = true; return; }
    x.q = t.q; if (t.e) x.e = t.e;
    x.o.forEach(function (o, i) { o.t = t.o[i].t; if (t.o[i].w) o.w = t.o[i].w; });
  }
  Object.keys(S.teste || {}).forEach(function (k) { S.teste[k].forEach(question); });
  (S.questions || []).forEach(question);
  (S.terms || []).forEach(function (x) {
    var t = TM[x.id]; if (!t) { x.ro167 = true; return; }
    x.d = t.d; if (t.detail) x.detail = t.detail; if (t.example) x.example = t.example;
    if (t.cq && x.check) { x.check = { q: t.cq, a: t.ca }; }
  });
  (S.cards || []).forEach(function (x) { var t = K[x.id]; if (!t) { x.ro167 = true; return; } x.q = t.q; x.a = t.a; });
  // 2.6.0: scenariile, modulele lor și studiile de caz
  var SC = C.scen || {}, SM = C.scenmods || {}, CS = C.cases || {};
  function part(x, t) {
    if (t.s) x.s = t.s; if (t.q) x.q = t.q; if (t.e) x.e = t.e;
    (x.o || []).forEach(function (o, i) { var u = (t.o || [])[i]; if (!u) return; o.t = u.t; if (u.w) o.w = u.w; });
  }
  ((S.scen && S.scen.scenarios) || []).forEach(function (x) {
    var t = SC[x.id]; if (!t || (x.o || []).length !== (t.o || []).length) { x.ro167 = true; return; }
    x.titlu = t.titlu; part(x, t); if (t.v && x.v) part(x.v, t.v);
  });
  ((S.scen && S.scen.modules) || []).forEach(function (m) { var t = SM[m.id]; if (!t) return; Object.keys(t).forEach(function (k) { m[k] = t[k]; }); });
  (S.caseStudies || []).forEach(function (x) {
    var t = CS[x.id]; if (!t) { x.ro167 = true; return; }
    Object.keys(t).forEach(function (k) { x[k] = t[k]; });
  });
  // 2.7.0: exercițiile, laboratoarele (doar textul, nu codul) și câmpurile-obiect din lecții
  var EX = C.exercises || {}, SL = C.sqllab || {}, PL = C.pylab || {}, LO = C.lessonobj || {};
  function copy(x, t) { Object.keys(t).forEach(function (k) { if (typeof t[k] === "string" || Array.isArray(t[k]) && typeof t[k][0] === "string") x[k] = t[k]; }); }
  function byIndex(a, b, k) { (a || []).forEach(function (x, i) { if (b && b[i] && b[i][k]) x[k] = b[i][k]; }); }
  (S.exercitii || []).forEach(function (x) { var t = EX[x.id]; if (!t) { x.ro167 = true; return; } copy(x, t); });
  if (S.lab) {
    if (S.lab.dataset && SL.dataset) copy(S.lab.dataset, SL.dataset);
    (S.lab.exercises || []).forEach(function (x) { var t = SL[x.id]; if (!t) { x.ro167 = true; return; } copy(x, t); });
  }
  ((S.pylab && S.pylab.exercises) || []).forEach(function (x) {
    var t = PL[x.id]; if (!t) { x.ro167 = true; return; }
    copy(x, t); byIndex(x.teste, t.teste, "nume"); byIndex(x.diagnostic, t.diagnostic, "mesaj");
    if (x.decizie && t.decizie) { copy(x.decizie, t.decizie); byIndex(x.decizie.optiuni, t.decizie.optiuni, "t"); }
    if (x.variatie && t.variatie) { copy(x.variatie, t.variatie); byIndex(x.variatie.teste, t.variatie.teste, "nume"); }
  });
  (S.lectii || []).forEach(function (x) {
    var t = LO[x.id]; if (!t) return;
    if (x.exemplu && t.exemplu) copy(x.exemplu, t.exemplu);
    if (t.greseli) x.greseli = t.greseli;
    if (x.autoevaluare && t.autoevaluare) x.autoevaluare.forEach(function (a, i) { var u = t.autoevaluare[i]; if (u) { a.q = u.q; a.a = u.a; } });
    if (x.supplement140 && t.supplement140) x.supplement140.text = t.supplement140.text;
  });
  // 2.8.0: cursurile (courses145-data.js) și Atelierul (atelier159.js) se încarcă după acest fișier. Traducerea se
  // aplică exact când își atribuie datele, înainte ca courses145-data.js să creeze lecțiile și să aplice corecturile
  // de material peste carduri și termeni (altfel cele 56 de corecturi ar rescrie textul englez cu cel românesc).
  function onAssign(obj, key, fn) {
    Object.defineProperty(obj, key, { configurable: true, enumerable: true, get: function () { return undefined; },
      set: function (v) { try { fn(v); } catch (e) { if (window.console) console.error(e); }
        Object.defineProperty(obj, key, { value: v, writable: true, configurable: true, enumerable: true }); } });
  }
  var CO = C.course || {}, CU = C.courseunit || {}, CF = C.coursefix || {}, AT = C.atelier || {};
  onAssign(S, "courses145", function (D) {
    (D.courses || []).forEach(function (c) { var t = CO[c.id]; if (!t) return; copy(c, t);
      (c.levels || []).forEach(function (l, i) { if (t.levels && t.levels[i]) copy(l, t.levels[i]); });
      if (c.project && t.project) { copy(c.project, t.project);
        (c.project.milestones || []).forEach(function (m, i) { var u = (t.project.milestones || [])[i]; if (u) copy(m, u); }); } });
    (D.units || []).forEach(function (x) { var t = CU[x.id]; if (!t) return; copy(x, t);
      if (x.workedExample && t.we) copy(x.workedExample, t.we);
      (x.practice || []).forEach(function (p, i) { var u = (t.practice || [])[i]; if (u) copy(p, u); }); });
    (D.materialCorrections || []).forEach(function (f) { var t = CF[f.kind + ":" + f.id]; if (!t) return; copy(f, t);
      if (f.practice) { if (t.pp) f.practice.prompt = t.pp; if (t.ps) f.practice.solution = t.ps; if (t.pe) f.practice.expected = t.pe; } });
  });
  onAssign(window, "ATELIER159", function (A) {
    (A.skills || []).forEach(function (k) { var t = AT["skill:" + k.id]; if (t) copy(k, t); });
    (A.exercises || []).forEach(function (e) { var t = AT["ex:" + e.id], p = e.payload || {}; if (!t) return; copy(e, t);
      ["options", "hypotheses", "tests"].forEach(function (k) { (p[k] || []).forEach(function (o, i) { var u = (t[k] || [])[i]; if (!u) return; o.t = u.t; if (u.why) o.why = u.why; }); });
      if (t.steps && p.steps && t.steps.length === p.steps.length) p.steps = t.steps.slice(); });
    (A.cards || []).forEach(function (c) { var t = AT["card:" + c.id]; if (t) copy(c, t); });
    if (AT.tags && A.tags) Object.keys(AT.tags).forEach(function (k) { if (A.tags[k]) A.tags[k] = AT.tags[k]; });
  });
  (S.lectii || []).forEach(function (x) {
    var t = LS[x.id]; if (!t) { x.ro167 = true; return; }
    Object.keys(t).forEach(function (k) { x[k] = t[k]; });
  });
})();
