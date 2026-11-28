# Oikia — direzione grafica [PROPOSTA]

Gaming, interfaccia di gioco Phaser: questo intervento applica Grafica.md al mondo giocabile, senza trasformarlo in una landing page. Palette originale conservata: legno, intonaco crema, verde salvia e ottone; Georgia nei dialoghi, font locale esistente nei controlli. Nessuna fotografia sostitutiva, nuova dipendenza o modifica narrativa. Le regole della skill relative a sezioni promozionali, deal di hero, footer e momenti a scorrimento non descrivono la struttura di un'avventura giocabile. Le verifiche della skill restano registrate separatamente dal collaudo del gioco.

## Griglia e contatto

Vista ortografica dall'alto con fronte dei mobili visibile; asse verticale comune a pareti, oggetti e personaggi. Pixel netti, nessuna interpolazione. Il canvas usa le dimensioni reali del riquadro, evitando che la modalità FIT riduca la scena a una striscia su telefono. Il personaggio ha cella 48 × 48, piede a 42 px; l'impronta di un mobile è l'ostacolo in rooms.json, la sua base è il fondo dell'immagine. Gli oggetti sono disegnati su celle 96 × 96 con dettagli di almeno 2 px; dimensioni finali dei piccoli oggetti 30 px, mobili proporzionati alla loro impronta. Una luce alta a sinistra, ombre corte verso destra. I mobili davanti al protagonista diventano trasparenti se lo nascondono.

ScenicArt.ts disegna direttamente le texture, senza un atlante esterno a prospettiva diversa. Scala e silhouette sono definite alla produzione; world-props rimane conservato come fonte precedente. Il menu illustrato anticipa legno, ottone e verde. La superficie degli oggetti di cucina si collega al banco tramite visual.support=worktop, indice furniture e offset locale: resolveRoom ricalcola il punto dalla posizione del mobile; gli altri supporti sono espliciti in content/rooms.json. Interazione e collisore del banco condividono la stessa scheda di stanza; il punto d'uso è davanti al mobile, non dentro il suo ostacolo.

## Materiali e composizione

| Ambiente / pianta | Funzione e fuoco | Tre segni distintivi | Percorso e oggetti |
|---|---|---|---|
| [Ingresso](maps/ingresso.svg) | Accoglienza, portone | Portone doppio con tre sedi, scala, ficus di Leati | Asse centrale libero; seduta a sinistra, bacheca e torcia a destra |
| [Scale](maps/scale.svg) | Collegamento | Gradini, pianerottolo libero, seduta laterale | Chiodo e riserva ai lati della scala |
| [Salotto](maps/salotto.svg) | Ritrovo | Sedute contrapposte, tavolino centrale, libreria | Tavolo e zona ospiti separati dalle uscite |
| [Cucina](maps/cucina.svg) | Preparazione | Banco continuo, lavello, fornello con pentola | Radio e ingredienti sul banco; Ori davanti; passaggio libero in basso |
| [Corridoio](maps/corridoio.svg) | Distribuzione | Soglie laterali, bacheca, spazio di transito | Accesso al club in alto; nessuna cassa nel passaggio |
| [Notte](maps/notte.svg) | Distribuzione camere | Tre soglie inferiori, scaffali lungo parete, bacheca turni | Corridoio centrale senza sedute ripetute |
| [Piacere](maps/piacere.svg) | Club | Pareti calde, sedute laterali, tavolo di lettura | JB e libro nel centro, uscita inferiore |
| [Bagno 1](maps/bagno1.svg) | Igiene | Ceramica salvia, doccia sinistra, specchio | Mobile asciutto e panno raggiungibili |
| [Bagno 2](maps/bagno2.svg) | Igiene | Ceramica sabbia, doccia destra, nicchia | Alfabeto a sinistra, asse verso Camera 2 |
| [Bagno 3](maps/bagno3.svg) | Igiene / aria | Piastrelle scure, doccia sinistra, ventola | Crepa e vano sul lato asciutto; nebbia resta leggibile |
| [Bagno 4](maps/bagno4.svg) | Igiene / aria | Ceramica fredda, doccia destra, panca | Vano asciutto distinto dalla doccia |
| [Magazzino](maps/magazzino.svg) | Deposito | Scaffali a parete, pile basse, corsia | Scatole e registro fuori dalla corsia di uscita |
| [Camera 1](maps/camera1.svg) | Riposo / musica | Letto a parete, scrivania, libreria | Creams e oggetti raggiungibili lungo l'asse centrale |
| [Camera 2](maps/camera2.svg) | Camera condivisa | Letti perimetrali, area libera per Pera, scaffale | Collegamento libero fra Notte e Bagno 2 |

