# C09: výpis review PR #14 a CI běhů (evidence z GitHubu)

Pořízeno 2026-12-07 přes GitHub API pro případ, že PR a CI nejsou při hodnocení dostupné. Texty jsou doslovné, nic nebylo upraveno.

## Schválení před merge
- Review 6122320922: **APPROVED** od `ethanjojo` (Jan Horák), 2026-11-30T23:21:01Z, text: '' (prázdný).

## Technické posouzení po merge (Jan Horák)
Komentář 7309889267, `ethanjojo`, 2026-12-01T11:37:04Z, https://github.com/ethanjojo/reservationsystem-swi/pull/14#issuecomment-7309889267

> ### C09 krok 3 – technické posouzení po merge
> 
> - **F1, uložený stav po kolizi.** [HTTP test F1](https://github.com/ethanjojo/reservationsystem-swi/blob/ba0fc0f7df0fa2123859fe36cb05099c9e31ee26/apps/api/tests/reservation-http.integration.test.ts#L94-L105) ověřuje `409 RESERVATION_CONFLICT` a samostatným dotazem do PostgreSQL počítá tři potvrzené rezervace. C09 release record u tohoto konkrétního testu uvádí i stav `DRAFT` odmítnuté rezervace. Ten ověřuje [samostatný test běžné kolize](https://github.com/ethanjojo/reservationsystem-swi/blob/ba0fc0f7df0fa2123859fe36cb05099c9e31ee26/apps/api/tests/reservation-http.integration.test.ts#L87-L92). V evidenci F1-HTTP je potřeba uvést přesně, co kontroluje scénář s 15minutovým překryvem.
> - **F3, pořadí chyb.** [C05-12](https://github.com/ethanjojo/reservationsystem-swi/blob/ba0fc0f7df0fa2123859fe36cb05099c9e31ee26/apps/api/tests/lifecycle.test.ts#L109-L119) ověřuje na `Confirm` i `Approve` dvě kolize podmínek odpovídající DD-05: `INVALID_STATE` před `START_MUST_BE_FUTURE` a `START_MUST_BE_FUTURE` před `OUTSIDE_WORKING_WINDOW`. [CI na návrhu C12](https://github.com/ethanjojo/reservationsystem-swi/actions/runs/46555052047) má zelený krok s oběma F3 mutanty.
> 
> Závěry vycházejí ze statické kontroly a záznamu CI. Původní schválení před mergem je v historii PR. Zjištění výše doplňují evidenci po mergi.

## Žádost o review (Jan Horák)
Komentář 7310029050, `ethanjojo`, 2026-12-01T11:42:53Z, https://github.com/ethanjojo/reservationsystem-swi/pull/14#issuecomment-7310029050

> @stepanrychly Můžeš prosím projít změny v tomhle PR a přidat sem krátké review k C09 (krok 3)? PR už je sloučený. Pro odevzdání nám chybí tvoje vlastní stanovisko k tomu, co jsi ve změně a v evidenci ověřil a jestli máš nějakou připomínku.
> 
> V [technickém posouzení](https://github.com/ethanjojo/reservationsystem-swi/pull/14#issuecomment-7309889267) jsou dva výchozí body: co F1 ověřuje samostatným čtením PostgreSQL a jak C05-12 pokrývá pořadí chyb DD-05. Oprava popisu F1 a odkaz na diskusi už jsou v #17. Stačí pár vět k tomu, co po vlastním projití považuješ za podstatné. Díky.

## Vyjádření vlastníka F1–F3 (Štěpán Rychlý)
Komentář 7490441814, `stepanrychly`, 2026-12-07T17:30:01Z, https://github.com/ethanjojo/reservationsystem-swi/pull/14#issuecomment-7490441814

> Prošel jsem změny v tomhle PR a C09 evidenci na `ba0fc0f`. S oběma body [technického posouzení](https://github.com/ethanjojo/reservationsystem-swi/pull/14#issuecomment-7309889267) souhlasím: F1 test skutečně ověřuje sousední intervaly i 409 `RESERVATION_CONFLICT` a uložený stav čte samostatným dotazem do PostgreSQL (stav `DRAFT` odmítnuté rezervace hlídá samostatný test REQ-03, což #17 v §3 správně upřesnil), a C05-12 pokrývá obě kolize pořadí z DD-05 u Confirm i Approve.
> 
> Za sebe jako owner F1–F3 souhlasím s posunem §7 z HOLD na CONDITIONAL — CI, čistý checkout i RC manifest jsou doložené, otevřené zůstává I-02 a omezení přiznaná v manifestu. Vlastní připomínku nemám, nic blokujícího jsem nenašel.

## CI běhy (GitHub Actions, workflow Project checks)

| Run | Commit | Událost | Výsledek |
| --- | --- | --- | --- |
| [46537548067](https://github.com/ethanjojo/reservationsystem-swi/actions/runs/46537548067) | `ba0fc0f` | push | success |
| [46555043078](https://github.com/ethanjojo/reservationsystem-swi/actions/runs/46555043078) | `46a0737` | push | success |
| [46555052047](https://github.com/ethanjojo/reservationsystem-swi/actions/runs/46555052047) | `46a0737` | pull_request | success |
| [46638416056](https://github.com/ethanjojo/reservationsystem-swi/actions/runs/46638416056) | `1e53004` | push | success |
| [46638425247](https://github.com/ethanjojo/reservationsystem-swi/actions/runs/46638425247) | `1e53004` | pull_request | success |

Kroky běhu 46555043078 a 46638416056: verify, F1 mutation check, F3 mutation check, C04 měření, upload artefaktu `c09-verify-log`: vše success.
