# Raport de calitate a conținutului

Generat de `tools/qa_content.js` la 2026-11-23.

| | Număr |
|---|---:|
| Erori | 0 |
| Avertismente | 20 |

## Erori

Niciuna.

## Avertismente

### raportul de lungime (7)

- test dbra: corecta / media greșitelor = 1.16 (ținta 0,85–1,15)
- test dp700: corecta / media greșitelor = 1.21 (ținta 0,85–1,15)
- test dbrp: corecta / media greșitelor = 0.84 (ținta 0,85–1,15)
- test sparkcert: corecta / media greșitelor = 1.24 (ținta 0,85–1,15)
- test examen: corecta / media greșitelor = 1.24 (ținta 0,85–1,15)
- test awsdea: corecta / media greșitelor = 0.74 (ținta 0,85–1,15)
- test gcppde: corecta / media greșitelor = 0.82 (ținta 0,85–1,15)

### tiparul Da/Nu (4)

- test dbrp: corect „Nu” în 96%, corecta e singura de felul ei în 100% (din 25)
- test awsdea: corect „Nu” în 96%, corecta e singura de felul ei în 100% (din 27)
- test gcppde: corect „Nu” în 100%, corecta e singura de felul ei în 100% (din 32)
- test snowcore: corect „Nu” în 100%, corecta e singura de felul ei în 92% (din 13)

### lungimea variantelor (invers) (2)

- test awsdea: corecta e cea mai scurtă în 54%
- test gcppde: corecta e cea mai scurtă în 60%

### domeniu de examen subreprezentat (2)

- dbra · Ingestie și încărcare: 13% din întrebări, oficial 21%
- sparkcert · Spark SQL: 12% din întrebări, oficial 20%

### domeniu de examen suprareprezentat (1)

- sparkcert · Depanare și reglaj: 23% din întrebări, oficial 10%

### link nefuncțional (4)

- distributed · https://engineering.linkedin.com/distributed-systems/log-what-every-software-engineer-should-know-about-real-time-datas-unifying (502)
- perf · https://learn.finops.org/finops-for-engineers-introduction (404)
- iceberg · https://polaris.apache.org/docs/quickstart (404)
- flink · https://nightlies.apache.org/flink/flink-docs-stable/docs/try-flink/table_api/ (404)

## Informații

### lungimea variantelor (11)

- întrebări (SEED.questions): corecta e cea mai lungă în 25% și cea mai scurtă în 26% din 1117
- test dp750: corecta e cea mai lungă în 21% și cea mai scurtă în 24% din 331
- test dbra: corecta e cea mai lungă în 24% și cea mai scurtă în 16% din 308
- test dp700: corecta e cea mai lungă în 32% și cea mai scurtă în 15% din 158
- test dbrp: corecta e cea mai lungă în 10% și cea mai scurtă în 34% din 150
- test sparkcert: corecta e cea mai lungă în 19% și cea mai scurtă în 19% din 177
- test examen: corecta e cea mai lungă în 24% și cea mai scurtă în 3% din 33
- test awsdea: corecta e cea mai lungă în 6% și cea mai scurtă în 54% din 123
- test gcppde: corecta e cea mai lungă în 17% și cea mai scurtă în 60% din 110
- test snowcore: corecta e cea mai lungă în 20% și cea mai scurtă în 33% din 211
- Atelier: corecta e cea mai lungă în 27% din 56

### raportul de lungime (10)

- întrebări (SEED.questions): corecta / media greșitelor = 1.10
- test dp750: corecta / media greșitelor = 1.10
- test dbra: corecta / media greșitelor = 1.16
- test dp700: corecta / media greșitelor = 1.21
- test dbrp: corecta / media greșitelor = 0.84
- test sparkcert: corecta / media greșitelor = 1.24
- test examen: corecta / media greșitelor = 1.24
- test awsdea: corecta / media greșitelor = 0.74
- test gcppde: corecta / media greșitelor = 0.82
- test snowcore: corecta / media greșitelor = 0.95

### tiparul Da/Nu (4)

- test dbrp: 25 întrebări Da/Nu · corect „Nu” în 96% · corecta e singura de felul ei în 100%
- test awsdea: 27 întrebări Da/Nu · corect „Nu” în 96% · corecta e singura de felul ei în 100%
- test gcppde: 32 întrebări Da/Nu · corect „Nu” în 100% · corecta e singura de felul ei în 100%
- test snowcore: 13 întrebări Da/Nu · corect „Nu” în 100% · corecta e singura de felul ei în 92%

### acoperire examen (44)

- dp750 · Pregătirea și configurarea mediului Azure Databricks: 15% (oficial 15–20%)
- dp750 · Securizarea și guvernanța obiectelor Unity Catalog: 15% (oficial 15–20%)
- dp750 · Pregătirea și procesarea datelor: 36% (oficial 30–35%)
- dp750 · Livrarea și întreținerea pipeline-urilor: 35% (oficial 30–35%)
- dp700 · Implementarea și administrarea unei soluții de analiză: 31% (oficial 30–35%)
- dp700 · Ingestia și transformarea datelor: 40% (oficial 30–35%)
- dp700 · Monitorizarea și optimizarea soluției: 30% (oficial 30–35%)
- dbra · Platforma Databricks Intelligence: 6% (oficial 6%)
- dbra · Ingestie și încărcare: 13% (oficial 21%)
- dbra · Transformare și modelare: 28% (oficial 22%)
- dbra · Lucrul cu Lakeflow Jobs: 10% (oficial 16%)
- dbra · CI/CD: 14% (oficial 10%)
- dbra · Depanare, monitorizare, optimizare: 18% (oficial 10%)
- dbra · Guvernanță și securitate: 12% (oficial 15%)
- dbrp · Scrierea codului de procesare: 19% (oficial 23%)
- dbrp · Ingestie și achiziție: 11% (oficial 12%)
- dbrp · Manipularea datelor: 11% (oficial 12%)
- dbrp · Monitorizare și alertare: 11% (oficial 10%)
- dbrp · Cost și performanță: 12% (oficial 15%)
- dbrp · Securitate și conformitate: 11% (oficial 8%)
- dbrp · Guvernanță: 8% (oficial 5%)
- dbrp · Depanare și livrare: 8% (oficial 10%)
- dbrp · Modelarea datelor: 11% (oficial 5%)
- sparkcert · API-ul DataFrame: 39% (oficial 30%)
- sparkcert · Arhitectura Spark: 14% (oficial 20%)
- … și încă 19

### Atelier (1)

- validatorul pachetelor trece

