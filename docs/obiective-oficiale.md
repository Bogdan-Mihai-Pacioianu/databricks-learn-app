# Obiectivele oficiale Databricks în aplicație

Generat de `tools/build_objectives.py` din `content/objectives168.json` (revizuit 2026-11-30). Nu edita manual.

- **Direct:** lecție și exercițiu în conceptele asociate din Hartă și cel puțin 3 întrebări din bancă potrivite cu expresia obiectivului.
- **Parțial:** există materiale, dar sub prag. Potrivirea după cuvinte cheie e o estimare: o întrebare găsită nu dovedește că obiectivul e predat complet.
- Conceptele din Hartă (SEED.objectives) rămân neschimbate; obiectivele oficiale sunt un strat separat, afișat pe pagina examenului.

## Databricks Certified Data Engineer Associate

Ghid: https://www.databricks.com/sites/default/files/2026-10/Databricks-Certified-Data-Engineer-Associate-Exam-Guide-August-2026.pdf (actualizat 2026-08-06). 33 obiective oficiale.

| # | Obiectiv | Întrebări legate | Lecție și exercițiu (din conceptele asociate) | Acoperire |
|---|---|---:|---|---|
| 1.1 | Componentele de bază ale platformei: arhitectura, Delta Lake și Unity Catalog. | 16 | da | Direct |
| 1.2 | Tipurile de compute (serverless, job, all-purpose, SQL warehouse), limitele și costul lor, și alegerea potrivită pentru fiecare workload. | 15 | da | Direct |
| 2.1 | Tiparele de ingestie (batch, streaming, incremental) și sursele: fișiere locale, conectori Lakeflow Connect standard și gestionați. | 22 | da | Direct |
| 2.2 | COPY INTO pentru încărcare incrementală și idempotentă din cloud storage în tabele Unity Catalog. | 21 | da | Direct |
| 2.3 | Auto Loader cu impunerea și evoluția schemei, în modurile directory listing și file notification. | 37 | da | Direct |
| 2.4 | Configurarea Lakeflow Connect pentru ingestie fiabilă din surse enterprise. | 9 | da | Direct |
| 2.5 | Clienți JDBC/ODBC sau REST în notebook-uri, orchestrați cu Lakeflow Jobs. | 7 | da | Direct |
| 2.6 | Alegerea între Auto Loader, Lakeflow Connect, conectori parteneri și alte metode, după volum, frecvență, tipuri de date și guvernanță. | 7 | da | Direct |
| 2.7 | Ingestia datelor semi-structurate și nestructurate (JSON, date imbricate) în tabele Delta guvernate. | 17 | da | Direct |
| 3.1 | Curățarea datelor din bronze în silver: NULL-uri, tipuri standardizate. | 5 | da | Direct |
| 3.2 | Combinarea DataFrame-urilor: inner, left, broadcast și cross join, chei multiple, union și union all. | 22 | da | Direct |
| 3.3 | Manipularea coloanelor și rândurilor: adăugare, eliminare, split, redenumire, filtre, explode. | 13 | da | Direct |
| 3.4 | Deduplicare și agregări: count, approx_count_distinct, mean, summary. | 41 | da | Direct |
| 3.5 | Parametrii de bază de reglaj Spark și re-măsurarea performanței. | 8 | da | Direct |
| 3.6 | Obiectele gold: materialized view, view, streaming table și tabel; diferențele și construirea lor. | 17 | da | Direct |
| 3.7 | Verificări de calitate și reguli de validare pentru silver și gold (expectations). | 18 | da | Direct |
| 4.1 | Fluxuri de control în Lakeflow Jobs: retry, If/else, For each. | 26 | da | Direct |
| 4.2 | Taskurile uzuale (notebook, SQL, dashboard, pipeline) și dependențele lor în graful DAG. | 83 | da | Direct |
| 4.3 | Programarea joburilor și tipurile de declanșatoare: scheduled, file arrival, table update. | 63 | da | Direct |
| 4.4 | Alegerea între declanșatoare pe timp și declanșatoare pe date. | 13 | da | Direct |
| 5.1 | Git folders (fostele Repos): branch-uri, commit, push, pull request. | 7 | da | Direct |
| 5.2 | Variabile și suprascrieri pe target în Declarative Automation Bundles, pentru dev, test și prod. | 16 | da | Direct |
| 5.3 | Deploy cu Declarative Automation Bundles pentru joburi, pipeline-uri și alte resurse. | 11 | da | Direct |
| 5.4 | Databricks CLI: bundle validate, deploy, run în CI/CD. | 4 | da | Direct |
| 6.1 | Tendințele de performanță din istoricul rulărilor. | 4 | da | Direct |
| 6.2 | Monitorizarea în UI-ul Lakeflow Jobs: stări, graful de taskuri, durate, rata de eșec. | 19 | da | Direct |
| 6.3 | Skew, shuffle și spill citite din metricile pe stage din Spark UI. | 22 | da | Direct |
| 6.4 | Liquid Clustering și predictive optimization. | 4 | da | Direct |
| 6.5 | Diagnosticul erorilor de pornire a clusterului, al conflictelor de librării și al OOM. | 3 | da | Direct |
| 7.1 | Tabele gestionate vs. externe: creare, modificare, ștergere și conversie (SET MANAGED / UNSET MANAGED). | 30 | da | Direct |
| 7.2 | GRANT și REVOKE pe niveluri ale ierarhiei. Atenție: comanda SQL DENY nu e suportată de Unity Catalog (doar hive_metastore); singurul DENY în UC e politica ABAC DENY, în Beta. | 41 | da | Direct |
| 7.3 | Măștile pe coloană și filtrele pe rând, pe grupuri de utilizatori. | 8 | da | Direct |
| 7.4 | Politicile ABAC din Unity Catalog, cu governed tags, pentru filtrare și mascare centralizată. | 3 | da | Direct |

