> Per l’evoluzione modulare, la cooperativa e le verifiche del 28 novembre 2026, consulta il [rapporto aggiornato](qa/EVOLUTION.md). Il resoconto seguente è conservato come storico della revisione precedente.

# Rapporto di verifica — KJB Escape Room

Ambiente: macOS, Node 24.21.0, npm 11.12.1, Google Chrome in esecuzione headless tramite Playwright. Le verifiche riguardano questa ricostruzione, non ereditano gli esiti della demo precedente.

Esito al 18 novembre 2026: **export, check e build superati; tutti gli 11 casi browser superati fra suite e riesecuzioni mirate**. Dopo l’ultima correzione sono stati ripetuti con successo il percorso completo (3,8 minuti) e il recupero dall’esposizione. La build di produzione, servita con `npm run preview`, supera inoltre avvio, caricamento asset, camminata e dialogo senza errori rilevati: [risultato](qa/reports/production-smoke.json) e [schermata](qa/screenshots/production-smoke.png).

## Revisione del 19 novembre 2026

Esportazione, TypeScript e build superati; **62 test unitari e 20/20 test browser superati**, senza test saltati o flaky. Rapporto completo in [playwright.json](qa/reports/playwright.json). I nove nuovi casi browser coprono focus, Spazio nativo, importazioni malformate e testo ostile, ripristino dei bundle, audio lento/assente/bloccato, memoria negata e persistenza dei tre easter egg. I test unitari aggiunti verificano struttura dei salvataggi, coordinate, backup, selezione delle interazioni e trasporto audio.

La prima suite ha evidenziato un clock Web Audio fermo nel Chrome headless dell’ambiente, riprodotto anche su una pagina minima. Playwright usa ora `--disable-audio-output`: il clock Web Audio nativo avanza in tempo reale con uscita silenziosa, senza accelerazione. Il gioco passa alla variante assistita se il clock resta fermo per 2,5 secondi attivi. La prima esecuzione è conservata in `qa/reports/playwright-before-audio-sink-fix.json`; la suite successiva completa è passata. Non viene certificato l’ascolto su hardware fisico.

Nuovo controllo audio: **26/26 file decodificati**. `npm audit` riporta **zero vulnerabilità note**, incluse le dipendenze di sviluppo: [rapporto](qa/reports/dependency-audit.json). Screenshot del vaso, versione mobile e diario aggiornato in `qa/screenshots/`. Il [rapporto di revisione](reviews/2026-11-19.md) distingue correzioni e limiti; la [valutazione di giocabilità](design/PLAYABILITY.md) documenta i criteri ispirati alle avventure Zelda e il playtest umano ancora necessario.

Le sezioni seguenti conservano il dettaglio della prima consegna del 18 novembre.

## Contenuti e dominio

`npm run content:export` e `npm run check`: esportazione, riferimenti, percorsi e 35 test di dominio; TypeScript e build Vite.

I 24 test di progressione eseguono le transazioni dei tre archi nei sei ordini possibili con ciascuno dei quattro protagonisti, senza monete e senza sponsor obbligatori, fino al round finale. Sono test logici: non equivalgono a 24 sessioni complete di playtest umano.

Gli altri controlli coprono:

- cinque slot pieni, deposito/ritiro, combinazioni atomiche, nessuna duplicazione delle reliquie;
- salvataggi corrotti/futuri protetti e recovery prima della sostituzione;
- rotazione del quadro bloccata nel bagno corretto, doccia 13–16, attesa e domenica non bloccante;
- penalità di peso, scatto e collisioni ai bordi e sugli ostacoli;
- tutte le porte in entrambe le direzioni e percorsi verso tutti i punti;
- 17 sequenze/64 frame per ciascuno dei 12 atlanti, durate JSON e risorse audio.

## Browser

La suite contiene 11 test, senza API di debug nel gioco:

1. Partita continua tramite pulsanti, camminate reali e porte: Pentola → Foscarinda → Libro, decifrazione, salvataggio manuale, reload, serratura, quattro round assistiti e uscita.
2. Menu, gioco, inventario e diario a 390 px.
3. Stesse verifiche a 768 px.
4. Stesse verifiche a 1440 px.
5. Autosave futuro protetto e copia di recupero su nuova partita.
6. Ballo reale da 30 secondi con 12 cue Web Audio, pausa/ripresa e vittoria.
7. Schivate reali da 45 secondi, microprove e pulizie con cooldown, fino all’uscita.
8. Duello fallito: nessuna perdita di oggetti e soluzione annotata.
9. Movimento da tastiera, arresto al bordo, pausa dell’orologio e salvataggio della posizione.
10. Mute/preferenze persistenti, rapporto 16:9 a 1920×1080 e 2560×1080, diario con testo grande.
11. Esposizione ambientale: ritorno effettivo dello sprite alla soglia e stato salvato coerente.

I test mirati partono da checkpoint dichiarati in `tests/fixtures/`; il percorso completo parte da una nuova partita e ottiene le ricompense nell’interfaccia. Il test della ricerca legge soltanto la posizione attuale della cornice per scegliere la destinazione, senza modificarla.

## Asset e audio

- **1.746/1.746 checksum SHA-256** del pacchetto corrispondenti: `docs/qa/reports/asset-integrity.json`.
- **26/26 OGG** decodificati in Chrome, con durata, canali e sample rate registrati: `docs/qa/reports/audio-browser.json`.
- Prova ripetibile: `node scripts/qa/check-audio.mjs` con il server Vite avviato.
- Ritmo e pause sono verificati con il clock Web Audio reale. Non sono simulati da frame video o da un timer accelerato.
- WAV mantenuti come fallback. Safari, Firefox, dispositivi audio Bluetooth e dispositivi mobili fisici non sono stati certificati.

## Verifica visiva

Menu e pannelli verificati a 390/768/1440; gioco anche a 1920/2560. Le immagini sono in `docs/qa/`. L’inspector design-taste del menu ha **0 FAIL**, due WARN motivati nel [rehearsal](design/REHEARSAL.md). Il lint ha **0 FAIL**; `unlock` è un metodo audio, non copy promozionale.

Sono state corrette targhette troppo strette, posizione iniziale di Fosca, arrivo sul corpo dell’NPC, catture a metà della transizione e sincronizzazione della posizione dopo esposizione. La scena conserva i personaggi a scala fissa e usa bande sugli schermi ultrawide.

## Correzioni emerse dai test

Il primo test automatico raccoglieva il secondo ingrediente prima di aver raggiunto il primo perché aspettava un vecchio toast: ora aspetta il feedback della nuova interazione. Un checkpoint del duello veniva preparato durante una partita attiva e sovrascritto correttamente dall’autosave in chiusura: ora viene caricato dal menu. Un’esecuzione completa è stata invalidata dal reload Vite durante una correzione della scena: è stata ripetuta dopo la modifica, senza attribuire il reset alla progressione del gioco.

## Limiti della verifica

Una suite automatica non prova comicità, difficoltà percepita, durata di prima esperienza o assenza assoluta di difetti grafici. Rimangono da rifinire il tileset e le occlusioni dei mobili, la grafica di tre NPC e il bilanciamento con il gruppo. I dettagli delle semplificazioni sono nelle [decisioni](planning/DECISIONS.md). La build segnala un bundle Phaser superiore a 500 kB: è un avviso di dimensione, non un errore di compilazione.

Non sono stati eseguiti deploy, pubblicazioni, commit o push. La configurazione CI è preparata nel repository ma non è stata eseguita su GitHub durante questo lavoro.
