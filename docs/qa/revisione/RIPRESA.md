# Revisione giocabile della Oikia
Ramo main. Obiettivo: pannelli richiudibili, protagonisti senza cameo e cooperativa preservata, piantina con scoperta e posizione, 14 ambienti e mobili esaminabili, HUD contestuale, menu accessibili e pacchetto desktop autonomo. Preservare storia, salvataggi e fonti. Confrontare screenshot prima/dopo. Eseguire content:export, check, test:e2e e verificare il pacchetto. Il DOCX locale senza suffisso ha lo stesso hash Git del documento illustrato versionato. Le cancellazioni locali dei due DOCX erano presenti prima del lavoro.

## Lavoro presente nel checkout
- Il confronto prima/dopo è in questa cartella. Prima: M riapriva soltanto la mappa, cameo Orfy nell’Ingresso di Mef e molte copie degli stessi mobili. Percorso Ingresso → Cucina → Ingresso, raccolta pane e apertura cassetti già funzionanti.
- Dopo: rimossi i cameo, dimezzata la duplicazione visiva degli arredi eliminando le file ornamentali, legati punti di ricerca e mobili, aggiunte sagome di ingredienti, torcia e cassettiera. Percorso replicato con Chrome. Pausa e focus centralizzati in App.ts. Scoperta e viaggi conservati in map.ts. Specifiche e materiali in docs/design/AMBIENTI.md.
- Il pacchetto locale macOS arm64 ha avviato due sessioni con fullscreen, ridimensionamento e ripristino dell’autosave. Istruzioni nel README. Fonti per la ripresa: git diff, questa cartella, scripts/qa/revision.mjs e scripts/qa/desktop.mjs.

## Lettura delle prove

- `confronto.jpg` affianca le schermate della versione iniziale e della revisione. Le catture «prima» sono riproducibili dal commit 1630bff. Le viste ridotte usano 640 × 520 e il menu mobile 390 × 844. `ambienti.jpg` riunisce i 14 ambienti dopo caricamento da posizioni accanto ai mobili. `desktop.jpg` viene dalla finestra del pacchetto.
- In `rooms.json` le impronte solide passano da 332 a 73. Tutte le 73 erano già occupate; eliminare le altre apre passaggi mantenendo libere le coordinate valide della versione precedente. Le sagome grafiche possono coprire la testa del protagonista e sfumano quando gli passa dietro.
- La scena conserva la camera 640 × 360 e il rapporto 16:9. I materiali modulari distinguono cotto, pietra, ceramica, mosaico e legno. La geometria della piantina interpreta gli accessi del DOCX. Gli interni mantengono le dimensioni scorrevoli della versione giocabile. Il cameo suggerito dal documento cede alla richiesta per la partita singola.
- Le nuove risorse disegnate per il gioco comprendono `objects`, `fixtures`, `drawers` e `materials` in `public/assets/world`. Gli originali illustrati e l’atlante precedente restano disponibili. L’icona desktop deriva dall’icona dei Borlotti del pack locale.
- L’archivio di ripresa è `reference/revisione-oikia.patch`. Contiene sorgenti, dati, nuovi asset binari, test e documentazione. Da un checkout pulito di 1630bff si riapplica con `git apply /percorso/revisione-oikia.patch`. Dentro questo checkout le modifiche sono già presenti.

## Ripresa del 30 novembre
Integrati in main i materiali delle 14 stanze, la barra delle azioni unificata e il bersaglio di dialogo mobile quando Ori entra come P2. Il desktop parte in finestra. La gestione di Esc tiene conto dell’evento asincrono di uscita dal fullscreen. Export dei contenuti, 74 test unitari e build completati.
Suite finale Playwright superata con 36/36 test in 7,7 minuti, inclusa la partita continua fino al finale. Pacchetto macOS arm64 aperto e richiuso due volte, fullscreen e ritorno in finestra verificati dal comando del gioco, autosave recuperato alla seconda apertura.

## Crediti, licenze e sicurezza
Gioco attribuito a Samuele Gobbi (Bovo-King74) nei Crediti e nel README. LICENSE riserva all’autore i diritti sulle sue parti originali. Le attribuzioni di terzi sono consultabili offline. Aggiornati Electron e Packager, aggiunta la politica di sicurezza dei contenuti nella build e la verifica della firma locale macOS. Corretto il caricamento tardivo di un file di salvataggio dopo la chiusura del pannello. Verificati 74 test unitari, la suite di 36 prove browser e la nuova prova di importazione separata. Audit npm con zero segnalazioni. Pacchetto aperto due volte con recupero dell’autosave.

Goat ora usa l’atlante già presente di Samuele Gobbi. Lo zaino visualizza sprite o pittogrammi accanto ai nomi. Il saluto di Leati usa temporaneamente una lettura sintetica italiana (Alice, 165 parole/minuto), sostituibile in public/assets/audio/voice/leati.wav quando arriva il riferimento vocale.
