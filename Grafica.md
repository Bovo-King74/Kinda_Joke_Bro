# Grafica — audit visivo e piano di miglioramento

**Data:** 28 novembre 2026  
**Ambito:** KJB Escape Room, versione locale TypeScript/Vite/Phaser. Questo documento riguarda la presentazione del gioco, non la correttezza degli enigmi o della trama.

## Come è stata verificata

Ho avviato il gioco con `npm run dev` e provato una nuova partita fino all'Ingresso, il menu **Esplora**, lo spostamento automatico e il dialogo con Ori. Ho caricato salvataggi di prova in Salotto, Cucina, Bagno 1 e Camera 2, oltre a guardare Camera 2 a 390 px di larghezza. Ho confrontato queste schermate correnti con le catture delle 14 stanze in [`docs/qa/expansion/`](docs/qa/expansion/). Le catture archiviate sono del 22 novembre: gli esempi specifici delle altre stanze vanno ricontrollati nella build aggiornata prima di chiudere ogni intervento. Non è stato svolto un playtest umano completo né una verifica su telefono fisico.

Il menu iniziale ha già un'illustrazione che suggerisce una casa precisa, calda e abitata. La scena giocabile non mantiene quella promessa: il giocatore entra in grandi rettangoli di pavimento a scacchi con mobili isolati, porte galleggianti e icone astratte. Il problema principale è **la regia degli ambienti**, non la quantità di effetti.

## Difetti osservati, in ordine di urgenza

| Priorità | Difetto ed evidenza | Correzione attesa |
|---|---|---|
| **P0** | **Le stanze non sembrano stanze.** In Salotto lo spazio centrale è quasi vuoto, con una cassa, una libreria e due porte distanti; in Cucina il fornello e il tavolo sono oggetti separati sul pavimento, mentre le provviste appaiono come icone sparse. Le pareti spesso restano fuori dall'inquadratura. | Disegnare per ogni stanza una pianta leggibile con pareti visibili, porte collocate su un perimetro, zone funzionali e un punto focale. La camera deve mostrare abbastanza architettura da far capire dove si è. |
| **P0** | **Arredi senza logica d'uso.** In Ingresso si ripetono divani, tavoli, librerie e casse come isole equivalenti; in Camera 2 ci sono letti, divani, tavoli e casse nello stesso spazio senza una gerarchia. In Bagno 1 compare una cassa in mezzo al passaggio e una libreria nell'area bagno. | Definire una funzione per ogni ambiente e collocare i mobili in gruppi plausibili: divano davanti a un punto d'interesse, tavolo con sedie, letto contro la parete, lavabo e doccia con zona asciutta. Ogni ingombro deve servire la scena o la navigazione. |
| **P0** | **Gli oggetti interattivi condividono pochi simboli generici.** `HouseScene.addPoints()` associa molti punti a `dialog`, `diary` o `backpack`; in Cucina questo produce cerchi blu e zainetti per ingredienti, radio, cassetti e indizi. Dal solo mondo non si capisce che cosa si possa raccogliere o esaminare. | Mettere l'oggetto riconoscibile nella scena, nel punto giusto: pane sul banco, radio su un ripiano, cassetti nel mobile, indizio su una superficie. Riservare il marker a un sottile richiamo contestuale, diverso per *guarda*, *prendi*, *parla*, *usa* e *porta*. |
| **P0** | **Gli inviti all'azione sembrano appoggiati sul pavimento.** Targhe scure sotto le porte, cerchi blu e grandi etichette `E · Apri` non appartengono all'architettura. Una striscia decorativa attraversa tutte le stanze intorno all'81% dell'altezza (`ModularWorld.ts`), anche quando taglia la composizione. | Ancorare nomi e prompt all'elemento attivo e mostrarli solo in prossimità; usare una luce/contorno leggero per la destinazione. Togliere la striscia orizzontale globale e creare battiscopa o soglie dove la geometria li richiede. |
| **P0** | **Stile e scala degli asset non sono un sistema.** Menu pittorico dettagliato, sprite piccoli, arredi da atlante a prospettiva obliqua, icone UI moderne e targhe nere convivono senza una regola comune. Alcuni oggetti sono molto più grandi del personaggio o paiono non poggiare sullo stesso piano. | Stabilire un documento di art direction con risoluzione base, vista, altezza personaggi, impronta dei mobili, palette, ombre e livello di dettaglio. Ridisegnare o adattare gli asset con quella griglia, non solo scalarli a runtime. |
| **P1** | **Dialoghi privi di messa in scena.** Parlando con Ori la camera rimane sul pavimento e si apre un grande pannello scuro con titolo, testo e quattro pulsanti. Il personaggio non è inquadrato né appare un ritratto o un'indicazione visiva del parlante. | Usare un'interfaccia dialogo dedicata: nome e ritratto espressivo, scena visibile, testo su 2–4 righe per battuta, scelte raggruppate, indicazione chiara di avanzamento/uscita. Legare l'apertura al personaggio, senza coprire l'intera relazione spaziale. |
| **P1** | **Il pavimento domina la lettura.** Il modulo a rombi si ripete su ampie superfici; la sua frequenza compete con sprite e indizi. Salotto, Cucina, Ingresso e corridoi hanno quasi la stessa struttura visiva con variazioni di colore. | Ridurre contrasto e frequenza del pattern, differenziare materiali e usura per stanza, introdurre tappeti e ombre dove servono a organizzare zone, non sotto ogni mobile come formula ripetuta. |
| **P1** | **Porte e punti di interesse hanno poca relazione con il mondo.** Le porte appaiono anche al centro del pavimento; le etichette spiegano la destinazione perché la forma della stanza non la comunica. | Collocare le uscite in pareti o soglie coerenti, renderne chiaro il passaggio e mantenere la corrispondenza con collisioni e mappa. Il nome della destinazione deve confermare, non sostituire, la lettura della porta. |
| **P1** | **Mobile poco giocabile visivamente.** A 390 px la scena occupa una fascia bassa, gli sprite diventano minuti, i pulsanti e le barre prendono molto spazio e rimane una lunga area scura inutilizzata. | Progettare una camera e un HUD mobile dedicati: scena più ampia possibile, comandi touch ai bordi, informazioni collassabili, testo e bersagli leggibili senza zoom manuale. Verificare su dispositivi reali. |
| **P2** | **Feedback visivo debole.** Raccolte, aperture, stati risolti e cambiamenti ambientali dipendono molto da testo e pannelli. Le animazioni esistenti non danno sempre un prima/dopo evidente. | Disegnare stati visibili: oggetto che sparisce dal banco, cassetto che si apre, luce che cambia, porta che si sblocca, breve risposta del personaggio. Coordinare animazione, audio e testo senza rendere l'audio obbligatorio. |
| **P2** | **Personaggi provvisori e poca recitazione.** Il README dichiara Baldi, Rebecca e Goat ancora con sagome provvisorie; durante i dialoghi gli NPC non assumono pose o espressioni coerenti con la battuta. | Completare sprite, silhouette, ritratti e almeno le pose essenziali per parlare, reagire, lavorare e attendere. Verificare che ogni personaggio resti riconoscibile alla scala di gioco. |

