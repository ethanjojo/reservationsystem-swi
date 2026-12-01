# C04 — Quality & Measurement: konzistence při souběžné rezervaci

## Quality concern
Konzistence dat při souběhu: dva různí pacienti nesmějí současně získat překrývající se **CONFIRMED** termín u stejného lékaře (BR-02, REQ-04, REQ-09).
Důvod volby: je to hlavní kvalitativní vlastnost domény (dvojí obsazení = zásadní chyba pro pacienta i lékaře) a už ji pokrývá ADR-005 a omezení `reservation_no_overlap`.

## Evaluable criteria
Kolo = 10 souběžných požadavků `Confirm` na 10 různých DRAFT rezervací téhož lékaře, jejichž sloty se **všechny vzájemně překrývají** (09:00 a 09:15, služba 30 min, mřížka 15 min).
Běh = 20 kol (20 různých pondělků, offset z `Europe/Prague`) = 200 sporných požadavků.

- **K1 Bezpečnost (musí platit vždy):** v kole nikdy víc než jedno HTTP 200 a počet CONFIRMED řádků v PostgreSQL = počet odpovědí 200. Počet porušení = 0.
- **K2 Odpověď (kontrakt API):** v kole právě 1× 200 a 9× 409 `RESERVATION_CONFLICT`, žádná 500.

Kontext: jeden proces API (supertest proti `createApp`), PostgreSQL 17.9 (`bookerdoc_test`, `compose.yaml`), lokální smyčka.

## Measurement / evidence
Skript [apps/api/quality/concurrency.measure.ts](../../apps/api/quality/concurrency.measure.ts), `npm run measure:c04` (jen testovací DB, vlastní data, úklid). Test vynucuje K1, K2 jen hlásí.

| Běh | Výsledek | 
| --- | --- |
| Poslední dávka: 40 běhů × 200 požadavků (8 000 sporných konfirmací), log přiložen | **K1: 0 porušení.** K2: splněno v 38 z 40 běhů, ve 2 bězích selhalo po jednom kole |
| Všechny vývojové dávky dohromady (5 dávek, 117 běhů; starší dávky bez zachovaných logů, jen poznámky) | K1: 0 porušení. K2 selhalo ve 13 z 117 běhů (≈ 10 %), v jednotlivých dávkách 0 až 20 % |
| Neúspěšná kola K2 | Odpověď **500 INTERNAL_ERROR** místo 409 u části požadavků. Aplikační log (C10) uvádí `P2034` (Prisma: konflikt zápisu / deadlock, „opakujte transakci“), v jednom případě navíc `P2028` (chyba transakce). Šlo o 1 až 10 požadavků v kole; v jednom kole neuspěl žádný (0 vítězů) |
| Kontrola, že měření umí selhat (constraint `reservation_no_overlap` dočasně zrušen v testovací DB, poté obnoven a ověřen) | K1: 20 porušení z 20 kol (200 z 200 konfirmací prošlo) |

Surové výstupy: [c04-concurrency-measurement.txt](../evidence/c04-concurrency-measurement.txt). Existující testy REQ-04/REQ-09 ověřují jen **2** souběžné požadavky a tento jev nezachytily.

## Trade-off a rozhodnutí
- **K1 splněno:** konzistenci zajišťuje autoritativně `reservation_no_overlap` v PostgreSQL (EXCLUDE), jak předpokládá ADR-005 a oprava F1. Bez constraintu prošly všechny konfirmace, samotná aplikační kontrola souběh nezachrání.
- **K2 nesplněno spolehlivě:** při 10 souběžných požadavcích občas ukončí databáze transakci chybou `P2034`/`P2028` a API vrátí 500 místo 409 nebo opakování. Rezervace přitom nikdy nebyla dvojitě potvrzena; důsledek je horší odpověď poraženému (nebo i vítězi) požadavku, ne poškození dat.
- **Rozhodnutí:** ponechat DB constraint jako zdroj pravdy a **tuto vlastnost přiznat jako známé omezení**. Kód v této verzi neměníme. Možná oprava (mimo tento release): opakovat transakci při `P2034` nebo je mapovat na 409; poté zopakovat měření.
- **Co zůstává:** latenci ani propustnost jsme nespecifikovali ani neměřili. Dopad pro cílový provoz (jeden lékař, ruční objednávání) je nízký, souběh 10 požadavků na jeden slot je zátěžový scénář.

## Omezení
Jedna instance API a jedna DB, souběh 10 požadavků, syntetická data, žádná měření latence, více instancí ani výpadku DB. Frekvence selhání K2 kolísá mezi dávkami (0–20 % běhů) a nelze ji zobecnit mimo toto prostředí.
