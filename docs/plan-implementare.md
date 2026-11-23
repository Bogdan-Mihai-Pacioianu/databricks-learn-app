# Planul de implementare

Pornește de la `docs/plan-imbunatatiri.md`; numerele dintre paranteze trimit la problemele de acolo.

Lucrul e împărțit pe **patru piste**:
- **Pista A, aplicația:** fundament, motor, planul zilei, accesibilitate.
- **Pista B, conținutul:** loturi rescrise sau scrise de agenți, verificate automat.
- **Pista C, capitolele:** Certificare sau Domeniu → Capitol → Concept → Subconcept, cu fișa conceptului și interfața nouă.
- **Pista D, limba:** română și engleză, întâi interfața, apoi conținutul pe etape.

## Reguli comune pentru fiecare versiune

1. **Fără patch-uri noi:** din 1.54.0, `app/assets/app.js` e sursa de adevăr și se editează direct (vezi A0). Scripturile `tools/patch_*.py` rămân doar ca istoric.
2. **Teste:** fiecare schimbare vine cu un test în `tools/`, adăugat în `tools/run_all_tests.sh`. Toate verificările trebuie să treacă local.
3. **Release:** versiunea se schimbă în `app/AndroidManifest.xml` și `index.html`, iar notele în `.github/release-notes.md`. Din A1, GitHub publică doar după ce trec testele.
4. **Agenți:** cel mult 3 în paralel, ca să nu atingem limita de utilizare. Fiecare lot are un validator care rulează înainte să intre ceva în aplicație.

---

## Pista A · Aplicația

### A0 · Pregătire (în 1.54.0)

Nu schimbă nimic vizibil pentru utilizator.
- **Sursa de adevăr:** documentez în README că `app.js` e sursa de adevăr și mut scripturile `patch_*.py` în `tools/legacy/`. (52)
- **Verificare de sintaxă:** adaug `tools/check_js.js`, care verifică sintaxa tuturor fișierelor JS și caută variabile nedeclarate cu un parser simplu (acorn, din npm, cu versiunea fixată). (52)
- **Fișiere generate:** un job CI regenerează `cards.js`, `seed-lazy162.js` și `balance161.js` din surse și eșuează dacă diferă (`git diff --exit-code`). (53)

### A1 · 1.54.0 · Fundament sigur (P0 + performanță)

**Ce se schimbă:**
- **Pornire fără pierderi:** dacă `loadState` eșuează, păstrez o copie a datelor brute (`decards.state.bak-<timp>`), opresc salvarea și arăt un ecran de recuperare cu „Exportă copia”. Fiecare secțiune din `migrate()` primește propriul `try/catch`. (1)
- **Salvări vizibile:** când o salvare eșuează, apare un mesaj cu acțiunea „Exportă backup”, iar aplicația reîncearcă. (2)
- **Release după teste:** release-ul pornește doar după ce verificările de calitate trec (`workflow_run` cu `conclusion == success`). (3)
- **Fișierul întârziat:** reîncearcă o dată, scrie erorile cu `console.error` și oprește mesajul „Se pregătește…” dacă tot nu reușește. (4)
- **Graniță de eroare:** `show()` prinde excepțiile și arată un card „Ceva n-a mers · Exportă backup”. (5)
- **Salvare mai rară:** scot salvarea la fiecare atingere; rămân salvarea întârziată (debounce) și salvarea la ieșire. (48)
- **Indexuri:** `cardById`, `examForm`, `sparkById`, `fxById159`, iar `termById` reține și id-urile negăsite. (49)
- **Curățenie:** păstrez ultimele 10 simulări pe examen, șterg formularele generate pe care nu le mai folosește nicio simulare și elimin din recapitulare întrebările care nu mai există. (50)
- **Fișiere moarte:** scot `adventure-world135.png` și `adventure.css`. (51)

**Teste noi:**
- `tools/test_persistence.js` verifică:
  - progres corupt → ecran de recuperare și copie păstrată;
  - salvare eșuată → mesaj;
  - simulare veche → supraviețuiește repornirii;
  - curățarea simulărilor;
  - butonul Înapoi pe fiecare ecran.
- Un test de performanță cu un utilizator cu mult istoric: ecranul Azi sub 150 ms la procesor încetinit de 4 ori. (54)