## Correzioni per ambiente

Questi sono obiettivi di composizione, non richieste di cambiare la logica di gioco o la posizione narrativa degli enigmi.

| Ambiente | Problema visivo principale | Direzione |
|---|---|---|
| **Ingresso** | Arredi ripetuti e nessun portone leggibile nel campo di gioco, nonostante sia il fulcro del menu e della storia. | Il portone e le tre sedi degli HorcRox devono essere il primo punto focale; scala, ficus e zona d'attesa devono avere posizioni riconoscibili. |
| **Scale / corridoi** | Sembrano saloni arredati o pavimenti con porte isolate. | Far leggere direzione, pareti, pianerottolo, cambio quota e collegamenti; ridurre arredi estranei al transito. |
| **Salotto** | Cassa e libreria non definiscono un luogo di ritrovo; grande vuoto centrale. | Creare un gruppo di sedute orientate verso un centro preciso e un percorso libero alle porte. |
| **Cucina** | Ingredienti e azioni sono sparsi come segnalini; il fornello è scollegato da banco e lavello. | Banco continuo o nuclei di lavoro chiari: preparazione, cottura, dispensa e lavaggio. Ogni ingrediente deve avere un contenitore o una superficie. |
| **Bagni 1–4** | Stessa griglia e mobili ricorrenti; casse/librerie fanno perdere la funzione della stanza. | Varianti credibili di specchio, lavabo, doccia, sanitari, piastrelle e illuminazione; oggetti fuori posto solo quando hanno una ragione narrativa visibile. |
| **Magazzino** | Poche casse e librerie nel vuoto non suggeriscono deposito. | Scaffali lungo pareti, pile con silhouette diverse, corsia centrale e un oggetto guida. |
| **Camere 1–2** | Letti, divani, tavoli e casse si mescolano; il letto non organizza lo spazio. | Letto contro parete, comodino, armadio/scrivania pertinenti; distinguere le due camere con dettagli dei proprietari. |
| **Stanza del Piacere / club** | Il pavimento e gli arredi generici non restituiscono una stanza speciale. | Identità propria data da materiali, luce, simboli e layout prima ancora delle etichette. |

