## Ce e nou

- **2.2.0 · Cardurile în engleză:** toate cele 2 902 de carduri (întrebare și răspuns) sunt traduse. Primele 48 de lecții sunt și ele în engleză; restul lecțiilor urmează în 2.3.0 și până atunci apar în română, cu eticheta „RO”.
- **2.1.0 · Termenii în engleză:** toate cele 1 422 de fișe de termeni (definiție, explicație, exemplu, verificare) sunt traduse; în engleză, dicționarul, glosarul, Harta și exercițiile cu termeni apar în engleză. Primele 300 de carduri sunt și ele traduse; restul cardurilor și lecțiile urmează, iar până atunci apar în română.
- **2.0.0 · Aplicația Android nouă, construită din proiectul Android Studio:**
  - Se instalează peste versiunea existentă, cu același pachet și aceeași semnătură, și **păstrează progresul**.
  - **Memento zilnic:** în Setări alegi ora, iar telefonul îți trimite o notificare în fiecare zi.
  - **Butonul Înapoi** folosește mecanismul nou de Android (inclusiv gestul predictiv) și urcă pas cu pas prin Hartă, ferestre și sesiuni.
  - **Laboratoarele Python** rulează separat de interfață și se opresc singure după 8 secunde, deci o buclă infinită nu mai blochează aplicația.
  - **Zoom-ul** din pagină e permis.
  - Conținut: 508 explicații rescrise, care spun de ce e corect răspunsul și de ce cade varianta cea mai tentantă (română și engleză).
  - Spark Developer: 40 de întrebări noi cu cod („Ce afișează”, „Care bloc de cod”, „Completează”), fiecare rulată cu PySpark; toate cele 2 751 de întrebări de examen sunt și în engleză.
- **1.62.0 · Etapele 1.58–1.62 într-o singură versiune:**
  - **1.58 · Planul zilei și examenul țintă:** un singur buton principal pe Azi, „Sesiunea de azi · ~N min”, care amestecă recapitulările (~50%), materialul nou (~30%) și domeniul slab (~20%). Sesiunea scurtă are 5 întrebări. Examenul țintă arată numărătoarea inversă, tendința pregătirii, estimarea „ajungi la 80% în ~X zile” și simulări recomandate cu 21, 10 și 3 zile înainte. Configurarea are pasul „Ce vrei?”. Pagina examenului are, fixate jos, „Test de diagnostic (15)” și „Simulare completă”. Conținut: 118 întrebări noi pe domeniile subreprezentate (DE Associate, Spark, DE Professional) și fișe complete pentru cele 154 de concepte de examen (definiție, greșeli frecvente, În mediul de lucru).
  - **1.59 · Mediul de lucru și capitolele:** în Hartă, capitole practice pentru 7 platforme (Databricks, Fabric, Azure, AWS, Google Cloud, Snowflake, local), cu cont gratuit, unde găsești lucrurile în interfață, comenzi și capcane. „Învață capitolul” pornește termenii încă neștiuți, iar lecțiile capitolului apar în ordine.
  - **1.60 · Navigare nouă:** bara de jos devine Azi · Hartă · Exersează · Statistici · Setări. Exersează adună toate felurile de practică într-un singur loc. Subtaburile sunt grupate pe Cursuri, Practică și Referință, iar modurile se numesc Citește și Exersează. Poziția în pagină se păstrează. Statistici începe cu un rezumat. După 40% stăpânire, sesiunile pe domeniu amestecă întrebări din alte domenii.
  - **1.61 · Accesibilitate:** rezultatul e anunțat de cititorul de ecran („Corect.” / „Greșit.”), variantele au ✓/✗, zoom-ul e permis, iar blocurile de cod sunt focusabile, cu „Înfășoară liniile”. Mărimile textului ajung la 1,4 și 1,6, cu minimum 12 px. Conținut: 64 de întrebări DE Professional rescrise ca scenarii.
  - **1.62 · Încredere și Python:** opțional, alegi „Sigur / Nesigur” înainte de verificare. Răspunsurile nimerite fără să fii sigur revin la recapitulare, iar Statistici arată calibrarea. Laboratoarele Python pot rula separat, într-un Worker, cu oprire după 8 secunde; acest lucru se activează în shell-ul Android nou (2.0.0).
  - **În engleză:** toate cele 2 711 întrebări de examen sunt traduse; termenii, cardurile și lecțiile urmează.
