// Test Playwright pentru planul zilei și examenul țintă (A3), pe profilul Galaxy S26 Ultra.
//   node tools/test_today.js app/assets
const { chromium } = require("playwright");
const path = require("path"), device = require("./device.js");
(async () => {
  const dir = path.resolve(process.argv[2] || "app/assets"), url = "file://" + dir + "/index.html";
  const fail = m => { console.log("EȘEC:", m); process.exitCode = 1; };
  const b = await chromium.launch(), ctx = await b.newContext(device.check);
  const errs = [], p = await ctx.newPage();
  p.on("pageerror", e => errs.push(String(e))); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await p.goto(url); await p.waitForFunction(() => window.DECARDS && window.DECARDS.state, null, { timeout: 90000 });

  // 1. Configurarea are 4 pași; prima dată pornește doar cu domeniile principale; ultimul pas e „Ce vrei?”.
  const setup = await p.evaluate(() => {
    const step = document.getElementById("su-step").textContent;
    const on = document.getElementById("su-counter156") ? document.getElementById("su-counter156").textContent : "";
    for (let i = 0; i < 3; i++) document.getElementById("su-next").click();
    const kinds = document.querySelectorAll("[data-su-kind]").length;
    document.querySelector('[data-su-kind="exam"]').click();
    const sel = document.getElementById("su-exam166"); sel.value = "dp750"; sel.onchange.call(sel);
    const d = new Date(Date.now() + 30 * 86400000), iso = d.toISOString().slice(0, 10);
    const di = document.getElementById("su-date166"); di.value = iso; di.onchange.call(di);
    const ms = document.getElementById("su-minutes166"); ms.value = "15"; ms.onchange.call(ms);
    document.getElementById("su-next").click();
    return { step, on, kinds, target: window.DECARDS.state.settings.target166, hidden: document.getElementById("setup").hidden };
  });
  console.log("configurare:", JSON.stringify(setup));
  if (!/4/.test(setup.step)) fail("configurarea ar trebui să aibă 4 pași");
  if (setup.kinds !== 2) fail("pasul „Ce vrei?” lipsește");
  if (!setup.target || setup.target.exam !== "dp750" || setup.target.minutes !== 15) fail("examenul țintă nu s-a salvat din configurare");
  const decks = await p.evaluate(() => { const s = window.DECARDS.state.settings.decks; return { cert: s["dp750-m1"], main: s.sql }; });
  if (decks.cert !== false || decks.main !== true) fail("prima configurare ar trebui să bifeze doar domeniile principale");

  // 2. Utilizator nou, fără țintă: un singur buton principal, care e cursul.
  const fresh = await p.evaluate(() => {
    const D = window.DECARDS; delete D.state.settings.target166; D.show("home");
    const prim = [...document.querySelectorAll("#home-body .btn.primary")].filter(x => x.offsetParent && !x.closest("details:not([open])"));
    return { n: prim.length, ids: prim.map(x => x.id), more: !!document.getElementById("today-more166") };
  });
  console.log("utilizator nou:", JSON.stringify(fresh));
  if (fresh.n !== 1 || fresh.ids[0] !== "today-start-course147") fail("utilizatorul nou ar trebui să vadă un singur buton principal: cursul");

  // 3. Greșeli scadente: planul le include, la început; butonul arată minutele.
  const plan = await p.evaluate(() => {
    const D = window.DECARDS, s = D.state, ex = window.SEED.teste.dp750.slice(0, 3);
    s.learn.xp = 120;
    s.courses145 = Object.assign({}, s.courses145 || {}, { lastCourse: "sql" });
    s.qreview = {}; s.qreviewV164 = true;
    ex.forEach(q => { s.qreview[q.id] = { box: 1, due: Date.now() - 1000, last: Date.now() - 86400000, exam: "dp750", qid: q.id }; });
    s.settings.target166 = { exam: "dp750", date: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10), minutes: 20 };
    D.show("home");
    const btn = document.getElementById("btn-daily");
    btn.click();
    const items = D.L ? D.L.lesson.items : [];
    const first = items.slice(0, 3).map(it => it.q && it.q.id);
    return { label: btn.textContent, n: items.length, first, ids: ex.map(q => q.id), weak: items.filter(it => it.type === "exam").length };
  });
  console.log("planul zilei:", JSON.stringify(plan));
  if (!/~\d+ min/.test(plan.label)) fail("butonul principal ar trebui să arate durata planului");
  if (!plan.ids.every(id => plan.first.indexOf(id) >= 0)) fail("greșelile scadente ar trebui să deschidă planul zilei");
  await p.evaluate(() => window.onBackPressed());

  // 4. Examenul țintă pe Azi: numărătoare, estimare, simulare recomandată cu 21/10/3 zile înainte.
  const tgt = await p.evaluate(() => {
    const D = window.DECARDS, s = D.state, k = d => new Date(Date.now() - d * 86400000).toISOString().slice(0, 10);
    s.resume = null;
    window.SEED.teste.dp750.slice(0, 120).forEach((q, i) => { const t = Date.now() - 2 * 86400000; s.assessments[q.id] = { correct: i % 3 !== 0, attempts: 1, errors: i % 3 ? 0 : 1, last: t, exam: "dp750", sc: { c: i % 3 ? 1 : 0, t, s: 0 } }; });
    s.readyHist166 = { dp750: {} }; s.readyHist166.dp750[k(10)] = 5; s.readyHist166.dp750[k(5)] = 15;
    D.show("home");
    const box = document.getElementById("today-target166");
    return { box: !!box, count: (document.getElementById("target-count166") || {}).textContent, est: (document.getElementById("target-est166") || {}).textContent,
      sim: !!document.getElementById("target-sim166"), order: box && box.previousElementSibling && box.previousElementSibling.className };
  });
  console.log("examen țintă:", JSON.stringify(tgt));
  if (!tgt.box || !/15/.test(tgt.count || "")) fail("numărătoarea inversă lipsește sau e greșită");
  if (!/80%/.test(tgt.est || "")) fail("estimarea până la 80% lipsește");
  if (!tgt.sim) fail("cu 15 zile înainte și fără simulare, ar trebui recomandată o simulare");

  // 5. Sesiunea scurtă: 5 itemi, recapitulările întâi.
  const short = await p.evaluate(() => {
    const D = window.DECARDS; D.state.resume = null; D.show("home"); document.getElementById("btn-short166").click();
    const items = D.L ? D.L.lesson.items : []; return { n: items.length, title: D.L && D.L.titlu, firstExam: items[0] && items[0].type };
  });
  console.log("sesiune scurtă:", JSON.stringify(short));
  if (short.n !== 5) fail("sesiunea scurtă ar trebui să aibă 5 itemi");
  if (short.firstExam !== "exam") fail("sesiunea scurtă ar trebui să înceapă cu recapitulările");
  // ieșirea din sesiune anunță că se poate relua
  const exitMsg = await p.evaluate(() => { window.onBackPressed(); return document.getElementById("toast").textContent; });
  console.log("ieșire:", exitMsg);
  if (!/relua/.test(exitMsg)) fail("ieșirea dintr-o sesiune neterminată ar trebui să spună că o poți relua din Azi");

  // 6. Pagina examenului: butoanele fixate jos; diagnosticul are 15 întrebări din toate domeniile.
  const dock = await p.evaluate(() => {
    const D = window.DECARDS; window.onBackPressed(); D.state.resume = null; D.show("learn");
    D.openExam ? D.openExam("dp750") : null;
    return !!window.DECARDS.deschideExamen;
  });
  const diag = await p.evaluate(() => {
    const D = window.DECARDS; D.deschideExamen("dp750");
    const dockEl = document.getElementById("exam-dock166"), pos = dockEl && getComputedStyle(dockEl).position;
    document.getElementById("exam-diag166").click();
    const items = D.L ? D.L.lesson.items : [];
    const doms = new Set(items.map(it => it.q.dom));
    return { pos, n: items.length, doms: doms.size, sim: !!document.getElementById("exam-sim166") };
  });
  console.log("pagina examenului:", JSON.stringify(diag), dock);
  if (diag.pos !== "fixed") fail("butoanele examenului ar trebui fixate jos");
  if (diag.n !== 15 || diag.doms < 3) fail("testul de diagnostic ar trebui să aibă 15 întrebări din toate domeniile");

  // 7. Fără depășire la 412 px pe Azi.
  const over = await p.evaluate(() => { window.onBackPressed(); window.onBackPressed(); window.DECARDS.show("home"); return document.documentElement.scrollWidth > innerWidth + 1; });
  if (over) fail("ecranul Azi depășește lățimea");

  console.log("erori:", errs.length ? errs.slice(0, 5).join(" | ") : "niciuna");
  if (errs.length) fail("erori în consolă");
  await b.close();
})();
