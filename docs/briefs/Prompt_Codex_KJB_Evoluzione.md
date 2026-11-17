# Prompt per Codex — Kinda Joking Bro: evoluzione completa dell’Oikia

Agisci come un senior game developer, narrative designer e creative technologist. Lavora direttamente nel progetto esistente e trasformalo in un’avventura 2D completa, coerente, divertente e curata: voglio personalità, interazioni piacevoli, personaggi riconoscibili, animazioni, suoni e dettagli che rendano l’Oikia memorabile. Ogni miglioramento deve avere una funzione concreta nel gioco.

Repository: https://github.com/Bovo-King74/KJB_Murder_Mistery

Documento di riferimento aggiornato: https://docs.google.com/document/d/1KStGHJ5DM6RwVIyo649Cf53VxklZfGH4uWhVnlQ7B5A/edit

Questo brief deriva dalla lettura del documento e dei file della repository il 16 novembre 2026. Verifica il checkout attuale prima di procedere. Il testo del documento è stato esaminato; la corrispondenza visiva delle immagini incorporate deve essere controllata durante l’implementazione. Non modificare il Google Doc originale.

## 1. Metodo, skill e obiettivo

Prima studia, poi pianifica, implementa e verifica per incrementi. Presenta decisioni e motivazioni sintetiche, non un lungo monologo di ragionamento. Non fermarti alla proposta o a un restyling della schermata iniziale: porta avanti tutte le funzionalità descritte, distinguendo quelle concluse da eventuali blocchi reali.

Esamina tutte le skill effettivamente installate nell’ambiente e le istruzioni del repository. Usa tutte quelle pertinenti, aprendo i rispettivi SKILL.md: design di videogiochi, UI/UX, frontend, pixel art e immagini, animazione, audio, accessibilità, pianificazione, pensiero logico, debugging, architettura, test, documentazione e revisione del codice. Non inventare nomi di skill e non affermare di averle usate solo perché elencate. Registra in docs/SKILLS.md quali hai applicato, dove e con quale risultato. Se due skill si sovrappongono, combina le indicazioni compatibili senza eseguire operazioni duplicate. Se una capacità manca, usa gli strumenti disponibili e segnala il limite.

Applica @Write Project Improvement Prompts come metodo per tradurre requisiti in risultati verificabili, se disponibile. Usa @skill-creator quando emerge un flusso davvero riutilizzabile, ad esempio creazione e validazione di NPC/quest; non creare o installare skill estranee per riempire una checklist. Non trattare normali file Markdown come skill installate. Template Creator è pertinente solo per un template di artefatto riutilizzabile, non per trasformare automaticamente questo documento narrativo in un template grafico.

Conserva le modifiche locali dell’utente. Non re-inizializzare Git, non cancellare la cronologia e non pubblicare il gioco, effettuare push o introdurre servizi esterni senza una richiesta esplicita nella sessione di implementazione. Implementazione e verifica locale sono lo scopo di questo prompt.

## 2. Ispezione obbligatoria e base reale

Leggi AGENTS.md e le eventuali istruzioni nelle sottocartelle, controlla git status, branch, commit e differenze locali. Analizza README.md, package.json, docs/ARCHITECTURE.md, GAME_DESIGN.md, NARRATIVE.md, PLAN.md, ROADMAP.md, DECISIONS.md, CONTENT_GUIDE.md, QA.md e la fonte storica in docs/source/.

Al momento dell’analisi il progetto usa TypeScript, Vite, Phaser 3.90 e Zod, con Vitest e Playwright, senza backend. Mantieni questo stack salvo necessità concreta motivata. La separazione esistente è:

- src/domain/: schemi, stato, salvataggi e logica pura.
- src/game/: scena Phaser, grafica, mappe e collisioni.
- src/ui/: interfaccia DOM, stili e audio.
- content/: JSON canonici di personaggi, dialoghi, oggetti, reliquie, stanze e quest.
- narrative/scripts/it/: copioni TXT generati.
- scripts/content.ts: validazione/esportazione; docs/COVERAGE.md è generato.

