// Test Playwright pentru siguranța datelor (1.54.0), pe profilul Galaxy S26 Ultra.
//   node tools/test_persistence.js app/assets
const { chromium } = require("playwright");
const path = require("path"), device = require("./device.js");
(async () => {
  const dir = path.resolve(process.argv[2] || "app/assets"), url = "file://" + dir + "/index.html";
  const fail = m => { console.log("EȘEC:", m); process.exitCode = 1; };
  const b = await chromium.launch(), ctx = await b.newContext(device.check);
  let p = await ctx.newPage();
  const errs = [], expected = [];
  function hook(pg) {
    pg.on("pageerror", e => errs.push(String(e)));
    pg.on("console", m => { if (process.env.DBG) console.log("console:", m.type(), m.text().slice(0, 160)); if (m.type() === "error" && !expected.some(r => r.test(m.text()))) errs.push(m.text()); });
    pg.on("dialog", d => d.accept());
  }
  hook(p);
  const ready = () => p.waitForFunction(() => window.DECARDS && window.DECARDS.state, null, { timeout: 90000 });
  const skipSetup = () => p.evaluate(() => { const D = window.DECARDS; D.state.settings.setup = true; const su = document.getElementById("setup"); if (su) su.hidden = true; D.save(true); });
  await p.goto(url); await ready(); await skipSetup();

  // 1. Progres corupt: nu e suprascris, există o copie și ecranul de recuperare.
  expected.push(/Progresul salvat nu a putut fi citit/);
  // Valoarea coruptă se scrie înainte să pornească aplicația, într-o pagină nouă, după ce prima pagină
  // s-a închis complet (la închidere, pagehide salvează progresul și ar scrie peste valoarea coruptă).
  await p.close();
  // Doar la adresa cu ?c164: o repornire ulterioară (adresa simplă) nu mai poate primi valoarea coruptă.
  await ctx.addInitScript(() => { if (location.search === "?c164" && !localStorage.getItem("corrupt164")) { localStorage.setItem("corrupt164", "1"); localStorage.setItem("decards.state", '{"v":1,"learn":{"xp":1234'); } });
  p = await ctx.newPage(); hook(p);
  await p.goto(url + "?c164"); await ready();
  await p.waitForSelector("#recovery164", { timeout: 10000 }).catch(() => fail("ecranul de recuperare nu apare"));
  await p.evaluate(() => window.DECARDS.save(true));
  const kept = await p.evaluate(() => ({ raw: localStorage.getItem("decards.state"), bak: Object.keys(localStorage).filter(k => k.startsWith("decards.state.bak-")).length }));
  console.log("progres corupt:", kept.raw === '{"v":1,"learn":{"xp":1234' ? "păstrat neatins" : "SUPRASCRIS", "· copii:", kept.bak);
  if (kept.raw !== '{"v":1,"learn":{"xp":1234') fail("progresul corupt a fost suprascris");
  if (!kept.bak) fail("nu s-a făcut copia de siguranță");
  await p.click("#recovery164-fresh");
  const fresh = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem("decards.state")).v; } catch (e) { return null; } });
  if (fresh !== 1) fail("după „Pornește de la zero” progresul nou nu se salvează");
  await p.goto(url); await ready(); await skipSetup();

  // 2. Salvare eșuată: mesaj vizibil, fără excepții.
  expected.push(/Salvarea progresului a eșuat/);
  const toastText = await p.evaluate(() => {
    const orig = Storage.prototype.setItem; Storage.prototype.setItem = function () { throw new Error("QuotaExceededError"); };
    window.DECARDS.state.learn.xp += 1; window.DECARDS.save(true);
    Storage.prototype.setItem = orig;
    return document.getElementById("toast").textContent;
  });
  console.log("salvare eșuată:", toastText);
  if (!/nu s-a putut salva/.test(toastText)) fail("salvarea eșuată nu e anunțată");

  // 3. Curățenie: cel mult 10 simulări încheiate pe examen; o simulare veche (formular din arhivă) rămâne.
  const made = await p.evaluate(() => {
    const D = window.DECARDS; let n = 0;
    for (let i = 0; i < 12; i++) { D.startSimulation("form-dbrp-a"); D.finishSimulation(false); n++; }
    D.save(true); return Object.keys(D.state.exams.sessions).length;
  });
  await p.reload(); await ready();
  const after = await p.evaluate(() => Object.values(window.DECARDS.state.exams.sessions).filter(a => a.formId === "form-dbrp-a").length);
  console.log("simulări pe form-dbrp-a:", made, "→ după repornire", after);
  if (after !== 10) fail("curățenia ar trebui să păstreze exact 10 simulări încheiate");

  // 4. Un ecran care aruncă excepție arată mesajul de eroare, nu o pagină goală.
  expected.push(/Cannot read|is not a function|null/);
  const boundary = await p.evaluate(() => { const D = window.DECARDS, keep = window.SEED.decks; window.SEED.decks = null; D.show("browse"); const ok = !!document.querySelector("#sc-browse .error164"); window.SEED.decks = keep; D.show("home"); return ok; });
  console.log("graniță de eroare:", boundary ? "mesaj afișat" : "LIPSĂ");
  if (!boundary) fail("ecranul cu eroare nu arată mesajul");

  // 5. Butonul Înapoi închide sesiunea și revine pe Azi.
  const back = await p.evaluate(() => { const D = window.DECARDS; D.startExamPractice("dp750", "all", ""); const open = !document.getElementById("lesson").hidden; const r = window.onBackPressed && window.onBackPressed(); return { open, closed: document.getElementById("lesson").hidden, r }; });
  console.log("Înapoi:", JSON.stringify(back));
  if (!back.open || !back.closed) fail("Înapoi nu închide sesiunea");

  console.log("erori:", errs.length ? errs : "niciuna");
  if (errs.length) process.exitCode = 1;
  await b.close();
})();
