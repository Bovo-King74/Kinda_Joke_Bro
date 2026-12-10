# Registro di Kinda Joke Bro

## Prompt di ripresa

Leggi AGENTS.md e questo registro. Controlla lo stato di Git, scegli il primo obiettivo aperto con dipendenze disponibili, riproduci il problema e lavora fino alla verifica nel gioco. Annota qui ogni ulteriore difetto appena lo confermi. Sposta le voci verificate nella cronologia con la prova eseguita. Conserva anche le voci bloccate, indicando cosa manca.

## Da completare o controllare

I dieci obiettivi del ciclo precedente sono chiusi. I rilievi della revisione dell’8 dicembre sono elencati in fondo.

## Completate e verificate

- [x] A01 — Il 6 dicembre 2026 l’utente ha approvato il bilanciamento tra voce, musica e dieci saluti strumentali originali degli NPC. I campioni ricevuti sono conservati nell’archivio privato.
- [x] A02 — Il 6 dicembre 2026 l’utente ha approvato timbro, ritmo e interpretazione delle 24 battute di Leati rispetto ai tre OPUS di riferimento. [Confronto audio in 39 capitoli](<build/qa/obiettivi/Ascolto Oikia.m4a>).

- [x] M01 — Riprodotto il blocco laterale della vecchia cassetta. Verificati i percorsi dalla porta iniziale a porte e punti di tutte le stanze, campionando anche lo spazio fra i passi. Superato il test di movimento manuale al bordo.
- [x] M02 — Entrambe le dimensioni delle 14 stanze corrispondono all’85% della revisione precedente. La revisione indipendente ha controllato 10.595 posizioni migrate da world-v2; i test controllano anche la copia di recupero e la migrazione eseguita una sola volta.
- [x] G01 — Verificati gli atlanti ricavati dalle illustrazioni Oikia, i riferimenti agli arredi, i percorsi e le [14 scene renderizzate](build/qa/obiettivi/stanze.jpg).
- [x] G02 — Verificate 36 risorse per i 12 personaggi animati del pack, identiche agli originali, incluso Goat. Baldi e Rebecca hanno ciascuno un ritratto e uno sprite statico provvisorio; il pack non contiene un loro atlante animato. Corretto il clic sul corpo degli NPC e superata la regressione sul clic alla testa di Fosca.
- [x] D01 — Il percorso si collega alla griglia con segmenti liberi e limita il passo alla distanza dal prossimo punto. Verificati il bordo dipinto della cassetta e il transito tra gli arredi con le impronte ristrette.
- [x] U01 — Verificati scopo, primo passo e comandi dalla guida nel menu iniziale e dalla pausa, con ritorno alla partita.
- [x] R01 — [Inventario per percorso e impiego](docs/qa/inventario.tsv), rigenerabile con `python3 scripts/qa/inventario.py`. Spostati fra le fonti i tre SVG di lavorazione, le miniature della vecchia mappa, le icone inutilizzate e la variante JB del pack. Conservati master e attribuzioni.
- [x] T01 — Revisione indipendente di movimento, salvataggi, grafica e distribuzione. Corretti il bersaglio del clic NPC e il controllo del pacchetto Mac. Passati 81 test unitari, la suite browser da 38 casi e separatamente la nuova regressione su Fosca. Il bundle arm64 rigenerato supera la verifica della firma, il confronto SHA-256 di 220 risorse con la build web, l’avvio e il caricamento dopo riapertura con profilo isolato.

- [x] A01.2 — Voce in gioco, sottotitoli e recupero del testo per clip assenti o silenziose. Verificati in Chrome introduzione, riascolto, nove foglie, recupero, rivelazione e finale. Approvazione artistica registrata in A02.
- [x] A01.3 — Verificati tutti i dieci abbinamenti NPC nel gioco, l’assenza di doppio saluto con E ripetuto e il ritorno esplicito da ricetta a Ori.
- [x] A01.4 — Verificati menu di pausa, guida annidata, riaperture rapide, ripresa con offset, ritorno alla scheda con zaino aperto, brano della gara e 12 cue del ballo dopo pausa manuale o perdita di focus.