La demo integra salotto, ingresso e cucina, il tutorial con Tommy, Ori e il lavaggio dei piatti. Gli altri copioni esistono ma non equivalgono a percorsi giocabili. Esistono già inventario da cinque slot, deposito, cintura separata, ricordi, prompt d’interazione, opzioni accessibili e autosave. Migliorali senza duplicarli.

Verifica in particolare src/domain/schema.ts, state.ts, save.ts, engine.ts, src/game/maps.ts, HouseScene.ts, art.ts e src/ui/App.ts. Il vecchio stato ha versione 1, tre protagonisti e reliquie ladle/remote/cup. Il salvataggio usa la chiave kjb.oikia.save. Le coordinate e le collisioni hanno limiti fissi: ampliarli coerentemente se cambia la mappa.

Esegui i controlli di base disponibili prima delle modifiche; annota gli errori preesistenti. Esamina le immagini del Google Doc e i file locali, inclusa l’eventuale cartella img. Quest’ultima non compare nell’albero remoto esaminato: non affermare che esista o che ne hai usato gli asset senza trovarla. Se il Doc non è accessibile, usa questo brief per la logica, chiedi solo i riferimenti visivi mancanti e procedi sulle parti indipendenti.

## 3. Fonte, contraddizioni e decisioni iniziali

Il documento aggiornato guida le nuove modifiche; conserva la fonte precedente per confronto. Aggiorna le note di progetto ormai obsolete, inclusa la limitazione storica «demo fino a Ori», in coerenza con questa richiesta di ampliamento. Conserva le istruzioni architetturali e di validazione.

Crea docs/REQUIREMENTS.md con una riga per ogni requisito: ID, punto fonte, comportamento, stato attuale, modifica, file coinvolti, verifica e stato finale. Non marcare «completato» un requisito presente soltanto nei copioni.

Risolvi esplicitamente questi conflitti in docs/DECISIONS.md:

1. Nome visibile: **Kinda Joking Bro**. Il nome storico della repository resta invariato. Non inventare un omicidio per giustificare il vecchio titolo.
2. «Pokémon Rubino per Nintendo DS» indica una direzione estetica top-down rétro. Usa grafica originale; non copiare sprite Nintendo. «32 bit» non significa obbligatoriamente 32×32 pixel: definisci una griglia coerente per tile, sprite e ritratti dopo aver ispezionato gli asset.
3. I nuovi HorcRox sono **Ritratto della Foscarinda, Libro del Piacere, Pentola dei fagioli Borlotti**. Il paragrafo del boss cita ancora Mestolo, Telecomando e Tazza. Adotta come [PROPOSTA] la corrispondenza funzionale: Pentola dimezza il caos, Libro ferma Fosca per 5 secondi, Ritratto ripristina la concentrazione. I vecchi nomi restano solo nella migrazione/documentazione storica, non come altre tre reliquie.
4. Mef: «boost permanente di 1 min» è contraddittorio. Implementa come [PROPOSTA] un boost temporaneo di 60 secondi attivi, con effetto e intensità configurabili, non cumulabile all’infinito. Non dichiararlo permanente.
5. Nanni è Giovanni Elia Boniotto; JB è un personaggio distinto, con identità segreta Jacopo Bologna. Non rivelarla nella UI prima della scoperta narrativa.
6. JB compare sia nel bagno sia, in una lista finale, nella stanza del piacere. Usa il bagno come collocazione primaria; un trasferimento successivo deve avere una condizione narrativa esplicita.
7. Il panino di Ori richiede sei ingredienti ma l’inventario ne contiene cinque: serve una consegna progressiva su un banco cucina persistente.
8. I poteri nascosti di Nanni, Sbanghe e Orfy sono vuoti; gli oggetti trovabili, la quest dello Spirito e varie battute sono incompleti. Crea raccordi giocabili [PROPOSTA] e un elenco preciso dei contenuti autoriali da fornire, senza inventare fatti privati.
9. L’elenco delle stanze non definisce una pianta reale. Implementa una topologia provvisoria documentata, senza dichiararla fedele all’edificio finché non esiste un riferimento verificabile.