- **1.57.0 · Hartă: certificările și domeniile pe capitole:** în Învață există un tab nou, **Hartă**. Fiecare certificare e împărțită în capitolele oficiale, cu ponderea lor, iar fiecare capitol în conceptele cerute de examen. Domeniile tehnice sunt grupate în 11 arii, cu competențele și termenii lor. Fiecare concept are o fișă cu Definiție, Explicație, Exemplu, Verifică-te, Carduri, Întrebări, Laborator, Surse și Subconcepte, cu progresul tău și butoane de exersare. „Exersează capitolul” pornește o sesiune doar din capitol: greșelile și întrebările neîncercate întâi. 99,6% din întrebările de examen sunt legate de un concept. Fișele arată data ultimei verificări și te avertizează după 90 de zile. În engleză, titlurile capitolelor și conceptelor sunt traduse.
- **1.56.0 · Română sau engleză / Romanian or English:** interfața aplicației e disponibilă în engleză. La prima pornire, limba vine din limba telefonului; o schimbi oricând din Setări → Limba aplicației, fără să pierzi progresul. În această versiune se traduc meniurile, butoanele, mesajele și setările; conținutul (carduri, lecții, întrebări) rămâne în română și se traduce în versiunile următoare. / The app interface is now available in English, picked from the phone language on first run and switchable in Settings. Learning content is still in Romanian and will be translated in upcoming versions.
- **1.55.0 · Motor corect și grile fără indicii:**
  - Un termen greșit nu-și mai recapătă imediat intervalul lung.
  - Atelierul crește stăpânirea doar la exercițiile scadente.
  - Recapitularea greșelilor ține minte întrebările până la 90 de zile, cu o singură intrare pentru aceeași întrebare din examene diferite.
  - Scorul de pregătire nu se mai umflă prin reluări imediate, iar simulările contează mai mult.
  - 319 întrebări AWS, Google, DE Professional și Snowflake au fost rescrise, așa că răspunsul nu se mai ghicește după lungime sau după „Nu”.