- [x] A01.1 — Fase 1 audio, 5 dicembre 2026. Verificati con SHA-256 i 3 OPUS e i 10 MP3 elencati in `reference/audio-originali/SHA256SUMS`. La build confronta con le sorgenti tutti i 124 file distribuiti in OGG e WAV (24 battute, 10 stacchi NPC, 10 musiche, 18 effetti). Su una copia isolata delle modifiche correnti, priva di `reference/` e di build precedenti, superati `npm ci --offline`, `npm run content:export` e `npm run check` con 79 test. Nella stessa copia il controllo ha rilevato sia la rimozione di intro.ogg sia la sostituzione con una clip diversa, ed è passato dopo il ripristino. Ascolto, comportamento in partita e revisione della voce sono documentati in A01 e A02.

- [x] D02 Le 15 immagini integrali delle stanze e della pianta erano duplicate nella distribuzione. Verificata identità byte per byte con le fonti DOCX (37 MiB), mantenuti i master e collegati compilatori, validatore e finale alle risorse corrette.
- [x] D03 Il footer spariva tornando al menu. Il menu ora ripristina la sua visibilità.

- [x] R00 Creato il registro degli obiettivi e il prompt di ripresa. 4 dicembre 2026.

## Audio — fasi 2, 3 e 4 del 5 dicembre 2026

### Ricognizione dei due subagenti in sola lettura

| Incarico | Percorsi e risultati | Dubbi emersi e intervento scelto |
|---|---|---|
| A · Musica | `src/ui/App.ts` sceglie menu, esplorazione, duello, gara e finale. `src/ui/challenges/dance.ts` usa il tempo audio. `content/audio.json` assegna i brani di esplorazione e pausa. `src/audio/Mixer.ts` gestisce dissolvenze, posizione, cancellazione e volumi. | Dalla serratura si poteva entrare nella gara con il brano precedente. La gara ora richiama la selezione musicale esistente. La sorgente del ballo viene scollegata a fine traccia; il test del ritmo verifica anche l’uscita dalla prova. |
| B · Pausa e ripresa | `src/ui/App.ts` e `src/game/HouseScene.ts` fermano esplorazione e cooperativa con il pannello aperto. `src/ui/challenges/index.ts` gestisce pausa e ripresa delle prove. `tests/e2e/controls.spec.ts`, `review.spec.ts` e `timed.spec.ts` coprono controlli, decodifica tardiva e ritmo. | In un pannello ordinario la musica si fermava al cambio scheda senza ripartire al ritorno. Una prova a tempo proseguiva quando la finestra perdeva il focus restando visibile. Corretti entrambi i percorsi. I timer separati di quadro e serratura controllano la visibilità della scheda e restano fuori da questo intervento audio. |

### Intervento e prove

- **Leati.** `src/domain/voiceLines.ts` ricava le 24 battute dalle stesse fonti dell’export. Impostazioni offre i sottotitoli. Il pannello mostra la battuta anche con audio disattivato, Effetti a zero o errore di caricamento; in esplorazione si usa l’avviso di stato. Con sottotitoli attivi il giocatore decide quando chiudere. Riascolto e salto usano il mixer esistente.
- **Prese vocali.** Trascritte localmente tutte le 24 registrazioni con Whisper base in italiano. Nell’intro la prima trascrizione perdeva il libro, nella rivelazione ripeteva il finale, e i tre indizi conclusivi rendevano poco distinguibili le parole chiave. Adottate le cinque prese alternative già prodotte con i tre OPUS e ritrascritte le versioni distribuite. L’intro distingue i tre oggetti, la rivelazione arriva alla domenica e gli indizi scandiscono STAI, CHILL e BALDI. Le trascrizioni automatiche presentano ancora incertezze su dizione e nomi propri.
- **NPC.** Il saluto parte all’apertura del dialogo anche tornando da Ori tramite la ricetta. Musica, voce ed effetti mantengono i controlli esistenti. Misurati con FFmpeg i dieci WAV NPC (da −21,21 a −20,92 LUFS, picco massimo −2,17 dBTP) e i 24 WAV vocali (da −21,61 a −17,00 LUFS, picco massimo −1,78 dBTP).
- **Pausa.** Il segnalibro del mixer conserva il punto di esplorazione mentre si ascolta *Fermata a soffietto* nei sottopannelli. Tornare alla scheda riavvia la musica dei pannelli ordinari. Le prove a tempo richiedono «Riprendi prova» anche dopo la perdita di focus.

### Controlli ripetibili

