# Registro di Kinda Joke Bro

## Prompt di ripresa

Leggi AGENTS.md e questo registro. Controlla lo stato di Git, scegli il primo obiettivo aperto con dipendenze disponibili, riproduci il problema e lavora fino alla verifica nel gioco. Annota qui ogni ulteriore difetto appena lo confermi. Sposta le voci verificate nella cronologia con la prova eseguita. Conserva anche le voci bloccate, indicando cosa manca.

## Da completare o controllare

Tutti i 10 obiettivi sono completati.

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