### A2 · 1.55.0 · Motorul corect (P1)

**Ce se schimbă:**
- **Termeni:** după o greșeală, puterea termenului scade la jumătate și nu poate crește în aceeași zi. Primul răspuns corect după greșeală dă cel mult 1 zi. Exercițiile de potrivire nu mai cresc puterea. (6)
- **Atelier:** stăpânirea crește doar când exercițiul era scadent (o dată pe zi), iar coroana se dă doar dacă exercițiul e rezolvat într-o zi ulterioară. La migrare, scorurile existente se recalculează blând. (7)
- **Id-uri comune:** o funcție `canonicalQ(id)`, calculată la construire, e folosită de recapitulare, simulări, modul „greșite” și practică. Intrările existente din recapitulare se unesc: rămân cutia cea mai mică și data cea mai apropiată. (8)
- **Pregătire mai strictă:**
  - un răspuns contează doar dacă e primul sau vine la cel puțin o zi după precedentul;
  - răspunsurile lăsate goale în simulare contează ca greșite;
  - acoperirea cere min(25, 30% din domeniu);
  - simulările au pondere mai mare. (9)
- **Recapitularea:** intervalele devin 1-3-7-16-35-90 de zile, iar întrebările nu mai ies din listă. (10)
- **XP și provocări:** XP doar pentru itemi noi sau scadenți; provocarea „lecție” se bifează doar din lecții de termeni; seria se actualizează din orice sesiune încheiată. (11)

**Teste noi:** `tools/test_engine.js` verifică:
- intervalele termenilor după greșeală;
- Atelierul de două ori în aceeași zi;
- copii ale aceleiași întrebări din examene diferite;
- pregătirea la reluare imediată;
- recapitularea după cutia 3;
- XP la repetare;
- repetiția cardurilor (`nextState`).

### A3 · 1.56.0 · Un singur plan pentru azi (P1)

**Ce se schimbă:**
- **Planul zilei:** `planToday()` adună ce e scadent din toate cozile (carduri, termeni, greșeli, Atelier, domeniul slab, cursul curent) și umple un buget în minute: ~50% recapitulări, ~30% material nou, ~20% domeniul slab. (13)
- **Ecranul Azi:**
  - un singur buton principal, „Sesiunea de azi · ~N min”, cu componența planului;
  - ordinea de alegere: sesiune salvată → primul curs pentru utilizatorii noi → planul zilei;
  - restul ajunge sub „Mai mult”. (12, 45)
- **Texte corecte:** „Următorul pas” în loc de „Unde ai rămas” când progresul e zero; dublura dispare. (14)
- **Configurare:** pornește doar cu domeniile principale și are un pas nou, „Ce vrei?”: un curs sau un examen, cu dată și minute pe zi. (15, 37)
- **Sesiune scurtă:** 5 întrebări, cam 2 minute, cu recapitulările întâi; opțiunea „5” apare și la Practică. (16)
- **Examenul țintă pe Azi:**
  - numărătoare inversă;
  - pregătirea cu tendința ei;
  - „la ritmul ăsta ajungi la 80% în ~X zile”;
  - simulări propuse cu 21, 10 și 3 zile înainte de examen. (37)
- **Pagina certificării:** butoane fixate jos pentru „Test de diagnostic (15)” și „Simulare completă”. (38)
- **Ieșirea din sesiune:** mesajul „Sesiune salvată · o poți relua din Azi”. (46)

**Teste noi:** `tools/test_today.js` verifică:
- utilizator nou → un singur buton principal, care pornește cursul;
- utilizator cu greșeli scadente → planul le include;
- examen țintă → numărătoarea și recomandarea;
- sesiunea scurtă are 5 itemi.

### A4 · 1.57.0 · Accesibilitate (P2)

**Ce se schimbă:**
- **Rezultatul la întrebare:**
  - `#ls-fb` primește `role="status"` și `aria-live`, iar textul începe cu „Corect.” sau „Greșit.”;
  - variantele primesc ✓/✗ și text ascuns pentru cititorul de ecran;
  - `aria-disabled` în loc de `disabled`. (28)