- `npm run content:export` e `npm run check` completati. Superati i 79 test unitari e il confronto byte per byte delle 62 coppie OGG/WAV nella build web.
- `npm run qa:audio` ha decodificato in Chrome tutti i 124 file. `node scripts/qa/voice.mjs`, con `KJB_URL` sul server di anteprima, verifica nel gioco i dieci NPC, le nove foglie, riascolto e interruzioni, introduzione mancante in entrambi i formati, muto, Effetti a zero e sottotitoli volontari. L’opzione `--stall` include gli indizi di inattività. Una prova separata con il mixer reale ha misurato lo stacco da 0,58 a 0,18 durante Leati e la musica a circa 0,050, con recupero a 0,248 dopo l’interruzione della voce (volume impostato a 0,25).
- `npm run test:e2e -- --grep 'ritmo audio: 12 cue'` superato. Confermati i 12 cue, la conservazione del panino e la ripresa esplicita con la base del ballo. La prova del ritmo usa eventi controllati di focus e visibilità. In una seconda prova su Chrome con due schede e profilo isolato il browser ha emesso gli eventi nativi hidden e visible. In finestra e partendo dal fullscreen il pannello Zaino è rimasto aperto, con una sola sorgente musicale ripresa da circa 1,2 s. In precedenza Chrome poteva chiudere il pannello o riaprire la pausa. Il gestore di fullscreenchange ora aggiorna solo la vista e i controlli; la chiusura del pannello resta affidata ai comandi espliciti del gioco.

- Verificate nel percorso di gioco tutte le 24 clip: alle scene principali e ai nove indizi a richiesta si aggiungono i suggerimenti per porte bloccate, il panino, il passaggio aperto, il recupero e i due livelli di inattività in ingresso, salotto e cucina. La qualità interpretativa della voce e il bilanciamento percepito sono stati approvati il 6 dicembre 2026.
- La suite E2E completa ha superato 37 test su 38, incluso il percorso dall’ingresso al finale. Durante lo sviluppo il test dei tre easter egg è scaduto aspettando la Cucina. Sulla versione finale sono stati rieseguiti quel test e i due casi di regressione per fullscreen e ballo: 3 su 3 superati. Con Chrome in finestra visibile è stata inoltre verificata l’uscita nativa dal fullscreen al cambio scheda: lo Zaino era ancora aperto dopo il ritorno, con una sola sorgente ripresa da 1,27 s.

Verifica successiva alla sostituzione degli stacchi NPC: Chrome ha decodificato 124 file su 124 e riprodotto i dieci nuovi saluti dai rispettivi dialoghi. Superati anche i controlli per sottotitoli, muto e clip mancante.

## Revisione dell’8 dicembre 2026

### Confronto con il documento illustrato

Fonte primaria: [KJB Oikia, documento illustrato](docs/source/KJB_Oikia_Documento_Illustrato.docx). Sono stati esaminati testo, tabelle, appendici e 20 immagini incorporate: una pianta, 14 concept di stanza, quattro illustrazioni di reliquie o scene e una tavola dei personaggi. L’atlante definisce uscite e interazioni; il documento stesso lascia indicativi gli arredi dipinti. I riscontri sulle stanze provengono dai punti interattivi in `content/rooms.json`, dalle routine in `src/domain/world.ts` e dalle azioni in `src/ui/`.

| Stanza | Riscontro nel gioco | Differenza rispetto al documento |
|---|---|---|
| Ingresso | Fosca, Leati, registro, poster, torcia, monete, serratura e attesa | Il recupero vocale al checkpoint era scollegato dal pulsante di riprova. Corretto in questa revisione. |
| Scale | Chiodo del Ritratto, cartellino, panca e luce di riserva | Mancano Nanni come cameo e la moneta sotto la panca. |
| Salotto | Tommaso, Baldi, lavagnetta, quiz, murale, programma, pasta, pane, ketchup e cena | Manca la fonte alternativa di Mortadella al piatto di Tommaso. |
| Cucina | Ori, sei ingredienti distribuiti nella casa, banco Base/Cima, deposito, radio, piatti e verdure | Il frigorifero resta la sola fonte di Mortadella. |
| Corridoio del Piacere | Goat, cartello sulle mosse, campanello e trofeo | Accesso alla stanza di JB subordinato alla parola di Tommaso. |
| Stanza del Piacere | Duello di JB, Libro, verbale e rotonde | Foto del club, televisore e diagramma Aura non hanno ispezioni distinte. Manca il cassetto con la maschera di ricambio. |
| Bagno 1 | Ricerca del quadro, specchio, mobile, cassetta e panno | Manca la moneta una tantum nel mobile. |
| Bagno 2 | Nicchia, specchio e foglio alfabetico | Manca l’asciugamano raccoglibile descritto nella scheda. |
| Bagno 3 | Vapore, ventilazione, specchio e crepa | Manca il gettone nell’armadietto. |
| Bagno 4 | Turno doccia di JB, ventilazione, vano asciutto e ricerca del quadro | Pesce e maschera dipendono dal dialogo con JB. |
| Magazzino | Spirito, pesce, scatole, deposito, ventilazione e registro | Buio e accesso ai sotterranei sono aggiunte successive richieste. |
| Corridoio notte | Turni, programma di riserva e passaggio di Rebecca | Manca il cameo alla bacheca. |
| Camera 1 | Creams, formaggio, Nutella alternativa, orari e letto | Manca Mef come cameo. Le due sezioni del DOCX lo collocano rispettivamente al murale e in camera. |
| Camera 2 | Pera, incoraggiamenti, AUX, Nutella, letto storto e accesso al Bagno 2 | Manca Sbanghe come cameo. |