Le piante sono esportazioni schematiche revisionabili, non bozzetti dipinti a mano. Rigenerare con `python3 scripts/assets/build-room-plans.py`. L'inventario scenico completo è la lista points di ogni stanza: id narrativo, asset, supporto, coordinate e tipo di azione. Nessun proprietario è inventato. Le descrizioni narrative rimangono nei contenuti originali.

## Personaggi e dialoghi

Gli sprite preesistenti restano conservati. Baldi, Rebecca e Goat ricevono silhouette originali [PROPOSTA], rispettivamente occhiali/verde, capelli lunghi/terracotta, panciotto/ocra. `scripts/assets/build-cast.py` genera atlante, fonte SVG e 64 celle con gli stessi contratti di animazione. Sono interpretazioni grafiche, non ritratti approvati delle persone reali. I dialoghi usano lo stesso atlante dello speaker; Leati conserva la propria identità di ficus. Nome, testo e scelte stanno in un pannello inferiore con scroll e focus, mentre cucina e partecipanti rimangono sopra. Durante il dialogo l’attore passa alla posa talk; alla chiusura riprende la propria attività. Le animazioni non cambiano la progressione.

## Camera, feedback, accessibilità

Desktop: altezza dell'architettura nel campo, con scorrimento orizzontale nelle stanze lunghe. Mobile: canvas alto almeno 360 px, zoom 1,15 e HUD compatto; comandi da 44 px, strumenti duplicati nascosti. Niente etichette permanenti sotto le porte: il prompt vicino indica verbo e destinazione, rispettando le porte ancora sconosciute. Gli oggetti raccolti spariscono; gli indizi annotati si attenuano; le sedi del portone mostrano il numero di reliquie. Movimento ridotto, muto e menu Esplora restano disponibili.

Salvataggi: dimensioni del mondo conservate; content/rooms-v2.json custodisce la geometria precedente. Una posizione valida in v2 che cade sotto un nuovo mobile viene spostata nel primo punto libero vicino. La scrittura conserva il payload precedente in una copia di recupero. Coordinate corrotte o versioni incompatibili non sono sanate arbitrariamente.

## Collaudo e limiti

`npm run content:export`, `npm run check`, `npm run test:e2e`. La suite graphics cattura tutte le 14 stanze a 1440 e 390, controlla il canvas e l'assenza di errori JavaScript, poi apre Ori su telefono. Le immagini stanno in docs/qa/graphics. Le inquadrature di Ingresso, Cucina e Camera 2 sono verificate anche a 1024, 820, 768 e 320 px. Il test unitario verifica il collegamento mobile-oggetto, la raggiungibilità di ogni punto e soglia e la copia di recupero dopo uno spostamento del mobilio. Il percorso completo fino al finale resta nella suite esistente.

Da validare con persone: riconoscimento senza etichette, gusto delle nuove silhouette, telefono fisico, recitazione espressiva definitiva. Il test con cinque persone proposto dall'audit richiede partecipanti esterni; non viene dichiarato svolto. La grafica procedurale coerente è una base di produzione [PROPOSTA], non una promessa di illustrazioni dipinte o doppiaggio.
