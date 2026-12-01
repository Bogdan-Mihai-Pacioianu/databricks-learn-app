# Obiectivele oficiale Databricks, făcute peste `main` (PR #2)

- **Stare:** înlocuit de [v2.9.0](2026-12-01_v2.9.0-obiective-oficiale.md). PR-ul #2 a fost îmbinat în `main`, care nu e branch-ul de release.
- **Versiune:** fără versiune nouă
- **Branch și PR:** `content/obiective-oficiale-databricks` → `main`, https://github.com/Bogdan-Mihai-Pacioianu/databricks-learn-app/pull/2
- **Data:** 2026-11-30 – 2026-12-01

## De ce
Programa examenelor Databricks DE Associate și DE Professional era formată din teme parafrazate (22 + 27), nu din obiectivele din ghidurile oficiale (33 + 45). Cerința: conținut aliniat la ghiduri, verificat doar în docs.databricks.com.

## Ce s-a schimbat
- `content/objectives163.json`: cele 78 de obiective oficiale, cu textul exact din ghid, rezumat în română, temele vechi asociate, expresii de potrivire a întrebărilor și surse verificate.
- `tools/build_objectives.py`, `tools/patch_objectives.py`: înlocuiau la pornire obiectivele vechi cu cele oficiale.
- `content/exam158_dbrp_obiective.json` (49 de întrebări) și `content/exam158_dbra_obiective.json` (10 întrebări).
- 4 întrebări Professional mutate în secțiunea din ghid (AUTO CDC, Change Data Feed).

## Verificare
- Verificat în browser. CI-ul `qa` a trecut pe PR.

## Rămas de făcut / atenție
- **Greșeala de bază:** lucrul s-a făcut peste `main` (1.53.0). Aplicația reală se dezvoltă pe `claude/etapa-d-private-repo-fo4avo` (2.8.0 la acea dată), singurul branch de pe care se publică release-uri.
- Pe 2.8.0, înlocuirea obiectivelor ar fi rupt Harta (Atlas): 330 de legături întrebare → concept și 49 de fișe din `content/atlas_overrides.json` folosesc id-urile vechi. De aceea v2.9.0 adaugă obiectivele oficiale ca strat separat.
- **Lecția:** înainte de orice modificare, verifică pe ce branch se dezvoltă și de pe care se face release-ul (`.github/workflows/qa.yml`, jobul `release`).