Le scelte aggiunte in questo prompt sono proposte di implementazione, non citazioni del documento. Mantienile configurabili. Chiedi chiarimenti solo se l’ambiguità rende impossibile una scelta reversibile o rischia dati esistenti.

## 4. Sistemi fondamentali e salvataggi

### Partite multiple e migrazione

Realizza una schermata con almeno tre slot come default [PROPOSTA], creazione, ripresa, rinomina, salvataggio manuale ed eliminazione confermata. Ogni scheda mostra protagonista, stanza, tempo giocato, HorcRox, difficoltà e data dell’ultimo salvataggio. «Continua» riprende lo slot scelto o l’ultimo valido, non un altro slot silenziosamente.

Separa il profilo locale globale — impostazioni, personaggi sbloccati e relativo portafoglio — dal progresso di ciascuna partita. Definisci una sola autorità per monete e transazioni: ricaricare o cancellare una partita non deve duplicare ricompense del profilo. Registra gli eventi premiati e gestisci il recupero da scritture interrotte. Nessun acquisto con denaro reale.

Migra il vecchio salvataggio v1 solo dopo una copia integra. Mappa orfeo→Orfy, matteo→Mef, giovanni→Nanni senza perdere l’identità tecnica; aggiungi Sbanghe con ID stabile. Per ladle/remote/cup non effettuare una mera sostituzione di etichette: traduci anche flag, quest e prerequisiti. Proponi ladle→Pentola, remote→Libro, cup→Ritratto solo se lo stato risultante è raggiungibile e coerente. Altrimenti conserva l’originale e offri una ripresa assistita da checkpoint spiegando cosa cambia. Non sovrascrivere versioni future, dati corrotti o backup.

Autosave dopo quest, ricompense, acquisizione HorcRox, sblocchi, checkpoint del boss e cambi significativi. Usa snapshot consistenti, indicatore discreto e gestione di quota/storage indisponibile. Evita scritture ogni frame; conserva una revisione recuperabile. Verifica che l’autosave scriva solo nello slot attivo.

### Stato, tempo e salute

Separa orologio narrativo e tempo attivo dei malus. L’orologio parte nel pomeriggio; conserva 17:10 come default esistente finché non motivi un cambio. Rebecca arriva alle 18:00 del gioco, anche se si supera la soglia con l’attesa rapida.

I timer dei malus avanzano durante esplorazione/gioco attivo, non mentre pausa, menu, inventario o scheda nascosta bloccano l’azione. Salva durata residua e cooldown: ricaricare non deve annullare gratuitamente un malus. Mostra sempre il conto alla rovescia nei cinque secondi precedenti.

Aggiungi punti vitali come **Energia**, distinti da Pazienza/Fiducia dei dialoghi, Stamina dello scatto e Caos del boss. Default [PROPOSTA]: 100 Energia, perdite configurate per errori o collisioni nelle prove, recupero ai checkpoint; a zero riparti dall’ultimo checkpoint senza cancellare reliquie o progressione. Nessuna morte grafica. Esplicita cosa accade alla prova in corso e impedisci danni ripetuti nello stesso istante.

Offri difficoltà rilassata, normale e impegnativa [PROPOSTA], con crescita per capitoli/stanze completate e parametri in dati: finestre di risposta, velocità ostacoli, danni, aiuti. Evita un aumento illimitato legato all’attesa o al fallimento. Tutorial accessibile e retry rapido a ogni livello; qualsiasi protagonista deve poter completare la storia.

## 5. Protagonisti e abilità

Schermata di selezione con ritratto pixel art, nome breve, bonus, malus, eventuale blocco e costo. I segreti non vanno spoilerati. Preserva come disponibili i tre protagonisti già giocabili; proponi Sbanghe come primo sbloccabile, con costo bilanciato e raggiungibile attraverso attività ripetibili lecite. Ricompense una tantum non devono poter essere moltiplicate ricaricando.

