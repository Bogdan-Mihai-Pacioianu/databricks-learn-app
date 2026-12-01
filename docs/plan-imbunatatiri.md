# Planul de îmbunătățiri (după analiza din 23 noiembrie 2026)

Cinci agenți au analizat aplicația în paralel, fiecare din alt unghi:
- **experiența de utilizare:** toate ecranele, parcurse automat pe un telefon simulat de 390 px;
- **motorul de învățare:** toate sistemele de repetiție și de progres;
- **conținutul:** 2 593 de întrebări unice, 2 902 carduri și 1 422 de termeni;
- **codul:** salvare, performanță, erori, teste, CI;
- **accesibilitatea și motivația:** ecrane mici, font mărit, ambele teme, cititor de ecran, serie și XP.

Mai jos sunt problemele găsite, grupate pe teme și ordonate după prioritate.
- **Impact:** mare, mediu sau mic.
- **Efort:** S, M sau L (mic, mediu, mare).
- **Sursa:** sursa fiecărei constatări e notată la fiecare problemă: UX, Motor, Conținut, Cod sau A11y.

## Rezolvat deja

- **Simulări șterse la pornire (Cod):** în 1.52.0–1.53.0, simulările salvate pe formularele DE Professional, AWS, Google și Snowflake erau șterse la fiecare pornire. Arhiva de întrebări de care depindeau se încărca abia după primul ecran.
  - Reparat în **1.53.1**, cu un test care repornește pagina și verifică.
  - Simulările deja șterse nu se pot recupera din aplicație.

## P0 · Siguranța datelor

| # | Problemă | Dovadă | Impact | Efort |
|---|---|---|---|---|
| 1 | Dacă citirea progresului eșuează, aplicația pornește de la zero și suprascrie datele vechi la prima salvare | `loadState` prinde orice excepție din `JSON.parse` sau `migrate()` și pune `defaultState()`. `migrate()` are acces la conținut fără verificări (`validGeneratedForm`). (Cod) | mare | S |
| 2 | Salvările eșuate nu se văd | `flush()` nu anunță nimic. `Bridge.save` e tratat ca reușit chiar dacă nu întoarce nimic. (Cod) | mare | S |
| 3 | Un release se poate publica fără ca testele să treacă | `release.yml` și `qa.yml` rulează în paralel, fără legătură între ele. (Cod) | mare | S |
| 4 | Încărcarea întârziată ascunde erorile și nu reîncearcă | Callback-urile sunt în `try{}catch(e){}`. Dacă fișierul nu se încarcă, căutarea rămâne la „Se pregătește…”. (Cod) | mediu | S |
| 5 | Nu există o graniță de eroare la randare | `show()` și funcțiile `render*` nu au `try/catch`, deci o excepție lasă ecranul gol. (Cod) | mediu | S |

## P1 · Corectitudinea învățării (bug-uri în motor)

| # | Problemă | Dovadă | Impact | Efort |
|---|---|---|---|---|
| 6 | Un termen greșit își recapătă intervalul complet după câteva minute | `markTerm` nu marchează ziua greșelii. Termenul e reluat la finalul lecției, crește înapoi la puterea 5 și primește 35 de zile. (Motor) | mare | S |
| 7 | Stăpânirea în Atelier poate ajunge la 100 într-o singură ședință | `fxRecord159` dă +25 la fiecare răspuns corect, fără limită pe zi, și se acordă coroane după un singur răspuns. (Motor) | mare | S |
| 8 | Copiile aceleiași întrebări din examene diferite sunt urmărite separat | 196 de întrebări au 276 de copii. Recapitularea, simulările și modul „greșite” folosesc id-ul copiei; domeniile și pregătirea folosesc id-ul comun. (Motor) | mare | S–M |
| 9 | Scorul de pregătire se poate umfla | Contează doar ultimul răspuns, iar întrebarea se poate relua imediat după ce i-ai văzut explicația. Acoperirea e plină de la 12 răspunsuri, iar întrebările lăsate fără răspuns în simulare nu contează. (Motor) | mare | S–M |
| 10 | O întrebare iese definitiv din recapitulare după 3 răspunsuri corecte (~11 zile) | Nu mai revine niciodată, deci se poate uita. Ar trebui intervale lungi (16 → 35 → 90 de zile). (Motor) | mediu | S |
| 11 | XP-ul, provocările și seria răsplătesc repetarea, nu munca utilă | Aceleași întrebări aduc +2 XP la nesfârșit, iar provocarea „lecție” se bifează din Atelier. Seria se actualizează doar din lecții. (Motor) | mediu | S |

## P1 · Un singur plan pentru azi

