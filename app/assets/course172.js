/* Cursul „Databricks în practică” (2.10.0): ce adaugă peste cititorul de cursuri din courses145.js.
 * - cuprinsul pe module → capitole → lecții;
 * - modul ghidat pas cu pas: un pas pe ecran, cu o întrebare de verificare care deblochează pasul următor;
 * - tutorialul de laborator în Databricks Free Edition, cu pași bifați;
 * - exersarea care alternează grile și exerciții de cod de completat, verificate pe telefon;
 * - sesiuni de exersare pe modul sau pe tot cursul, cu greșelile și itemii noi primii.
 * Progresul stă în state.courses145.c172 (drills, guided, lab) și intră în backup ca restul stării. */
(function () {
  "use strict";
  var SESSION = 8;

  function plain(v) { return !!v && typeof v === "object" && !Array.isArray(v); }
  function store(ctx) {
    var p = ctx.state();
    if (!plain(p.c172)) p.c172 = {};
    ["drills", "guided", "lab"].forEach(function (k) { if (!plain(p.c172[k])) p.c172[k] = {}; });
    return p.c172;
  }
  function norm(s) { return String(s == null ? "" : s).toLowerCase().replace(/["“”„]/g, "'").replace(/\s+/g, ""); }
  function unitsOf(c, ctx) { return ctx.sequence(c).map(ctx.unitFor).filter(Boolean); }
  function moduleOf(c, id) { return (c.modules || []).filter(function (m) { return m.id === id; })[0]; }
  function moduleUnits(m, ctx) {
    var out = []; m.chapters.forEach(function (ch) { ch.unitIds.forEach(function (id) { var u = ctx.unitFor(id); if (u) out.push(u); }); }); return out;
  }
  function drillScore(units, ctx) {
    var s = store(ctx), all = 0, ok = 0;
    units.forEach(function (u) { (u.drills || []).forEach(function (d) { all++; if (s.drills[d.id] && s.drills[d.id].ok) ok++; }); });
    return { ok: ok, all: all };
  }
  function record(ctx, id, ok) {
    var s = store(ctx), r = s.drills[id] || { tries: 0 };
    r.tries = (r.tries || 0) + 1; r.ok = !!ok; r.at = Date.now(); s.drills[id] = r; ctx.save();
  }
  function scrollToSection(name) {
    requestAnimationFrame(function () {
      var target = document.querySelector('[data-course-section="' + name + '"]'), sc = document.querySelector("#lab-scroll");
      if (!target || !sc) return;
      sc.scrollTop += target.getBoundingClientRect().top - sc.getBoundingClientRect().top - 8;
      var h = target.querySelector("h3"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    });
  }

  // ---------------------------------------------------------------- grilă
  function renderMcq(host, x, ctx, onDone) {
    var box = ctx.node("div", "drill-mcq172"), q = ctx.node("div");
    ctx.md(q, x.q); box.appendChild(q);
    var group = ctx.node("div", "drill-opts172"); group.setAttribute("role", "group"); group.setAttribute("aria-label", __t("Variante de răspuns"));
    var fb = ctx.node("div", "drill-fb172"); fb.setAttribute("role", "status"); fb.setAttribute("aria-live", "polite");
    var buttons = [], answered = false;
    x.o.forEach(function (text, i) {
      var b = ctx.node("button", "opt"); b.type = "button"; b.innerHTML = ctx.mdInline(text);
      b.onclick = function () {
        if (answered) return;
        answered = true;
        var ok = i === x.correct;
        buttons.forEach(function (o, j) {
          if (j === x.correct || j === i) {
            var good = j === x.correct, m = ctx.node("span", "mark170", good ? "✓ " : "✗ ");
            m.setAttribute("aria-hidden", "true"); o.classList.add(good ? "ok" : "rau"); o.insertBefore(m, o.firstChild);
            o.appendChild(ctx.node("span", "sr-only", good ? __t(" (răspuns corect)") : __t(" (răspunsul tău, greșit)")));
          }
          o.setAttribute("aria-disabled", "true");
        });
        fb.innerHTML = "";
        fb.appendChild(ctx.node("p", ok ? "drill-ok172" : "drill-bad172", ok ? __t("Corect.") : __t("Greșit.")));
        ctx.md(fb, x.e[i]);
        if (!ok) { fb.appendChild(ctx.node("h4", null, __t("Varianta corectă"))); ctx.md(fb, x.e[x.correct]); }
        if (onDone) onDone(ok, function retry() { host.removeChild(box); renderMcq(host, x, ctx, onDone); });
      };
      buttons.push(b); group.appendChild(b);
    });
    box.appendChild(group); box.appendChild(fb); host.appendChild(box);
    return box;
  }

  // ---------------------------------------------------------------- exercițiu de cod
  function renderCode(host, x, ctx, onDone) {
    var box = ctx.node("div", "drill-code172"), prompt = ctx.node("div");
    ctx.md(prompt, x.prompt); box.appendChild(prompt);
    var pre = ctx.node("pre", "code drill-template172"), code = ctx.node("code"), inputs = [];
    pre.setAttribute("data-lang", x.language);
    String(x.code).split(/(\[\[\d+\]\])/).forEach(function (part) {
      var m = /^\[\[(\d+)\]\]$/.exec(part);
      if (!m) { code.appendChild(document.createTextNode(part)); return; }
      var n = +m[1], blank = x.blanks[n - 1], input = ctx.node("input", "blank172"), longest = 0;
      blank.answers.forEach(function (a) { longest = Math.max(longest, a.length); });
      input.type = "text"; input.size = Math.max(4, longest + 1); input.style.width = (Math.max(4, longest + 1) + 1) + "ch"; input.autocomplete = "off"; input.spellcheck = false;
      input.setAttribute("autocapitalize", "off"); input.setAttribute("autocorrect", "off");
      input.setAttribute("aria-label", __t("Spațiul ") + n);
      inputs.push(input); code.appendChild(input);
    });
    pre.appendChild(code); box.appendChild(pre);
    var status = ctx.node("div", "drill-fb172"); status.setAttribute("role", "status"); status.setAttribute("aria-live", "polite");
    var row = ctx.node("div", "drill-actions172"), done = false, firstResult = null;
    function finish(ok, revealed) {
      if (done) return; done = true;
      inputs.forEach(function (i) { i.readOnly = true; });
      check.hidden = true; reveal.hidden = true;
      var explain = ctx.node("div", "drill-explain172");
      if (revealed) explain.appendChild(ctx.node("p", "drill-bad172", __t("Soluția a fost afișată. Itemul revine la următoarea sesiune de exersare.")));
      ctx.md(explain, x.explanation); status.appendChild(explain);
      if (onDone) onDone(ok, function retry() { host.removeChild(box); renderCode(host, x, ctx, onDone); });
    }
    var check = ctx.button(__t("Verifică codul"), function () {
      var good = 0, wrong = [];
      inputs.forEach(function (input, i) {
        var ok = x.blanks[i].answers.some(function (a) { return norm(a) === norm(input.value); });
        input.classList.toggle("ok", ok); input.classList.toggle("bad", !ok); input.setAttribute("aria-invalid", ok ? "false" : "true");
        if (ok) good++; else wrong.push(i);
      });
      var all = good === inputs.length;
      if (firstResult === null) { firstResult = all; record(ctx, x.id, all); } else if (all) record(ctx, x.id, true);
      status.innerHTML = "";
      if (all) { status.appendChild(ctx.node("p", "drill-ok172", __t("Corect: toate spațiile sunt completate bine."))); finish(true, false); return; }
      status.appendChild(ctx.node("p", "drill-bad172", good + __t(" din ") + inputs.length + __t(" spații sunt corecte. Corectează-le pe cele marcate.")));
      wrong.forEach(function (i) { if (x.blanks[i].hint) status.appendChild(ctx.node("p", "muted", __t("Spațiul ") + (i + 1) + ": " + x.blanks[i].hint)); });
      reveal.hidden = false;
    }, "btn primary");
    var reveal = ctx.button(__t("Arată soluția"), function () {
      inputs.forEach(function (input, i) { input.value = x.blanks[i].answers[0]; input.classList.add("ok"); input.classList.remove("bad"); input.setAttribute("aria-invalid", "false"); });
      if (firstResult === null) record(ctx, x.id, false); else store(ctx).drills[x.id].ok = false;
      ctx.save(); status.innerHTML = ""; finish(false, true);
    }, "btn secondary");
    reveal.hidden = true;
    row.appendChild(check); row.appendChild(reveal); box.appendChild(row); box.appendChild(status); host.appendChild(box);
    return box;
  }

  function renderItem(host, x, ctx, onDone) {
    var art = ctx.node("article", "unit drill172"); art.dataset.drill172 = x.id; art.dataset.drillType172 = x.type;
    art.appendChild(ctx.node("p", "drill-kind172", x.type === "mcq" ? __t("Grilă") : __t("Exercițiu de cod · ") + x.language.toUpperCase()));
    var r = store(ctx).drills[x.id];
    if (r) art.appendChild(ctx.node("p", "muted drill-last172", r.ok ? __t("Ultima încercare: corect.") : __t("Ultima încercare: greșit. Merită reluat.")));
    host.appendChild(art);
    function answered(ok, retry) {
      if (x.type === "mcq") record(ctx, x.id, ok);
      if (onDone) onDone(ok);
      var again = ctx.button(__t("Încearcă din nou"), function () { again.remove(); retry(); }, "btn mini ghost");
      art.appendChild(again);
    }
    if (x.type === "mcq") renderMcq(art, x, ctx, answered); else renderCode(art, x, ctx, answered);
    return art;
  }

  // ---------------------------------------------------------------- lecția: moduri, laborator, exersare
  function lessonModes(body, c, u, ctx) {
    var g = store(ctx).guided[u.id] || {}, n = (u.steps || []).length, passed = (g.passed || []).length;
    var box = ctx.node("section", "unit lesson-modes172");
    box.appendChild(ctx.node("h3", null, __t("Cum parcurgi lecția")));
    box.appendChild(ctx.node("p", "muted", __t("Citește explicația de mai jos sau parcurge aceeași materie pas cu pas. Apoi faci laboratorul și exersezi.")));
    var row = ctx.node("div", "course-reader-nav145");
    row.appendChild(ctx.button(__t("Mod ghidat · pas cu pas") + " (" + passed + "/" + n + ")", function () { guided(c, u, ctx, Math.min(g.step || 0, n - 1)); }, "btn primary"));
    if (u.lab) row.appendChild(ctx.button(__t("Tutorial de laborator"), function () { scrollToSection("lab"); }, "btn secondary"));
    row.appendChild(ctx.button(__t("Exersează: grilă și cod"), function () { scrollToSection("practice"); }, "btn secondary"));
    box.appendChild(row); body.appendChild(box);
  }

  function lab(host, u, ctx) {
    if (!u.lab) return;
    var s = store(ctx), done = (s.lab[u.id] || []).slice();
    var section = ctx.node("section", "course-section145 lab172"); section.dataset.courseSection = "lab";
    section.appendChild(ctx.node("h3", null, __t("Tutorial de laborator · Databricks Free Edition")));
    section.appendChild(ctx.node("p", "course-environment145", __t("Laborator extern: îl faci în Databricks Free Edition, nu pe telefon. Bifele sunt evidența ta, nu o verificare automată.")));
    ctx.md(section, u.lab.intro);
    var status = ctx.node("p", "muted"); status.setAttribute("role", "status");
    function count() { status.textContent = done.length + __t(" din ") + u.lab.steps.length + __t(" pași bifați"); }
    var list = ctx.node("ol", "lab-steps172");
    u.lab.steps.forEach(function (step, i) {
      var li = ctx.node("li"), label = ctx.node("label", "lab-step172"), box = ctx.node("input"), text = ctx.node("span");
      box.type = "checkbox"; box.checked = done.indexOf(i) >= 0;
      text.innerHTML = ctx.mdInline(step.text);
      box.onchange = function () {
        var at = done.indexOf(i);
        if (box.checked && at < 0) done.push(i); else if (!box.checked && at >= 0) done.splice(at, 1);
        store(ctx).lab[u.id] = done.slice(); ctx.save(); count();
      };
      label.appendChild(box); label.appendChild(text); li.appendChild(label);
      if (step.code) ctx.md(li, "```" + step.language + "\n" + step.code + "\n```");
      list.appendChild(li);
    });
    section.appendChild(list); count(); section.appendChild(status);
    section.appendChild(ctx.node("h4", null, __t("Cum verifici că ai reușit")));
    ctx.md(section, u.lab.verify);
    host.appendChild(section);
  }

  function drills(host, c, u, ctx) {
    var items = u.drills || [];
    if (!items.length) return;
    host.appendChild(ctx.node("p", "muted", __t("Grilele și exercițiile de cod alternează. Spațiile din cod se verifică pe telefon; codul complet îl rulezi în laborator.")));
    items.forEach(function (x) { renderItem(host, x, ctx); });
    if (c.modules) {
      var m = moduleOf(c, u.module);
      if (m) host.appendChild(ctx.button(__t("Exersează tot modulul"), function () { session(c, m.id, ctx); }, "btn secondary"));
    }
  }

  // ---------------------------------------------------------------- modul ghidat
  function guided(c, u, ctx, index) {
    var steps = u.steps || [], s = store(ctx), g = s.guided[u.id] || { step: 0, passed: [] };
    if (!Array.isArray(g.passed)) g.passed = [];
    index = Math.max(0, Math.min(index || 0, steps.length - 1));
    g.step = index; s.guided[u.id] = g; ctx.save();
    var step = steps[index], body = ctx.surface(__t("Mod ghidat · ") + c.name);
    body.dataset.guided172 = u.id; body.dataset.guidedStep172 = String(index);
    var top = ctx.node("div", "course-reader-nav145");
    top.appendChild(ctx.button(__t("Înapoi la lecție"), function () { ctx.open(c.id, u.id); }, "btn mini secondary"));
    top.appendChild(ctx.button(__t("Cuprins"), function () { ctx.intro(c); }, "btn mini ghost"));
    body.appendChild(top);
    body.appendChild(ctx.node("p", "study-breadcrumb132", u.title));
    var bar = ctx.node("progress", "guided-bar172"); bar.max = steps.length; bar.value = index + 1;
    bar.setAttribute("aria-label", __t("Pasul ") + (index + 1) + __t(" din ") + steps.length);
    body.appendChild(bar);
    body.appendChild(ctx.node("p", "muted", __t("Pasul ") + (index + 1) + __t(" din ") + steps.length));
    var h = ctx.node("h2", null, step.title); h.tabIndex = -1; body.appendChild(h);
    ctx.md(body, step.text);
    var passed = g.passed.indexOf(index) >= 0, last = index === steps.length - 1;
    function nextLabel() { return last ? __t("Am terminat pașii · exersează lecția") : __t("Pasul următor →"); }
    function next() {
      if (!last) { guided(c, u, ctx, index + 1); return; }
      g.done = Date.now(); s.guided[u.id] = g; ctx.save(); ctx.open(c.id, u.id); scrollToSection("practice");
    }
    if (step.check) {
      var box = ctx.node("section", "unit guided-check172");
      box.appendChild(ctx.node("h3", null, __t("Verifică înainte să mergi mai departe")));
      if (passed) box.appendChild(ctx.node("p", "muted", __t("Ai răspuns corect la acest pas. Poți răspunde din nou sau poți continua.")));
      renderMcq(box, step.check, ctx, function (ok, retry) {
        if (ok && g.passed.indexOf(index) < 0) { g.passed.push(index); s.guided[u.id] = g; ctx.save(); }
        if (ok || g.passed.indexOf(index) >= 0) ctx.footer(nextLabel(), true, next);
        if (!ok) { var again = ctx.button(__t("Încearcă din nou"), function () { again.remove(); retry(); }, "btn mini ghost"); box.appendChild(again); }
      });
      body.appendChild(box);
    }
    var nav = ctx.node("div", "course-reader-nav145");
    if (index > 0) nav.appendChild(ctx.button(__t("← Pasul anterior"), function () { guided(c, u, ctx, index - 1); }));
    body.appendChild(nav);
    var open = !step.check || passed;
    ctx.footer(open ? nextLabel() : __t("Răspunde corect ca să continui"), open, next);
    h.focus({ preventScroll: true });
  }

  // ---------------------------------------------------------------- sesiune de exersare alternată
  function pick(units, ctx) {
    var s = store(ctx), mcq = [], code = [];
    units.forEach(function (u) { (u.drills || []).forEach(function (x) { (x.type === "mcq" ? mcq : code).push(x); }); });
    function rank(x) { var r = s.drills[x.id]; return !r ? [1, 0] : r.ok ? [2, r.at || 0] : [0, r.at || 0]; }
    function order(list) { return list.map(function (x, i) { return { x: x, r: rank(x), i: i }; }).sort(function (a, b) { return a.r[0] - b.r[0] || a.r[1] - b.r[1] || a.i - b.i; }).map(function (o) { return o.x; }); }
    mcq = order(mcq); code = order(code);
    var out = [];
    while (out.length < SESSION && (mcq.length || code.length)) {
      var wantMcq = out.length % 2 === 0, list = wantMcq ? (mcq.length ? mcq : code) : (code.length ? code : mcq);
      out.push(list.shift());
    }
    return out;
  }
  function session(c, moduleId, ctx) {
    var m = moduleId ? moduleOf(c, moduleId) : null, units = m ? moduleUnits(m, ctx) : unitsOf(c, ctx), items = pick(units, ctx), results = [], pos = 0;
    var title = m ? m.title : c.name;
    function back() { ctx.intro(c); }
    function show() {
      var body = ctx.surface(__t("Exersare · ") + title);
      body.dataset.session172 = moduleId || "course";
      var top = ctx.node("div", "course-reader-nav145");
      top.appendChild(ctx.button(__t("Înapoi la cuprins"), back, "btn mini secondary"));
      body.appendChild(top);
      if (pos >= items.length) { summary(body); return; }
      var x = items[pos];
      body.appendChild(ctx.node("h2", null, title));
      body.appendChild(ctx.node("p", "muted", __t("Itemul ") + (pos + 1) + __t(" din ") + items.length + " · " + (x.type === "mcq" ? __t("grilă") : __t("cod"))));
      renderItem(body, x, ctx, function (ok) { if (results[pos] === undefined) results[pos] = ok; ctx.footer(pos + 1 < items.length ? __t("Următorul item") : __t("Vezi rezultatul"), true, function () { pos++; show(); }); });
      ctx.footer(__t("Răspunde ca să continui"), false, function () {});
    }
    function summary(body) {
      var ok = results.filter(Boolean).length;
      body.appendChild(ctx.node("h2", null, __t("Sesiune încheiată")));
      body.appendChild(ctx.node("p", null, ok + __t(" din ") + items.length + __t(" itemi rezolvați corect la prima încercare.")));
      var sc = drillScore(units, ctx);
      body.appendChild(ctx.node("p", "muted", __t("În total, în această selecție: ") + sc.ok + __t(" din ") + sc.all + __t(" itemi au ultimul răspuns corect.")));
      body.appendChild(ctx.button(__t("Altă sesiune"), function () { session(c, moduleId, ctx); }, "btn primary"));
      ctx.footer(__t("Înapoi la cuprins"), true, back);
    }
    show();
  }

  // ---------------------------------------------------------------- cuprinsul pe module și capitole
  function outline(body, c, ctx) {
    var all = unitsOf(c, ctx), total = drillScore(all, ctx);
    var start = ctx.node("section", "unit course-practice172");
    start.appendChild(ctx.node("h3", null, __t("Exersare: grilă și cod, alternativ")));
    start.appendChild(ctx.node("p", "muted", __t("O sesiune are până la 8 itemi: greșelile și itemii noi vin primii, iar grilele alternează cu exercițiile de cod.") + " " + total.ok + __t(" din ") + total.all + __t(" itemi rezolvați corect.")));
    start.appendChild(ctx.button(__t("Exersează tot cursul"), function () { session(c, null, ctx); }, "btn secondary"));
    body.appendChild(start);
    (c.modules || []).forEach(function (m) {
      var units = moduleUnits(m, ctx), read = units.filter(function (u) { return !!ctx.record(u.id).readAt; }).length, sc = drillScore(units, ctx);
      var section = ctx.node("section", "unit course-module172"); section.dataset.module172 = m.id;
      section.appendChild(ctx.node("h3", null, m.title));
      ctx.md(section, m.goal);
      section.appendChild(ctx.node("p", "muted", read + "/" + units.length + __t(" lecții parcurse") + " · " + sc.ok + "/" + sc.all + __t(" itemi corecți")));
      m.chapters.forEach(function (ch) {
        section.appendChild(ctx.node("h4", "course-chapter172", ch.title));
        ch.unitIds.forEach(function (id) {
          var u = ctx.unitFor(id); if (!u) return;
          var b = ctx.button((ctx.record(id).readAt ? "✓ " : "") + u.title + " · " + ctx.levels[u.level], function () { ctx.open(c.id, id); }, "mat-row");
          b.dataset.courseUnit145 = id; section.appendChild(b);
        });
      });
      section.appendChild(ctx.button(__t("Exersează modulul"), function () { session(c, m.id, ctx); }, "btn mini secondary"));
      body.appendChild(section);
    });
  }

  function crumb(c, u) {
    var m = moduleOf(c, u.module), ch = m && m.chapters.filter(function (x) { return x.id === u.chapter; })[0];
    return m && ch ? m.title + " · " + ch.title : c.name;
  }

  window.Course172 = { crumb: crumb, outline: outline, lessonModes: lessonModes, lab: lab, drills: drills, guided: guided, session: session, pick: pick, norm: norm };
})();