| Protagonista | Bonus richiesto | Malus richiesto | Dettagli da implementare |
| --- | --- | --- | --- |
| Mef / Matteo Massagrandi | Album delle conversazioni | Ogni 5 minuti: comandi di movimento invertiti per 30 secondi | Album consultabile e persistente; registra solo dialoghi davvero visti. Inversione solo sul movimento, non menu/touch UI. Coca-Cola: boost di 60 secondi; default proposto +20% velocità. |
| Nanni / Giovanni Elia Boniotto | Vede oggetti nascosti | Ogni 3 minuti: tremolio per 20 secondi | Highlight facoltativi, non oggetti indispensabili riservati a lui. Con movimento ridotto sostituisci il tremolio con un indicatore stabile; potere nascosto da definire. |
| Sbanghe / Andrea Vignato | Dialoghi aggiuntivi con piccoli bonus | Ogni 3 minuti: velocità ridotta del 30% per 60 secondi | Bonus marcati come già ottenuti, mai necessari alla quest principale; potere nascosto da definire. |
| Orfy / Orfeo Pozzani | Scatto con stamina | Ogni 4 minuti: campo visivo ridotto per 30 secondi | Stamina visibile, consumo/ricarica configurabili; maschera visiva non nasconde HUD, uscita sicura o comandi; potere nascosto da definire. |

Le descrizioni nella UI devono presentare i malus come gag o effetti di gioco, senza attribuire limiti di controllo a una disabilità reale. Conserva il riferimento autoriale nel registro delle decisioni e proponi una dicitura come «modalità specchio» per l’inversione. Prevedi alternative accessibili senza compromettere il completamento.

## 6. Oikia, mappa e interazioni

Rendi esplorabili ingresso, scale, salotto, cucina, corridoio del piacere, stanza del piacere, quattro bagni distinti, magazzino/ripostiglio, corridoio zona notte e due camere da letto. Sono 14 ambienti richiesti; l’eventuale stanza segreta già nei dati è un’aggiunta facoltativa.

Definisci per ogni stanza dimensioni, tile, collisioni, porte bidirezionali, spawn sicuri, NPC, oggetti e condizioni d’accesso. Controlla la raggiungibilità delle interazioni, soprattutto nelle porte strette. Una piantina mostra stanze scoperte, posizione e porte bloccate; non rivela segreti gratuitamente. Se manca la pianta reale, inserisci in docs/USER_CONTENT_TODO.md il riferimento necessario e marca la topologia come provvisoria.

Vicino a persone, porte e oggetti mostra un solo suggerimento prioritario con nome e tasto corretto; selezione stabile quando due hotspot sono vicini. Supporta tastiera e touch, oltre a eventuali input già presenti. Blocca le interazioni attraverso i muri. Durante dialoghi e pannelli, impedisci movimento o conferme involontarie nel mondo sottostante.

## 7. Inventario, maschere e oggetti

Mantieni cinque slot ordinari, deposito e cintura separata. Apri l’inventario con I e un pulsante touch visibile; chiudi con Esc e ripristina il focus. Mostra icona pixel art, descrizione, quantità se supportata, uso, eventuale vincolo di quest e suggerimento contestuale opzionale.

Un’offerta errata non consuma oggetti; scambio e ricompensa sono atomici. Se le tasche sono piene, usa il deposito senza perdere il premio. Gli oggetti essenziali non vanno distrutti né lasciati in aree irraggiungibili. Se aggiungi consumabili ripetibili, rivedi la logica attuale acquired/give che tratta gli oggetti come acquisizioni uniche: non rimuovere globalmente la protezione dalle duplicazioni.

Implementa le maschere come equipaggiamento o slot ordinario con regola esplicita [PROPOSTA: occupano uno slot e si possono indossare/rimuovere]. Gli NPC reagiscono all’identità percepita; quest e ownership restano legate al protagonista reale. Definisci almeno una reazione utile e una gag, senza rendere una maschera non ottenibile necessaria al finale.

Catalogo minimo nuovo: ingredienti del panino, Coca-Cola, maschere e monete; conserva Spugna, Ventaglio, Polaroid e oggetti preesistenti se ancora utili. Ogni oggetto deve avere fonte, uso, consumo, recuperabilità e riferimenti validati.

## 8. NPC, quest e dialoghi

Estendi il motore dichiarativo esistente. Per ogni NPC copri primo incontro, ripetizione, quest attiva/completata, offerte corrette e sbagliate, oggetto assente, ricordo, fuga, retry, ricompensa già ricevuta e reazioni al progresso quando applicabili. Genera i TXT dai JSON: mai modificare a mano narrative/scripts/it/ o docs/COVERAGE.md.

