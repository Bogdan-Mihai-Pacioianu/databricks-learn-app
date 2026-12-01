# Cursul „Databricks în practică” (Valul 2)

- **Stare:** gata, îmbinat în `claude/etapa-d-private-repo-fo4avo` (`3ee0ca7`); nepublicat într-o versiune
- **Versiune:** fără versiune nouă încă (pregătit pentru 2.10.0)
- **Branch și PR:** `content/curs-databricks-valul-2` → `claude/etapa-d-private-repo-fo4avo`, https://github.com/Bogdan-Mihai-Pacioianu/databricks-learn-app/pull/5
- **Data:** 2026-12-01

## De ce
Continuarea planului de conținut, după [Valul 1](2026-12-01_curs-databricks-in-practica.md). Valul 2 acoperă producția: obiectivele oficiale cu cele mai puține întrebări (3–5) și subiectele care aveau 0 unități de curs.

## Ce s-a schimbat
- **9 lecții noi** în `content/courses172.json`, în același format ca Valul 1 (4 pași ghidați, tutorial de laborator, 4 itemi alternați grilă/cod, surse docs.databricks.com verificate pe 1.12.2026):
  - Modulul 2, Delta:
    - istoricul tabelului: DESCRIBE HISTORY, time travel, RESTORE, CLONE și limita VACUUM;
    - Change Data Feed: varianta clasică și cea automată, `table_changes`, `readChangeFeed`;
    - layoutul: liquid clustering, `CLUSTER BY AUTO`, deletion vectors, `REORG ... APPLY (PURGE)`, predictive optimization.
  - Modulul 5, Unity Catalog:
    - filtre pe rânduri și măști pe coloane;
    - etichete, politici ABAC (`CREATE POLICY`), lineage și audit.
  - Modulul 6 (nou), Livrare:
    - Declarative Automation Bundles: targeturi, variabile, modurile development și production;
    - CI/CD: `assertDataFrameEqual`, Git folders, OAuth M2M cu service principal, `run_as`.
  - Modulul 7 (nou), Cost și compute:
    - tabele de sistem: cost de listă pe job, rulări eșuate;
    - compute: modurile de performanță serverless, dependențe fixate, OOM pe driver și pe executori.
- **Structura:** cursul are acum 7 module și 18 capitole; capitolele sunt renumerotate în ordinea modulelor, iar trimiterile din texte („capitolul 7” etc.) sunt actualizate. Numele cursului: „Databricks în practică · de la ingestie la producție”.
- **Grile echilibrate:** pe tot cursul, corecta e cea mai lungă în 6% din grile și cea mai scurtă în 17%.
- **Corectură de afișare** (afecta și Valul 1): în blocurile de cod cu rânduri lungi, unele spații de completat ieșeau din ecran și se vedeau doar cu derulare orizontală. `course172.css` trece acum rândurile lungi pe rândul următor.
- **Testul** `tools/test_courses172.js`:
  - așteaptă 7 module și 18 lecții;
  - deschide fiecare lecție;
  - verifică faptul că fiecare spațiu de completat se vede în blocul de cod. Verificarea pică pe CSS-ul vechi, deci prinde problema de mai sus.

## Cum se reconstruiește
```
node tools/build_courses172.js content/courses172.json app/assets
```

## Verificare
- `build_courses172.js`: 7 module, 18 capitole, 18 lecții, 72 de pași ghidați, 72 de itemi.
- `test_courses172.js` trece. Verificat manual în browser, la 375 px, pe lecția despre bundles (YAML indentat).
- Nu sunt texte noi de interfață; `build_i18n.py`: 0 texte fără traducere.