- **Mesaje corecte:** „Varianta corectă era alta” la întrebările cu un răspuns; acordul corect la plural; indicația „Alege o variantă / Alege N variante” sub întrebare. (29)
- **Zoom:** scot `maximum-scale=1`. (30)
- **Cod:**
  - fontul codului la 0,85 em, minimum 13 px;
  - comutatorul „Înfășoară liniile”, reținut în setări;
  - `tabindex="0"` și `role="region"` pe blocurile de cod. (31)
- **Contrast și mărime text:**
  - contrastul titlului „De unde vine termenul”; barele de progres în tema luminoasă; (32)
  - mărimile fixe trec pe `var(--fs)`, cu minimum 12 px, plus opțiunile 1,4 și 1,6; (33)
  - culori mai închise în stilul clasic, iar explicația devine un `span` colorat ca textul. (34)
- **Butoane:** `aria-label` „Începe: <provocarea>” și minimum 48 px în stilul clasic. (35)
- **Subsolul:** feedback pe un rând jos, cu explicația în zona derulabilă; se ascunde cât timp e deschisă tastatura. (36)

**Teste:** extind `tools/qa_app.js` cu:
- `aria-live` pe feedback;
- contrast în stilul clasic și pe `.term-origin h3`;
- font minim la mărimea 1,6;
- zoom-ul activ;
- cod derulabil sau împachetat.

### A5 · 1.58.0 · Navigare și claritate (P2)

**Ce se schimbă:**
- **Tabul Învață:** subtaburile se grupează în chipuri derulabile (Cursuri · Practică · Referință). Cardurile de curs sunt pliate implicit, iar Scenarii e paginat pe module. (41)
- **Moduri:** se redenumesc „Citește / Exersează”, iar comutatorul se ascunde unde ambele moduri arată la fel. (42)
- **Vocabular:** „domeniu” peste tot, în locul lui deck sau colecție; „termen” în locul lui concept sau intrare; fiecare număr are unitatea lui. (43)
- **Dicționar:** căutarea din glosar intră în Dicționar, iar auditul și inventarul se mută în Setări → Bibliotecă și audit. (44)
- **Poziția în pagină:** se reține pe fiecare ecran și tab și se restaurează la închiderea unei ferestre. (46)
- **Statistici:** începe cu un rezumat: serie, XP pe săptămână, ce e scadent azi, pregătirea pentru examenul țintă. Atelierul primește panoul lui. (47)
- **Amestec:** în sesiunile pe domeniu, după 40% stăpânire intră 30–50% întrebări din alte domenii. Domeniul se ascunde deasupra întrebării până după răspuns, iar modul „toate” amestecă întrebările. (39)

**Teste:** extind `tools/test_tabmodes.js` și `tools/qa_app.js` cu:
- înălțimea paginilor;
- poziția restaurată după Înapoi;
- un singur cuvânt pentru același concept, verificat într-o listă.

### A6 · 1.59.0 · Încredere și Python

- **Încredere la răspuns:** butoanele opționale „Sigur / Nesigur” înainte de verificare. Greșit-dar-sigur revine a doua zi, cu explicația capcanei; corect-dar-nesigur nu contează ca stăpânit. Statistici primește un grafic de calibrare. (40)
- **Python separat:** rulează într-un Web Worker, încărcat din Blob, cu oprire la timeout. Testul trimite `sum(range(10**9))` și verifică că aplicația răspunde. (55)

### A7 · Platformă (blocat, cere o decizie)

- **Ce lipsește:** memento-urile zilnice și butonul Înapoi pe mecanismul nou de Android cer cod nativ. Repo-ul are doar `classes.dex`, deci aplicația Android nu se poate recompila. (56)
- **Opțiunea 1:** iei proiectul Android original de pe calculator și îl pui în repo.
- **Opțiunea 2:** scriu un shell nou și minimal în Kotlin, cu WebView, Bridge, notificări și back, construit cu Gradle în CI și semnat cu aceeași cheie. Efort L.
- **Până atunci:** exportul unui eveniment de calendar recurent (`.ics`) și întrebarea „Revii mâine la HH:MM?” după o sesiune.

---

## Pista B · Conținutul