**JB — bagno.** Apparentemente calmo, capo misterioso. Aura battle con turni leggibili, mosse apprese dal GOAT, feedback su esito e ricompensa una tantum. Rivelazione di Jacopo Bologna solo attraverso un indizio e una condizione. «Doccia lunga», astuccio pesce, foto con gli anziani e più rotonde sono spunti da contestualizzare in gag originali; non trasformare la doccia in una battuta sulla Shoah.

**Ori — cucina.** Usa il personaggio descritto nel documento aggiornato, correggendo eventuali discrepanze nei vecchi testi. Cuoco di combinazioni assurde, con ritmo e brevi espressioni italo-spagnole senza ridurlo alla nazionalità. Quest: Pane, pesce, ketchup, mortadella, formaggio e Nutella, senza verdure né altre salse. Usa esattamente questi sei ingredienti, che superano i cinque slot: consegna progressiva al banco, riepilogo, persistenza e validazione. Un errore offre correzione e non distrugge ingredienti unici. Collega la Pentola alla quest come [PROPOSTA]. Conserva il lavaggio dei piatti come tutorial o attività facoltativa utile, senza obbligare a ripetere due volte lo stesso progresso.

**Spirito di Berlusconi — ripostiglio.** Il documento non specifica quest e contesto. Proponi un incontro surreale e satirico; puoi riusare il ciclo Polaroid→Spirito→Batterie già scritto se resta utile nella nuova trama. Definisci richiesta, indizio e ricompensa non bloccante prima di integrarlo. Mantieni evidente lo stato [PROPOSTA].

**Baldi — salotto, alto a destra.** Al tavolo con PC e cuffie; quiz sui meme a scelta multipla, spiegazione breve dopo risposta e retry. Ricompensa proposta: monete una tantum e indizio sulla Foscarinda. Domande e risposte in dati modificabili; nessun collegamento a contenuti esterni necessario per vincere. Gli spunti politici restano satira di personaggi, non messaggi propagandistici dell’interfaccia.

**Rebecca — dalle 18:00.** Ingresso scenico una volta sola; si muove su percorsi validi e può interrompere l’esplorazione in prossimità. Dialoghi brevi, possibilità di congedo e cooldown [PROPOSTA: 60 secondi attivi], nessuna interruzione dentro una prova o un dialogo già aperto. «Io arrivo alle 18» è il suo motivo ricorrente; non creare un blocco infinito.

**GLUTEN_KILL_YOU / Tommy — salotto, alto a sinistra.** Alterna disponibilità e pasti con intervalli casuali fino a 10 secondi. Definisci separatamente la durata del pasto e una finestra sufficiente per interagire. Se inizia a mangiare interrompe il dialogo preservando lo stato, senza replicare premi o consumi. Rivela gradualmente il legame di parentela con GOAT; convincerlo ad andare da GOAT permette l’accesso alla stanza del piacere. Minecraft e mezzo chilo di pasta possono diventare indizi/gag.

**GOAT / Samuele Gobbi — accesso alla stanza del piacere.** Guardiano, esperto di aura battle e segreti. Spiega/insegna almeno le mosse necessarie per JB. La quest di Tommy deve poter aprire l’accesso prima di qualsiasi oggetto richiesto che si trovi oltre la porta; evita dipendenze circolari. Bugie narrative ammesse, feedback delle azioni comprensibile. Politica come tratto della finzione, senza inventare nuove affermazioni sulla persona reale.

**Creams / Davide Crema — scrivania di una camera.** Mercante di informazioni: pagamento in monete, informazione nuova o un favore che gli dia tranquillità rispetto a Ori. Indica costo e beneficio prima dello scambio. Le informazioni rispecchiano davvero lo stato degli NPC; un indizio già acquistato è consultabile. Prevedi un percorso alternativo se il giocatore non ha monete. «Stai chill Baldi» è uno spunto per il copione.