| Sezione | Riscontro e lavoro aperto |
|---|---|
| Storia, orologio e finale | Presenti i tre archi indipendenti, le tre parole, il verbale, la gara di pulizie e l’uscita. Il tempo fuori orario conserva la partita. Il DOCX indica sia Bronzo garantito fuori orario sia Argento con sei segreti. Il codice applica la seconda regola. |
| Protagonisti, NPC ed economia | Quattro protagonisti selezionabili. Mancano i tre protagonisti non scelti come incontri ambientali e gli sblocchi di costumi con monete. Baldi e Rebecca hanno sprite statici. Rebecca fa il giro serale e accetta il programma, ma non propone il breve incontro di prossimità evitabile con maschera descritto nel DOCX. |
| Missioni e oggetti | Presenti ricerca mobile della cornice, duello, ricetta in due metà, ballo, decifrazione e cintura separata. Il pane e la pasta già raccolti non ricompaiono alle 08:00, in accordo con la successiva richiesta sulla persistenza dei raccolti. |
| Comandi, HUD e salvataggi | Movimento, interazione, diario, inventario da cinque slot, depositi, modalità assistite, salvataggi manuali e automatici presenti. Orfy vede un conto alla rovescia di ricarica; manca l’indicatore della stamina residua durante lo scatto. Controller e rimappatura erano obiettivi futuri nel DOCX. |
| Produzione, grafica e crediti | Piantina, concept e master sono conservati. Ridimensionamento stanze, labirinto, Punti Aura, foto personali e musica dei crediti seguono richieste successive. La raccolta facoltativa di feedback con consenso prevista nella sezione INFO resta aperta. |
| Appendici sprite e audio | Il pack fornisce i fogli animati di 12 personaggi. La produzione include tracce OGG/WAV, segnali, voce di Leati, sottotitoli e alternative visive. Manca il volume voce indipendente dagli effetti. Ambienze continue e passi specifici su ceramica e metallo sono indicati come lavoro futuro nel DOCX. |
| Accettazione | Le dieci partite sotto coprono complessivamente i sei ordini degli archi e i quattro protagonisti. La matrice proposta nel DOCX comprende 24 incroci eroe × ordine; le dieci prove automatiche via interfaccia non esauriscono quella matrice né misurano il tempo di scoperta di un giocatore alla prima partita. |

### Altri problemi riproducibili emersi dal confronto

- **Fiducia duplicabile.** Dopo avere convinto Tommaso con Minecraft, si può riaprire lo stesso dialogo e scegliere di nuovo la stessa risposta. La porta resta aperta, ma la funzione di ricompensa incrementa ancora la fiducia. Il secondo dialogo dovrebbe ricordare l’aiuto già dato.
- **Pass del silenzio.** Usando il pass dallo zaino, il comando cerca Rebecca. La sua schermata accetta il programma, mentre il pass è un mezzo di pagamento da Creams. Il comando dello zaino dovrebbe condurre al destinatario che può usarlo.
- **Ombra del Ritratto.** Il rendering mostra l’ombra dal decimo al tredicesimo secondo di immobilità. Manca l’avviso visivo separato previsto all’ottavo secondo.
- **Malus del Libro.** L’acrostico CHILL è presente. Manca l’alterazione facoltativa di una lettera ogni cento nei soli dialoghi decorativi; nelle impostazioni la distorsione riguarda i comandi di Mef.
- **Due musiche del pack.** I file di «Cornice in fuga» e «Ancora un pushup» sono nel manifesto audio. Non è stato trovato un richiamo a questi due brani durante la ricerca del Ritratto o l’incontro con Pera.

### Fluidità della voce di Leati

