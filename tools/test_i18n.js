// Test Playwright pentru interfața în engleză (1.56.0), pe profilul Galaxy S26 Ultra.
//   node tools/test_i18n.js app/assets
const { chromium } = require("playwright");
const path = require("path"), device = require("./device.js");
(async () => {
  const dir = path.resolve(process.argv[2] || "app/assets"), url = "file://" + dir + "/index.html";
  const fail = m => { console.log("EȘEC:", m); process.exitCode = 1; };
  const b = await chromium.launch(), ctx = await b.newContext(Object.assign({}, device.check, { locale: "en-GB" }));
  const errs = [];
  // Primă pornire pe un telefon în engleză: fără progres salvat, limba vine din navigator.language.
  const p = await ctx.newPage(); p.on("pageerror", e => errs.push(String(e))); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await p.goto(url); await p.waitForFunction(() => window.DECARDS && window.DECARDS.state, null, { timeout: 90000 });
  const first = await p.evaluate(() => ({ lang: document.documentElement.lang, t: window.__t.lang }));
  console.log("prima pornire:", JSON.stringify(first));
  if (first.lang !== "en") fail("pe un telefon în engleză aplicația ar trebui să pornească în engleză");
  await p.evaluate(() => { const D = window.DECARDS; D.state.settings.setup = true; const su = document.getElementById("setup"); if (su) su.hidden = true; D.save(true); });
  // 2.4.0 (E5): pornirea în engleză (cu conținutul tradus) nu e mult mai lentă decât în română.
  const timeStart = async loc => { const c = await b.newContext(Object.assign({}, device.check, { locale: loc })), pg = await c.newPage();
    const t0 = Date.now(); await pg.goto(url); await pg.waitForFunction(() => window.DECARDS && window.DECARDS.state, null, { timeout: 90000 });
    const ms = Date.now() - t0; await c.close(); return ms; };
  const tRo = Math.min(await timeStart("ro-RO"), await timeStart("ro-RO")), tEn = Math.min(await timeStart("en-GB"), await timeStart("en-GB"));
  console.log("pornire: ro", tRo, "ms · en", tEn, "ms");
  if (tEn > tRo * 1.6 + 200) fail("pornirea în engleză e prea lentă față de română");
  // Conținutul (D3): o întrebare de examen apare în engleză, fără eticheta „RO”.
  const q = await p.evaluate(() => { const x = window.SEED.teste.dp750[0]; return { q: x.q, ro: !!x.ro167, opt: x.o[0].t }; });
  console.log("întrebare în engleză:", q.q.slice(0, 80));
  if (q.ro || /[ăâîșț]/.test(q.q.replace(/```[\s\S]*?```/g, "") + q.opt)) fail("întrebările de examen ar trebui să apară în engleză");
  // 2.6.0: scenariile, modulele lor și studiile de caz apar în engleză
  const sc = await p.evaluate(() => { const S = window.SEED, all = S.scen.scenarios, ro = all.filter(x => x.ro167).length + S.caseStudies.filter(x => x.ro167).length;
    const x = all[0], c = S.caseStudies[0], m = S.scen.modules[0];
    return { ro, text: [x.titlu, x.s, x.q, x.o[0].t, x.e, x.v ? x.v.q : "", c.titlu, c.context, (c.sarcini || [])[0] || "", m.nume].join(" | ") }; });
  console.log("scenarii și studii de caz:", sc.ro, "netraduse ·", sc.text.slice(0, 160));
  if (sc.ro || /[ăâîșț]/.test(sc.text.replace(/```[\s\S]*?```/g, ""))) fail("scenariile sau studiile de caz nu apar în engleză");
  // 2.7.0: exercițiile, laboratoarele și părțile lecțiilor apar în engleză; codul laboratoarelor rămâne neschimbat
  const lb = await p.evaluate(() => { const S = window.SEED, e = S.exercitii[0], q = S.lab.exercises[0], y = S.pylab.exercises[0], l = S.lectii[0];
    const ro = [S.exercitii, S.lab.exercises, S.pylab.exercises].reduce((n, a) => n + a.filter(x => x.ro167).length, 0);
    return { ro, sol: y.solution, sql: q.solution, text: [e.titlu, e.context, (e.sarcini || [])[0], q.titlu, q.task, q.explain, y.titlu, y.task, (y.hints || [])[0], y.teste[0].nume,
      l.exemplu.enunt, (l.greseli || [])[0], l.autoevaluare[0].q].join(" | ") }; });
  console.log("exerciții și laboratoare:", lb.ro, "netraduse ·", lb.text.slice(0, 160));
  if (lb.ro || /[ăâîșț]/.test(lb.text.replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, ""))) fail("exercițiile, laboratoarele sau părțile lecțiilor nu apar în engleză");
  if (!/def |import |=/.test(lb.sol) || !/SELECT/i.test(lb.sql)) fail("codul laboratoarelor nu trebuie tradus");
  // 2.8.0: cursurile, lecțiile lor, Atelierul și corecturile aplicate peste carduri apar în engleză
  const cr = await p.evaluate(() => { const S = window.SEED, C = S.courses145, A = window.ATELIER159, u = C.units[0], l = S.lectii.find(x => x.id === u.id);
    const fix = C.materialCorrections.find(f => f.kind === "card"), card = S.cards.find(c => c.id === fix.id);
    return { text: [C.courses[0].name, C.courses[0].intro, u.title, u.understand, l && l.titlu, l && l.explicatie, A.skills[0].title, A.exercises[0].prompt, A.cards[0].body, card && card.a, (card && card.aut && card.aut.x[1]) || ""].join(" | ") }; });
  console.log("cursuri și Atelier:", cr.text.slice(0, 160));
  if (/[ăâîșț]|Rezultat:/.test(cr.text.replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, ""))) fail("cursurile, Atelierul sau corecturile de material nu apar în engleză");
  // Pe fiecare ecran: niciun text de interfață netradus (un text egal cu o cheie românească a dicționarului) și nicio depășire orizontală.
  const report = {};
  for (const screen of ["home", "learn", "browse", "stats", "settings"]) {
    report[screen] = await p.evaluate(sc => {
      const D = window.DECARDS, dict = window.I18N_EN164; D.show(sc);
      // conținutul (nume de deck din SEED) se traduce în D2, nu e text de interfață
      const content = new Set((window.SEED.decks || []).map(d => d.name));
      const sec = document.getElementById("sc-" + sc), left = [];
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null); let n;
      while ((n = w.nextNode())) {
        const el = n.parentElement; if (!el || el.closest("[hidden]") || /^(SCRIPT|STYLE|CODE|PRE)$/.test(el.nodeName)) continue;
        const k = n.nodeValue.trim(); if (k && Object.prototype.hasOwnProperty.call(dict, k) && dict[k] !== k && !content.has(k)) left.push(k);
      }
      return { untranslated: [...new Set(left)].slice(0, 8), overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
               nav: [...document.querySelectorAll("#nav button, #nav a")].map(x => x.textContent.trim()).join(" | ") };
    }, screen);
  }
  console.log(JSON.stringify(report, null, 1));
  for (const [sc, r] of Object.entries(report)) {
    if (r.untranslated.length) fail(sc + ": texte de interfață netraduse: " + r.untranslated.join(" · "));
    if (r.overflow) fail(sc + ": depășire orizontală la 412 px în engleză");
  }
  if (!/Today/.test(report.home.nav)) fail("bara de navigare nu e în engleză: " + report.home.nav);
  // Schimbarea limbii din Setări: română după repornire, iar progresul rămâne.
  await p.evaluate(() => { const D = window.DECARDS; D.state.learn.xp = 77; D.save(true); D.show("settings"); });
  await Promise.all([p.waitForNavigation(), p.selectOption("#set-lang", "ro")]);
  await p.waitForFunction(() => window.DECARDS && window.DECARDS.state, null, { timeout: 90000 });
  const back = await p.evaluate(() => ({ lang: document.documentElement.lang, xp: window.DECARDS.state.learn.xp, nav: document.querySelector("#tab-home").textContent.trim() }));
  console.log("după schimbare:", JSON.stringify(back));
  if (back.lang !== "ro" || back.xp !== 77) fail("schimbarea limbii nu a trecut în română sau a pierdut progresul");
  console.log("erori:", errs.length ? errs : "niciuna");
  if (errs.length) process.exitCode = 1;
  await b.close();
})();
