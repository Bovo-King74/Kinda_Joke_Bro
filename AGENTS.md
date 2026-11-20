# KJB Murder Mistery

Gioco browser italiano, TypeScript + Vite + Phaser 3.90; nessun backend.
Conservare la fonte `docs/source/` e la cronologia. Non inventare omicidi né identificare JB con Giovanni.
I contenuti editabili sono i JSON in `content/`; i TXT in `narrative/scripts/it/` e la matrice sono esportati, mai curati a mano.
Le nuove battute e regole restano [PROPOSTA]. Demo fino a Ori; trama seguente solo scritta.
Logica pura in `src/domain/`, rendering in `src/game/`, DOM accessibile in `src/ui/`.
Dopo modifiche: `npm run content:export`, `npm run check`; per UI/percorso: `npm run test:e2e` (Chrome o browser Playwright installato).
Evitare ricompense duplicate, perdita di oggetti chiave, tempo reale obbligatorio e salvataggi sovrascritti se incompatibili.
Non aggiungere framework UI o dipendenze senza un impiego concreto.

## Nuova versione autorizzata il 18 novembre 2026
La richiesta corrente supera il limite demo: implementare la storia completa del DOCX Oikia, fonte primaria rispetto al README precedente. Conservare le proposte dichiarate e tutte le fonti.
