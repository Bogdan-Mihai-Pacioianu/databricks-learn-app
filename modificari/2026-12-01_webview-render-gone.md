# Aplicația nu se mai închide când procesul WebView se oprește

- **Stare:** îmbinat în `claude/etapa-d-private-repo-fo4avo` (`2b32ed8`); publicat în v2.10.1
- **Versiune:** 2.10.1 (versionCode 12064)
- **Branch și PR:** `fix/webview-render-gone` → `claude/etapa-d-private-repo-fo4avo`, https://github.com/Bogdan-Mihai-Pacioianu/databricks-learn-app/pull/8
- **Data:** 2026-12-01

## De ce
Testul pe emulator `inapoiRevineLaAzi` a picat intermitent după Valul 3 și a întârziat release-ul 2.10.0. Diagnosticul din test arată că logica butonului Înapoi din pagină e corectă: `window.onBackPressed()` apelat direct întoarce `true` și duce la Azi. Totuși, după Înapoi apăsat de Android, pagina nu mai răspunde (`null`), iar o dată aplicația s-a închis. Explicația cea mai probabilă: procesul WebView se oprește (memorie), iar aplicația nu trata acest caz. Fără tratare, Android închide toată aplicația, ceea ce se poate întâmpla și pe telefoane cu puțină memorie.

## Ce s-a schimbat
- **`MainActivity.kt`:**
  - `onRenderProcessGone` (API 26+): scoate și distruge WebView-ul oprit, apoi recreează activitatea, care reîncarcă pagina. Progresul se citește din SharedPreferences, ca la o pornire obișnuită. Dacă procesul se oprește de mai mult de 3 ori într-un minut, aplicația se închide cu un mesaj, ca să nu repornească la nesfârșit.
  - **Regula butonului Înapoi:** aplicația se închide doar când pagina răspunde explicit `0` („nimic de închis”). Înainte se închidea la orice alt răspuns, inclusiv când pagina nu răspundea deloc.
  - Mesaje în logcat cu eticheta `DataEngLearn`.
- **`ShellTest.kt`:**
  - `inapoiRevineLaAzi` așteaptă ecranul Azi cel mult 30 s, nu doar 1,5 s fix. Diagnosticul adăugat în 2.10.0 rămâne.
  - Test nou, `procesulWebViewOpritReincarcaPagina`: oprește procesul de randare cu `chrome://crash` și verifică faptul că aplicația nu se închide, pagina se reîncarcă și progresul salvat rămâne.
- **`qa.yml`:** când testele pe emulator pică, jobul afișează logcat-ul filtrat (aplicația, WebView, procesul de randare, memorie, excepții).

## Verificare
- Proiectul Android nu se poate construi local (lipsește SDK-ul); construirea și testele pe emulator rulează în CI, în joburile `android` și `android-test`.
- În CI pe PR #8: construirea Android trece, iar pe emulator rulează 4 teste (3 vechi și cel nou), fără niciun eșec.
