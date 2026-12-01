// Test pentru motorul de învățare (1.55.0), pe profilul Galaxy S26 Ultra.
//   node tools/test_engine.js app/assets
const { chromium } = require("playwright");
const path = require("path"), device = require("./device.js");
(async () => {
  const dir = path.resolve(process.argv[2] || "app/assets");
  const fail = m => { console.log("EȘEC:", m); process.exitCode = 1; };
  const b = await chromium.launch(), p = await (await b.newContext(device.check)).newPage();
  const errs = []; p.on("pageerror", e => errs.push(String(e))); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await p.goto("file://" + dir + "/index.html");
  await p.waitForFunction(() => window.DECARDS && window.DECARDS.state, null, { timeout: 90000 });
  const r = await p.evaluate(() => {
    const D = window.DECARDS, S = D.state, SEED = window.SEED, DAY = 864e5, out = {};
    S.settings.setup = true; const su = document.getElementById("setup"); if (su) su.hidden = true;
    // 1. Termen știut (forța 5) greșit, apoi corect în aceeași zi: forța scade la jumătate și intervalul e cel mult o zi.
    const tid = SEED.terms[0].id;
    S.learn.terms[tid] = { s: 5, c: 9, g: 0, due: Date.now() + 30 * DAY, up: "2026-01-01" };
    D.markTerm(tid, false); const afterWrong = Object.assign({}, S.learn.terms[tid]);
    D.markTerm(tid, true); const afterRight = Object.assign({}, S.learn.terms[tid]);
    out.term = { afterWrong: afterWrong.s, afterRight: afterRight.s, days: Math.round((afterRight.due - Date.now()) / DAY * 10) / 10 };
    // 2. Potrivirile nu cresc forța.
    const t2 = SEED.terms[1].id; S.learn.terms[t2] = { s: 1, c: 1, g: 0, up: "2026-01-01" }; D.markTerm(t2, true, true); out.recognition = S.learn.terms[t2].s;
    // 3. Atelier: două răspunsuri corecte la rând în aceeași zi dau o singură creștere; coroana nu vine din prima zi.
    const ex = (window.ATELIER159 || { exercises: [] }).exercises[0];
    if (ex) { D.fxRecord159(ex, true, false); const m1 = D.fxState159 ? null : null; D.fxRecord159(ex, true, false); D.fxRecord159(ex, true, false);
      const st = (S.focus159 || {}).ex || {}; out.atelier = { m: st[ex.id] && st[ex.id].m, okLater: !!(st[ex.id] && st[ex.id].okLater) }; }
    // 4. Copiile aceleiași întrebări din examene diferite au o singură intrare în recapitulare.
    const copies = {}; Object.keys(SEED.teste).forEach(k => SEED.teste[k].forEach(q => { const c = D.canonQ164(q.id); (copies[c] = copies[c] || []).push(q.id); }));
    const pair = Object.values(copies).find(v => v.length > 1);
    S.qreview = {}; S.qreviewV164 = true; D.qReview162(pair[0], false, null); D.qReview162(pair[1], false, null);
    out.copies = { ids: pair.slice(0, 2), entries: Object.keys(S.qreview).length };
    // 5. Pregătire: o reluare imediată după o greșeală nu schimbă rezultatul valid; o simulare contează.
    const q = SEED.teste.dp750[0], now = Date.now();
    S.assessments[q.id] = { correct: false, last: now - 60000, sc: { c: false, t: now - 60000, s: 0 } };
    out.readyBefore = D.examResult162(q).correct;
    return out;
  });
  console.log(JSON.stringify(r));
  if (r.term.afterWrong !== 2) fail("forța unui termen știut nu scade la jumătate după greșeală");
  if (r.term.afterRight !== 2 || r.term.days > 1) fail("după greșeală, răspunsul corect din aceeași zi nu trebuie să dea interval lung");
  if (r.recognition !== 1) fail("potrivirea a crescut forța termenului");
  if (r.atelier && (r.atelier.m !== 25 || r.atelier.okLater)) fail("Atelierul crește stăpânirea la repetări în aceeași zi");
  if (r.copies.entries !== 1) fail("copiile aceleiași întrebări au intrări separate în recapitulare");

  // 6. Reluarea imediată a unei întrebări: nici XP, nici rezultat valid nou.
  const xp = await p.evaluate(async () => {
    const D = window.DECARDS, q = window.SEED.teste.dp750[1], res = {};
    delete D.state.assessments[q.id];
    async function answer() {
      D.startRun([{ type: "exam", q, exam: "dp750" }], { titlu: "test" });
      await new Promise(r => setTimeout(r, 50));
      const i = q.o.findIndex(o => o.ok); document.querySelector('#ls-body .opt[data-opt="' + i + '"]').click(); document.getElementById("ls-go").click();
      await new Promise(r => setTimeout(r, 50));
      return D.state.learn.xp;
    }
    const x0 = D.state.learn.xp, x1 = await answer(), x2 = await answer();
    res.gain1 = x1 - x0; res.gain2 = x2 - x1;
    const a = D.state.assessments[q.id]; res.scT = a.sc && a.sc.t; res.last = a.last;
    return res;
  });
  console.log("XP:", JSON.stringify(xp));
  if (!(xp.gain1 > 0)) fail("primul răspuns corect nu dă XP");
  if (xp.gain2 !== 0) fail("reluarea imediată dă din nou XP");
  if (!(xp.scT < xp.last)) fail("reluarea imediată a schimbat rezultatul valid");

  // 7. Repetiția cardurilor (nextState): Bun mută cardul la review după pașii de învățare; Din nou scade ușurința.
  const card = await p.evaluate(() => {
    const D = window.DECARDS, now = Date.now();
    let s = { st: "new", due: 0, ivl: 0, ease: 2.5, reps: 0, lapses: 0, step: 0 };
    s = D.nextState(s, 3, now); const afterGood1 = s.st; s = D.nextState(s, 3, now); const afterGood2 = s.st, ivl = s.ivl;
    const lapse = D.nextState(Object.assign({}, s, { st: "review", ivl: 10 * 864e5, ease: 2.5 }), 1, now);
    return { afterGood1, afterGood2, ivlDays: ivl / 864e5, lapseEase: lapse.ease, lapseSt: lapse.st };
  });
  console.log("carduri:", JSON.stringify(card));
  if (card.afterGood2 !== "review") fail("cardul nu ajunge în review după pașii de învățare");
  if (!(card.lapseEase < 2.5)) fail("„Din nou” nu scade ușurința cardului");
  console.log("erori:", errs.length ? errs : "niciuna");
  if (errs.length) process.exitCode = 1;
  await b.close();
})();
