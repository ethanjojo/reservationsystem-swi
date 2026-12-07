# Final project submission / Závěrečné odevzdání

## 1. Identification / Identifikace

- Project / reservation domain: BookerDoc, rezervace termínů u lékařů
- Team / exercise group: BookerDoc (Horák, Rychlý, Krásný) / cvičení úterý 12:30
- Members (name, student ID): Jan Horák (HOR0590), Štěpán Rychlý (RYC0095), Daniel Krásný (KRA0718)
- Repository URL: https://github.com/ethanjojo/reservationsystem-swi
- Final submitted commit/tag: tag `c12-final` (ZIP je vytvořen z tohoto tagu příkazem `git archive`, bez `.git`, `.env` a pracovních složek; hash zjistíte `git rev-parse c12-final`). Release candidate: tag `c09-rc1` = `ba0fc0f` (produkční kód se po něm nezměnil, od RC přibyla jen dokumentace, evidence, skripty `mutation-check-f3.mjs`, `quality/` měření a CI kroky). Ověřený commit `ba0fc0f` (viz [clean checkout](docs/evidence/c09-clean-checkout-linux.txt), [druhý člen týmu](docs/evidence/c09-clean-checkout-linux-horak.txt))
- Build, run, test instructions: [README.md](README.md), sekce „Spuštění“ a „C09 — čistý checkout“; jeden příkaz `node scripts/verify.mjs`
- Test data/configuration instructions: `.env.example` (demo tokeny), `npm run db:seed`; testovací DB `bookerdoc_test` (README)

## 2. Product status / Stav produktu

| Function / rule | Specified | Designed | Implemented | Verified | Evidence or known gap |
|---|---|---|---|---|---|
| Create Reservation | YES | YES | YES | YES | [v02.md](docs/c02/v02.md) BR-05; `apps/api/src/reservations`; `apps/api/tests/reservation-http.integration.test.ts`; [verify log](docs/evidence/c09-verify-ba0fc0f.txt) |
| Check Availability | YES | YES | YES | YES | v02.md BR-02; stejné testy; informativní čtení, nerezervuje kapacitu |
| Confirm Reservation | YES | YES | YES | YES | BR-05, BR-02, `reservation_no_overlap` (F1), [mutation check](docs/evidence/c09-mutation-check.txt) |
| Cancel Reservation | YES | YES | YES | YES | BR-03 (24 h), `lifecycle.test.ts`; C11 C2 podmínka (2) v živém systému neověřena |
| Approval workflow (C02 v0.2) | YES | YES | YES | PARTLY | Approve/Reject/expirace v testech; schválení spec v0.2: J. Horák (vlastník I-02) ústně 2026-12-01, bez písemného review v PR; expirace v reálném čase neověřena |
| Relevant business rules / invariant | YES | YES | YES | YES | BR-01…BR-05, souběh REQ-04/09 (2 požadavky, 1 proces), DB CHECK/EXCLUDE |

## 3. Declared completed functionality / Deklarovaná dokončená funkcionalita

- Selected functionality: pacient si vytvoří a potvrdí rezervaci u lékaře se schvalováním, lékař schválí, pacient může zrušit (Create → Confirm → Approve → Cancel; vlákno C03/C05/C07).
- User goal, scope and success outcome: Pacient získá skutečně potvrzený termín (`CONFIRMED`, blokuje slot) a ví, kdy je potvrzený. Mimo rozsah: reálné notifikace, produkční přihlášení, více instancí.
- Relevant scenario IDs: [v02.md](docs/c02/v02.md): hlavní OP-03 Confirm (REQ-03, REQ-04) → OP-05 Approve (REQ-08) → OP-04 Cancel (BR-03); alternativní/chybové průchody: kolize při Confirm a Approve (409 `RESERVATION_CONFLICT`, REQ-04, REQ-09), pozdní Cancel (`CANCELLATION_TOO_LATE`), Reject (OP-06), vypršení žádosti (OP-07, REQ-07); v [architecture-and-decisions.md](docs/architecture-and-decisions.md) sekce A3 (kolize při schválení)

