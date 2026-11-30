# Încarcă app/assets/objectives163.js (obiectivele oficiale din ghidurile Databricks) după
# enrich157.js și afișează, la fiecare obiectiv, textul exact din ghid și sursele din documentație.
#   python3 tools/patch_objectives.py app/assets
import os, sys

assets = sys.argv[1]

hp = os.path.join(assets, "index.html")
html = open(hp, encoding="utf-8", newline="").read()
if "objectives163.js" not in html:
    nl = "\r\n" if "\r\n" in html else "\n"
    tag = '<script src="enrich157.js"></script>'
    if html.count(tag) != 1:
        sys.exit("Nu găsesc încărcarea enrich157.js.")
    html = html.replace(tag, tag + nl + '<script src="objectives163.js"></script>')
    open(hp, "w", encoding="utf-8", newline="").write(html)

ap = os.path.join(assets, "app.js")
js = open(ap, encoding="utf-8", newline="").read()
if "objectiveOfficial163" in js:
    sys.exit("app.js are deja afișarea obiectivelor oficiale.")

helper = ('function objectiveOfficial163(host,o){if(!o || !o.official)return;'
          'var p=el("p","muted","Textul din ghid: "+o.official);p.setAttribute("data-objective-official163",o.id);host.appendChild(p);'
          'if(o.docs && o.docs.length){var line=el("div","surse");line.appendChild(el("div","surse-et","DOCUMENTAȚIE"));var row=el("div");'
          'o.docs.forEach(function(d){var a=el("a",null,d[0]);a.href=d[1];a.target="_blank";a.rel="noopener noreferrer";row.appendChild(a);});'
          'line.appendChild(row);host.appendChild(line);}}\n  ')

edits = [
    # Pagina certificării: lista „Programa și materialele asociate”.
    ('var section = el("details"); section.appendChild(el("summary", null, objective.text));',
     'var section = el("details"); section.appendChild(el("summary", null, objective.text)); objectiveOfficial163(section, objective);'),
    # Modulele pe domenii: fiecare obiectiv cu acoperirea lui.
    ('box.appendChild(el("summary",null,({direct:"Direct",partial:"Parțial",missing:"Lipsă"}[o.coverage] || o.coverage)+" · "+o.text));',
     'box.appendChild(el("summary",null,({direct:"Direct",partial:"Parțial",missing:"Lipsă"}[o.coverage] || o.coverage)+" · "+o.text));objectiveOfficial163(box,o);'),
    # Funcția ajutătoare, pusă înaintea funcției care o folosește prima.
    ('  function startCurriculum(deck, level, skillId) {',
     '  ' + helper + 'function startCurriculum(deck, level, skillId) {'),
]
for old, new in edits:
    if js.count(old) != 1:
        sys.exit("Bucata de cod nu se potrivește exact o dată: " + old[:70])
    js = js.replace(old, new)
open(ap, "w", encoding="utf-8", newline="").write(js)
print("ok")
