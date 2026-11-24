// Test Playwright pentru accesibilitate (A4, 1.61), pe profilul Galaxy S26 Ultra.
//   node tools/test_a11y.js app/assets
const { chromium } = require("playwright");
const path = require("path"), device = require("./device.js");
(async () => {
  const dir = path.resolve(process.argv[2] || "app/assets"), url = "file://" + dir + "/index.html";
  const fail = m => { console.log("EȘEC:", m); process.exitCode = 1; };
  const b = await chromium.launch(), ctx = await b.newContext(device.check);
  const errs = [], p = await ctx.newPage();
  p.on("pageerror", e => errs.push(String(e))); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  await p.goto(url); await p.waitForFunction(() => window.DECARDS && window.DECARDS.state, null, { timeout: 90000 });
  await p.evaluate(() => { const D = window.DECARDS; D.state.settings.setup = true; document.getElementById("setup").hidden = true; });

  // 1. Zoom blocat la cererea utilizatorului (2.6.0): mărimea textului rămâne reglabilă din Setări; feedback-ul e regiune live.
  const base = await p.evaluate(() => ({ vp: document.querySelector('meta[name="viewport"]').content, fb: document.getElementById("ls-fb"), }));
  const fbAttrs = await p.evaluate(() => { const f = document.getElementById("ls-fb"); return { role: f.getAttribute("role"), live: f.getAttribute("aria-live") }; });
  if (!/user-scalable=no/.test(base.vp)) fail("zoom-ul ar trebui blocat (user-scalable=no)");
  const css = await p.evaluate(() => { const h = getComputedStyle(document.documentElement); return { ob: h.overscrollBehaviorY, ta: h.touchAction }; });
  if (css.ob !== "none" || !/pan-x pan-y/.test(css.ta)) fail("lipsește blocarea efectului de capăt sau a zoomului cu degetele: " + JSON.stringify(css));
  const fs = await p.evaluate(() => { const el = document.getElementById("set-font"), o = el.options[el.options.length - 1].value;
    el.value = o; el.dispatchEvent(new Event("change", { bubbles: true }));
    const r = { want: o, got: getComputedStyle(document.documentElement).getPropertyValue("--fs").trim() };
    el.value = "1"; el.dispatchEvent(new Event("change", { bubbles: true })); return r; });
  if (fs.want === "1" || fs.got !== fs.want) fail("mărimea textului trebuie să rămână reglabilă din Setări: " + JSON.stringify(fs));
  if (fbAttrs.role !== "status" || fbAttrs.live !== "polite") fail("feedback-ul nu e regiune live");

  // 2. O întrebare greșită: textul începe cu „Greșit.”, variantele au ✓/✗ și text ascuns, rămân focusabile.
  const wrong = await p.evaluate(() => {
    const D = window.DECARDS, q = window.SEED.teste.dp750.find(x => x.mode !== "multiple");
    D.show("home");
    const runner = window.DECARDS;
    // pornește o sesiune cu o singură întrebare prin API-ul public al hărții
    runner.atlasOpenConcept163("dp750-d1-o1");
    document.querySelector("[data-atlas-questions]").click();
    const it = D.L.lesson.items[0], opts = [...document.querySelectorAll("#ls-body .opt")];
    const bad = opts.find(o => !it.q.o[Number(o.getAttribute("data-opt"))].ok);
    const hint = (document.querySelector(".pick-hint170") || {}).textContent;
    bad.click(); document.getElementById("ls-go").click();
    const fb = document.getElementById("ls-fb").textContent;
    const marks = document.querySelectorAll("#ls-body .mark170").length, sr = document.querySelectorAll("#ls-body .opt .sr-only").length;
    const disabled = document.querySelectorAll("#ls-body .opt[disabled]").length, aria = document.querySelectorAll('#ls-body .opt[aria-disabled="true"]').length;
    return { fb, marks, sr, disabled, aria, hint, q: !!q };
  });
  console.log("întrebare greșită:", JSON.stringify(wrong));
  if (!/^Greșit\./.test(wrong.fb)) fail("feedback-ul la greșeală ar trebui să înceapă cu „Greșit.”");
  if (wrong.marks < 2 || wrong.sr < 2) fail("variantele nu au ✓/✗ și text pentru cititorul de ecran");
  if (wrong.disabled || !wrong.aria) fail("variantele verificate ar trebui să folosească aria-disabled, nu disabled");
  if (!/Alege/.test(wrong.hint || "")) fail("lipsește indicația „Alege o variantă / Alege N variante”");
  await p.evaluate(() => window.onBackPressed());

  // 3. Blocurile de cod: regiune focusabilă cu nume; font ≥ 13 px; comutatorul „Înfășoară liniile”.
  const code = await p.evaluate(() => {
    const host = document.createElement("div"); host.className = "md"; host.innerHTML = window.DECARDS.renderMd("```python\nprint('x' * 200)\n```");
    document.getElementById("home-body").appendChild(host);
    const pre = host.querySelector("pre.code"), c = pre.querySelector("code");
    const r = { tab: pre.getAttribute("tabindex"), role: pre.getAttribute("role"), label: pre.getAttribute("aria-label"), font: parseFloat(getComputedStyle(c).fontSize), ws: getComputedStyle(c).whiteSpace };
    const box = document.getElementById("set-wrap170"); box.checked = true; box.onchange.call(box);
    r.wrapped = getComputedStyle(c).whiteSpace; host.remove(); box.checked = false; box.onchange.call(box);
    return r;
  });
  console.log("cod:", JSON.stringify(code));
  if (code.tab !== "0" || code.role !== "region" || !code.label) fail("blocul de cod nu e regiune focusabilă cu nume");
  if (code.font < 13) fail("fontul codului e sub 13 px");
  if (code.wrapped !== "pre-wrap") fail("„Înfășoară liniile” nu împachetează codul");

  // 4. Mărimea textului 1,6: niciun text vizibil sub 12 px și fără depășire orizontală pe Azi.
  const big = await p.evaluate(() => {
    const sel = document.getElementById("set-font"); const has16 = [...sel.options].some(o => o.value === "1.6");
    sel.value = "1.6"; sel.onchange.call(sel); window.DECARDS.show("home");
    let min = 99; document.querySelectorAll("#home-body *").forEach(e => { if (!e.offsetParent || !e.childNodes.length || ![...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) return; min = Math.min(min, parseFloat(getComputedStyle(e).fontSize)); });
    const over = document.documentElement.scrollWidth > innerWidth + 1;
    sel.value = "1"; sel.onchange.call(sel);
    return { has16, min, over };
  });
  console.log("text mare:", JSON.stringify(big));
  if (!big.has16) fail("lipsește opțiunea de mărime 1,6");
  if (big.min < 12) fail("text sub 12 px la mărimea 1,6");
  if (big.over) fail("la mărimea 1,6, ecranul Azi depășește lățimea");

  console.log("erori:", errs.length ? errs.slice(0, 5).join(" | ") : "niciuna");
  if (errs.length) fail("erori în consolă");
  await b.close();
})();
