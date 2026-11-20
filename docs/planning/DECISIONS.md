# Fonte, assunzioni e adattamenti

## Precedenza e conservazione

La richiesta corrente autorizza una ricostruzione completa; supera il vecchio limite «demo fino a Ori» di AGENTS.md. Il DOCX `KJB_Oikia_Documento_Illustrato (1).docx` prevale sul vecchio README e sulle vecchie proposte. La storia non introduce un omicidio. JB non è Nanni/Giovanni; Samuele non viene assegnato a Baldi o Goat.

Prima di scrivere codice è stata copiata l’intera directory, `.git`, README e ZIP inclusi, in `../KJB_backup_20261118_153403/`. La copia contiene `working-tree.patch` e `status.txt`, comprese le cancellazioni non committate della precedente richiesta. La cronologia Git originale è rimasta intatta. Le vecchie fonti in `docs/source/` sono state recuperate da HEAD senza ripristinare la vecchia implementazione.

Il nuovo DOCX è stato letto integralmente: paragrafi, tutte le tabelle, piantina e 19 ulteriori immagini. Intestazione e piè di pagina riportano titolo e data della revisione, senza regole aggiuntive. La trascrizione mantiene gli indici XML e i riferimenti alle immagini, verificabili tramite `oikia-relazioni.xml`. Il manifest dello ZIP conta 1.746 file verificati SHA-256; `__MACOSX` è stato ignorato.

## Decisioni di gioco [PROPOSTA]

| Argomento | Implementazione e motivazione |
|---|---|
| Continuità | Arrivo lunedì 16:00, tre archi indipendenti, STAI CHILL BALDI, rivelazione e finale; eliminato il blocco demo. |
| Mappa | Le 14 stanze e tutti i collegamenti del DOCX sono conservati, compreso Bagno 2 da Camera 2. Le dimensioni delle mappe seguono §116. |
| Fondali | I concept del DOCX diventano fondali della versione giocabile. Collisioni rettangolari e punti di interazione sono dati separati, verificati per raggiungibilità. Le targhette indicano i passaggi effettivi, anche quando le porte dipinte nel concept differiscono. Non sono presentati come rilievi architettonici. |
| Rendering | Viewport logica 640×360, origine sprite 24/42, scala fissa del protagonista, nearest-neighbor. Su schermi non multipli si usa la massima area 16:9 disponibile; ingrandimento non sempre intero. |
| Navigazione accessibile | Esplora e Mappa avviano camminate lungo passaggi liberi; la mappa non teletrasporta. Solo il ritorno giornaliero sbloccato di Orfy è una scorciatoia. |
| Prove | Schivate a tre corsie e slalom a griglia sono l’adattamento interattivo delle prove descritte; memoria e abbinamenti usano testi [PROPOSTA] coerenti con la fonte. Le alternative assistite mantengono ricompense e storia. |
| Ricetta | Base e Cima sono combinazioni nominate, con anteprima e consumo atomico. La UI non permette di costruire una ricetta arbitraria sbagliata: non serve quindi applicare la penalità di espulsione o 20 minuti. Gli ingredienti mancanti sono elencati. |
| Tommaso | Tre secondi iniziali di masticazione, scelta conservata; poi ascolto senza nuove interruzioni per la conversazione corrente. Evita cicli di interruzione durante l’uso da tastiera. |
| Duello | Sei scelte in due round, quattro successi; errori −15 Aura. Si può ripetere il duello con indizi annotati senza perdere oggetti. Il retry riparte dal duello, non da una scelta parzialmente salvata. |
| Orari | Doccia 13–16, Rebecca 18–23, breve cena 20:00–20:09 con menu degli scambi in Salotto. Le visite delle 10 tornano ogni giorno. Le attese sono salti di tempo confermati. |
| Difficoltà | Relax/Standard/Caos cambiano la finestra ritmica; i round del boss hanno soglie comuni. La modalità assistita copre tutte le prove necessarie, compresa la ricerca del quadro. Non viene simulata una difficoltà diversa dove non è stata bilanciata. |
| Malus visivi | Avviso nell’HUD, intervalli basati sul movimento, finestra sicura di tre secondi all’ingresso. Tremolio, inversione e campo ridotto sono disattivati inizialmente. L’ombra della Foscarinda è visiva e si dissolve camminando; non chiude passaggi. I testi essenziali non sono mai corrotti. |
| Segreti | Dodici segreti raccoglibili: dieci osservazioni, visita degli ospiti e missione di Rebecca. Computer, verdure e letto storto restano osservazioni nel diario senza aumentare il conteggio. Nessuna identità personale nuova. |
| Sponsor | Fino a tre aiutanti. Ori recupera un urto; Tommaso aggiunge uno stop; Spirito fornisce Svelto nella pulizia; Goat e Baldi danno indizi nelle microprove; Creams anticipa un attacco. Il kit base rende il finale completabile senza sponsor. |
| Salvataggi | Nuovo namespace `kjb-oikia-v1-*`, validazione di stato/contenuti/asset, backup prima della sostituzione. Nessuna conversione automatica dal Mestolo della demo. I checkpoint transienti dei minigiochi non vengono salvati: si riprende dal round corrente. |
| Dialoghi | Fonte editabile `content/dialogues/it/story.json`; basi e adattamenti hanno fonte e flag `proposal`. I quesiti di Baldi e il dissing sono nuovi testi [PROPOSTA], basati su oggetti e regole della casa. Nessun segreto personale inventato. |