**Pera / Federico Perazzani — altra camera.** Workout animato, piccoli spostamenti sicuri, musica come parte della comunicazione. Accetta cibo o testo libero di motivazione. Valuta il testo localmente con regole semplici e dichiarate, normalizzazione e fallback a scelte: niente API LLM obbligatoria. Una risposta valida dà un indizio e una ricompensa unica. Sottotitoli/indicatori equivalenti permettono di giocare senza audio; tracce personali soltanto se fornite e utilizzabili.

**Fosca / Giulio Foscarin — portone.** Blocca l’uscita e introduce il boss finale. Distinguere sempre nome visualizzato e ID giulio già usato dal gioco. Mantieni tributi, schivate e gare assurde nel tono della fonte; nessun combattimento fisico realistico.

## 9. HorcRox e progressione

Tre oggetti leggendari, mai nello spazio ordinario, sempre visibili in alto a sinistra una volta ottenuti. Mostra tooltip con effetto, stato e riepilogo accessibile. Finché non posseduti usa silhouette senza spoiler.

- **Ritratto della Foscarinda:** un’ombra segue il giocatore e ostacola se si ferma troppo. Default [PROPOSTA]: avviso dopo 4 secondi fermi e comparsa dopo 6; non bloccare porte, spawn, corridoi senza fuga o menu. Pausa durante dialoghi. Limita durata e collisione; se non esiste una posizione sicura usa un effetto visivo non solido. Asset originale coerente con il riferimento.
- **Libro del Piacere:** modifica una lettera ogni 100 lettere mostrate nei dialoghi. Effetto di presentazione deterministico, mai sul JSON canonico, sugli ID, sulle risposte di quiz, sui numeri degli indizi o sulle etichette dei comandi. L’album conserva la versione leggibile; opzione accessibile per ripristinare il testo. Nessuna corruzione del salvataggio.
- **Pentola dei fagioli Borlotti:** riduce la velocità del 3% per slot ordinario occupato, massimo 15% con cinque slot [interpretazione proposta]. Deposito e reliquie non contano. Calcola sempre dalla velocità base; evita accumuli per frame. Definisci composizione con scatto, boost e malus di Sbanghe e un minimo di velocità giocabile.

I malus delle reliquie durano dall’acquisizione all’ingresso nel fight finale. Un retry del boss conserva la sospensione; un eventuale ritorno all’esplorazione deve riattivarli coerentemente. Con tutte e tre si sblocca la scena «La Verità del KJB» e poi l’accesso al boss, una sola volta.

Proposta di grafo: tutorial Tommy/Ori → attività parallele accessibili; GOAT insegna mosse→JB; Tommy convince GOAT→Libro; Ori/panino→Pentola; Baldi/Creams/Pera danno indizi alternativi→Ritratto; tre reliquie→Verità→Fosca. Valida il grafo completo: nessun premio richiesto per ottenere sé stesso, nessuna abilità esclusiva indispensabile. La collocazione definitiva del Ritratto e il contenuto della Verità devono essere etichettati [PROPOSTA] se non presenti nella fonte.

## 10. Boss, epilogo e crediti

Implementa realmente la **Gara di Pulizie contro il Fumo**: Spugna pulisce, Ventaglio riduce il fumo, Fosca produce caos e ostacoli leggibili da schivare. Barre distinte per progresso pulizia, caos/fumo e concentrazione/energia; istruzioni brevi e prova introduttiva senza penalità.

Mappa i poteri delle nuove reliquie come definito sopra, con uso limitato o cooldown esplicito e indicatori chiari. Bilancia la crescita del caos affinché Spugna, Ventaglio e poteri rendano la vittoria possibile; non tradurre «sporca più velocemente» in una sconfitta matematica inevitabile. Verifica che gli strumenti siano ottenibili anche nei salvataggi migrati.

Vittoria: ingresso pulito prima del limite, apertura portone, uscita, richiamo per la cena. Sconfitta: spiegazione, retry dal checkpoint, nessuna perdita di reliquie. Pausa vera e supporto touch. Evita che ricaricare duplichi monete del boss.

