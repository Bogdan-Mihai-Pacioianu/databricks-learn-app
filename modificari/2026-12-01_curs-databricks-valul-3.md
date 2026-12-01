# Cursul „Databricks în practică” (Valul 3)

- **Stare:** gata, îmbinat în `claude/etapa-d-private-repo-fo4avo` (`d16a4a2`); intră în v2.10.0
- **Versiune:** fără versiune nouă încă (pregătit pentru 2.10.0)
- **Branch și PR:** `content/curs-databricks-valul-3` → `claude/etapa-d-private-repo-fo4avo`, https://github.com/Bogdan-Mihai-Pacioianu/databricks-learn-app/pull/6
- **Data:** 2026-12-01

## De ce
Ultimul val din planul de conținut, după [Valul 1](2026-12-01_curs-databricks-in-practica.md) și [Valul 2](2026-12-01_curs-databricks-valul-2.md): subiectele specifice DE Professional și conținutul avansat.

## Ce s-a schimbat
- **8 lecții noi** în `content/courses172.json`, în același format (4 pași ghidați, tutorial de laborator, 4 itemi alternați grilă/cod, surse docs.databricks.com verificate pe 1.12.2026):
  - Modulul 1, Ingestie:
    - JSON și VARIANT: `parse_json`, căi cu `:`, `variant_get` față de `try_variant_get`, `variant_explode`;
    - Lakeflow Connect, Lakehouse Federation (catalog extern, doar citire) și OpenSharing (Databricks-to-Databricks și Databricks-to-Open).
  - Modulul 3, Pipeline-uri declarative:
    - flows: mai multe surse într-o țintă, `INSERT INTO ONCE`, riscul reîmprospătării complete și `pipelines.reset.allowed`;
    - event log-ul: `event_log()`, evenimentele `flow_progress` și `update_progress`, modul declanșat și cel continuu;
    - pipeline declarativ sau Structured Streaming scris de tine.
  - Modulul 7, Cost și observabilitate: alerte SQL (stările `OK`, `TRIGGERED`, `ERROR`), alerta ca task în job, detecția anomaliilor și profilarea datelor.
  - Modulul 8 (nou), Streaming avansat, AI și dezvoltare locală:
    - `foreachBatch` idempotent cu `txnAppId` și `txnVersion`, `transformWithState`;
    - funcții AI (`ai_classify`, `ai_query`) și Databricks Connect.
- **Structura:** 8 module și 26 de capitole. Capitolele sunt renumerotate. Trimiterile din texte au fost mai întâi legate de id-ul capitolului, apoi rescrise cu numerele noi (de exemplu, primul pipeline e acum capitolul 9).
- **Grile:** pe tot cursul, corecta e cea mai lungă în 20% din grile și cea mai scurtă în 14%.
- **Testul** `tools/test_courses172.js` așteaptă 8 module și 26 de lecții. Verificarea ordinii din sesiune s-a schimbat: modulul 1 are acum 8 exerciții de cod, deci un item rezolvat corect nu mai intră deloc într-o sesiune de 4.

## Cum se reconstruiește
```
node tools/build_courses172.js content/courses172.json app/assets
```

## Verificare
- `build_courses172.js`: 8 module, 26 de capitole, 26 de lecții, 104 pași ghidați, 104 itemi.
- `test_courses172.js` trece. Verificat manual în browser, la 375 px, pe lecția despre `transformWithState`.
- Nu sunt texte noi de interfață.
