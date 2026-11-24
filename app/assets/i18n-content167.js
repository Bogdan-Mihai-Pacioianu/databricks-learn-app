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
  (S.lectii || []).forEach(function (x) {
    var t = LS[x.id]; if (!t) { x.ro167 = true; return; }
    Object.keys(t).forEach(function (k) { x[k] = t[k]; });
  });
})();