Dopo l’epilogo mostra crediti con sviluppo, contributi autoriali, asset e licenze realmente verificati, musica e ringraziamenti. Non inventare contributori o licenze. Consenti salto, ritorno al menu e revisione dei crediti. Per la canzone/remix citata nella fonte, predisponi uno slot audio sostituibile e usa nel frattempo un motivo originale neutro: nessun audio recuperato senza fonte e nessuna celebrazione fascista generata come ricompensa.

## 11. Design, asset, impostazioni e feedback

Definisci una direzione artistica unica: Oikia calda e riconoscibile, palette limitata, arredi leggibili, ritratti espressivi, atmosfera domestica con mistero comico. Tile, oggetti e personaggi devono sembrare dello stesso gioco. Sprite con idle e camminata nelle quattro direzioni; variazioni specifiche per workout, cucina, cuffie e aura battle. Se mancano immagini, usa segnaposto di qualità dichiarati, non fotografie attribuite per somiglianza.

Esamina gli asset disponibili e associa personaggio/file da etichette o indicazioni esplicite, non da supposizioni sui volti. Preserva gli originali. Documenta dimensioni, trasparenza, scala, naming e licenze. Usa pixel rendering nitido, punti di ancoraggio e collisioni indipendenti dalle dimensioni del ritratto.

Rifinisci ingresso nel menu, hover/focus/pressione, apertura inventario, cambio stanza, raccolta monete, ricompense e acquisizione HorcRox. Durate brevi, effetti interrompibili, nessun effetto che ritardi i comandi. Sound design distinto per interazione valida, errore, scoperta e quest; avvio audio dopo gesto utente, musica/SFX separati, mute persistente e nessun suono necessario a capire una meccanica.

Impostazioni ordinate per Audio, Video, Comandi, Accessibilità e Gioco. Mantieni testo grande, contrasto e movimento ridotto già esistenti; aggiungi controllo tremolio, suggerimenti, velocità testo e difficoltà. Mostra anteprima immediata e ripristino dei default con conferma. Focus visibile, contrasto adeguato, testi leggibili, pannelli entro il viewport.

Aggiungi favicon originale e pulsante schermo intero usando supporto effettivo del browser, attivazione tramite gesto utente, uscita e stato sincronizzato. Se non supportato, messaggio chiaro e layout adattivo. Verifica resize, orientamento e ritorno dal fullscreen senza spostare il personaggio dentro i muri.

Portale feedback dal menu/pausa: categoria, descrizione, passi per riprodurre e contesto tecnico minimo opzionale. Poiché non esiste backend, implementa un’esportazione/copia del report e, solo se configurato, un collegamento a un form o issue da inviare esplicitamente. Non mostrare «inviato» senza una consegna reale; niente salvataggi o dati personali allegati automaticamente. Il gioco resta funzionante senza rete.

## 12. Meme, contenuti personali e documentazione

Mantieni un tono ironico, assurdo e vicino al gruppo, con easter egg in oggetti, dialoghi e ambienti. Non spacciare finzione o accuse per fatti sulle persone reali. Adatta le gag che prendono di mira disabilità o atrocità storiche, conservando la funzione comica con alternative. Gli spunti sessuali restano allusivi e non grafici; se l’età dei personaggi non è definita, evita scene sessualizzate. Politica e figure pubbliche possono essere trattate in chiave satirica senza propaganda o bersagliamento di gruppi protetti.

Crea un catalogo di tutti gli spunti del documento con NPC, scena, stato e asset necessario: dissing/JB; gara assurda/Baldi; doccia/JB; astuccio pesce/JB; partito/GOAT; remigrazione/Baldi; Berlusconi e Vannacci/Fosca; Minecraft/Tommy; foto con anziani/JB; Stai chill Baldi/Creams; brani citati/Pera; Disoneste e Contro il comunismo/Spirito; più rotonde/JB; mezzo chilo di pasta/Tommy; aura battle/GOAT. Per ogni voce indica integrata, adattata oppure in attesa di contenuto. Non omettere silenziosamente i punti problematici e non generarne versioni discriminatorie.