| Lot | Ce | Cum | Verificare | Efort |
|---|---|---|---|---|
| B1 | Verificări noi în `qa_content.js`, înainte de orice rescriere | tiparul Da/Nu (>60% „Nu” sau corecta e singura care începe așa); trimiteri la cod care lipsește („de mai jos”, „acest cod”, „exemplului” fără bloc de cod); raportul de lungime în afara 0,85–1,15; listă de denumiri vechi (Asset Bundles, Repos, DLT, cele 4 nume de pipeline-uri); domeniile Spark rezolvate ca în aplicație | raportul arată cifrele actuale, ca bază de pornire | S |
| B2 | 12 întrebări cu cod lipsă și cele 5 semnalate | copiez codul din cardul sursă în enunț; rescriu enunțurile „În contextul X” la dbrp-047/076/085/100; gcp-041 primește enunț potrivit | B1: zero trimiteri fără cod | S |
| B3 | Conflictul de domenii la Spark | decizie pe fiecare întrebare (86), într-un fișier de corecții; QA și aplicația folosesc aceeași regulă | ponderile din aplicație și din raport coincid | S–M |
| B4 | Tiparul Da/Nu (210) și corecta cea mai scurtă (~250: AWS, Google, DE Professional, Snowflake) | 3 agenți pe loturi, cu validatorul din `work163`, extins pentru Da/Nu | corecta cea mai scurtă ≤ 30% în fiecare bancă; „Nu” corect între 35 și 65% | M |
| B5 | Denumiri consecvente | un nume canonic pe produs, cu „(fost …)” la prima mențiune; corecturi în hook | B1: zero denumiri vechi fără „fost” | S |
| B6 | Acoperire pe domenii | DE Associate: +36 Ingestie, +26 Lakeflow Jobs, +14 Guvernanță; Google: +9 Ingestie; DE Professional: +9 Scrierea codului, +6 Cost. Un agent pe certificare. | toate domeniile la ±3 puncte de ponderea oficială | L |
| B7 | Spark Developer cu cod | 40–60 de întrebări „care bloc de cod…”, completare și „ce afișează”, toate rulate cu PySpark local unde se poate | B1 + rulare | L |
| B8 | DE Professional ca scenarii | rescriu cele 70 de întrebări „În contextul X” ca scenarii cu o constrângere | lungime minimă a enunțului, fără șablon | M–L |
| B9 | Explicații | 608 explicații care repetă răspunsul primesc un „de ce” nou; 283 de întrebări primesc motive diferite pentru fiecare variantă greșită | B1: cuvinte noi în explicație ≥ 12 | L |
| B10 | Date și surse | câmpurile `status`, `ghidVersiune`, `valabilDin`, `verificatLa` la certificări; `reviewedOn` pe itemii verificați; surse pentru cardurile cert-*, d750-* și azure-*; avertisment după 90 de zile fără verificare (sugestia 6 de dinainte) | B1: lista conținutului fără sursă scade | M |

**Ordinea recomandată pentru conținut:**
1. B1, B2, B3 și B5: mici și rapide, intră în 1.54.0.
2. B4: intră în 1.55.0.
3. B6 și B10: intră în 1.56.0.
4. B7, B8 și B9: câte un lot pe versiune.

---

## Pista C · Capitole: certificări și domenii organizate pe concepte (57–60)

### Modelul de date: Atlas

Un fișier generat, `app/assets/atlas163.js`, construit de `tools/build_atlas.py`, cu noduri de forma:

```
{ id, tip: "certificare" | "domeniu" | "capitol" | "concept" | "subconcept",
  titlu: { ro, en }, rezumat: { ro, en }, parinte, copii: [...], ordine,
  pondere,            // la capitolele de certificare: ponderea oficială
  preRechizite: [...], // concepte care trebuie știute înainte
  itemi: { termeni, carduri, lectii, unitati, intrebari, laboratoare: { sql, python, spark },
           scenarii, mediu, surse },
  verificatLa }
```

**Cum se construiesc nivelurile:**
- **Certificări (9):**
  - capitolul = domeniul oficial, cu pondere;
  - conceptul = obiectivul oficial (cele 150 de obiective, care au deja `cardIds`, `questionIds` și `lessonIds`) sau un subiect din `domenii.subiecte`;
  - subconceptul = competența sau termenul.
