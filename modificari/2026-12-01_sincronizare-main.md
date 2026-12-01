# `main` adus la zi cu v2.9.0

- **Stare:** gata
- **Versiune:** fără versiune nouă (conținutul lui `main` = v2.9.0)
- **Branch:** `claude/etapa-d-private-repo-fo4avo` îmbinat în `main`
- **Data:** 2026-12-01

## De ce
`main` rămăsese la 1.53.0, plus PR-ul #2 (obiectivele oficiale făcute peste baza veche). Aplicația reală (Hartă, engleză, proiectul Android) e pe branch-ul de release. Cine deschidea repo-ul pe `main` vedea o versiune veche.

## Ce s-a schimbat
- Merge commit în `main` cu doi părinți: vechiul `main` și branch-ul de release. Istoricul ambelor rămâne.
- Conținutul lui `main` după merge e identic cu cel al branch-ului de release, fișier cu fișier. Fișierele din PR-ul #2 care nu există pe release (`content/objectives163.json`, `app/assets/objectives163.js`, `tools/patch_objectives.py`) au fost scoase: v2.9.0 le înlocuiește cu `objectives168`.

## Verificare
- `git diff main claude/etapa-d-private-repo-fo4avo` e gol după merge.

## Rămas de făcut / atenție
- Release-urile se fac în continuare doar de pe `claude/etapa-d-private-repo-fo4avo` (jobul `release` din `qa.yml`). `main` nu publică nimic.
- `main` va rămâne iar în urmă la fiecare versiune nouă, dacă nu e sincronizat la fel.
