/* Interfața în două limbi (1.56.0). Textul românesc e cheia; dicționarul englez e în i18n-en164.js.
   __t("text", {param}) întoarce traducerea pentru limba aleasă sau textul românesc, dacă lipsește.
   Limba se citește din progresul salvat (settings.uiLang) fără a-l parsa; la prima pornire, din limba telefonului. */
(function () {
  var lang = "ro";
  try {
    var raw = (window.Android && window.Android.load) ? window.Android.load() : window.localStorage.getItem("decards.state");
    var m = raw && /"uiLang":"(ro|en)"/.exec(raw);
    if (m) lang = m[1];
    else if (!raw) lang = /^ro\b/i.test(navigator.language || "ro") ? "ro" : "en";
  } catch (e) {}
  var D = lang === "en" ? (window.I18N_EN164 || {}) : null, has = Object.prototype.hasOwnProperty;
  function t(s, p) {
    var r = (D && typeof s === "string" && has.call(D, s)) ? D[s] : s;
    if (p && typeof r === "string") r = r.replace(/\{(\w+)\}/g, function (all, k) { return has.call(p, k) ? p[k] : all; });
    return r;
  }
  t.lang = lang;
  t.locale = lang === "en" ? "en-GB" : "ro-RO";
  t.has = function (s) { return !D || has.call(D, s); };
  // Textele statice din index.html și atributele accesibile se traduc o dată, la încărcare.
  t.dom = function (root) {
    if (!D || !root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, k;
    while ((n = w.nextNode())) {
      if (n.parentNode && /^(SCRIPT|STYLE|CODE|PRE)$/.test(n.parentNode.nodeName)) continue;
      k = n.nodeValue.trim(); if (k && has.call(D, k)) n.nodeValue = n.nodeValue.replace(k, D[k]);
      else if (k && /\s\s/.test(k)) { var kn = k.replace(/\s+/g, " "); if (has.call(D, kn)) n.nodeValue = n.nodeValue.replace(k, D[kn]); } // texte HTML pe mai multe rânduri
    }
    ["aria-label", "placeholder", "title", "alt"].forEach(function (a) {
      Array.prototype.forEach.call(root.querySelectorAll("[" + a + "]"), function (e) { var v = e.getAttribute(a); if (has.call(D, v)) e.setAttribute(a, D[v]); });
    });
  };
  window.__t = t;
  document.documentElement.lang = lang;
  if (D) document.addEventListener("DOMContentLoaded", function () { t.dom(document.body); });
})();