- **Domenii tehnice:**
  - cele 71 de decks se grupează în ~12 arii: SQL și modelare, Python, Spark, Delta și lakehouse, streaming, orchestrare, cloud (Azure, AWS, GCP, Snowflake), calitate și guvernanță, infrastructură (Docker, IaC, rețele, securitate), observabilitate și performanță, AI, carieră și interviu;
  - capitolul = traseul (40) sau nivelul de curs;
  - conceptul = competența (318);
  - subconceptul = termenul.
- **Un concept, mai multe locuri:** un concept poate apărea în mai multe capitole (de exemplu Auto Loader în DE Associate cap. 2, în DP-750 cap. 3 și în domeniul Ingestie). Are o singură fișă, cu „apare în: …”.
- **Legăturile** se iau din obiective, competențe, `termCompetencyLinks`, unitățile de curs și relațiile din graful căutării.

**Raportul de construire** (`docs/atlas-acoperire.md`):
- itemi orfani, legați de niciun concept;
- concepte goale;
- concepte fără definiție, explicație, exemplu, întrebări sau laborator.

**Ținte:**
- ≥ 98% din întrebările din băncile de examen sunt legate de un concept;
- fiecare termen e accesibil;
- fiecare concept de certificare are cel puțin definiție, explicație și 3 întrebări.

### Etape

| Etapă | Versiune | Ce | Verificare |
|---|---|---|---|
| C1 | 1.57.0 | `build_atlas.py` + `atlas163.js` + raportul de acoperire; tabul nou **Hartă** (Certificări / Domenii → capitole cu progres → concepte), deocamdată doar pentru citire, lângă ecranele vechi | `tools/test_atlas.js`: capitolele fiecărei certificări sunt exact domeniile oficiale; ținta de 98%; fiecare fișă se deschide fără erori; drumul de navigare și butonul Înapoi funcționează |
| C2 | 1.57.0 | **Fișa conceptului** cu secțiunile fixe: Definiție · Explicație · Exemplu · Greșeli frecvente · În mediul de lucru · Carduri · Întrebări (pe nivel) · Laborator · Surse · Concepte legate; chipuri de navigare între secțiuni | fișa se randează pentru toate conceptele; nicio secțiune goală afișată |
| C3 | conținut, 1.57–1.58 | **Completarea golurilor:** agenți pe capitole scriu definițiile, explicațiile și exemplele lipsă, împart conceptele prea mari în subconcepte și leagă itemii orfani, într-un fișier de corecții `content/atlas_overrides.json` | validator: id-uri existente, surse oficiale, ș/ț corecte, fără duplicate; raportul de acoperire crește |
| C4 | 1.59.0 | **Mediul de lucru:** un capitol pe platformă (Databricks, Fabric, Azure, AWS, Google Cloud, Snowflake, local), cu concepte de tip „unde găsești X în interfață”, „ce cont gratuit folosești”, „comenzile de bază (CLI/SQL)”; fiecare cu sursă oficială și dată de verificare | agent + revizuire; avertisment după 90 de zile fără verificare (B10) |
| C5 | 1.59.0 | **Învață capitolul / Exersează capitolul:** sesiuni construite din capitol (lecții în ordinea prerechizitelor + termeni; carduri, întrebări și laboratoare amestecate); progresul pe nod vine din motorul unificat (A2) | `test_atlas.js` extins: sesiunea conține doar itemi din capitol; progresul crește |
| C6 | 1.60.0 | **Interfața nouă:**<br>• bara de jos devine Azi · Hartă · Exersează · Statistici · Setări;<br>• cele 12 subtaburi din Învață și tabul Carduri se mută în Hartă și Exersează;<br>• vocabularul se unifică (A5);<br>• ecranele vechi rămân accesibile o versiune, apoi se scot | `qa_app.js` + `test_tabmodes.js` adaptate; înălțimea paginilor; poziția restaurată după Înapoi |

Pista C absoarbe etapa A5 (navigare și claritate). Planul zilei din A3 și pregătirea pentru examen vor folosi capitolele: „azi: capitolul 2 · Ingestie, conceptele X și Y”.

---

## Pista D · Română și engleză (61–62)

### Interfața

