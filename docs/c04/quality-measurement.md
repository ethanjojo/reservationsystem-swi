# C04 — Quality & Measurement: konzistence při souběžné rezervaci

## Quality concern
Konzistence dat při souběhu: dva různí pacienti nesmějí současně získat překrývající se **CONFIRMED** termín u stejného lékaře (BR-02, REQ-04, REQ-09).
Důvod volby: je to hlavní kvalitativní vlastnost domény (dvojí obsazení = zásadní chyba pro pacienta i lékaře) a už ji pokrývá ADR-005 a omezení `reservation_no_overlap`.

## Evaluable criterion
V deklarovaném kontextu platí v **každém** kole:

- 10 souběžných požadavků `Confirm` na 10 různých DRAFT rezervací téhož lékaře, jejichž sloty se **všechny vzájemně překrývají** (09:00 a 09:15, služba 30 min, mřížka 15 min);
- právě **1× HTTP 200** a **9× HTTP 409 `RESERVATION_CONFLICT`**;
- v PostgreSQL právě **1 řádek CONFIRMED** z těchto 10;
- 20 kol (20 různých pondělků, kvůli letnímu času se offset počítá z `Europe/Prague`) = 200 sporných požadavků, **počet porušení = 0**.

Kontext: jeden proces API (supertest proti `createApp`), PostgreSQL 17.9 (`bookerdoc_test`, `compose.yaml`), lokální smyčka, souběh v rámci jedné Node instance.

## Measurement / evidence
Skript [apps/api/quality/concurrency.measure.ts](../../apps/api/quality/concurrency.measure.ts), spuštění `npm run measure:c04` (jen testovací DB, vlastní data, úklid po sobě).

| Běh | Výsledek | Soubor |
| --- | --- | --- |
| Skutečný systém, commit `3273ac6` + toto měření | rounds=20, concurrent=10, **winners=20, conflicts=180, violations=0** → splněno | [c04-concurrency-measurement.txt](../evidence/c04-concurrency-measurement.txt) |
| Kontrola, že měření umí selhat (constraint `reservation_no_overlap` dočasně zrušen v testovací DB, poté obnoven a ověřen) | winners=200, conflicts=0, **violations=20** → měření selhalo, jak má | stejný soubor |

Existující testy REQ-04/REQ-09 ověřují jen **2** souběžné požadavky. Toto měření rozšiřuje na 10 požadavků × 20 kol, ale stále na jednom procesu.

## Trade-off a rozhodnutí
- **Zjištění:** bez databázového omezení prošly všechny souběžné konfirmace (200 z 200). Samotná aplikační kontrola souběh nezachrání. Konzistenci tedy
  zajišťuje autoritativně `reservation_no_overlap` v PostgreSQL (EXCLUDE), jak předpokládá ADR-005 a oprava F1.
- **Rozhodnutí:** ponechat DB constraint jako zdroj pravdy; poražený souběžný požadavek dostane 409 a pacient musí zvolit jiný termín (žádná fronta, žádné automatické opakování).
- **Cena:** poražený požadavek selže a uživatel to vidí jako chybu. Latenci ani propustnost jsme nespecifikovali ani neměřili.
- **Co zůstává:** pokud by cílem byla škálovatelnost, je nutné nové kritérium (p95 latence, více instancí) a nové měření.

## Omezení
Jedna instance API a jedna DB; souběh 10 požadavků, ne zátěž; syntetická data; žádná měření latence; žádná měření při více instancích ani při výpadku DB;
závěr platí jen pro kritérium výše.