- **1.54.0 · Fundament sigur:** progresul care nu poate fi citit nu mai e suprascris. Apare un ecran de recuperare, din care poți exporta o copie. Salvările eșuate se anunță. Un ecran cu eroare arată un mesaj, nu o pagină goală. Aplicația e mai rapidă la utilizatorii cu mult istoric. Conținut: domeniile corecte la Spark Developer, 28 de întrebări care primesc codul la care trimiteau și denumirile actuale Databricks (Lakeflow Spark Declarative Pipelines, Declarative Automation Bundles, Git folders, Lakeflow Jobs).
- **1.53.1 · Reparație importantă:** în 1.52.0–1.53.0, simulările de examen salvate pentru DE Professional, AWS, Google și Snowflake erau șterse la pornirea aplicației. Acum se păstrează. Simulările deja șterse nu se pot recupera din aplicație.
- **1.53.0 · Recapitulare din greșeli și pregătire pentru examene:** întrebările greșite revin după 1, 3 și 7 zile, în cardul „De recapitulat azi”. Fiecare certificare are un scor de pregătire, ponderat după domeniile oficiale, cu domeniul unde câștigi cel mai mult și o sesiune de 15 întrebări pe el.
- **1.52.1 · Primul APK construit și semnat de GitHub:** conținutul e același ca în 1.52.0; se instalează direct peste.
- **1.52.0 · Pornire mai rapidă și semnare definitivă:** aplicația pornește cu aproximativ 40% mai repede. Căutarea comună și arhiva de întrebări vechi se încarcă după primul ecran, iar corecturile din Etapa D sunt calculate dinainte. APK-ul e construit și semnat automat de GitHub, mereu cu aceeași cheie, deci actualizările se instalează peste versiunea existentă.
- **1.51.0 · Etapa D:** întrebările grilă vechi sunt reechilibrate, deci varianta corectă nu mai e cea mai lungă în 56–67% din cazuri, ci în 19–32%. Include 25 de explicații noi, 176 de legături rupte eliminate, 139 de cuvinte lipite corectate, termeni dublați diferențiați, denumiri Lakeflow actualizate și Progres pe domenii complet la Spark și DP-750. Toate laboratoarele SQL și Python au fost rulate și trec.
- **1.50.1 · Calitate:** suită de verificări (conținut, funcționalitate, ecrane, accesibilitate, backup, reluarea sesiunii) care rulează automat pe GitHub; câmpurile din Setări au etichete accesibile, iar linkurile spre surse sunt mai ușor de atins.
- **1.50.0 · Modele mentale:** curs fără tehnologie în Atelier, cu 8 module × 4 niveluri (intuiție, cazuri limită, compromisuri, diagnostic) și 48 de micro-exerciții de 6 tipuri. Include diagrame schematice locale, feedback care arată ce ai ratat, fișe de principii, capcane universale, matrice de compromisuri, scenarii de gândire, jurnal de decizii și secțiunea Claritate & autonomie.
- **1.49.0 · Atelier:** tab nou cu 6 competențe și 36 de exerciții de 5 tipuri (decizie, capcană, ordinea pașilor, completare, verificare pe date rulată local), scor de stăpânire cu repetare la 1/3/7/21 de zile, Repară lacunele pe ecranul Azi, sertarul Materiale în orice sesiune și secțiunea Autonomie în Statistici.
- **1.48.7 · Databricks DE Associate:** 40 de întrebări noi de tip scenariu, după ponderile ghidului din mai 2026 (ingestie, transformare, Lakeflow Jobs, CI/CD, depanare, guvernanță, platformă).
- **1.48.6 · DP-750:** 41 de întrebări noi de tip scenariu, după ponderile oficiale: mediul Azure Databricks (7), Unity Catalog (7), procesarea datelor (14), pipeline-uri și workload-uri (13).
- **1.48.5 · Întrebări de examen:** 83 de întrebări noi de tip scenariu pentru Databricks DE Associate și Professional, Spark Developer, DP-750, DP-700, AWS DEA-C01, Google PDE, SnowPro Core COF-C03 și Tehnica de examen, pe domeniile oficiale, cu explicații și lungimi echilibrate ale variantelor.
- **1.48.4 · Conținut nou:** 65 de fișe de termeni (S3, DataFrame, NULL, IAM, TLS, Lakeflow pipelines, pandas 3.0, HDFS, GDPR…), 18 carduri cu noutățile din 2026 (certificări, redenumiri, versiuni) și 17 întrebări noi.
- **1.48.3 · Bibliotecă de resurse externe:** 372 de linkuri oficiale și gratuite, pe 40 de domenii și examene, cu rezumat în română, verificate automat (356 funcționează). Se găsesc în Concepte, Termeni, SQL, Python, Certificări și configurare.
- **1.48.2 · Configurare:** contor de domenii bifate, bifare rapidă (toate, principale, certificări), domenii grupate și, în dreapta fiecărui domeniu, tot ce conține: carduri, termeni, întrebări, scenarii, lecții, exerciții.
- **Învață și Practică pe fiecare tab:** lecțiile și informațiile sunt separate de întrebări, teste, exerciții și laboratoare. Practica la alegere: domeniu, curs sau etapă, tip, greșite sau nefăcute, număr.
- **Termeni în două moduri, Învață și Practică:** în Practică alegi ce termeni exersezi (scadenți, greșiți, în curs, știuți, favorite), domeniul, tipul de exercițiu și câți termeni.
- **Dicționar A–Z** cu toți termenii: denumiri alternative ca trimiteri, termenii folosiți în conținut fără fișă, unde apare fiecare termen (carduri, lecții, exerciții, studii de caz, întrebări, alte fișe), filtre pe domeniu și stadiu, inventar pe domenii.
- **Învățarea termenilor:** repetiție spațiată, exerciții inverse și de scris din memorie, repetarea termenilor scadenți.

## Instalare pe telefon
- **Ai deja 1.48.1 sau mai nouă:** descarcă fișierul `.apk` de mai jos și instalează-l peste aplicația existentă. Progresul rămâne.
- **Vii de la versiunea construită pe calculator (1.48.0 sau 1.54):** aceea e semnată cu altă cheie, deci o dată trebuie să treci prin backup:
  1. În aplicația instalată: **Setări → Export backup**.
  2. Dezinstalează aplicația.
  3. Instalează fișierul `.apk` de mai jos. Permite instalarea din surse necunoscute, dacă ți se cere.
  4. În aplicația nouă: **Setări → Import backup**.

  ⚠️ Versiunea de aici pornește de la conținutul din 1.48.0. Ce ai adăugat pe calculator în 1.49–1.54 nu există aici.

Toate versiunile de aici sunt semnate cu aceeași cheie, păstrată ca secret în GitHub; certificatul public e în `app/signing-cert.pem`.