## Grafica e audio ancora da produrre

Baldi, Rebecca e Goat usano sagome in pixel distinte, esplicitamente provvisorie. Leati è il ficus nel fondale; non esiste ancora un set animato dedicato. Il dodicesimo atlante, Samuele, è conservato nel runtime/catalogo ma non assegnato alla trama. Non sono stati riutilizzati altri volti per questi ruoli.

Sono usati gli atlanti preparati e le loro durate JSON, non i fogli irregolari. Il verso del quadro, le iniziali del Libro e il fondo numerato della Pentola sono schermate DOM leggibili; non nuove illustrazioni raster. Mancano un tileset modulare, mobilio su strati di occlusione indipendenti e animazioni dedicate di ogni porta. Le immagini originali e i master restano conservati.

Gli otto brani e i 18 effetti vengono riprodotti con Web Audio, limiti di loop dal manifest e fallback WAV. Il ballo usa i cue JSON e il tempo audio, con pausa sincronizzata. Non sono inclusi doppiaggio, ambienze lunghe o registrazioni reali. La transizione fra temi è diretta; il ducking dei dialoghi è implementato, la dissolvenza fra temi di 0,8 secondi resta una rifinitura.

Costumi sbloccabili, controller/rimappatura e il futuro testo personalizzato del tema di Pera non sono inclusi. I quattro protagonisti sono comunque disponibili da subito. La durata ipotizzata di 90–150 minuti non è stata confermata: i test automatici percorrono soluzioni già note e non misurano una prima esperienza umana.


## Revisione del 19 novembre 2026 [PROPOSTA]

Tre easter egg richiesti dall’utente, distinti dai segreti canonici: vaso in ferie, aggiornamento al 99%, piatto leggendario. Usano flag additive e non richiedono una migrazione dei salvataggi v1. I nuovi prossimi passi nel diario aiutano l’orientamento senza rivelare le parole da decifrare. Le etichette dei punti raccolti e il bersaglio unico di E migliorano la corrispondenza fra feedback e azione.

Il backup preventivo della revisione è `../KJB_review_backup_20261119_064118/`, con `workspace.tar.gz`, patch binaria delle modifiche tracciate e stato Git. Include il lavoro non committato; Git e ZIP originali non sono stati modificati. I nuovi percorsi sono descritti nel README. Fonti, identificatori dei contenuti e namespace dei salvataggi restano stabili.
