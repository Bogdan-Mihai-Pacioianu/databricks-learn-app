// Test Playwright pentru cursul „Databricks în practică” (2.10.0; valurile 1–3), pe profilul Galaxy S26 Ultra.
//   node tools/test_courses172.js app/assets
// Verifică: cuprinsul pe module → capitole → lecții, modul ghidat pas cu pas (pasul următor se deblochează doar
// după răspunsul corect), tutorialul de laborator cu bife păstrate, exersarea care alternează grile și cod,
// verificarea spațiilor din cod, sesiunea pe modul, păstrarea progresului la repornire, engleza și lățimea de 412 px.
const { chromium } = require("playwright");
const path = require("path"), device = require("./device.js");
(async () => {
  const dir = path.resolve(process.argv[2] || "app/assets"), url = "file://" + dir + "/index.html";
  const fail = m => { console.log("EȘEC:", m); process.exitCode = 1; };
  const b = await chromium.launch(), ctx = await b.newContext(device.check);
  const errs = [], p = await ctx.newPage();
  p.on("pageerror", e => errs.push(String(e))); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  async function boot() {
    await p.goto(url); await p.waitForFunction(() => window.DECARDS && window.DECARDS.state, null, { timeout: 90000 });
    await p.evaluate(() => { document.getElementById("setup").hidden = true; });
  }
  await boot();
  const overflow = () => p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const foot = () => p.evaluate(() => { const g = document.querySelector("#lab-go"); return { text: g.textContent, disabled: g.disabled }; });

  // 1. Cuprinsul: 8 module, 26 capitole, 26 lecții, în ordinea module → capitole.
  const outline = await p.evaluate(() => {
    const api = window.DECARDS.courses145, c = api.courseFor("databricks172");
    if (!c) return null;
    api.intro("databricks172");
    const mods = [...document.querySelectorAll("[data-module172]")];
    return {
      modules: mods.length, chapters: document.querySelectorAll(".course-chapter172").length,
      lessons: [...document.querySelectorAll("[data-module172] [data-course-unit145]")].map(x => x.dataset.courseUnit145),
      order: c.modules.flatMap(m => m.chapters.flatMap(ch => ch.unitIds)),
      inCatalog: window.SEED.courses145.courses.some(x => x.id === "databricks172"),
      lessonsIndexed: window.SEED.lectii.filter(l => l.id.startsWith("u172-")).length,
    };
  });
  console.log("cuprins:", JSON.stringify(outline && { modules: outline.modules, chapters: outline.chapters, lessons: outline.lessons.length }));
  if (!outline) { fail("cursul databricks172 lipsește"); await b.close(); return; }
  if (outline.modules !== 8 || outline.chapters !== 26 || outline.lessons.length !== 26) fail("cuprinsul trebuie să aibă 8 module, 26 capitole și 26 lecții");
  if (JSON.stringify(outline.lessons) !== JSON.stringify(outline.order)) fail("lecțiile nu sunt în ordinea module → capitole");
  if (!outline.inCatalog || outline.lessonsIndexed !== 26) fail("lecțiile nu sunt în catalog sau în lista de lecții (căutare)");
  if (await overflow() > 1) fail("cuprinsul depășește lățimea de 412 px");

  // 2. Lecția: firimituri cu modul și capitol, cele trei moduri, laboratorul, exersarea alternată.
  await p.evaluate(() => window.DECARDS.courses145.open("databricks172", "u172-b1-copy-into"));
  const lesson = await p.evaluate(() => ({
    crumb: document.querySelector(".study-breadcrumb132").textContent,
    modes: document.querySelectorAll(".lesson-modes172 button").length,
    lab: document.querySelectorAll('[data-course-section="lab"] input[type=checkbox]').length,
    types: [...document.querySelectorAll('[data-course-section="practice"] [data-drill-type172]')].map(x => x.dataset.drillType172),
  }));
  console.log("lecție:", JSON.stringify(lesson));
  if (!/Modulul 1/.test(lesson.crumb) || !/Capitolul 1/.test(lesson.crumb)) fail("firimiturile nu arată modulul și capitolul");
  if (lesson.modes !== 3) fail("lipsesc butoanele Mod ghidat / Laborator / Exersează");
  if (lesson.lab < 3) fail("tutorialul de laborator nu are pași bifabili");
  if (lesson.types.join(",") !== "mcq,code,mcq,code") fail("exersarea lecției nu alternează grilă și cod");
  if (await overflow() > 1) fail("lecția depășește lățimea de 412 px");
  await p.locator('[data-course-section="lab"] input[type=checkbox]').nth(0).check();
  await p.locator('[data-course-section="lab"] input[type=checkbox]').nth(2).check();

  // 2b. Toate lecțiile se deschid cu modurile, laboratorul și exersarea alternată, fără depășire la 412 px.
  for (const id of outline.order) {
    const r = await p.evaluate(id => {
      window.DECARDS.courses145.open("databricks172", id);
      return { modes: document.querySelectorAll(".lesson-modes172 button").length, lab: document.querySelectorAll('[data-course-section="lab"] li').length,
        types: [...document.querySelectorAll('[data-course-section="practice"] [data-drill-type172]')].map(x => x.dataset.drillType172).join(","),
        blanks: document.querySelectorAll('[data-course-section="practice"] input.blank172').length,
        // fiecare spațiu de completat se vede fără derulare orizontală în blocul de cod
        hidden: [...document.querySelectorAll('[data-course-section="practice"] input.blank172')].filter(i => {
          const pre = i.closest("pre").getBoundingClientRect(), r = i.getBoundingClientRect(); return r.right > pre.right + 1 || r.left < pre.left - 1; }).length };
    }, id);
    if (r.hidden) fail("lecția " + id + ": " + r.hidden + " spații de completat ies din blocul de cod");
    if (r.modes !== 3 || r.lab < 3 || r.types !== "mcq,code,mcq,code" || r.blanks < 2) fail("lecția " + id + " nu are structura completă: " + JSON.stringify(r));
    if (await overflow() > 1) fail("lecția " + id + " depășește lățimea de 412 px");
  }
  await p.evaluate(() => window.DECARDS.courses145.open("databricks172", "u172-b1-copy-into"));

  // 3. Grila: răspunsul greșit e marcat și explicat; se înregistrează.
  const mcq = p.locator('[data-drill172="d172-b1-1"]');
  await mcq.locator(".opt").nth(1).click();
  const mcqState = await p.evaluate(() => {
    const a = document.querySelector('[data-drill172="d172-b1-1"]');
    return { rau: a.querySelectorAll(".opt.rau").length, ok: a.querySelectorAll(".opt.ok").length, fb: a.querySelector(".drill-fb172").textContent,
      rec: window.DECARDS.state.courses145.c172.drills["d172-b1-1"] };
  });
  if (mcqState.rau !== 1 || mcqState.ok !== 1 || !/Greșit/.test(mcqState.fb) || !mcqState.rec || mcqState.rec.ok !== false) fail("grila greșită nu e marcată sau înregistrată corect");

  // 4. Codul: spațiu greșit → parțial; apoi corect (fără diferență de majuscule/spații) → înregistrat corect.
  const code = p.locator('[data-drill172="d172-b1-2"]');
  await code.locator("input.blank172").nth(0).fill("csv");
  await code.locator("input.blank172").nth(1).fill("FORMAT_OPTIONS");
  await code.getByRole("button", { name: "Verifică codul" }).click();
  const partial = await code.locator(".drill-fb172").textContent();
  if (!/1 din 2/.test(partial)) fail("verificarea parțială a codului: " + partial);
  if (!(await code.getByRole("button", { name: "Arată soluția" }).isVisible())) fail("„Arată soluția” nu apare după o încercare greșită");
  await code.locator("input.blank172").nth(1).fill("  copy_options ");
  await code.getByRole("button", { name: "Verifică codul" }).click();
  const codeRec = await p.evaluate(() => window.DECARDS.state.courses145.c172.drills["d172-b1-2"]);
  if (!codeRec || codeRec.ok !== true || codeRec.tries !== 2) fail("exercițiul de cod corect nu e înregistrat: " + JSON.stringify(codeRec));

  // 5. Modul ghidat: pasul următor e blocat până la răspunsul corect; ultimul pas duce la exersare.
  await p.locator(".lesson-modes172 button").first().click();
  let f = await foot();
  if (!f.disabled) fail("pasul următor e deblocat înainte de răspuns");
  const check = p.locator(".guided-check172");
  await check.locator(".opt").nth(1).click();
  if (!(await foot()).disabled) fail("pasul următor se deblochează după un răspuns greșit");
  await check.getByRole("button", { name: "Încearcă din nou" }).click();
  await check.locator(".opt").nth(0).click();
  f = await foot();
  if (f.disabled || !/Pasul următor/.test(f.text)) fail("pasul următor nu se deblochează după răspunsul corect");
  const correct = [1, 2, 1];
  for (let i = 0; i < correct.length; i++) {
    await p.locator("#lab-go").click();
    await p.locator(".guided-check172 .opt").nth(correct[i]).click();
  }
  f = await foot();
  if (!/Am terminat pașii/.test(f.text)) fail("ultimul pas nu oferă trecerea la exersare");
  await p.locator("#lab-go").click();
  const after = await p.evaluate(() => ({ unit: document.querySelector("#lab-body").dataset.unit145,
    guided: window.DECARDS.state.courses145.c172.guided["u172-b1-copy-into"] }));
  if (after.unit !== "u172-b1-copy-into" || !after.guided || after.guided.passed.length !== 4 || !after.guided.done) fail("modul ghidat nu s-a încheiat corect: " + JSON.stringify(after));

  // 6. Sesiunea pe modul: alternează grilă și cod; greșeala de la pasul 3 vine prima.
  const session = await p.evaluate(() => {
    const c = window.DECARDS.courses145.courseFor("databricks172"), m = c.modules[0];
    const units = m.chapters.flatMap(ch => ch.unitIds).map(id => window.SEED.courses145.units.find(u => u.id === id));
    return window.Course172.pick(units, { state: () => window.DECARDS.state.courses145, sequence: () => [], unitFor: () => null, save() {} }).map(x => x.id + ":" + x.type);
  });
  console.log("sesiune:", session.join(" "));
  if (session.length !== 8) fail("sesiunea pe modul trebuie să aibă 8 itemi");
  if (!session.every((x, i) => x.endsWith(i % 2 ? ":code" : ":mcq"))) fail("sesiunea nu alternează grilă și cod");
  if (session[0] !== "d172-b1-1:mcq") fail("greșeala nu vine prima în sesiune");
  // modulul 1 are 8 exerciții de cod, iar sesiunea ia 4: cel rezolvat corect nu trebuie să intre înaintea celor noi
  if (session.includes("d172-b1-2:code")) fail("un item rezolvat corect a intrat înaintea celor noi");
  await p.evaluate(() => window.DECARDS.courses145.intro("databricks172"));
  await p.locator('[data-module172="m172-ingest"]').getByRole("button", { name: "Exersează modulul" }).click();
  const first = await p.evaluate(() => ({ s: document.querySelector("#lab-body").dataset.session172, t: document.querySelector("[data-drill-type172]").dataset.drillType172 }));
  if (first.s !== "m172-ingest" || first.t !== "mcq") fail("sesiunea pe modul nu pornește cu o grilă");
  if (!(await foot()).disabled) fail("în sesiune, „Următorul” trebuie să aștepte răspunsul");
  await p.locator("[data-drill-type172] .opt").first().click();
  if ((await foot()).disabled) fail("după răspuns, „Următorul” nu se deblochează");

  // 7. Repornire: progresul (grile, cod, ghidat, laborator) rămâne.
  await p.evaluate(() => window.DECARDS.flush ? window.DECARDS.flush() : window.DECARDS.save(true));
  await boot();
  const kept = await p.evaluate(() => { const s = window.DECARDS.state.courses145.c172; return { drills: Object.keys(s.drills).sort().join(","), guided: !!(s.guided["u172-b1-copy-into"] || {}).done, lab: s.lab["u172-b1-copy-into"] }; });
  console.log("după repornire:", JSON.stringify(kept));
  if (kept.drills !== "d172-b1-1,d172-b1-2" || !kept.guided || JSON.stringify(kept.lab) !== "[0,2]") fail("progresul cursului nu s-a păstrat la repornire");
  await p.evaluate(() => window.DECARDS.courses145.open("databricks172", "u172-b1-copy-into"));
  const checked = await p.locator('[data-course-section="lab"] input[type=checkbox]:checked').count();
  if (checked !== 2) fail("bifele laboratorului nu se refac la redeschidere");

  // 8. Engleza: textele interfeței cursului sunt traduse.
  const en = await b.newContext(Object.assign({}, device.check, { locale: "en-GB" })), pe = await en.newPage();
  pe.on("pageerror", e => errs.push(String(e)));
  await pe.goto(url); await pe.waitForFunction(() => window.DECARDS && window.DECARDS.state, null, { timeout: 90000 });
  const ui = await pe.evaluate(() => {
    document.getElementById("setup").hidden = true;
    window.DECARDS.courses145.open("databricks172", "u172-b1-copy-into");
    const texts = [...document.querySelectorAll(".lesson-modes172 button, .drill-kind172, [data-drill172] button.btn, .lab172 > h3")].map(x => x.textContent);
    return { lang: window.__t.lang, texts };
  });
  console.log("engleză:", ui.texts.slice(0, 5).join(" | "));
  if (ui.lang !== "en" || ui.texts.some(t => /[ăâîșț]/i.test(t))) fail("texte de interfață netraduse: " + ui.texts.filter(t => /[ăâîșț]/i.test(t)).join(" | "));

  if (errs.length) fail("erori în consolă: " + errs.slice(0, 3).join(" | "));
  await b.close();
  if (!process.exitCode) console.log("OK: cursul Databricks în practică (module, ghidat, laborator, exersare alternată)");
})();
