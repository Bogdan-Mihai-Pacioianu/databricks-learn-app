// Interfața în două limbi (1.56.0): găsește textele de interfață din codul aplicației și le învelește în __t("…").
//   node tools/i18n_codemod.js --report            → statistica și exemple, fără modificări
//   node tools/i18n_codemod.js --write             → modifică fișierele (o singură dată; refuză dacă găsește deja __t)
//   node tools/i18n_codemod.js --list out.json     → lista textelor de tradus (din fișierele deja învelite)
// Regula: textul în română e cheia; traducerea engleză e în app/assets/i18n-en164.js. Fără traducere, rămâne textul român.
const fs = require("fs"), path = require("path"), espree = require("espree");
const DIR = path.join(__dirname, "..", "app", "assets");
// career142.js și practice141.js sunt conținut (se traduc cu conținutul, etapa D4); py.js conține cod Python în șiruri.
const FILES = ["app.js", "courses145.js", "course172.js", "discovery129.js", "glossary133.js"];
const RO = /[ăâîșțĂÂÎȘȚşţ]/;
const RO_WORD = /(^|[^\w-])(din|de|cu|si|sau|pentru|la|nu|rezolvate|rezolvat|scenarii|intrebari|lectii|zile|zi|carduri|termeni|ore|minute|repetat|corecte|gresite|vezi|deschide|inchide)(?=$|[^\w-])/;
const SKIP_CALLS = /^(querySelector|querySelectorAll|getElementById|closest|matches|addEventListener|removeEventListener|getAttribute|removeAttribute|hasAttribute|toggleAttribute|indexOf|lastIndexOf|includes|startsWith|endsWith|split|match|test|search|getItem|setItem|removeItem|add|remove|toggle|contains|createElement|createElementNS|postMessage|require|dayKey)$/;