Aggiorna docs/PLAN.md con milestone, dipendenze e avanzamento; docs/USER_CONTENT_TODO.md deve dire esattamente cosa devo fornire io: pianta reale, associazioni immagini, sprite mancanti, battute e ricordi privati, poteri nascosti, quest dello Spirito, verità finale, ricompense/costi da approvare, audio originale, nomi nei crediti e destinazione feedback. Per ogni voce: contesto, formato richiesto, percorso previsto, segnaposto attuale e criterio di sostituzione. Evita il generico «aggiungere meme».

Aggiorna README, architettura, guida contenuti, art/audio, decisioni, narrativa e QA in proporzione ai cambiamenti. Mantieni un’unica fonte dei testi in JSON; estendi l’export per Creams e Pera e i nuovi rami. Le proposte devono risultare riconoscibili agli autori tramite metadata/docs, senza disseminare tag tecnici nell’interfaccia del giocatore.

## 13. Ordine di implementazione

1. Baseline, matrice completa, risoluzione conflitti e grafo delle dipendenze.
2. Schema v2, migrazione protetta, slot, profilo e transazioni; test sui vecchi salvataggi.
3. Tempo attivo, salute, difficoltà, abilità, malus, monete e sblocchi.
4. Mappe complete, porte, collisioni, sprite e interazioni; inventario/maschere/banco cucina.
5. Quest e NPC integrati, tre HorcRox e scena della Verità.
6. Boss, epilogo, crediti e feedback.
7. Rifinitura artistica e sonora lungo i flussi completi, accessibilità e regressioni.

Ogni incremento deve lasciare una build avviabile. Suddividi App.ts e HouseScene.ts solo dove i nuovi sistemi lo richiedono; niente riscrittura generale o nuovo framework UI senza vantaggio concreto. Parametri di bilanciamento in configurazioni leggibili, stato nel dominio, effetti nel renderer.

## 14. Criteri di accettazione e collaudo

Usa gli script reali della repository: npm ci quando necessario; npm run content:export; npm run content:validate; npm run content:check; npm run typecheck; npm test; npm run check; npm run test:e2e. Evita di dichiarare superati comandi non eseguiti. Se un browser manca, documenta il limite e svolgi i controlli possibili.

Test di dominio mirati:

- Migrazione v1 completa/parziale, file corrotti, versioni future, quota piena, slot isolati, fallback senza perdita.
- Persistenza di timer e malus; avviso a cinque secondi; pausa/tab nascosta; nessuna deriva della velocità.
- Premi idempotenti, monete/sblocchi senza doppio accredito, consumo e deposito atomici.
- Sei ingredienti consegnabili in più viaggi, errori correggibili e banco persistente.
- Tre reliquie uniche fuori inventario; 3% per slot; testo del Libro non modifica i contenuti; ombra senza blocchi permanenti.
- Grafo raggiungibile con ogni protagonista, senza acquisti esclusivi obbligatori né dipendenze circolari.
- Rebecca attivata una volta oltre le 18, Tommy senza interruzioni duplicanti, boss realmente vincibile alle difficoltà previste.

Test browser dei flussi reali:

- Nuova partita→tutorial→quest→tre HorcRox→Verità→boss→epilogo→crediti.
- Salva/esci/ricarica a metà quest, durante un malus e prima del boss.
- Inventario pieno, consegna progressiva, deposito, maschera, acquisto personaggio e selezione.
- Pausa, mute, riduzione movimento, navigazione tastiera, focus dopo chiusura, fullscreen e feedback esportato.
- Desktop 1440×900, tablet 768 px e mobile 390 px come riferimenti; touch e orientamento. Nessun pannello tagliato e nessuna dipendenza dall’hover.
- Controllo visivo con screenshot delle schermate principali e delle nuove stanze; assenza di errori console e asset mancanti.

Aggiorna la matrice distinguendo **implementato e verificato**, **implementato ma da verificare**, **proposta**, **bloccato da contenuto mancante**. Nessun «tutto completato» se restano quest non giocabili.

Concludi con un riepilogo concreto: cosa ora si può fare, scelte rispetto alle ambiguità, file principali, controlli eseguiti e risultati, limiti reali e contenuti richiesti a me. Dai le istruzioni minime per avviare e provare il percorso completo. Procedi ora con l’ispezione e poi con l’implementazione.