| # | Problemă | Dovadă | Impact | Efort |
|---|---|---|---|---|
| 12 | Ecranul Azi are 12–15 butoane care pornesc ceva, dintre care 3–5 mari | Utilizatorul nou vede „Începe cursul SQL”, dar și „Continuă lecția” spre Spark. Pagina are 3,5 ecrane. (UX, Motor, A11y) | mare | M |
| 13 | „Sesiunea de azi” ignoră cozile importante | `buildDaily` nu include recapitularea greșelilor, Atelierul, domeniul slab sau cursurile. Obiectivul se măsoară în XP, nu în ce era de făcut. (Motor) | mare | M |
| 14 | Mesajele „Continuă de unde ai rămas” și „Unde ai rămas” apar și la un utilizator nou | `undeAiRamas()` întoarce pașii următori, nu progresul, iar cele două liste se repetă una pe alta. (UX) | mare | S |
| 15 | Prima sesiune aruncă termeni avansați din toate domeniile | Configurarea bifează implicit 71 din 71 de domenii, deci sesiunea începe cu „Pseudonimizare”, „KQL summarize grain”. (UX) | mare | M |
| 16 | Nu există o sesiune scurtă pentru drum | Sesiunile au minimum 8–10 itemi, iar opțiunile de număr pornesc de la 10. (A11y) | mediu | S |

## P1 · Calitatea conținutului

| # | Problemă | Dovadă | Impact | Efort |
|---|---|---|---|---|
| 17 | La întrebările Da/Nu, răspunsul corect e aproape mereu „Nu” | 196 din 210, în toate băncile; în 207 e singura variantă care începe așa. (Conținut) | mare | M |
| 18 | Varianta corectă e prea des cea mai scurtă | Google 60%, AWS 54%, DE Professional 34%, Snowflake 33%. (Conținut) | mare | M |
| 19 | Întrebări care trimit la un fragment de cod care lipsește | 12 întrebări: „definiția de mai jos”, „acest cod”, „exemplului”, plus q138-gcp-qa-041 cu fragment nepotrivit. Cauza: 46 de întrebări „application” n-au preluat codul din card. (Conținut) | mare | S |
| 20 | Domeniile Spark Developer se contrazic | 86 de întrebări au alt domeniu în lista de domenii a întrebării decât în tabelul de corecții (`examQuestionDomainOverrides`). Aplicația arată Spark SQL 34% față de 20% oficial, iar raportul QA arată alte cifre. (Conținut) | mare | S–M |
| 21 | Acoperirea pe domenii e sub pondere | DE Associate: Ingestie 13% / 21%, Lakeflow Jobs 10% / 16%, Guvernanță 12% / 15%. Google: Ingestie 20% / 25%. DE Professional: Scrierea codului 19% / 23%. (Conținut) | mare | L |
| 22 | Spark Developer nu are întrebări cu cod | 0 din 205, deși examenul real e plin de „care bloc de cod…”. (Conținut) | mare | L |
| 23 | Denumiri de produse inconsecvente | Asset Bundles apare 29× fără noul nume, pipeline-urile au 4 denumiri, iar „Databricks Repos” e folosit fără „Git folders”. (Conținut) | mediu | S |
| 24 | Explicații care doar repetă răspunsul | 608 întrebări (23%); 283 au aceeași explicație la toate variantele greșite. (Conținut) | mediu | L |
| 25 | DE Professional e mai mult recunoaștere decât scenarii | 44% dintre întrebări urmează șablonul „În contextul X: …?”. (Conținut) | mediu | M–L |
| 26 | Conținut fără sursă | 921 de carduri (32%), dintre care cert-* și d750-* fac afirmații despre examene; plus laboratoarele. (Conținut) | mediu | M–L |
| 27 | Certificările nu au câmpuri pentru versiunea ghidului și data verificării | Totul e text liber, deci nu se poate verifica automat dacă un ghid e vechi. (Conținut) | mic–mediu | S |

## P2 · Accesibilitate și lizibilitate