| Existing artifact / claim | Exact path + locator |
|---|---|
| Requirements, scenarios, acceptance | [docs/c02/v02.md](docs/c02/v02.md) |
| Use case, activity, state views; rules | v02.md (pravidla BR), [docs/c03/architecture.md](docs/c03/architecture.md) |
| Architecture, ADR | [docs/c03/architecture.md](docs/c03/architecture.md), ADR-006, ADR-007 v [architecture-and-decisions.md](docs/architecture-and-decisions.md) |
| Design sequence and class diagram | docs/c03/architecture.md; sekce A2–A7 a „C05 Detailed Design“ v architecture-and-decisions.md |
| Detailed design | [„C05 Detailed Design“](docs/architecture-and-decisions.md#c05-detailed-design) |
| Implementation, persistent state | `apps/api/src/reservations/`, `apps/api/prisma/` |
| Verification cases | `apps/api/tests/` (lifecycle, scheduling, integration, architecture) |
| Executed test results, version | [c09-verify-ba0fc0f.txt](docs/evidence/c09-verify-ba0fc0f.txt), [c09-mutation-check.txt](docs/evidence/c09-mutation-check.txt) |
| Findings, changes, ops/validation evidence | [evidence-and-evolution.md](docs/evidence-and-evolution.md) (C07 F1–F3, C10, C11, C12) |

- Known limitations / unverified claims: demo tokeny místo autentizace (R-06), notifikace jen stub a `FAILED` bez monitoringu (R-07), souběh jen v 1 procesu a při 10 souběžných Confirm občas HTTP 500 místo 409 (Prisma `P2034`/`P2028`; data zůstávají konzistentní, žádné dvojí potvrzení, viz [quality-measurement.md](docs/c04/quality-measurement.md)), obnova dat NOT VERIFIED, `GET /doctors` a `GET /reservations` bez C08 Change Card ([záznam C09 §1](docs/c09/c09-release-record.md)), C12 studie proběhla s jedním externím účastníkem (omezení v záznamu).

## 4. Index of existing deliverables / Index existujících výstupů

| Assignment | Existing artifact locations, version / evidence / gap |
|---|---|
| C01 | [docs/c01-plan.md](docs/c01-plan.md), [evidence-and-evolution.md](docs/evidence-and-evolution.md) (začátek), ADR-001…005 |
| C02 | [v01.md](docs/c02/v01.md) (`c02-v0.1`), [v02.md](docs/c02/v02.md), [v02-impact.md](docs/c02/v02-impact.md) (`c02-v0.2`), [evidence/c02-*](docs/evidence/). Schválení v0.2: ústně J. Horák 2026-12-01, bez písemného PR review (I-02) |
| C03–C04 | [docs/c03/architecture.md](docs/c03/architecture.md), tag `c03-architecture`, [evidence/c03-*](docs/evidence/). C04 Quality & Measurement [quality-measurement.md](docs/c04/quality-measurement.md), [měření](docs/evidence/c04-concurrency-measurement.txt) (viz I-03) |
| C05 | tag `c05-detailed-design`, [C05 Detailed Design](docs/architecture-and-decisions.md#c05-detailed-design), [c05 verification](docs/evidence-and-evolution.md#c05-dd-verification-evidence), [evidence/c05-*](docs/evidence/) |
| C06 | [assessment-holy-trio.md](docs/c06/assessment-holy-trio.md) (hodnocení jiného týmu), [vypořádání F1–F3](docs/evidence-and-evolution.md#c07--vypořádání-c06-findings) |
| C07/C08 (CP1) | [technical-design-review.md](docs/c08/technical-design-review.md), [registr rizik](docs/evidence-and-evolution.md#registr-rizik--c07c08), [status report](docs/c08/C08_Project_Status_BookerDoc.pptx), tag `c08-reporting-baseline` |
| C08 | Controlled Change: rekonstruováno zpětně v [C09 záznamu §0](docs/c09/c09-release-record.md). Gap: samostatná Change Card nebyla |
| C09 | [release record](docs/c09/c09-release-record.md), [manifest](docs/c09/rc-manifest.md), [verify](docs/evidence/c09-verify-ba0fc0f.txt), [clean checkout](docs/evidence/c09-clean-checkout-linux.txt), [clean checkout druhého člena](docs/evidence/c09-clean-checkout-linux-horak.txt), [mutation](docs/evidence/c09-mutation-check.txt). CI zelené na `ba0fc0f` ([run](https://github.com/ethanjojo/reservationsystem-swi/actions/runs/46537548067)), PR #14 schválen před merge, po merge technické posouzení (J. Horák) a vyjádření vlastníka F1–F3 (Š. Rychlý), texty v [c09-pr14-review-extract.md](docs/evidence/c09-pr14-review-extract.md). CI zelené i na větvi C12 (F3 a C04 kroky). Zbývá publikování tagu RC |
| C10 | [C10 — Provozní situace a logy](docs/evidence-and-evolution.md#c10--provozní-situace-a-logy) |
| C11 | [Plán validace A–D](docs/evidence-and-evolution.md#c11--plán-validace-ad) |
| C12 | [C12 — Validace (provedení)](docs/evidence-and-evolution.md#c12--validace-provedení), [záznam sezení](docs/evidence/c12-validation-session.txt). Metody A a C provedeny 2026-12-01 s externím účastníkem, B a D `NOT RUN` |

## 5. Final engineering conclusion / Závěrečné technické zhodnocení

- What can actually be delivered and demonstrated: celý tok Create → Confirm → Approve/Reject → Cancel přes API a web UI, ověřený testy proti PostgreSQL ([verify log](docs/evidence/c09-verify-ba0fc0f.txt)) a smoke během čistého checkoutu. Validace C12 (1 externí účastník): úlohy A1 a A2 prošly podle oracle, nálezy (název tlačítka „Potvrdit rezervaci“, pozdní sdělení 24h pravidla) jsou v [C12 záznamu](docs/evidence-and-evolution.md#c12--validace-provedení).
- Most important engineering decision and trade-off: ADR-007 (jediný vlastník přechodů) a ADR-006 (transakční outbox, at-least-once, stub dodavatel).
- Still incomplete / not verified: viz §3 omezení; publikování tagu `c09-rc1`; písemné schválení spec v0.2 v PR chybí (I-02, ústně potvrzeno).
- Release decision: **CONDITIONAL** pro stanovený rozsah (lokální demo, syntetická data, jedna instance, demo tokeny, stub notifikací). Důvody: celý tok je ověřen testy proti PostgreSQL ([verify](docs/evidence/c09-verify-ba0fc0f.txt)), CI je zelené včetně F3 a C04 kroků ([extrakt](docs/evidence/c09-pr14-review-extract.md)), dva čisté checkouty na různých strojích ([D. Krásný](docs/evidence/c09-clean-checkout-linux.txt), [J. Horák](docs/evidence/c09-clean-checkout-linux-horak.txt)), review PR #14 s vyjádřením vlastníka F1–F3, validace C12 ([záznam](docs/evidence/c12-validation-session.txt)). Podmínky: písemné schválení spec v0.2 (I-02, zatím ústní), publikovaný tag `c09-rc1`. Známá omezení: při 10 souběžných Confirm občas HTTP 500 místo 409 (data konzistentní, [C04](docs/c04/quality-measurement.md)), obnova po ztrátě volume NOT VERIFIED, jediný proxy účastník v C12, stub notifikací. Rozhodnutí potvrdil vlastník Š. Rychlý 2026-12-07 ([§7 C09](docs/c09/c09-release-record.md#7-rozhodnutí)).
