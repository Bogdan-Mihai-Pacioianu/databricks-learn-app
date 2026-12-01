# Jurnalul modificărilor

Câte un fișier pentru fiecare actualizare sau modificare a aplicației, ca să se vadă repede ce s-a schimbat, de ce și unde. E punctul de pornire pentru context într-o sesiune nouă de lucru.

## Regula

- **Un fișier pe modificare:** `AAAA-LL-ZZ_titlu-scurt.md`, de exemplu `2026-12-01_v2.9.0-obiective-oficiale.md`. Data e ziua în care a început lucrul. Ordinea alfabetică e și ordinea cronologică.
- **Se scrie odată cu modificarea**, în același commit sau PR, nu după.
- **Modificările abandonate rămân**, cu starea „abandonat” și motivul. Sunt context util.

## Ce conține fiecare fișier

```markdown
# Titlu

- **Stare:** în lucru / gata / publicat în vX.Y.Z / abandonat
- **Versiune:** X.Y.Z (sau „fără versiune nouă”)
- **Branch și PR:** nume-branch, link PR
- **Data:** AAAA-LL-ZZ

## De ce
Problema sau cererea, pe scurt.

## Ce s-a schimbat
Lista schimbărilor, cu fișierele principale.

## Cum se reconstruiește
Comenzile pentru fișierele generate, dacă e cazul.

## Verificare
Ce s-a verificat și ce nu.

## Rămas de făcut / atenție
Limite, decizii amânate, capcane pentru următoarea modificare.
```

## Index

| Data | Fișier | Versiune | Stare |
|---|---|---|---|
| 2026-11-30 | [Obiectivele oficiale pe main (PR #2)](2026-11-30_obiective-oficiale-pe-main.md) | fără versiune nouă | înlocuit de v2.9.0 |
| 2026-12-01 | [v2.9.0: obiectivele oficiale Databricks](2026-12-01_v2.9.0-obiective-oficiale.md) | 2.9.0 | publicat |
| 2026-12-01 | [`main` adus la zi cu v2.9.0](2026-12-01_sincronizare-main.md) | fără versiune nouă | gata |
| 2026-12-01 | [Cursul „Databricks în practică” (Valul 1)](2026-12-01_curs-databricks-in-practica.md) | 2.10.0 | gata |
| 2026-12-01 | [Cursul „Databricks în practică” (Valul 2)](2026-12-01_curs-databricks-valul-2.md) | 2.10.0 | gata |
| 2026-12-01 | [Cursul „Databricks în practică” (Valul 3)](2026-12-01_curs-databricks-valul-3.md) | 2.10.0 | gata |
| 2026-12-01 | [Calitatea codului: cod mort și regula `no-unused-vars`](2026-12-01_calitate-cod.md) | 2.10.0 | gata |
| 2026-12-01 | [v2.10.0: cursul „Databricks în practică”](2026-12-01_v2.10.0-curs-databricks.md) | 2.10.0 | publicat |
| 2026-12-01 | [Aplicația nu se mai închide când procesul WebView se oprește](2026-12-01_webview-render-gone.md) | 2.10.1 | publicat |
| 2026-12-01 | [`main` adus la zi cu v2.10.1](2026-12-01_sincronizare-main-2.10.1.md) | fără versiune nouă | gata |