| # | Problemă | Dovadă | Impact | Efort |
|---|---|---|---|---|
| 28 | Rezultatul la o întrebare nu e anunțat, iar corect/greșit se vede doar prin culoare | `#ls-fb` nu are `aria-live`, iar variantele se dezactivează și ies din ordinea tastaturii. (A11y) | mare | S |
| 29 | Mesajul „Ai omis 1 variante corecte” apare la întrebările cu un singur răspuns | `verificaExamen`. (UX, A11y) | mare | S |
| 30 | Mărirea cu două degete e blocată | `maximum-scale=1` în `index.html`. (A11y) | mare | S |
| 31 | Codul e greu de citit pe ecran mic | Codul are aceeași mărime ca textul, iar un bloc poate fi de 2,5 ori mai lat decât ecranul. Nu există opțiune de împachetare a liniilor, iar blocul nu se poate derula cu tastatura. (A11y) | mare | M |
| 32 | Titlul „De unde vine termenul” e aproape invizibil | Contrast 1,1:1 în stilul retro, pe fiecare termen nou. (UX) | mare | S |
| 33 | Mărimea textului nu se aplică peste tot | Multe etichete rămân la 10–11 px, iar maximul setării e 1,25. (A11y) | mediu | S–M |
| 34 | Contrast insuficient în stilul clasic | Butoane principale la 3,7:1; explicații roșii pe fond roșu. (A11y) | mediu | S |
| 35 | Butoane cu același nume („Începe” ×3) și butoane prea mici în stilul clasic | (A11y) | mediu | S |
| 36 | Subsolul cu răspunsul ocupă 145–188 px | Cu tastatura deschisă rămân 217 px pentru întrebare. (A11y) | mediu | M |

## P2 · Examenul țintă

| # | Problemă | Dovadă | Impact | Efort |
|---|---|---|---|---|
| 37 | Nu poți alege un examen și o dată | Nu există numărătoare inversă, ritm sau plan săptămânal. (A11y, Motor) | mare | M |
| 38 | Pagina certificării nu are un început clar | Testele sunt îngropate în „04 · Teste și sesiuni”. Nu există un test de diagnostic pentru cine abia începe. (UX) | mediu | S |
| 39 | Sesiunile sunt pe blocuri, fără amestec | Domeniul apare deasupra întrebării și sugerează răspunsul. Modul „toate” nu amestecă întrebările. (Motor) | mediu | S |
| 40 | Nu există un nivel de încredere la răspuns („sigur/nesigur”) | (Motor) | mediu | M |

## P2 · Navigare și claritate

| # | Problemă | Dovadă | Impact | Efort |
|---|---|---|---|---|
| 41 | Tabul Învață are 12 subtaburi și pagini lungi | ~460 px de antet; Cursuri are 14 000 px, Scenarii 16 000–38 000 px. (UX) | mare | M |
| 42 | Același cuvânt înseamnă două lucruri, iar unele moduri nu schimbă nimic | „Învață” e și tab, și mod. În Atelier, modul Practică arată exact același conținut. (UX) | mediu | S |
| 43 | Vocabular inconsecvent | domeniu / deck / colecție; termeni / concepte / intrări; numărători diferite pentru același domeniu. (UX) | mediu | M |
| 44 | Glosarul și Dicționarul se suprapun, iar statisticile de audit sunt arătate cursanților | (UX) | mediu | S |
| 45 | Puncte de intrare dublate | Căutarea, favoritele și cele 4 intrări spre recapitulare apar în mai multe locuri. (UX) | mediu | S |
| 46 | Butonul Înapoi pierde poziția în pagină | Ieșirea dintr-o sesiune nu confirmă nimic. (UX) | mediu | S |
| 47 | Statistici începe cu panouri de Atelier, nu cu imaginea de ansamblu | (UX) | mic–mediu | S |

## P2 · Performanță

| # | Problemă | Dovadă | Impact | Efort |
|---|---|---|---|---|
| 48 | Tot progresul se salvează la fiecare atingere | `save(true)` la click pe sesiune: 71 ms la un utilizator cu mult istoric. Pe Android, fiecare salvare rescrie tot fișierul de preferințe. (Cod) | mare | S |
| 49 | Căutări liniare pe căi fierbinți | `cardById` copiază 2 884 de carduri la fiecare apel, iar `weakItems` îl apelează pentru fiecare intrare din jurnal. Același tipar apare la `examForm`, `sparkById` și `fxById159`. (Cod) | mediu | S |
| 50 | Progresul crește fără limită | Simulările și formularele generate nu se curăță niciodată. (Cod, Motor) | mediu | S–M |
| 51 | Fișiere moarte în APK | `adventure-world135.png` (2,7 MB) și `adventure.css` nu se folosesc; `learningLinks` (2 MB) se încarcă la pornire. (Cod) | mic | S |

## P3 · Structură și platformă

