# Architettura v0.1

## Confini

- `src/domain/schema.ts`: schema Zod, ID permessi, unioni discriminate di condizioni ed effetti. Nessun `eval`.
- `src/domain/content.ts`: carica i JSON tramite Vite e valida i cataloghi prima di usarli.
- `state.ts`: stato serializzabile e orologio; `engine.ts`: condizioni, effetti, dialoghi, inventario, deposito e conclusione dei piatti. Nessun import di Phaser, DOM o storage.
- `save.ts`: porta `StorageLike`, formato versionato e protezione dell’archivio. Testabile con una Map in memoria.
- `src/game/maps.ts`: tre mappe, collisioni dei piedi e interazioni nominate. Separato dalle illustrazioni.
- `art.ts`: raster originali in canvas, sprite a due frame; `HouseScene.ts`: presentazione Phaser, movimento continuo, animazione e prompt di prossimità.
- `src/ui/App.ts`: menu, pannelli HTML semantici, focus, tastiera, timer dei piatti e connessione tra dominio e scena. `audio.ts` sintetizza il motivo originale tramite Web Audio.

Nessun framework UI aggiuntivo. Un’unica scena Phaser cambia lo sfondo: tre stanze non richiedono un sistema astratto di scene e plugin. I pannelli `dialog` offrono focus contenuto, pulsanti nativi e testo ad alta risoluzione; il canvas conserva lo stile pixel.

## Flusso di un’azione

Input DOM E/Spazio → prossimità nella scena → interazione → `startDialogue` seleziona il primo ingresso con condizioni vere → UI legge il nodo → `choose` valida la scelta e applica effetti su una copia → eventuale transizione di sconfitta → UI aggiorna taccuino/inventario → scena legge lo stato successivo.

WASD/frecce sono continui e restano a Phaser. Le azioni discrete vengono gestite una volta per evento nativo: resettare i tasti di Phaser durante un cambio stanza poteva rielaborare eventi in coda e attraversare due porte con una pressione. Il percorso browser verifica il comportamento con pressioni brevi, senza ritardi artificiali nel tasto E.

Gli effetti speciali ammessi sono segnali `dishes`, `pause`, `demo`, `boss`. I primi tre hanno un controller UI nella demo. `boss` è una specifica per il futuro; nessun ingresso di produzione raggiunge quei nodi. Il visualizzatore sviluppo legge i copioni senza applicare effetti.

## Stato e invarianti

`version`, protagonista, stanza, posizione dei piedi, minuti interi, flag enumerati, `inventory` (≤5), `delivery`, `acquired`, reliquie uniche (≤3), memorie e barre del duello.

`acquired` registra l’acquisizione storica: depositare o scambiare non cancella la provenienza. `give` è idempotente. `exchange` lavora su una copia, verifica l’oggetto da consegnare, libera il suo slot e assegna la ricompensa. Se fallisce, lo stato originale resta identico. Gli oggetti di deposito e tasca non si sovrappongono. Le memorie sono indipendenti dagli oggetti scambiati.

Le quest sono viste derivate da condizioni e flag. I cataloghi hanno ID tecnici separati dalle etichette visualizzate. Collisioni su una griglia di riferimento 32 px, risoluzione interna 640 × 384, piedi con ingombro 16 × 8; collisione separata su X e Y, diagonale normalizzata, delta limitato a 40 ms per evitare attraversamenti dopo rallentamenti.

## Salvataggi

Chiave `kjb.oikia.save`, envelope `{version:1,savedAt:ISO,state}`. Zod valida envelope, enum, limiti e invarianti strutturali. Non è una protezione contro utenti che alterano volontariamente dati semanticamente plausibili.

Salva dopo azioni terminali, cambi stanza, ricompensa, deposito, in pausa e ogni 15 secondi attivi. Ripresa conserva protagonista, inventario, memorie, reliquie, orario e progresso. Posizioni dentro un solido vengono corrette allo spawn della stanza. Una stanza futura priva di renderer riprende dal salotto con messaggio e progresso conservato.

Dati corrotti o versione diversa da 1 disabilitano la ripresa, spiegano il limite e impediscono l’autosovrascrittura. «Nuova partita» prima copia il raw in `kjb.oikia.save.backup.<timestamp>.<suffix>`, poi libera la chiave principale. Anche un salvataggio valido viene conservato prima di sostituirlo. Se la copia fallisce, non si cancella nulla: la nuova partita rimane in memoria e lo comunica. Nessuna migrazione inventata.

Impostazioni sotto `kjb.oikia.settings`, validate per tipo/intervallo, con default in caso di errore. Il salvataggio non conserva il millisecondo residuo dell’orologio né lo stadio temporaneo del minigioco: dopo ricarica il tentativo dei piatti ricomincia. Un dialogo incompleto riprende dal suo ingresso alla visita seguente; gli effetti già confermati rimangono nello stato.

Per consultare/ripristinare una copia locale: DevTools → Application/Storage → Local Storage dell’origine usata. Copiare il valore della chiave backup sulla chiave `kjb.oikia.save`, poi ricaricare. Le origini di dev e preview hanno archivi separati.

## Strumenti e bundle

`scripts/content.ts` valida i cataloghi, unicità, scene/parlanti, destinazioni, sconfitte, raggiungibilità da ingressi e almeno una via a un terminale. `content:check` confronta byte per byte i TXT/matrice con l’export atteso. Le condizioni contraddittorie richiedono test mirati: il validatore non è un risolutore SAT.

Debug solo con `import.meta.env.DEV`: stanza fra quelle integrate, flag/quest, inventario, orologio e lettore dei copioni. Telemetria `window.__KJB_DEBUG__.state()` restituisce una copia per i test: nessuna mutazione o vittoria automatica. Nella build di produzione il pannello rimane nascosto, non ha comandi collegati e la telemetria non viene esposta.

Phaser è separato in un chunk vendor: è la parte più pesante (~1,2 MB minificato, ~318 kB gzip). La build segnala il superamento del limite generico di 500 kB; non è un errore. Ottimizzare renderer/moduli solo quando una misura di avvio lo richiede.