- Individuate otto pause interne lunghe in quattro registrazioni. Accorciate al centro del silenzio, conservando l’attacco e la coda delle parole in entrambe le versioni OGG e WAV. Riduzione complessiva: 1,067 s nell’introduzione, 0,553 s nel primo indizio del Libro, 0,236 s in `chalk` e 0,199 s nella rivelazione.
- L’introduzione comincia a caricarsi durante la scelta del protagonista. La voce entra con una rampa di 12 ms; salto e interruzione la attenuano in 25 ms. I callback di una clip interrotta non chiudono il dialogo successivo.
- Il collaudo vocale ha riprodotto un difetto separato: a zero Punti Aura la battuta di recupero era rimasta collegata al vecchio trasferimento automatico. Ora parte dopo «Riprova dall’ingresso», nel momento in cui il giocatore torna davvero da Leati.

### Difficoltà incontrata durante le partite

Nel percorso 05, con Mef in Camera 2, l’annuncio delle 20:00 ha coinciso con l’apertura di Esplora. Dopo la chiusura dell’annuncio la voce per il Corridoio notte non era sullo schermo: per partire occorreva riaprire Esplora. La prova ora verifica che l’elenco sia realmente aperto prima di scegliere una porta. Possibile miglioramento del gioco: conservare il comando di navigazione impartito durante l’annuncio.

### Controlli tecnici

- Le 20 immagini incorporate nel DOCX hanno una copia identica per SHA-256 in `docs/source/oikia-media/`.
- Export e convalida dei contenuti, TypeScript, build e 84 test unitari superati. Fra i test della logica figurano tutti i 24 incroci tra protagonista e ordine delle missioni senza monete o sponsor.
- Chrome ha decodificato 144 su 144 file audio, comprese tutte le 24 voci di Leati in entrambi i formati. Il test strumentato ha osservato una sola richiesta per l’intro, già alla selezione eroe, oltre a riascolto, interruzione, nove foglie, rientro dal game over, rivelazione, finale, sottotitoli, muto e recupero quando manca la clip.
- Superati anche i 51 test browser di regressione esterni al percorso completo, inclusi ritmo con 12 cue, pausa e ripresa, caricamento audio tardivo, controlli, salvataggi e labirinto.
- La build macOS arm64 installata in Applicazioni ha superato la verifica della firma, il confronto di 267 risorse con la build web e la riapertura di una partita in un profilo temporaneo.

### Dieci partite complete in Chrome

Ogni percorso parte da una partita nuova, segue spostamenti e interazioni tramite l’interfaccia, salva e ricarica dallo slot 1, apre il portone e supera Fosca. Il test controlla la schermata «Fuori. Finalmente.», l’immagine finale decodificata, i tre HorcRox, il salvataggio segnato come concluso e l’assenza di eccezioni JavaScript non gestite. Il giocatore automatico conosce le soluzioni e usa le modalità assistite per ricerca, ballo e prove finali. Legge dal salvataggio la destinazione del Ritratto.

| Prova | Protagonista | Obiettivo specifico | Ordine degli archi | Arrivo al finale |
|---|---|---|---|---|
| 01 | Mef | Registro d’ingresso | Libro → ritratto → pentola | Sì · 8,4 min |
| 02 | Nanni | Cartellino sulle scale | Ritratto → pentola → libro | Sì · 8,1 min |
| 03 | Sbanghe | Murale e pasta a tommaso | Libro → pentola → ritratto | Sì · 8,8 min |
| 04 | Orfy | Verdure e cambusa alternativa | Pentola → libro → ritratto | Sì · 8,5 min |
| 05 | Mef | Trofeo del corridoio | Ritratto → libro → pentola | Sì · 8,3 min |
| 06 | Nanni | Alfabeto e decifrazione | Ritratto → libro → pentola | Sì · 9,7 min |
| 07 | Orfy | Specchio e vapore | Ritratto → pentola → libro | Sì · 8,9 min |
| 08 | Mef | Registro nel magazzino buio | Pentola → ritratto → libro | Sì · 9,0 min |
| 09 | Nanni | Turni del corridoio notte | Libro → pentola → ritratto | Sì · 9,6 min |
| 10 | Sbanghe | Ispezione dei letti | Pentola → libro → ritratto | Sì · 11,7 min |

Per ripetere i dieci percorsi: `KJB_AUDIT_ROUTES=1 npm run test:e2e -- full-game.spec.ts --grep "0[1-9] |10 ispezione" --fully-parallel --workers=3`.