| # | Problemă | Impact | Efort |
|---|---|---|---|
| 52 | `app.js` nu se mai poate reconstrui din lanțul de patch-uri; nu există niciun linter (Cod) | mediu | L |
| 53 | Fișierele generate (21–31 MB) sunt în git, iar nimic nu verifică dacă se potrivesc cu sursele (Cod) | mediu | M |
| 54 | Lipsesc teste pentru: repetiția cardurilor, simulări, progres corupt, salvări eșuate, butonul Înapoi, Python în browser (Cod) | mediu | M |
| 55 | Python rulează pe firul principal; un `sum(range(10**9))` blochează aplicația (Cod) | mic–mediu | M |
| 56 | Nu există memento-uri. Butonul Înapoi folosește un mecanism Android depreciat. Ambele cer cod nativ, dar repo-ul are doar `classes.dex`, nu sursa Java a aplicației (Cod, A11y) | mare pentru obicei | L |

## P1 · Organizarea pe capitole (cerință nouă)

Informația despre același subiect e împrăștiată în prea multe locuri.
- **Unde stă azi:**
  - termeni (1 422): definiție, detaliu, exemplu;
  - carduri (2 902);
  - lecții (394) și unități de curs (183, în 41 de cursuri);
  - competențe (318) și obiective de examen (150);
  - domeniile oficiale ale certificărilor, cu subiecte;
  - laboratoare SQL (124), Python (62) și Spark;
  - scenarii și studii de caz.
- **Cum ajungi la ea:** fiecare tip are ecranul lui, în cele 12 subtaburi din Învață.
- **Ce lipsește:** nu există un loc unde să vezi „tot ce trebuie să știu despre X”, nici o ierarhie clară de capitole.

| # | Ce lipsește | Ce avem deja și se poate refolosi | Impact | Efort |
|---|---|---|---|---|
| 57 | O ierarhie unică: **Certificare sau Domeniu tehnic → Capitol → Concept → Subconcept** | Domeniile oficiale și subiectele (`certificari.domenii`); obiectivele (150), legate deja de carduri, întrebări și lecții; competențele (318), legate de termen, carduri, întrebări, scenariu și unități de curs; traseele (40); graful căutării (10 400 de noduri, cu relații) | mare | L |
| 58 | O **fișă a conceptului** cu toată informația în aceeași ordine: definiție → explicație → exemplu → greșeli frecvente → în mediul de lucru → carduri → întrebări → laborator → surse → concepte legate | Câmpurile există deja, dar împrăștiate: `term.d/detail/example`, `lectii.explicatie/greseli`, `units.understand/detail/workedExample` | mare | M |
| 59 | Capitole **„Mediul de lucru”** pe platformă: Databricks, Microsoft Fabric, Azure, AWS, Google Cloud, Snowflake și local (Docker, Python, Spark, dbt). Fiecare explică interfața, ce cont gratuit poți folosi, unde găsești fiecare lucru și comenzile de bază | Aproape nimic: e conținut nou, cu surse oficiale și dată de verificare | mare | L |
| 60 | O **interfață organizată după ierarhie**, în locul celor 12 subtaburi: o „Hartă” cu Certificări / Domenii, capitolele cu progres, fișa conceptului și butoanele „Învață capitolul” și „Exersează capitolul” | Înlocuiește problemele 41–45 (navigarea din Învață) | mare | L |

## P1 · Limba aplicației: română și engleză (cerință nouă)

| # | Ce | Dimensiune | Impact | Efort |
|---|---|---|---|---|
| 61 | **Interfața în două limbi**, cu setarea „Română / English” la prima pornire și în Setări | ~1 700 de texte în `app.js` și modulele lui, plus formatele de dată și plurale. Azi `ro-RO` e scris direct în cod. | mare | M |
| 62 | **Conținutul în engleză** | ~13,2 milioane de caractere:<br>• termeni 1,5 M<br>• carduri 3,7 M<br>• întrebări 3,3 M<br>• lecții 1,9 M<br>• cursuri 0,8 M<br>• scenarii 0,9 M<br>• restul 1,1 M<br>Se face pe etape, cu revenire la textul românesc unde traducerea lipsește. | mare | L (pe mai multe versiuni) |

Un câștig în plus: examenele reale sunt în engleză. Și un cursant român ar putea activa „întrebări în engleză” ca exercițiu pentru examen.

## Ce funcționează bine

Nu trebuie schimbat:
- **Afișare:** nicio depășire orizontală la 360–412 px; contururile de focus sunt vizibile.
- **Animații:** setarea „mișcare redusă” e respectată.
- **Navigare:** bara de jos se folosește bine cu o mână, iar sesiunile se reiau corect.
- **Siguranță:**
  - nu există cod executat din text (`eval`) în afara Python;
  - HTML-ul generat din conținut e protejat;
  - importul de backup e defensiv;
  - aplicația nu are permisiune de internet.
- **Certificări retrase sau schimbate:** sunt prezentate corect: DP-203 ca istoric, COF-C02 → COF-C03.
