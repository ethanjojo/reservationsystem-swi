# C09 — Release Candidate manifest

Stav: **kostra, hodnoty `TBD` se doplní z reálného běhu na RC commitu**. Nic zde není vymyšlené.

| Položka | Hodnota |
| --- | --- |
| Commit / tag | `TBD` / `c09-rc1` (vytvořit až po zeleném CI a čistém checkoutu) |
| Předchozí baseline | `c08-reporting-baseline`, assessed `1b3c1fb` (`c05-detailed-design`) |
| Artefakty | `apps/api/dist`, `apps/web/dist` z `npm run build`. Archiv: `tar czf bookerdoc-<commit>.tgz apps/api/dist apps/web/dist`, sha256: `TBD` |
| Dependency lock | `package-lock.json`, sha256: `TBD` (`sha256sum package-lock.json`) |
| Runtime | Node 24.x, npm 11.x (`engines`, `engine-strict=true`), `.nvmrc` |
| DB | PostgreSQL 17.9 (`compose.yaml`, `postgres:17.9-alpine`), `bookerdoc_test` pro testy |
| Migrace | 5 složek v `apps/api/prisma/migrations` (20260915114039 … 20261006111636). Od `1b3c1fb` žádná nová: ověřit `git diff --stat 1b3c1fb..<RC> -- apps/api/prisma` |
| Netajná konfigurace | `.env.example` (`DATABASE_URL`, `TEST_DATABASE_URL`, `PORT`, `DEMO_*` tokeny). Demo tokeny jsou veřejné lokální klíče, ne autentizace (R-06) |
| Testy, které běžely | `TBD` (odkaz na `docs/evidence/c09-verify-<commit>.txt` a CI run) |
| Testy, které neběžely | reálný e-mail (stub), více instancí dispatcheru, zátěž, F3 mutanty na RC dokud se neprovedou |

## Rollback

- Kód: návrat na `c08-reporting-baseline` je možný (`git checkout`), schéma je v obou stejné.
- Data: rollback kódu nevrací řádky zapsané za provozu (rezervace, `NotificationOutbox`). Vývojová DB je volume
  `db-data`, testovací DB je tmpfs (zaniká). Strategie obnovy dat ověřena nebyla: **NOT VERIFIED**.

## Známá omezení

Souběh ověřen 2 požadavky v 1 procesu. Notifikace přes stub, `FAILED` bez monitoringu (R-07). Identita = demo tokeny (R-06).
Spec v0.2 schválení PENDING (I-02). C04 artefakt chybí (I-03). `GET /doctors` a `GET /reservations` nemají C08 CR (viz záznam §1).
