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
  (S.lectii || []).forEach(function (x) {
    var t = LS[x.id]; if (!t) { x.ro167 = true; return; }
    Object.keys(t).forEach(function (k) { x[k] = t[k]; });
  });
})();
