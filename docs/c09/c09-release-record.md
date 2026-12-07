# C09 — Integration, CI and Release Record

**Tým:** BookerDoc (Horák, Rychlý, Krásný). **Stav záznamu:** uzavřeno 2026-12-07 s rozhodnutím CONDITIONAL (§7). Políčka `NOT RUN` zůstávají tam, kde se
skutečně neběželo; nic zde není předvyplněný PASS. Postup: [zadání C09](../../.assignments/C09_ZADANI_CZ_EN_PODROBNE.html), kroky 0–7.

## 0. Change Card převzatá z C08 (zpětně sestavená)

V repozitáři neexistuje samostatný dokument „Change Card“ z cvičení C08 (CR, impact matrix, options matrix). Rozhodnutí,
na kterých C09 stojí, jsou ACCEPT nálezů C06 F1–F3 z [issue #11](https://github.com/ethanjojo/reservationsystem-swi/issues/11)
(hodnocení od jiného týmu), zapsané v [assessment-holy-trio.md](../c06/assessment-holy-trio.md#owner-disposition) a
[evidence-and-evolution.md](../evidence-and-evolution.md#c07--vypořádání-c06-findings). Tato karta je z nich zpětně
složená a jako taková označená. Neobsahuje nic, co by tým nerozhodl.

| | |
| --- | --- |
| **Rozhodnutí** | ACCEPT F1, F2, F3 (VERIFIED FINDING), owner Štěpán Rychlý |
| **Before** | `1b3c1fb` = tag `c05-detailed-design` (assessed baseline C06): 120/120 integration, 72/72 unit |
| **After (RC)** | `ba0fc0f` na `master` po PR #16 (RC identita: [manifest](rc-manifest.md)); tag `c09-rc1` (lokální anotovaný tag na `ba0fc0f`, push provede tým) |
| **F1** | AC: sousední `[start,end)` CONFIRMED nekolidují, překryv → 409, autoritativně `reservation_no_overlap`. Mutant `'[]'` musí shodit testy |
| **F2** | AC: C03 G2/G3/H1/H2 a ADR-007 odpovídají call path (`reservationLifecycle.evaluate`, 2 průchody) |
| **F3** | AC: pořadí chyb DD-05 (INVALID_STATE před START_MUST_BE_FUTURE před OUTSIDE_WORKING_WINDOW) hlídá test C05-12 |
| **Nezměněná regresní báze** | BR-02 (žádné 2 překrývající se CONFIRMED), REQ-04/09 souběh, DD-06 tabulka 24 kombinací, BR-03 24 h |

## 1. Delta (co se změnilo mezi `1b3c1fb` a RC) a N/A

Ověřit: `git diff --stat 1b3c1fb..<RC> -- apps apps/api/prisma docs`.

| Oblast | Změna | Důvod |
| --- | --- | --- |
| Testy (F1, F3) | `77f235d`: HTTP test „C06 F1 / BR-01+BR-02“, přímý DB test sousedních CONFIRMED, C05-12 | akceptační kritéria F1, F3 |
| Dokumentace (F2) | `2c0c5b4`: `docs/c03/architecture.md`, ADR-007 | AC F2 |
| **Produkční kód API (mimo F1–F3)** | PR #13 (frontend): nové čtecí endpointy `GET /doctors` a `GET /reservations` v `apps/api/src/app.ts`, `repository.ts` (+32 řádků), 2 integrační testy | potřeba frontendu. **K této změně není C08 CR ani impact analýza**: zpětně ji zapisujeme jako samostatný řádek, bez dopadu na `lifecycle.ts`, DB ani migrace |
| Frontend | `apps/web` (React/Vite/shadcn), web testy `vitest` | PR #13 |
| DB schéma / migrace | **beze změny** (ověřit `git diff --stat 1b3c1fb..<RC> -- apps/api/prisma` = prázdné) | N/A: žádná nová data |
| Konfigurace | `.env.example` doplněn o `VITE_*` (jen komentáře) | frontend |
| C09 | CI, `scripts/verify.mjs`, `scripts/mutation-check.mjs`, tento záznam, manifest | automatizace a identita release |

## 2. Peer review

| Položka | Hodnota |
| --- | --- |
| Schválení před merge | Jan Horák (`ethanjojo`) schválil PR #14 Daniela Krásného. [Schválení](https://github.com/ethanjojo/reservationsystem-swi/pull/14#pullrequestreview-6122320922) je bez textu. |
| Technické posouzení po merge | [Komentář k PR #14](https://github.com/ethanjojo/reservationsystem-swi/pull/14#issuecomment-7309889267). F1-HTTP ověřuje konflikt a počet potvrzených rezervací samostatným čtením PostgreSQL. Stav `DRAFT` odmítnuté rezervace ověřuje samostatný test běžné kolize. C05-12 ověřuje pořadí chyb DD-05 u Confirm i Approve. |
| Vyjádření vlastníka F1–F3 | Štěpán Rychlý, [komentář k PR #14](https://github.com/ethanjojo/reservationsystem-swi/pull/14#issuecomment-7490441814), 2026-12-07: souhlasí s oběma body technického posouzení (F1 čte uložený stav samostatným dotazem, `DRAFT` odmítnuté rezervace hlídá test REQ-03, C05-12 pokrývá obě kolize pořadí z DD-05 u Confirm i Approve), souhlasí s posunem §7 z HOLD na CONDITIONAL, „vlastní připomínku nemám, nic blokujícího jsem nenašel“. |
| Vypořádání | Popis F1-HTTP upřesněn v §3. F3 mutation check prošel v CI ([běh 46555052047](https://github.com/ethanjojo/reservationsystem-swi/actions/runs/46555052047), [46638425247](https://github.com/ethanjojo/reservationsystem-swi/actions/runs/46638425247)). Posouzení vychází ze statické kontroly a CI, nikoli z nového ručního běhu. Texty review a CI běhů jsou přiloženy v [c09-pr14-review-extract.md](../evidence/c09-pr14-review-extract.md). |

## 3. Testy (expected před během, actual po běhu)

Příkazy se spouštějí na RC commitu; výstup do `docs/evidence/c09-verify-<commit>.txt` a CI artefaktu `c09-verify-log`.

| Test ID | Oracle | Příkaz | Expected | Actual | Výsledek |
| --- | --- | --- | --- | --- | --- |
| F1-HTTP | BR-01/BR-02: 08:30 a 09:30 vedle CONFIRMED 09:00–09:30 → 200; 09:15 → 409 `RESERVATION_CONFLICT`; samostatný dotaz do PostgreSQL potvrdí celkem tři rezervace ve stavu `CONFIRMED` | `npm test` | PASS | test „C06 F1 / BR-01+BR-02“ ✓ (součást 126/126) | PASS (autor, `a174421` + necommitnuté C09 soubory) |
| F1-DB | přímý INSERT sousedních CONFIRMED prochází, překryv selže v PostgreSQL | `npm test` | PASS | „enforces reservation CHECK and EXCLUDE constraints directly in PostgreSQL“ ✓ | PASS (autor) |
| F1-mutant | mutant `'[]'` shodí ≥ 2 testy, `'[)'` obnoveno | `node scripts/mutation-check.mjs` | exit 0 | 2 failed / 126, constraint po obnově `'[)'`, exit 0 | PASS (autor), [c09-mutation-check.txt](../evidence/c09-mutation-check.txt) |
| F3-C05-12 | pořadí chyb DD-05 | `npm run test:unit` | 75/75 | 75 passed (75) | PASS (autor) |
| F3-M1/M2 | mutanty `lifecycle.ts` zabity (1 a 2 testy) | ručně, viz [c09-mutation-check.txt](../evidence/c09-mutation-check.txt) | killed | M1: 1 failed / 75, M2: 2 failed / 75, soubor obnoven (`cmp`), po obnově 75/75 | PASS (autor, ruční, neskriptováno) |
| REG-04/09 | souběh: právě jeden 200, druhý 409, v DB 1× CONFIRMED | `npm test` | PASS | součást 126/126 | PASS (autor) |
| REG-web | web testy (`app.test.tsx`, `slots`, `errors`) | `npm test -w @bookerdoc/web` | PASS | 3 files, 8 passed (8) | PASS (autor) |
| Celek | typecheck, build | `node scripts/verify.mjs` | exit 0 | všech 6 fází PASS, exit 0, [c09-verify-a174421.txt](../evidence/c09-verify-a174421.txt) | PASS (autor) |
| Smoke | `npm run start -w @bookerdoc/api` + `npm run demo:c02` na dev DB | | demo skončí úspěšně | `/doctors` bez tokenu 401, s tokenem 200; demo „successfully“ (Create/Confirm/Approve/Reject/Cancel/kolize 409) | PASS (autor) |
| Web UI (Chrome) | pacient: Nová rezervace → Demo lékař / Konzultace / 3. 12. 15:30 → Potvrdit; lékař: Schválit | DRAFT → PENDING_APPROVAL (platí 24 h) → CONFIRMED; slot zmizí z nabídky (BR-02) | DRAFT „Koncept“ → „Čeká na schválení“ (platí do 1. 12. 23:28) → „Potvrzeno“. API i DB čtení: `CONFIRMED`, 14:30Z = 15:30 Praha, outbox `SENT`. Nová nabídka 3. 12. končí v 15:00. Testovací rezervace poté zrušena (`CANCELLED`) | PASS (autor, ruční, dev DB; konzole prohlížeče sledována až po načtení stránky, chyby při načtení nezaznamenány) |

Prostředí běhu: Linux (Fedora 43), Node 24.14.1, npm 11.11.0, Docker 29.10, PostgreSQL 17.9. Počty se liší od baseline C07
(124 integrace) o +2 testy čtecích endpointů z PR #13; unit 75 a web 8. **Všechny běhy výše provedl autor C09 před
commitem, na `a174421` + necommitnuté C09 soubory.** Pro RC se musí zopakovat na commitu a nezávisle (§5).

Skutečná integrační hranice: PostgreSQL 17.9 (`bookerdoc_test`, `compose.yaml`), HTTP přes supertest proti `createApp`,
uložený stav se čte samostatným dotazem. Reálné doručení e-mailu: **NOT RUN** (stub, R-07).

## 4. Automatizace a CI

- Lokálně i v CI stejný vstup: `node scripts/verify.mjs` (install, typecheck, unit, integrace s DB, web testy, build).
- CI `.github/workflows/ci.yml` (Project checks): běží na push do `master`, `codex/**`, `feat/**`, `fix/**` a na všechny PR,
  spouští `verify.mjs` a F1 `mutation-check.mjs`, nahrává log jako artefakt. Před C09 běžel jen typecheck, `npm test`,
  build a webové testy se nespouštěly.
- F3 mutanty jsou nově skript `scripts/mutation-check-f3.mjs` (lokální běh na `ba0fc0f`: M1 a M2 killed, soubor obnoven, 75/75 po obnově; automatizovaný krok už prošel v [CI pro C12](https://github.com/ethanjojo/reservationsystem-swi/actions/runs/46555052047)). Lokální `verify.mjs` exit 0. CI ověřeno přes GitHub API 2026-12-01: `push master` `ba0fc0f` = success ([run 46537548067](https://github.com/ethanjojo/reservationsystem-swi/actions/runs/46537548067): `verify` + F1 mutation check + upload artefaktu `c09-verify-log`). Předtím PR runy na `7afd3fc` (C09) success ([46527995652](https://github.com/ethanjojo/reservationsystem-swi/actions/runs/46527995652)).

## 5. Nezávislá reprodukce (čistý checkout)

Reproducer: **Jan Horák (druhý člen týmu)**, nový klon, 2026-12-01; předtím běh na stroji D. Krásného. Postup: [README, sekce C09](../../README.md#c09--čistý-checkout-a-release-candidate).
Záznam: `docs/evidence/c09-clean-checkout-<os>.txt` (šablona: [c09-clean-checkout-TEMPLATE.txt](../evidence/c09-clean-checkout-TEMPLATE.txt)).
Výsledek druhého člena (J. Horák): **PASS** na větvi `feat/c12-validation-execution`, commit `7dc51ad` (nikoli `ba0fc0f`): `npm ci`, migrace, seed, `verify.mjs` (unit 75, integrace 128, web 8, build, typecheck) a F1 mutation check prošly, [c09-clean-checkout-linux-horak.txt](../evidence/c09-clean-checkout-linux-horak.txt). Provedeno na vlastním stroji J. Horáka. Omezení: jiný commit než RC, neprovedl smoke (`demo:c02`, web), F3 ani review obsahu PR #14.

Dřívější běh: **PASS s omezením** na `ba0fc0f`, viz [c09-clean-checkout-linux.txt](../evidence/c09-clean-checkout-linux.txt): nový klon, Node 24, `verify.mjs`, mutation check a smoke prošly. Omezení: spustil Claude Code na stroji D. Krásného, klon z lokálního repo, stejný Docker engine; není to čistý cizí stroj. Web smoke (krok 9) NOT RUN. (Lokální běh autora v §3 se nepočítá jako nezávislá reprodukce.) Nezdokumentovaná lokální oprava = první pokus selhal a README se doplní.

## 6. Identita release a rollback

Viz [rc-manifest.md](rc-manifest.md).

## 7. Rozhodnutí

| | |
| --- | --- |
| Stav | **CONDITIONAL** (potvrzeno vlastníkem Š. Rychlým 2026-12-07, viz §2). Důkazy: CI zelené na `ba0fc0f` a na větvi C12 včetně F3 a C04 kroků ([extrakt](../evidence/c09-pr14-review-extract.md)), dva čisté checkouty (D. Krásný na `ba0fc0f`, J. Horák na vlastním stroji na `7dc51ad`), schválení PR #14 před merge a technické posouzení J. Horáka po merge, vyjádření vlastníka F1–F3, validace C12 ([záznam](../evidence-and-evolution.md#c12--validace-provedení)) |
| Podmínky | (1) písemné schválení spec v0.2 v PR nebo issue (I-02, zatím jen ústní od J. Horáka), (2) publikování tagu `c09-rc1` (`ba0fc0f`) na GitHub, (3) přiznaná omezení: souběh 10 požadavků občas vrací 500 místo 409 ([C04](../c04/quality-measurement.md)), obnova po ztrátě celého volume NOT VERIFIED (dump/restore do druhé DB prošel), notifikace jen stub, identita jen demo tokeny, jeden externí proxy účastník v C12 |
| Owner | Štěpán Rychlý |
| Co změní rozhodnutí na READY | podmínky (1) a (2) splněny a tým to potvrdí písemně (komentář v PR #17 nebo issue). Omezení (3) zůstávají vyjmenovaná jako známá omezení stanoveného rozsahu |
