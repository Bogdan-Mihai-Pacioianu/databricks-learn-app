// Test Playwright pentru Hartă și fișa conceptului (1.57.0), pe profilul Galaxy S26 Ultra.
//   node tools/test_atlas.js app/assets
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path"), device = require("./device.js");
(async () => {
  const dir = path.resolve(process.argv[2] || "app/assets"), url = "file://" + dir + "/index.html";
  const fail = m => { console.log("EȘEC:", m); process.exitCode = 1; };

  // 1. Datele: capitolele = domeniile oficiale; ≥ 98% din întrebările băncilor legate de un concept.
  global.window = {};
  for (const f of ["cards.js", "balance161.js", "enrich157.js", "fixes164.js", "atlas163.js"]) (0, eval)(fs.readFileSync(path.join(dir, f), "utf8"));
  const A = window.ATLAS163, S = window.SEED;
  for (const cert of A.certs) {
    const off = S.certificari.find(c => c.id === cert.id);
    const same = off && off.domenii.length === cert.ch.length && off.domenii.every((d, i) => d.nume === cert.ch[i].n && (d.pondere || null) === cert.ch[i].w);
    if (!same) fail(cert.cod + ": capitolele nu sunt exact domeniile oficiale");
  }
  if (A.certs.length !== S.certificari.length) fail("lipsesc certificări din hartă");
  let total = 0, linked = 0;
  const inConcept = new Set(); Object.values(A.c).forEach(c => (c.q || []).concat(c.qa || []).forEach(q => inConcept.add(q)));
  Object.keys(S.teste).forEach(e => S.teste[e].forEach(q => { total++; if (inConcept.has(q.id)) linked++; }));
  const pct = Math.round(linked / total * 1000) / 10;
  console.log("întrebări legate de un concept:", linked, "din", total, "(" + pct + "%)");
  if (pct < 98) fail("sub ținta de 98% de întrebări legate de un concept");
  // 2.5.0 (E3): legăturile automate rămân doar în capitolele cu un singur concept (acolo nu pot fi greșite);
  // în rest, fiecare întrebare e legată revizuit (atlas_overrides.questions).
  let autoAll = 0, autoMulti = 0;
  A.certs.forEach(cert => cert.ch.forEach(ch => (ch.c || []).forEach(id => { const n = (A.c[id].qa || []).length; autoAll += n; if (ch.c.length > 1) autoMulti += n; })));
  console.log("legături automate:", autoAll, "· în capitole cu mai multe concepte:", autoMulti);
  if (autoMulti) fail(autoMulti + " legături automate nerevizuite în capitole cu mai multe concepte");
  if (autoAll >= 300) fail("prea multe legături automate (" + autoAll + ")");

  const b = await chromium.launch(), ctx = await b.newContext(device.check);
  const errs = [], p = await ctx.newPage();
  p.on("pageerror", e => errs.push(String(e))); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await p.goto(url); await p.waitForFunction(() => window.DECARDS && window.DECARDS.state, null, { timeout: 90000 });
  await p.evaluate(() => { const D = window.DECARDS; D.state.settings.setup = true; const su = document.getElementById("setup"); if (su) su.hidden = true; D.show("learn"); });

  // 2. Drumul: Hartă → DP-750 → capitolul 1 → primul concept; Înapoi urcă pas cu pas.
  await p.click("#seg-map");
  await p.click('[data-atlas-cert="dp750"]');
  const chapters = await p.$$eval("[data-atlas-chapter]", x => x.length);
  if (chapters !== 4) fail("DP-750 ar trebui să aibă 4 capitole, are " + chapters);
  await p.click('[data-atlas-chapter="0"]');
  const first = await p.getAttribute("[data-atlas-concept]", "data-atlas-concept");
  await p.click("[data-atlas-concept]");
  const sheet = await p.evaluate(() => ({ title: (document.querySelector(".atlas-h163") || {}).textContent, chips: document.querySelectorAll(".atlas-chip163").length,
    sections: [...document.querySelectorAll("[data-atlas-section]")].map(s => s.getAttribute("data-atlas-section")) }));
  console.log("fișa", first + ":", JSON.stringify(sheet));
  if (!sheet.chips || sheet.chips !== sheet.sections.length) fail("chipurile nu corespund secțiunilor fișei");
  const steps = [];
  for (let i = 0; i < 4; i++) {
    steps.push(await p.evaluate(() => { const r = window.onBackPressed(); const n = window.DECARDS.atlasNav163;
      return [r, window.DECARDS.learnTab, n.cert, n.ch, n.concept, document.querySelector(".nav-b.on, #nav .on") ? 1 : 0]; }));
  }
  console.log("Înapoi:", JSON.stringify(steps));
  const okBack = steps[0][4] === null && steps[0][3] === 0 && steps[1][3] === null && steps[1][2] === "dp750" && steps[2][2] === null && steps[3][0] === true;
  if (!okBack) fail("Înapoi nu urcă fișă → capitol → certificare → hartă");
  const screen = await p.evaluate(() => document.querySelector("#sc-home") && !document.querySelector("#sc-home").hidden);
  if (!screen) fail("după hartă, Înapoi ar trebui să ducă la ecranul Azi");

  // 3. Toate fișele se deschid fără erori și fără secțiuni goale.
  const all = await p.evaluate(() => {
    const D = window.DECARDS, ids = Object.keys(window.ATLAS163.c), bad = [], empty = [];
    for (const id of ids) {
      try { D.atlasOpenConcept163(id); } catch (e) { bad.push(id + ": " + e); continue; }
      const host = document.getElementById("atlas163");
      if (!host || !host.querySelector(".atlas-h163")) { bad.push(id + ": fără titlu"); continue; }
      host.querySelectorAll("[data-atlas-section]").forEach(s => { if (s.children.length < 2) empty.push(id + ":" + s.getAttribute("data-atlas-section")); });
      if (document.querySelector(".error164")) bad.push(id + ": ecran de eroare");
    }
    return { n: ids.length, bad: bad.slice(0, 5), badN: bad.length, empty: empty.slice(0, 5), emptyN: empty.length };
  });
  console.log("fișe deschise:", all.n, "· cu erori:", all.badN, "· secțiuni goale:", all.emptyN);
  if (all.badN) fail("fișe cu erori: " + all.bad.join(" · "));
  if (all.emptyN) fail("secțiuni goale: " + all.empty.join(" · "));

  // 4. Exersează capitolul: doar întrebări și carduri din capitol.
  const run = await p.evaluate(() => {
    const D = window.DECARDS, A = window.ATLAS163, cert = A.certs.find(c => c.id === "dbra"), ch = cert.ch[1];
    const allowed = new Set(); ch.c.forEach(id => { const c = A.c[id]; (c.q || []).concat(c.qa || [], c.cd || []).forEach(x => allowed.add(x)); });
    D.atlasOpenConcept163(ch.c[0]); window.onBackPressed();
    const btn = document.getElementById("atlas-practice163"); if (!btn || btn.disabled) return { err: "butonul lipsește" };
    btn.click();
    const items = D.L && D.L.lesson ? D.L.lesson.items : null;
    const visible = !document.getElementById("lesson").hidden;
    const outside = (items || []).filter(it => !allowed.has(it.q ? it.q.id : it.card ? it.card.id : "?")).length;
    return { visible, n: items ? items.length : -1, outside };
  });
  console.log("exersează capitolul:", JSON.stringify(run));
  if (run.err || !run.visible || run.n < 1 || run.outside) fail("sesiunea capitolului nu conține doar itemi din capitol");
  await p.evaluate(() => window.onBackPressed());

  // 4b. Mediul de lucru (C4): un capitol pe platformă; Învață capitolul (C5) pornește termenii neștiuți.
  const ws = await p.evaluate(() => {
    const D = window.DECARDS; D.atlasOpenConcept163(window.ATLAS163.areas.find(a => a.id === "workspace").ch[0].c[0]); window.onBackPressed(); window.onBackPressed();
    const n = document.querySelectorAll("[data-atlas-chapter]").length;
    D.atlasOpenConcept163(window.ATLAS163.certs[0].ch[0].c[0]); window.onBackPressed();
    const learn = document.getElementById("atlas-learn167"); let items = 0;
    if (learn && !learn.disabled) { learn.click(); items = D.L ? D.L.lesson.items.length : 0; window.onBackPressed(); }
    return { chapters: n, learn: !!learn, items };
  });
  console.log("mediul de lucru:", JSON.stringify(ws));
  if (ws.chapters !== 7) fail("Mediul de lucru ar trebui să aibă 7 capitole (platforme)");
  if (!ws.learn || !ws.items) fail("„Învață capitolul” nu pornește o sesiune");

  // 5. Fără depășire orizontală la 412 px, pe listă și pe o fișă lungă.
  const over = await p.evaluate(() => { const D = window.DECARDS; D.atlasOpenConcept163("dp750-d1-o1"); const a = document.documentElement.scrollWidth > innerWidth + 1;
    D.atlasBack163(); D.atlasBack163(); D.atlasBack163(); const b2 = document.documentElement.scrollWidth > innerWidth + 1; return a || b2; });
  if (over) fail("harta depășește lățimea ecranului");

  // 6. În engleză: tabul se numește Map, iar titlurile traduse apar în engleză.
  const en = await b.newContext(Object.assign({}, device.check, { locale: "en-GB" })), pe = await en.newPage();
  pe.on("pageerror", e => errs.push(String(e)));
  await pe.goto(url); await pe.waitForFunction(() => window.DECARDS && window.DECARDS.state, null, { timeout: 90000 });
  const enr = await pe.evaluate(() => { const D = window.DECARDS; D.state.settings.setup = true; document.getElementById("setup").hidden = true;
    D.atlasOpenConcept163("dp750-d1-o1"); const A = window.ATLAS163, t = A.c["dp750-d1-o1"].t;
    return { tab: document.getElementById("seg-map").textContent.trim(), title: document.querySelector(".atlas-h163").textContent, hasEn: !!(A.en && A.en[t]), en: A.en && A.en[t] }; });
  console.log("engleză:", JSON.stringify(enr));
  if (enr.tab !== "Map") fail("tabul Hartă nu e tradus");
  if (enr.hasEn && enr.title !== enr.en) fail("titlul conceptului nu e afișat în engleză");

  console.log("erori:", errs.length ? errs.slice(0, 5).join(" | ") : "niciuna");
  if (errs.length) fail("erori în consolă");
  await b.close();
})();
