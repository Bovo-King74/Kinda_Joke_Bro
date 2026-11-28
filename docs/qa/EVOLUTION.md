# Evoluzione Oikia · verifica conclusiva del 28 novembre 2026

Il checkout conserva fonti e storia originali. Il DOCX più recente in `docs/source/`, il testo integrale, le immagini e le guide dello ZIP sono stati consultati; il vecchio limite demo non governa questa versione. Nuovi dialoghi, salute, enigmi e cooperazione sono dichiarati [PROPOSTA].

## Implementato

- Quattordici ambienti ricomposti con terreno raster modulare, pareti e arredi da atlante, collisioni separate, camera parziale, occlusioni e pianerottolo con quota esplicita. Aree maggiori 1920×720, minori 960×540; viewport logica 640×360.
- Input separato per gameplay, pannelli e testo; Phaser sospeso durante scrittura/composizione. Fullscreen dal gesto di avvio, fallback in finestra e adattamento al resize.
- Menu animato, HUD con cinque cuori e comandi, pannelli coerenti, icone locali attribuite. Movimento ridotto, testo grande, contrasto, mute e volumi separati.
- Mappa con miniature originali: nessun nome o collegamento di luoghi sconosciuti; scoperta persistente. Percorsi reali attraverso le porte.
- Sei enigmi, quattro missioni a tappe, due prove complementari a due umani con alternativa solitaria. P2 locale, input indipendente, limite di separazione, ingresso/uscita espliciti. Token e sblocchi una tantum, senza dipendenze circolari.
- Raccolta con feedback, protezione inventario pieno e premi duplicati; trasformazioni ambientali tramite flag salvati. Migrazione delle coordinate dei vecchi salvataggi e copia di recupero prima della riscrittura.

## Verifiche

`npm run content:export` e `npm run check` eseguiti il 28 novembre: export coerente, validazione dei contenuti, **74/74 test unitari**, typecheck e build riusciti. **34/34 test Playwright superati**, senza test saltati, in 10,1 minuti; il percorso continuo fino al finale ha impiegato 7,3 minuti. `npm run qa:smoke` sulla build di produzione è riuscito: menu, 65 risorse locali, camminata, easter egg, layout mobile e autosave, senza errori di pagina/HTTP. I test esercitano contenuti esportati, dominio, typecheck/build e interfaccia reale Chrome; non sostituiscono un playtest umano di bilanciamento.

I nuovi casi automatici coprono lettere WASD/E/I/M/R/J e spazio nei campi, accenti/composizione, fullscreen rifiutato/API assente/uscita, scoperta dopo reload, frecce indipendenti e uscita di P2, soluzioni equivalenti e aiuti, premi cooperativi e token. Le regressioni esistenti comprendono inventario e cintura, salvataggi incompatibili, 24 combinazioni della progressione principale, finale, audio e sfide assistite/a tempo.

Vite segnala ancora importazioni JSON dalla cartella public per i manifest audio e dimensione dei chunk sopra 500 kB; la build riesce. Il menu 3D è caricato dinamicamente.

Il percorso lungo cammina attraverso le porte, raccoglie gli ingredienti, ottiene i tre HorcRox, salva/carica e affronta il finale. La routine della cena sposta temporaneamente gli NPC: il test attende a pannello chiuso quando necessario. L'uscita fullscreen in Chrome headless usa l'API del browser; il tasto Esc fisico a livello del sistema operativo richiede una verifica manuale.

La revisione finale corregge anche una race di P2: Invio subito dopo la chiusura del pannello di ingresso materializza ora lo sprite prima di cercare il bersaglio, senza aspettare il frame successivo. Il test mirato di mappa e comandi indipendenti passa (2/2). Dopo la suite completa è stato eliminato il doppione decorativo del personaggio scelto da P2; la verifica finale ha superato **11/11** test di mappa/cooperazione/espansione e nuovamente **74/74** test unitari, typecheck e build. La demo cooperativa è stata rigenerata senza errori JavaScript.

[Verifica atlanti e metadati](expansion/asset-check.json): 16 frame da 96×96, 14 layout con impronte e tipi allineati, dimensioni/checksum di atlante, terreno e miniature.

## Evidenze visive

- [Demo registrata del gioco](expansion/demo.mp4) e [prova cooperativa](expansion/coop-demo.mp4): P2 si muove indipendentemente, il meccanismo respinge l’azione incompleta, F e Invio assegnano la ricompensa condivisa. [Due giocatori](expansion/coop-walking.png), [quest conclusa](expansion/coop-completed.png).
- [Menu](expansion/menu.png), [inventario](expansion/inventory.png), [mappa](expansion/map.png), [diario](expansion/journal.png), [pausa](expansion/pause.png), [quest](expansion/expansion.png).
- [Ingresso](expansion/room-ingresso.png), [scale](expansion/room-scale.png), [salotto](expansion/room-salotto.png), [cucina](expansion/room-cucina.png), [corridoio](expansion/room-corridoio.png), [club](expansion/room-piacere.png).
- [Bagno 1](expansion/room-bagno1.png), [bagno 2](expansion/room-bagno2.png), [bagno 3](expansion/room-bagno3.png), [bagno 4](expansion/room-bagno4.png), [magazzino](expansion/room-magazzino.png), [zona notte](expansion/room-notte.png), [camera 1](expansion/room-camera1.png), [camera 2](expansion/room-camera2.png).

Lo script `scripts/qa/expansion-demo.mjs` registra menu, camminata e pannelli reali. Per la galleria carica fixture dei diversi ambienti verificando il nome della stanza: la galleria non viene presentata come un attraversamento continuo della storia. Le immagini includono layout a 390, 768 e 1024 px; la suite comprende anche schermi più larghi.

Misura `requestAnimationFrame` su Chrome headless macOS a 1440×900, 180 frame per campione: mediana **16,7 ms**, p95 **16,7 ms** normale e **16,7 ms** con movimento ridotto, massimo **16,8 ms**. Nessun errore JavaScript durante la cattura. [Dati grezzi](expansion/performance.json). È una misura breve del pacing su questa macchina, non un benchmark GPU né una certificazione su telefoni reali.

## Non completato o non certificato

La resa è modulare e riconoscibile, con ripetizioni visibili; non raggiunge tutti i dettagli pittorici del concept. Mancano animazioni disegnate a frame per ogni singola tenda/rubinetto e sprite definitivi di Baldi, Rebecca e Goat. Non sono dichiarati completati doppiaggio, controller, rete online o playtest umano di durata/difficoltà.

Liquid Glass è preparato ma non attivato nel runtime; Figma MCP resta senza file e credenziali. Recordly è installato esternamente, ma la demo consegnata è registrata con Playwright, non Recordly. [Versioni, motivazioni e fonti](../technical/TOOLS.md). Il menu usa effettivamente React Three Fiber e ShaderGradient, isolati dalla simulazione Phaser.

L'ispettore della skill taste segnala bordi/ombre e palette: sono adattamenti intenzionali alla cornice pixel art richiesta. Non viene dichiarato superato il gate stilistico di un sito marketing. Stageshow è applicata al racconto della demo reale, senza sostituire il gioco con UI fittizia. [Asset, griglia e limiti](../assets/EVOLUTION.md).