Total: direct 33

## Databricks Certified Data Engineer Professional

Ghid: https://www.databricks.com/sites/default/files/2026-10/Databricks-Certified-Data-Engineer-Professional-Exam-Guide-9-Oct-2026.pdf (actualizat 2026-10-09). 45 obiective oficiale.

| # | Obiectiv | Întrebări legate | Lecție și exercițiu (din conceptele asociate) | Acoperire |
|---|---|---:|---|---|
| 1.1 | Structura proiectelor Python pentru Declarative Automation Bundles, modulară și pregătită pentru CI/CD. | 13 | da | Direct |
| 1.2 | Depanarea conflictelor de dependențe și a instalărilor eșuate (PyPI, wheel, arhive). | 36 | da | Direct |
| 1.3 | UDF-uri Pandas, Python și SQL, inclusiv funcții Unity Catalog. | 7 | da | Direct |
| 1.4 | Pipeline-uri de streaming pentru producție cu Lakeflow Pipelines și Auto Loader. | 18 | da | Direct |
| 1.5 | Automatizarea ETL cu Lakeflow Jobs prin UI, API și CLI. | 8 | da | Direct |
| 1.6 | Streaming table vs. materialized view după latență, cost și reîmprospătare. | 6 | da | Direct |
| 1.7 | Pipeline-uri CDC cu AUTO CDC (fostul APPLY CHANGES), SCD tip 1 și 2. | 9 | da | Direct |
| 1.8 | Structured Streaming vs. Spark Declarative Pipelines, după constrângerile operaționale. | 5 | da | Direct |
| 1.9 | Lakeflow Jobs cu If/else și For each. | 3 | da | Direct |
| 1.10 | Compute și configurație: mediile serverless, dependențe, performance mode, taskuri cu memorie mare, auto-optimizare. | 8 | da | Direct |
| 1.11 | Teste unitare și de integrare: assertDataFrameEqual, assertSchemaEqual, DataFrame.transform. | 6 | da | Direct |
| 1.12 | Streaming cu stare: watermark, output modes, foreachBatch, checkpoint. | 28 | da | Direct |
| 2.1 | Ingestia formatelor Delta, Parquet, JSON, Iceberg, CSV, Binary din Kafka, Kinesis, Pub/Sub și cloud storage. | 6 | da | Direct |
| 2.2 | CDC incremental în Lakeflow Pipelines cu țintă Delta sau Iceberg. | 9 | da | Direct |
| 2.3 | CDC din SQL Server, MySQL, PostgreSQL cu Lakeflow Connect. | 6 | da | Direct |
| 2.4 | OpenSharing (D2D și Databricks-to-Open) și Clean Rooms. | 11 | da | Direct |
| 2.5 | Lakehouse Federation cu permisiuni UC și credențiale la nivel de conexiune. | 14 | da | Direct |
| 3.1 | Transformări avansate: window functions, join-uri, agregări. | 8 | da | Direct |
| 3.2 | Date semi-structurate cu VARIANT, parse_json și variant_get. | 5 | da | Direct |
| 3.3 | Funcții AI (ai_query) pentru îmbogățire și clasificare în pipeline. | 4 | da | Direct |
| 3.4 | Expectations: carantină, drop sau fail pentru înregistrări invalide. | 12 | da | Direct |
| 4.1 | Tabelele de sistem (billing, compute, access, lakeflow) pentru cost, audit și monitorizare. | 14 | da | Direct |
| 4.2 | REST API, CLI și SDK pentru monitorizarea joburilor și pipeline-urilor. | 8 | da | Direct |
| 4.3 | Event log-ul pipeline-ului pentru sănătate și calitatea datelor. | 4 | da | Direct |
| 4.4 | Lakehouse alerts pentru metrici, calitate, cost, sănătatea warehouse-ului, audit. | 4 | da | Direct |
| 4.5 | Starea și metricile joburilor din UI și Jobs API. | 5 | da | Direct |
| 5.1 | Cum reduc mentenanța tabelele gestionate UC, predictive optimization și Liquid Clustering. | 7 | da | Direct |
| 5.2 | Deletion vectors, Liquid Clustering sau CLUSTER BY AUTO după tiparul de acces. | 9 | da | Direct |
| 5.3 | Delta cache pentru citiri repetate. | 10 | da | Direct |
| 5.4 | Change Data Feed pentru schimbări la nivel de rând. | 6 | da | Direct |
| 5.5 | Query profile: data skipping, strategii de join, shuffle. | 13 | da | Direct |
| 5.6 | Liquid Clustering vs. partiționare/ZORDER. | 17 | da | Direct |
| 6.1 | ACL-uri cu least privilege pe obiectele UC și resursele workspace-ului. | 20 | da | Direct |
| 6.2 | Politici ABAC cu governed tags, la scară. | 5 | da | Direct |
| 6.3 | Anonimizare și pseudonimizare: hashing, tokenizare, suprimare, generalizare. | 6 | da | Direct |
| 6.4 | Pipeline conform: detectarea și mascarea PII în batch și streaming. | 7 | da | Direct |
| 6.5 | Purjarea datelor pentru GDPR: ștergere, VACUUM, retenție. | 28 | da | Direct |
| 7.1 | Tags și comments în Unity Catalog pentru descoperire. | 14 | da | Direct |
| 7.2 | Moștenirea permisiunilor în Unity Catalog. | 4 | da | Direct |
| 8.1 | Diagnostic cu Spark UI, loguri de cluster, tabele de sistem și query profile. | 22 | da | Direct |
| 8.2 | Repair runs și suprascrierea parametrilor. | 20 | da | Direct |
| 8.3 | Deploy cu Declarative Automation Bundles. | 8 | da | Direct |
| 8.4 | CI/CD bazat pe Git folders (fostele Repos). | 3 | da | Direct |
| 9.1 | Layout de tabele Delta/Iceberg: partiționare după granularitate, clustering după acces, compactare. | 25 | da | Direct |
| 9.2 | Modele dimensionale cu materialized views și Unity Catalog Metric Views. | 26 | da | Direct |

Total: direct 45