- **Funcția de traducere:** `i18n.js`, cu `t(cheie, parametri)` și reguli de plural pentru română (one / few / other) și engleză (one / other). Formatele de dată și numere vin din limba aleasă (azi `ro-RO` e scris direct în cod).
- **Extragerea textelor:** `tools/extract_strings.js` găsește textele din `app.js` și module (~1 700) și generează `i18n/ro.json`. Codul trece pe `t()` modul cu modul. `i18n/en.json` se traduce cu un glosar fix: numele de produse și API-urile rămân în engleză.
- **Setarea:** „Limba aplicației: Română / English” la prima pornire și în Setări. Implicit, limba se ia din `navigator.language`. Atributul `<html lang>` se actualizează.

### Conținutul

- **Fișiere separate pe limbă:** `app/assets/i18n-en-*.js`, câte unul pe tip de conținut, cu forma `{ id: { câmp: text } }`. Se încarcă doar când limba e engleza, deci memoria nu se dublează.
- **Când lipsește traducerea:** se arată textul românesc cu eticheta „RO”.
- **Statusul fiecărei traduceri:** „tradus automat” sau „verificat”.
- **Opțiune pentru cursanții români:** „Întrebările de examen în engleză”, ca exercițiu pentru examenul real.
- **Validatorul fiecărui lot verifică:**
  - aceleași id-uri și câmpuri;
  - blocurile de cod și `inline code` identice;
  - Markdown păstrat;
  - fără diacritice românești în engleză;
  - raportul de lungime între 0,7 și 1,5;
  - termenii din glosar respectați.
- **Verificare manuală:** citesc eu 5% din fiecare lot.

### Etape

| Etapă | Versiune | Ce | Dimensiune | Verificare |
|---|---|---|---|---|
| D1 | 1.56.0 | `i18n.js`, extragerea textelor, setarea de limbă; interfața complet în engleză, conținutul încă în română cu eticheta „RO” | ~1 700 de texte | `tools/test_i18n.js`: nicio cheie lipsă; în engleză, interfața nu are text românesc (în afara conținutului marcat RO); fără depășiri la 360 px; date în formatul limbii |
| D2 | 1.57–1.58 | Titlurile și rezumatele din Atlas, certificările, termenii (1 422) | ~1,6 M caractere | validator + 5% verificat |
| D3 | 1.59–1.60 | Întrebările de examen, pe certificare, începând cu examenul țintă al utilizatorului | ~3,3 M caractere | validator; teste per bancă |
| D4 | 1.61+ | Lecțiile, unitățile de curs, cardurile | ~6,4 M caractere | validator |
| D5 | 1.62+ | Scenariile, studiile de caz, laboratoarele, Atelierul, Modele mentale | ~1,9 M caractere | validator; laboratoarele rulate din nou în engleză (`qa_sql_labs`, `qa_python_labs`) |

**Ritm:**
- Câte 3 agenți în paralel, loturi de ~100 de itemi.
- Traducerea conținutului se întinde pe mai multe sesiuni. E cel mai mare volum de lucru din plan.
- Interfața (D1) se face înaintea capitolelor (C), ca ecranele noi să fie scrise de la început cu `t()`.
- Dimensiunea APK-ului crește cu ~4 MB comprimat pentru engleză.

---

## Calendarul pe scurt

| Versiune | Aplicația | Conținutul |
|---|---|---|
| 1.54.0 | A0 + A1 · fundament sigur | B1, B2, B3, B5 |
| 1.55.0 | A2 · motorul corect | B4 |
| 1.56.0 | D1 · interfața în română și engleză (publicată) | — (B10 mutat în 1.57.0) |
| 1.57.0 | C1 + C2 · Atlas, tabul Hartă, fișa conceptului (publicată) | B10, D2 (titlurile Atlas); C3 trece în 1.58.0 |
| 1.58.0 | A3 · planul zilei și examenul țintă, pe capitole | B6, C3, D2 |
| 1.59.0 | C4 + C5 · mediul de lucru, Învață/Exersează capitolul | D3 (examenul țintă) |
| 1.60.0 | C6 · interfața nouă pe Hartă (include A5) | B7 (primul lot), D3 |
| 1.61.0 | A4 · accesibilitate | B8, D4 |
| 1.62.0 | A6 · încredere, Python separat | B9, D4–D5 |
| decizie | A7 · shell Android cu memento-uri | — |
