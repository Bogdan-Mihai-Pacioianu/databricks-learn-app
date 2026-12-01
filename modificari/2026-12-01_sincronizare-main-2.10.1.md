# `main` adus la zi cu v2.10.1

- **Stare:** gata
- **Versiune:** fără versiune nouă (conținutul lui `main` = v2.10.1)
- **Branch:** `claude/etapa-d-private-repo-fo4avo` îmbinat în `main`
- **Data:** 2026-12-01

## De ce
`main` rămăsese la v2.9.0 (vezi [sincronizarea precedentă](2026-12-01_sincronizare-main.md)), cu 24 de commituri în urma branch-ului de release: cursul „Databricks în practică”, curățarea codului și cele două release-uri, 2.10.0 și 2.10.1.

## Ce s-a schimbat
Ca la sincronizarea precedentă: un merge commit în `main`, cu doi părinți (vechiul `main` și branch-ul de release). După merge, conținutul lui `main` e identic, fișier cu fișier, cu cel al branch-ului de release.

## Verificare
- `git diff main claude/etapa-d-private-repo-fo4avo` e gol după merge.

## Atenție
Release-urile se fac în continuare doar de pe `claude/etapa-d-private-repo-fo4avo`. `main` rămâne iar în urmă la fiecare versiune nouă, dacă nu e sincronizat la fel.