function isUiText(v) {
  if (typeof v !== "string") return false;
  const s = v.trim();
  if (s.length < 2 || !/[A-Za-zăâîșțĂÂÎȘȚ]/.test(s)) return false;
  if (/\\w|^[\wăâîșț]+_[\wăâîșț]+$/.test(s)) return false; // regex sau identificator
  if (/^(https?:|mailto:|file:|data:|#|\.|\[|\/\/)/.test(s)) return false;
  if (/^<svg|^<path/.test(s)) return false;
  if (/</.test(s) && !/[A-Za-zăâîșțĂÂÎȘȚ]{2,}/.test(s.replace(/<[^>]*>?/g, " ").replace(/^[^<]*>/, " "))) return false; // doar marcaj HTML/SVG
  if (/^[\w.-]+\.(js|css|png|svg|json|html|py)$/.test(s)) return false;
  if (/^[a-z0-9:;\s-]+:[^;]*;?$/.test(s) && /;/.test(s)) return false; // CSS inline
  if (RO.test(s)) return true;
  // cuvinte românești fără diacritice („ din ”, „cu indicii”, „rezolvate”): text de interfață, nu clase CSS
  if (RO_WORD.test(s) && (/\s/.test(v) || /^[A-Z]/.test(s))) return true; // un singur cuvânt mic fără spațiu poate fi nume de pictogramă
  if (/\s/.test(s)) { // mai multe cuvinte: nu liste de clase CSS (doar litere mici, cifre, -)
    if (/^[a-z0-9_\- ]+$/.test(s) && s.split(/\s+/).every(w => /-|\d/.test(w) || w.length <= 12)) {
      // o listă de clase („btn primary”, „unit domain-row”) — păstrată, decât dacă e frază cu majusculă
      return false;
    }
    return /[A-Za-z]{2,}/.test(s);
  }
  return /^[A-ZĂÂÎȘȚ][a-zăâîșț]+[.!?:…]?$/.test(s) && s.length > 2; // un cuvânt cu majusculă: „Verifică”, „Corect.”
}

function walk(node, parent, key, visit) {
  if (!node || typeof node.type !== "string") return;
  visit(node, parent, key);
  for (const k of Object.keys(node)) {
    if (k === "parent") continue;
    const v = node[k];
    if (Array.isArray(v)) v.forEach((c, i) => c && typeof c.type === "string" && walk(c, node, k, visit));
    else if (v && typeof v.type === "string") walk(v, node, k, visit);
  }
}

function excluded(node, parent, key) {
  if (!parent) return true;
  if (parent.type === "Property" && key === "key") return true;
  if (parent.type === "MemberExpression" && key === "property") return true;
  if (parent.type === "BinaryExpression" && /^(===|!==|==|!=|in|instanceof)$/.test(parent.operator)) return true;
  if (parent.type === "SwitchCase") return true;
  if (parent.type === "ImportDeclaration" || parent.type === "ExportNamedDeclaration") return true;
  if (parent.type === "CallExpression" || parent.type === "NewExpression") {
    const c = parent.callee, name = c.type === "Identifier" ? c.name : c.type === "MemberExpression" && c.property ? c.property.name : "";
    const idx = parent.arguments.indexOf(node);
    if (name === "RegExp" || SKIP_CALLS.test(name || "")) return true;
    if (name === "el" && idx < 2) return true;
    if ((name === "ico" || name === "gol") && idx === 0) return true; // nume de pictogramă                 // el(tag, clasă, text): doar textul
    if (name === "setAttribute" && idx === 0) return true;
    if (name === "setAttribute" && idx === 1) {
      const a = parent.arguments[0]; if (!(a.type === "Literal" && /^(aria-label|title|placeholder|alt|aria-description|aria-roledescription)$/.test(a.value))) return true;
    }
    if (name === "__t") return true;
  }
  if (parent.type === "AssignmentExpression" && key === "right") {
    const l = parent.left; const prop = l.type === "MemberExpression" && l.property && l.property.name;
    if (/^(className|id|type|href|src|name|value|accept|download|rel|target|dateTime|lang|dir)$/.test(prop || "")) return true;
  }
  return false;
}

function scan(file) {
  const src = fs.readFileSync(path.join(DIR, file), "utf8");
  const ast = espree.parse(src, { ecmaVersion: 2022, sourceType: "script", range: true });
  const hits = [];
  walk(ast, null, null, (n, p, k) => {
    if (n.type === "Literal" && typeof n.value === "string" && isUiText(n.value) && !excluded(n, p, k)) hits.push({ s: n.range[0], e: n.range[1], v: n.value });
    if (n.type === "TemplateLiteral" && n.quasis.some(q => RO.test(q.value.cooked || ""))) hits.push({ tpl: true, s: n.range[0], e: n.range[1], v: src.slice(n.range[0], n.range[1]) });
  });
  return { src, hits };
}

const mode = process.argv[2];
if (mode === "--report") {
  let total = 0; const all = new Set();
  for (const f of FILES) { const { hits } = scan(f); total += hits.length; hits.forEach(h => all.add(h.v)); console.log(f, hits.length, "· șabloane:", hits.filter(h => h.tpl).length); }
  console.log("total", total, "· unice", all.size);
  console.log([...all].slice(0, 60).map(s => JSON.stringify(s).slice(0, 80)).join("\n"));
} else if (mode === "--sample") {
  for (const f of FILES) { const { src, hits } = scan(f);
    for (let i = 0; i < +(process.argv[3] || 10); i++) { const h = hits[Math.floor(Math.random() * hits.length)]; if (!h) break;
      const ls = src.lastIndexOf("\n", h.s), le = src.indexOf("\n", h.e);
      console.log(f + " · " + JSON.stringify(src.slice(Math.max(ls + 1, h.s - 60), Math.min(le < 0 ? src.length : le, h.e + 25))).slice(0, 170)); } }
} else if (mode === "--write") {
  for (const f of FILES) {
    const p = path.join(DIR, f); let { src, hits } = scan(f);
    if (/\b__t\(/.test(src)) { console.log(f, "deja învelit"); continue; }
    hits = hits.filter(h => !h.tpl).sort((a, b) => b.s - a.s);
    for (const h of hits) src = src.slice(0, h.s) + "__t(" + src.slice(h.s, h.e) + ")" + src.slice(h.e);
    src = src.replace(/(["'])ro-RO\1/g, "__t.locale");
    fs.writeFileSync(p, src); console.log(f, "învelite:", hits.length);
  }
} else if (mode === "--write-more") {
  // a doua trecere: învelește doar ce a rămas neînvelit (argumentele lui __t sunt excluse)
  for (const f of FILES) {
    const p = path.join(DIR, f); let { src, hits } = scan(f);
    hits = hits.filter(h => !h.tpl).sort((a, b) => b.s - a.s);
    for (const h of hits) src = src.slice(0, h.s) + "__t(" + src.slice(h.s, h.e) + ")" + src.slice(h.e);
    fs.writeFileSync(p, src); console.log(f, "învelite acum:", hits.length);
  }
} else if (mode === "--list") {
  const out = {};
  for (const f of FILES) {
    const src = fs.readFileSync(path.join(DIR, f), "utf8");
    const ast = espree.parse(src, { ecmaVersion: 2022, sourceType: "script", range: true });
    walk(ast, null, null, n => {
      if (n.type === "CallExpression" && n.callee.type === "Identifier" && n.callee.name === "__t" && n.arguments[0] && n.arguments[0].type === "Literal")
        out[n.arguments[0].value] = out[n.arguments[0].value] || f;
    });
  }
  fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 1)); console.log("texte unice:", Object.keys(out).length);
}