## Cosa aggiungere per una qualità visiva professionale

1. **Una mappa disegnata a mano per stanza.** Per ciascuna: pianta, scopo, punto focale, percorso principale, zone esplorabili, porte, oggetti narrativi e screenshot di riferimento. Mantenere collisioni e arte nella stessa revisione.
2. **Una guida tecnica dell'arte.** Prospettiva unica, scala in pixel, palette per ambiente, limiti di saturazione, ombre, luci, bordi, texture, dimensioni dei ritratti, regole di esportazione e nomenclatura. Il menu può restare più illustrato, ma deve anticipare materiali e forme che si ritrovano nel mondo.
3. **Asset dedicati agli enigmi.** Icone riutilizzabili solo per HUD; nel mondo servono forme riconoscibili per ingredienti, chiavi, libri, radio, cassetti, lucchetti e indizi. Versioni *prima*, *attivo*, *risolto* dove la storia cambia l'oggetto.
4. **Profondità e contatto.** Piede del personaggio e base degli arredi sulla stessa griglia; ombre coerenti con una luce per stanza; occlusione davanti/dietro agli oggetti grandi; niente mobili tagliati casualmente al bordo camera.
5. **Regia della camera.** Inquadratura d'ingresso che mostra la funzione della stanza; follow meno brusco; attenzione ai margini e alle porte; zoom adeguato a desktop e telefono. Testare i punti in cui il personaggio o un indizio finiscono dietro l'HUD.
6. **Dialoghi con identità.** Ritratti, nome, espressioni e ritmo delle battute; scelte leggibili con stati di focus, pulsante di ritorno costante e possibilità di rileggere nel diario. Evitare che ogni conversazione sembri la stessa finestra di impostazioni.
7. **Sistema UI unico.** Inventario, diario, mappa, dialoghi, prove e HUD devono condividere tipografia, spaziature, icone e stati. Separare i controlli di gioco dalle informazioni permanenti e ridurre i duplicati su mobile.
8. **Feedback di gioco.** Animazioni brevi per raccogliere, usare, sbloccare, sbagliare e completare; indicatori della destinazione e del percorso quando si usa Esplora; stato visivo chiaro per ciò che è già stato esaminato.
9. **Atmosfera specifica.** Luci, suoni ambientali, piccoli movimenti e dettagli di vita diversi per cucina, bagni, camere e club. La modalità senza audio e con movimento ridotto deve mantenere la stessa chiarezza informativa.
10. **QA artistica continuativa.** Catture automatiche di tutte le stanze a desktop e mobile, checklist di collisioni/occlusioni/leggibilità, revisione di ogni nuovo asset alla scala reale e playtest con una persona che non conosce il progetto.

## Ordine di lavoro proposto

1. **Vertical slice:** rifare Ingresso e Cucina fino a uno standard condiviso, compresi oggetti interattivi, porte, dialogo con Ori e vista mobile. Sono due stanze diverse e mostrano quasi tutti i problemi.
2. **Regole riutilizzabili:** approvare la guida dell'arte e i componenti di camera, prompt, dialogo e HUD sulla base della slice.
3. **Resto della casa:** ridisegnare una stanza alla volta usando la tabella sopra, senza riempire vuoti con copie di mobili; correggere contestualmente collisioni e salvataggi se necessario.
4. **Polish:** animazioni, luci, ritratti definitivi, transizioni, stati completati e verifica di accessibilità.

### Criteri di accettazione della prima slice

- Un nuovo giocatore distingue Ingresso e Cucina senza leggere il nome della stanza.
- Sa indicare portone, scala, banco, fornello e Ori guardando soltanto la scena.
- In Cucina riconosce almeno pane, radio, cassetti e pentola senza affidarsi a uno zainetto o a un cerchio generico.
- Ogni porta coincide con una parete/soglia visibile e con il passaggio giocabile.
- Il dialogo con Ori mostra chi parla e mantiene il contesto della cucina.
- A 390 px il personaggio, l'oggetto vicino, il prompt e i controlli restano leggibili e utilizzabili senza zoom.
- In una partita nuova, raccolta e uso di un oggetto producono un cambiamento visivo comprensibile; i test di percorso continuano a passare.

