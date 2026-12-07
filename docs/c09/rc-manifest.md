# C09 — Release Candidate manifest

Stav: **vyplněno 2026-12-01 z reálného běhu na RC commitu `ba0fc0f`**. Zbývá `TBD` jen u položek, které neběžely. Tag je zatím jen lokální, push provede tým.

| Položka | Hodnota |
| --- | --- |
| Commit / tag | `ba0fc0f7df0fa2123859fe36cb05099c9e31ee26` (master po PR #16) / anotovaný tag `c09-rc1` (vytvořen lokálně po zeleném CI [run 46537548067](https://github.com/ethanjojo/reservationsystem-swi/actions/runs/46537548067) a čistém checkoutu [c09-clean-checkout-linux.txt](../evidence/c09-clean-checkout-linux.txt)). Dokumentační commity po `ba0fc0f` (tento manifest, C12) RC nemění |
| Předchozí baseline | `c08-reporting-baseline`, assessed `1b3c1fb` (`c05-detailed-design`) |
| Artefakty | `apps/api/dist`, `apps/web/dist` z `npm run build`. Archiv: `tar --sort=name --mtime=2000-01-01 --owner=0 --group=0 --numeric-owner -czf bookerdoc-ba0fc0f.tgz apps/api/dist apps/web/dist`, sha256: `fb70f20c1f5ce7ab6a8d0df191198cec65e6de01b1235f7c62dce57024b853dd` (build z čistého klonu `ba0fc0f`; bit-for-bit reprodukovatelnost buildu NOT VERIFIED) |
| Dependency lock | `package-lock.json`, sha256: `d1f333dc3ff233d24cc065cbe7b0d5db400a001b8a7d42c9b1ea04b051968e84` |
| Runtime | Node 24.x, npm 11.x (`engines`, `engine-strict=true`), `.nvmrc` |
| DB | PostgreSQL 17.9 (`compose.yaml`, `postgres:17.9-alpine`), `bookerdoc_test` pro testy |
| Migrace | 5 složek v `apps/api/prisma/migrations` (20260915114039 … 20261006111636). Od `1b3c1fb` žádná nová: `git diff --stat 1b3c1fb..ba0fc0f -- apps/api/prisma` je prázdné (ověřeno) |
| Netajná konfigurace | `.env.example` (`DATABASE_URL`, `TEST_DATABASE_URL`, `PORT`, `DEMO_*` tokeny). Demo tokeny jsou veřejné lokální klíče, ne autentizace (R-06) |
| Testy, které běžely | `verify.mjs` na `ba0fc0f`: [c09-verify-ba0fc0f.txt](../evidence/c09-verify-ba0fc0f.txt) a CI run výše; F1 a F3 mutation check (viz [c09-mutation-check.txt](../evidence/c09-mutation-check.txt)); smoke `demo:c02` |
| Testy, které neběžely | reálný e-mail (stub), více instancí dispatcheru, zátěž, web smoke v prohlížeči na RC |

## Rollback

- Kód: návrat na `c08-reporting-baseline` je možný (`git checkout`), schéma je v obou stejné.
- Data: rollback kódu nevrací řádky zapsané za provozu (rezervace, `NotificationOutbox`). Vývojová DB je volume
  `db-data`, testovací DB je tmpfs (zaniká). Zkouška `pg_dump`/`pg_restore` dev DB do nové databáze 2026-12-01 prošla (stejné počty řádků a checksum, constraint `reservation_no_overlap` zachován), viz [c09-restore-trial.txt](../evidence/c09-restore-trial.txt). **Omezení:** obnova šla do druhé databáze téhož serveru, ne po ztrátě celého volume; plánovaný backup a obnova po výpadku **NOT VERIFIED**.

## Známá omezení

Souběh ověřen 2 požadavky v 1 procesu; při 10 souběžných Confirm občas 500 místo 409 (`P2034`/`P2028`), konzistence dat zachována ([C04 měření](../c04/quality-measurement.md)). Notifikace přes stub, `FAILED` bez monitoringu (R-07). Identita = demo tokeny (R-06).
Spec v0.2: schválení J. Horákem (vlastník I-02) ústně 2026-12-01, bez písemného review v PR (I-02). C04: [quality-measurement.md](../c04/quality-measurement.md) (I-03 vyřešeno). `GET /doctors` a `GET /reservations` nemají C08 CR (viz záznam §1).
