# Architettura

## Stack e flusso

TypeScript + Vite + Phaser 3.90. Il DOM gestisce pannelli, controlli, form, dialoghi e minigiochi accessibili; Phaser gestisce il mondo 640×360 e i personaggi. Nessun backend o framework UI. Web Audio è separato dal motore grafico.

`src/main.ts` avvia `App`. `App` possiede lo stato validato e un `Bridge` passato a `HouseScene`. La scena legge input e collisioni, aggiorna posizione, emette interazioni; le transazioni di inventario e trama restano in `src/domain/engine.ts`. I salvataggi serializzano lo stato, non oggetti Phaser o frame intermedi.

| Modulo | Responsabilità |
|---|---|
| `content.ts` | Tipi e cataloghi JSON |
| `engine.ts` | Stato iniziale, tempo, porte, oggetti, deposito, craft, quest, enigmi, finale |
| `navigation.ts` | Hitbox piedi, ostacoli e ricerca del percorso su griglia di 8 px; grafo delle stanze |
| `validation.ts` / `save.ts` | Validazione strutturale e spaziale, quattro slot, recovery e importazione di bundle |
| `world.ts` / `objectives.ts` / `easterEggs.ts` | NPC per orario, bersaglio comune a prompt/input, stato dei punti, prossimi passi e scoperte facoltative |
| `HouseScene.ts` | Caricamento, animazioni con durate per frame, camera, input, camminata e feedback |
| `ui/App.ts` / `ui/screens/` | Coordinamento e focus / presenter di dialoghi, diario, mappa, zaino, salvataggi e opzioni |
| `ui/challenges/` | Ciclo comune in `index.ts`, prove separate in `dance`, `dodge`, `micro`, `clean`; cancellazione dei callback obsoleti |
| `audio/Mixer.ts` | Decodifica, loop, musica unica, mixer, mute, pause e posizione del tempo audio |

## Coordinate

I dati di porte, punti e ostacoli usano coordinate di riferimento 640×360. Ogni stanza le converte nelle proprie dimensioni di mondo. Gli sprite restano frame 48×48, sagoma circa 32 px, origine 24/42. La collisione considera i piedi (12×6), non l’intero rettangolo trasparente. Il controllo contenuti verifica anche che tutti i punti possano essere raggiunti dalla prima porta.

Le mappe grandi non vengono ridotte a una singola schermata. Phaser segue il protagonista con deadzone, limiti della stanza e coordinate di camera arrotondate. La UI rimane fuori dal canvas per mantenere leggibili i testi su mobile. Le fotografie/concept originali rimangono in `docs/source/`; solo le risorse runtime sono in `public/assets/`.

## Timer

- `tick`: un secondo di esplorazione attiva = un minuto di gioco.
- Malus personali: contatore del solo movimento; niente avanzamento nei menu.
- Rotazione quadro: esplorazione, congelata nel bagno corretto.
- Esposizione: attiva nel retro delle sole tre stanze insidiose; soglia e ventilazione gratuite.
- Ritmo: `AudioContext.currentTime`, cue JSON; la pausa conserva offset audio.
- Boss: delta della prova, sospeso quando la pagina è nascosta o con il pulsante di pausa; non avanza l’orologio narrativo.

I callback delle prove vengono rimossi alla chiusura. Le azioni assistite fanno avanzare solo le quantità della prova interessata. Le ricariche restano visibili e i controlli indisponibili sono realmente disabilitati.

## Persistenza

Formato, contenuti e asset hanno versione separata (attualmente 1/1/1). La validazione verifica tipi, dizionari effettivi, numeri rappresentabili, limiti degli slot, unicità, ID propri di stanza/oggetto/reliquia, coordinate libere, timer, parole e consistenza del finale. Un import è limitato a 5 MB. I salvataggi della vecchia demo restano in un namespace diverso.

Tre slot manuali e uno automatico. Salvare sopra un altro run o con sostituzione esplicita conserva prima il testo originale nella recovery. Un file corrotto/incompatibile non viene caricato né sovrascritto in autosave. La UI segnala errori di quota e offre esportazione. Le recovery non vengono potate automaticamente: l’utente può esportarle e reimportare il bundle scegliendo una copia compatibile. Due scritture identiche non creano nuovi backup; le chiavi di recovery hanno un UUID.

Nessun frame di animazione viene serializzato. Un reload ricostruisce la posa e riprende l’esplorazione o il round incompleto. Lo stato temporaneo di una prova non completata viene ricreato; le ricompense già ottenute sono idempotenti.

## Test

Il dominio copre i 24 ordini di progressione, conservazione degli oggetti, salvataggi, orari e percorsi. Playwright percorre l’interfaccia reale: il test completo non concede oggetti tramite API di debug. I test mirati caricano checkpoint JSON esplicitamente preparati in `tests/fixtures/`, esclusi dalla build. I test a tempo rispondono ai segnali visibili; il motore audio non viene sostituito con un clock finto.

## Mappa delle responsabilità

```mermaid
flowchart TD
    C[content: JSON editabili] --> D[src/domain: stato e regole]
    C --> X[scripts/content: export]
    X --> N[narrative e COVERAGE: generati]
    D --> U[src/ui: schermate e minigiochi]
    D --> G[src/game: mondo Phaser]
    U --> A[src/audio: mixer]
    P[public/assets: risorse runtime] --> G
    P --> A
    T[tests: unit e browser] --> D
    T --> U
```

I presenter in `screens/` e le prove ricevono un host tipizzato (`this: App` / `this: Challenge`), legato una sola volta. Gli import di tipo non aggiungono dipendenze circolari nel runtime. Il contenuto dialogico resta JSON; le transazioni dei favori ancora nei presenter sono un punto di estrazione futuro, dichiarato nella revisione.