## Confronto con altri videogiochi — ricerca del 28 novembre 2026

Ho consultato pagine ufficiali dei giochi e dei loro sviluppatori/editori. Le idee sotto sono **inferenze progettuali per KJB**, non caratteristiche da copiare alla lettera né un'affermazione che la stessa soluzione funzioni automaticamente qui.

| Riferimento verificato | Lezione utile | Modifica specifica per KJB |
|---|---|---|
| [*Unpacking*, sito ufficiale](https://www.unpackinggame.com/) e [intervista rilanciata dallo sviluppatore](https://witchbeam.com.au/2022/03/18/awards-season-continues-interview-with-game-developer/) | Oggetti domestici e loro posizione possono comunicare storia e funzione della stanza senza una didascalia. Il team racconta di aver progettato mensole e cassetti come parte delle scelte del giocatore. | Creare per ogni stanza un **inventario scenico**: oggetto, proprietario, posto plausibile, funzione narrativa, stato prima/dopo. In Cucina il pane sta sulla superficie di preparazione e la radio su un mobile; in Camera 2 gli oggetti raccontano chi ci abita. Non basta sostituire l'icona con uno sprite se lo sprite rimane in mezzo al pavimento. |
| [*Eastward*, aggiornamento ufficiale con schermate di luoghi diversi](https://chucklefish.org/blog/eastward-winter-development-update/) | Le località mostrate dall'editore si distinguono per architettura e oggetti caratteristici, non per una semplice tinta diversa. | Assegnare a ogni stanza **tre segni riconoscibili**: forma architettonica, materiale dominante e oggetto unico. Esempio: Cucina = banco ad angolo, piastrelle consumate, pentola; Bagno 1 = nicchia dello specchio, ceramica fredda, specchio speciale. La luce segue questi elementi, non li sostituisce. |
| [*Loco Motive*, presentazione ufficiale della demo](https://chucklefish.org/blog/play-the-loco-motive-steam-next-fest-demo/) | Il gioco dichiara sia controllo diretto sia punta e clicca, enigmi basati su oggetti e un aiuto interno al mondo. Sono elementi che KJB possiede già in parte. | Rendere coerenti **clic, movimento e scoperta**: il cursore/touch evidenzia l'oggetto reale; Esplora lo raggiunge e lo mette in vista; l'aiuto di Leati indica un indizio fisico nella stanza, con intensità graduata. Non serve aggiungere un secondo sistema di controllo, serve far capire quello esistente. |
| [*Loco Motive*, pagina ufficiale di lancio](https://chucklefish.org/blog/loco-motive-out-now-on-pc-switch/) | L'editore elenca animazione dettagliata e opzioni di accessibilità per font e testo tra le caratteristiche del gioco. | Dare ai dialoghi **ritratto, espressione e tipografia regolabile**. La prova visiva deve includere testo grande e mobile: il ritratto non può rubare lo spazio necessario alle scelte. Doppiaggio completo è una scelta produttiva separata, non un prerequisito per migliorare la scena. |

### Aggiunte che farei dopo il confronto

1. **Schede di scenografia per tutte le 14 stanze.** Una pagina per stanza con fotografia/bozzetto di riferimento, vista dall'alto, percorso libero, tre segni distintivi e lista degli oggetti interattivi. Prima di produrre asset nuovi, verificare che nessun oggetto importante sia stato piazzato solo perché c'era spazio vuoto.
2. **Sistema di oggetti incorporati nei mobili.** `content/rooms.json` dovrebbe poter legare ogni punto a un supporto visivo (`banco`, `scaffale`, `lavabo`, `porta`) e a uno stato grafico. Quando il supporto si muove o cambia, punto, sprite e collisione devono restare insieme. È la modifica strutturale che evita il ritorno delle icone sparse.
3. **Evidenziazione su richiesta, non sempre accesa.** Al passaggio del cursore, al focus da tastiera o dopo qualche secondo fermo, un contorno breve indica che un oggetto è attivo. In modalità Esplora si può mostrare temporaneamente l'insieme degli oggetti utili. Il mondo resta leggibile anche senza marker permanenti; un'opzione di accessibilità può tenerli visibili.
4. **Dialogo ancorato alla situazione.** Quando si parla con Ori, avvicinare la camera a Ori e al banco, fermare il movimento, mostrare ritratto e nome nel riquadro basso; dopo la scelta, rendere visibile la reazione nella stanza. Per Leati e gli altri NPC usare la stessa struttura, con espressioni e palette proprie.
5. **Una passata di narrazione ambientale.** Ogni stanza deve contenere almeno un dettaglio che racconti abitudini, rapporti o una battuta del gruppo senza richiedere un popup. Segnalare nel diario solo ciò che serve alla progressione; il resto resta scoperta visiva.
6. **Transizioni motivate tra stanze.** Porta che si apre o soglia attraversata, breve cambio di camera, nuova stanza già composta intorno al personaggio. Verificare che l'arrivo non sembri un teletrasporto davanti a una porta piantata nel pavimento.
7. **Test di riconoscimento con persone esterne.** Mostrare schermate senza etichette e chiedere: «Dove sei? Qual è l'uscita? Che cosa puoi prendere? Chi parla?». Registrare gli errori per stanza; come obiettivo di progetto, quattro persone su cinque dovrebbero riconoscere stanza e azione principale entro pochi secondi. Questa soglia è proposta per KJB, non uno standard del settore.

### Cosa non trasferire automaticamente

*Unpacking* è costruito sul posizionamento degli oggetti; KJB è un'avventura con movimento ed enigmi, quindi il suo livello di dettaglio domestico serve come riferimento di **plausibilità**, non come nuova meccanica. *Eastward* usa una produzione artistica molto più ampia: il primo passo utile qui è la composizione dei luoghi, prima di investire in luci elaborate. *Loco Motive* offre doppiaggio e una forte regia narrativa: per KJB la priorità è far vedere gli oggetti e i parlanti, poi valutare il costo di animazioni e voce.

## Riferimenti nel progetto


- [`src/game/ModularWorld.ts`](src/game/ModularWorld.ts): pavimenti, pareti, striscia orizzontale, distribuzione delle finestre e arredi.
- [`src/game/HouseScene.ts`](src/game/HouseScene.ts): camera, porte, etichette, NPC e marker dei punti interattivi.
- [`content/rooms.json`](content/rooms.json): posizioni, ingombri e tipi degli arredi.
- [`src/ui/screens/dialogues.ts`](src/ui/screens/dialogues.ts), [`src/ui/App.ts`](src/ui/App.ts) e [`src/ui/styles.css`](src/ui/styles.css): struttura e stile dei dialoghi/HUD.
- [`docs/qa/expansion/`](docs/qa/expansion/): catture precedenti delle 14 stanze, utili come confronto prima/dopo.

## Revisione implementativa — 28 novembre 2026

L'audit originale sopra è conservato. La revisione di codice, contenuti e asset è descritta in [ART_DIRECTION.md](docs/art/ART_DIRECTION.md), con le [14 piante](docs/art/maps/ingresso.svg) esportate dagli stessi dati di scena. Le nuove scelte artistiche restano **[PROPOSTA]**.

- Composizioni specifiche per le 14 stanze, arredi coerenti con la funzione, materiali quieti e soglie al perimetro; eliminati la striscia globale e il tappeto sotto ogni mobile.
- Portone con tre sedi, banco continuo di cucina e oggetti domestici riconoscibili al posto delle icone di zaino/diario. `points[].visual` dichiara asset e supporto; oggetti raccolti e indizi annotati cambiano stato.
- Prompt vicino all'elemento attivo, con verbo e nome; le porte riservate non rivelano il nome della destinazione. Dialoghi inferiori con ritratto tratto dall'atlante del parlante e contesto della stanza visibile.
- Canvas adattivo e HUD mobile compatto; nuove silhouette originali di Baldi, Rebecca e Goat con fonti e generatore conservati.
- Geometria v2 archiviata e recupero non distruttivo delle posizioni valide sotto un nuovo mobile. Test di raggiungibilità per tutte le interazioni e le soglie.

Le catture aggiornate sono in [docs/qa/graphics/](docs/qa/graphics/); l'esito finale dei controlli è in [REPORT.md](docs/qa/graphics/REPORT.md). Il playtest con partecipanti esterni, la prova su telefono fisico e l'approvazione dei ritratti da parte del gruppo restano verifiche umane da svolgere: non sono sostituite dai test automatici.
