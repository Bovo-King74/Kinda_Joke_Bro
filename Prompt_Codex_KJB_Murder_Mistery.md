# Prompt per inizializzare KJB_Murder_Mistery

Copia il testo da «INIZIO PROMPT» a «FINE PROMPT» nella chat di Codex aperta nella cartella del progetto. Allegagli anche il DOCX originale, oppure mettilo in `docs/source/`. Il prompt chiede una fondazione funzionante e i copioni completi della bozza, senza pretendere che tutto il gioco finale venga implementato subito.

## INIZIO PROMPT

Agisci come sviluppatore di videogiochi 2D, narrative designer e UI designer. Lavora concretamente nel progetto `KJB_Murder_Mistery`: analizza i materiali, organizza il repository, scrivi i contenuti narrativi e realizza una prima porzione giocabile di qualità. Non fermarti a un piano o a suggerimenti.

### 1. Obiettivo e confini

Voglio un'avventura 2D dall'alto nell'Oikia: comica, personale, ricca di meme, esplorazione, dialoghi e piccoli misteri. Il risultato deve essere bello, professionale e giocoso, con personalità da videogioco indie. Questa è una bozza destinata a cambiare: personaggi, ambienti, battute, meccaniche e asset devono poter evolvere senza riscrivere tutto.

Produci ora:
- una base tecnica ordinata e avviabile;
- una prima porzione giocabile dal risveglio al primo HorcRox;
- copioni ramificati per TUTTA la trama attuale, compreso il finale;
- documentazione concreta per continuare il lavoro e personalizzare i contenuti.

Non implementare subito ogni minigioco e ogni stanza. Distingui sempre fra contenuto scritto, contenuto integrato nel gioco e funzionalità collaudata. Nessun backend, account, multiplayer o servizio AI a pagamento è necessario per questa inizializzazione.

### 2. Ricognizione e protezione del lavoro esistente

Controlla directory corrente, radice Git, stato delle modifiche, file presenti, istruzioni AGENTS.md applicabili, stack e script già disponibili. Conserva codice, cronologia e modifiche dell'utente. Non cancellare `.git`, non fare reset distruttivi e non creare un repository annidato. Se la cartella è già `KJB_Murder_Mistery`, lavoraci direttamente; se sei nella sua directory genitore e manca, creala lì. Se il contesto è ambiguo, chiarisci solo la posizione prima di modificare file altrove. Non effettuare push o pubblicazioni in questa fase.

Leggi il DOCX `KJB_Murder_Mistery (1).docx`, comprese tabelle e immagini con testo. Conservalo come fonte originale in `docs/source/` se disponibile localmente; crea una trascrizione consultabile senza alterare l'originale. Non presumere che i percorsi del computer da cui proviene questa richiesta esistano sul mio Mac. Se manca il DOCX, usa il riepilogo qui sotto e segnala il limite; chiedi il file solo per dettagli indispensabili.

Prepara un piano breve con risultati verificabili, poi eseguilo. Ragiona sui problemi prima delle modifiche e comunica decisioni, compromessi e riscontri essenziali, senza un lungo monologo. Per scelte reversibili usa una soluzione ragionevole, registrandola come proposta.

### 3. Uso delle skill realmente disponibili

Inventaria le skill installate e leggi il relativo SKILL.md quando pertinente. Usa anche quelle già presenti: non sostituirle inutilmente e non dichiarare di averle invocate se non le hai trovate. Un nome in questa sezione descrive una capacità richiesta, non garantisce che esista una skill con quel nome.

Copri queste capacità:

| Capacità | Quando serve | Risultato atteso |
| --- | --- | --- |
| Lettura DOCX e immagini | Analisi della fonte | Trama, tabelle, riferimenti visivi e lacune estratti correttamente |
| Sviluppo giochi web 2D | Movimento, stanze, collisioni, loop | Prototipo giocabile e riproducibile |
| Narrative design | Personaggi, quest e diramazioni | Copioni coerenti, condizioni e conseguenze verificabili |
| UI e direzione artistica | HUD, menu, inventario, dialoghi | Sistema visivo coerente e leggibile |
| Animazioni e interazioni | Transizioni, feedback, caratterizzazione | Animazioni brevi, controllabili e funzionali |
| Asset grafici e audio | Sprite, tiles, ritratti, effetti | Asset originali o con provenienza documentata |
| Test e browser automation | Percorso giocabile e regressioni | Test della logica e verifica nel browser |
| Documentazione e architettura | Struttura, decisioni, istruzioni | Documenti brevi e aggiornabili |

Se sono presenti skill del pacchetto `benjitaylor/skills`, verifica i nomi e i contenuti effettivi: applica quelle pertinenti a design, animazioni e interazioni senza imporre dipendenze inadatte a un gioco 2D. Usa una skill per giochi web o Playwright se realmente disponibile; imagegen è opzionale per asset visivi, non necessario per rendere avviabile il gioco. Se manca una capacità, svolgi il lavoro con gli strumenti disponibili e documenta il limite. Evita installazioni massive e skill duplicate.

Scrivi `docs/SKILLS.md`: skill trovate, impiego effettivo, capacità mancanti e alternative. Valuta una skill locale riutilizzabile per aggiungere NPC/quest solo se il flusso è ormai definito; se la crei, usa la skill-creator disponibile e il formato/percorso supportato dalla versione di Codex installata. Non confondere normali documenti Markdown con skill attivate.

### 4. Materiale narrativo da rispettare

Il DOCX è una bozza, non un contratto definitivo. Conserva le sue distinzioni tra elementi stabiliti e `[PROPOSTA]`. Le tue nuove battute sono espansioni creative proposte, non citazioni della fonte.

Premessa: ti svegli nell'Oikia, il portone è bloccato da Giulio e dal suo fumo. Devi trovare tre HorcRox, interagire con gli abitanti e scoprire il piano del KJB per uscire. I duelli sono conversazioni a turni, non combattimenti fisici.

Protagonisti selezionabili: Orfeo Pozzani, Matteo Massagrandi, Giovanni Elia Boniotto. Solo Matteo ha un'abilità già descritta: fotografa tutto e usa un album di ricordi. Non inventare abilità definitive per gli altri due. Non assumere che Giovanni Elia Boniotto e JB siano lo stesso personaggio: è un'ambiguità da registrare.

NPC:
- Tommy, facile, salotto alto-sinistra: mangia, non ascolta mentre mastica; tutorial.
- Ori, facile, cucina: piatti da lavare, primo HorcRox e Spugna.
- Spirito di Berlusconi, medio, magazzino/ripostiglio: promesse esagerate, scambio con una Polaroid, batterie.
- JB, medio, stanza del piacere: telecomando senza pile e duello per farsi ascoltare.
- Rebecca Portulano: arriva alle 18:00, porta caos, suggerisce di cercare Gobbi e distrae Baldi; nel finale proposto non è complice del KJB.
- Gobbi, difficile: mente sempre; bagno 3 è una proposta di collocazione; tre frasi da decodificare.
- Baldi, difficile, salotto alto-destra: tre domande a trabocchetto, aiutati dall'indizio di Gobbi.
- Giulio, boss del portone: impedisce l'uscita, crea fumo; finale con gara di pulizie.

Ambienti: ingresso/portone, scale, salotto, cucina, corridoio del piacere, stanza del piacere, bagni 1–4, magazzino/ripostiglio, corridoio zona notte, camere da letto 1 e 2. Bagno 4 con stanza segreta; passaggio camera 1 → camera 2 dopo i tre HorcRox. La tabella delle stanze è incorporata anche come immagine nel DOCX: non perderne il contenuto. Non esiste una planimetria definitiva: proponi una topologia compatta, senza spacciarla per la pianta reale.

Progressione proposta:
1. Scelta protagonista, risveglio, portone bloccato, tutorial di Tommy.
2. Favore a Ori e piatti: Mestolo del Destino e Spugna.
3. Polaroid allo Spirito: batterie; batterie a JB: Telecomando Supremo.
4. Rebecca alle 18, Gobbi e indizio, tre domande di Baldi: Tazza Eterna.
5. I tre HorcRox aprono il passaggio al Piano KJB.
6. Finale proposto: gli amici vogliono trattenerti per la cena più lunga della storia, con la scusa di «un'altra mezz'ora».
7. Gara di pulizie contro Giulio: Spugna e Ventaglio; Mestolo riduce il caos, Telecomando lo ferma per 5 secondi, Tazza ripristina la barra da definire.
8. Esci e ti richiamano dentro per cena.

Meccaniche: Parla con tre scelte (seria, meme, assurda), Offri oggetto, Ricorda, Scappa; fuga consentita contro i facili, reazione d'ansia contro i difficili, comportamento dei medi da definire. Pazienza e Fiducia necessitano regole esplicite. Inventario a cinque slot e cintura separata per HorcRox sono proposte. Orologio di gioco, memorie, indizi ed easter egg.

Esempi di voce da preservare: Tommy «Mmh… aspetta… ho… glom… ah, e dicevo?»; Ori «Prima i piatti, poi gli HorcRox. Il resto è filosofia.»; JB «Shhh. Stiamo facendo il rilassamento avanzato.»; Gobbi «Ti giuro che dico sempre la verità. Mai mentito in vita mia.»; Rebecca «Scusate il ritardo, ho portato anche il caos.».

Easter egg previsti: «ancora cinque minuti» mette in pausa; NPC invisibile legato al rumore del frigo; quadro nel bagno 4; cartelli ironici; fumo che cambia forma. Mantieni l'umorismo affettuoso e riconoscibile, con battute brevi e reazioni contestuali.

### 5. Risolvi le lacune senza irrigidire la bozza

Crea un registro con problema, soluzione provvisoria, motivazione e impatto:
- Il titolo contiene Murder Mistery, ma la storia attuale non contiene un omicidio: conserva il nome del repository, non aggiungere vittime o delitti arbitrari.
- Il riferimento «Pokémon Rubino per Nintendo DS» è impreciso: interpreta la direzione come pixel art top-down dell'epoca GBA, con asset originali.
- Roxcrux/HorcRox: usa HorcRox come nome provvisorio visualizzato e ID tecnici stabili indipendenti dall'etichetta.
- Batterie scariche: scegli una soluzione reversibile, per esempio batterie quasi scariche ma sufficienti, o ricarica futura. Non introdurre una nuova quest obbligatoria senza necessità.
- Ogni protagonista deve ottenere la Polaroid e usare Ricorda: prevedi una fonte comune; il vantaggio di Matteo non deve bloccare gli altri.
- Definisci come si ottengono Biscotto e Ventaglio, senza circoli fra prerequisiti e ricompense.
- Ore 18: tempo di gioco deterministico, avanzamento leggibile e azione di attesa; niente attese reali prolungate. Specifica pause nei menu e nei dialoghi e priorità se scatta l'evento durante un'altra scena.
- Definisci Pazienza/Fiducia, turni, retry e soglie. Non punire un errore impedendo di finire la partita.
- Inventario pieno: niente perdita di ricompense chiave; scambi atomici e oggetti essenziali non distruggibili.
- Tutte le ricompense e gli eventi unici devono essere idempotenti: ricaricare o riparlare non li duplica.
- Gobbi può mentire sulla finzione, ma testi delle scelte e interfaccia devono restare comprensibili; l'easter egg della verità non può compromettere un enigma obbligatorio.

### 6. Architettura semplice ed estendibile

Se c'è uno stack valido, riusalo. Se il repository è vuoto, adotta come proposta un gioco browser desktop-first con TypeScript, Vite e Phaser in versioni stabili compatibili verificate nella documentazione ufficiale. Fissa le versioni nel lockfile. Non aggiungere React o un framework UI solo per abitudine.

Separa logica del gioco, presentazione e contenuti. Le scene gestiscono input e visualizzazione; quest, inventario, dialoghi e salvataggi devono avere logica testabile senza renderer. Usa dati validati, ID stabili e condizioni/effetti dichiarativi con operatori consentiti, senza `eval`. Evita un framework astratto enorme per esigenze ancora ipotetiche.

Organizzazione suggerita, adattabile allo stack esistente:

- `src/game/`: scene, entità, mappe e interazioni.
- `src/domain/`: stato, inventario, quest, dialoghi, orologio e salvataggi.
- `src/ui/`: menu, HUD, inventario e pannelli.
- `content/characters/`, `content/dialogues/it/`, `content/items/`, `content/quests/`, `content/rooms/`: dati autoriali.
- `narrative/scripts/it/`: copioni `.txt` esportati per personaggio e scena.
- `assets/`: solo asset effettivamente usati o fonti organizzate secondo il bundler.
- `scripts/`: validazione contenuti ed esportazione copioni.
- `tests/`: test di dominio e del percorso principale.
- `docs/`: fonte, progetto, decisioni, guida contenuti e avanzamento.

Implementa salvataggio locale versionato, ripresa partita e gestione di dati corrotti/incompatibili senza crash. Se una migrazione non è disponibile, spiega il problema e permetti un nuovo avvio senza sovrascrivere silenziosamente il salvataggio precedente. Prevedi un piccolo pannello debug solo in sviluppo per stanza, quest, inventario e orologio; non un editor completo.

### 7. Dialoghi completi, ramificati e modificabili

Scrivi davvero tutti i dialoghi necessari alla trama attuale, dal prologo all'epilogo. «Tutti» significa copertura di ogni nodo, scelta e stato previsto dal modello narrativo v0.1, non infinite combinazioni o dialoghi generati in tempo reale.

Crea copioni `.txt` UTF-8 per Tommy, Ori, Spirito di Berlusconi, JB, Rebecca, Gobbi, Baldi e Giulio, oltre a prologo, protagonisti, interazioni ambientali, rivelazione KJB ed epilogo. Usa voci distinte, ritmo comico e informazioni utili. Non riempire i file di segnaposto o varianti quasi identiche.

Copri, ove applicabile: primo incontro, visite ripetute, quest non disponibile/attiva/completata, tre risposte Parla e reazioni, offerta giusta/sbagliata, ricordo disponibile/assente, tentativo di fuga, vittoria, sconfitta e retry, prima/dopo Rebecca, inventario pieno, oggetto già consegnato, tre HorcRox e post-finale. Per stati non applicabili scrivi la ragione nella matrice di copertura.

Per i protagonisti scrivi selezione, risveglio, osservazioni e risposte di base con varianti sensate; le personalità non presenti nella fonte restano proposte. Scrivi le tre frasi di Gobbi e le tre domande di Baldi con soluzione e spiegazione riservate alla documentazione autoriale. Il mistero deve essere risolvibile dagli indizi accessibili.

Mantieni UN'unica fonte editabile: scegli dati JSON/YAML validati o un formato narrativo adatto, motivando la scelta. Il motore legge quella fonte e un comando genera i copioni TXT. Indica in testa ai TXT che sono esportati e dove modificare il testo originale. Mai due versioni curate a mano che si contraddicono.

Ogni nodo deve identificare: ID, scena, parlante, testo, condizioni, scelte con ID, effetti e destinazione/termine. L'export deve rendere questi elementi leggibili anche senza conoscere il codice.

Esempio di impaginazione del TXT, da adattare allo schema effettivo:

[NODO: tommy.first_contact]
SCENA: salotto / tutorial
CONDIZIONE: tutorial non completato
TOMMY: «Mmh… aspetta… ho… glom… ah, e dicevo?»
SCELTA A: Aspetto che finisca.
  CONSEGUENZA: avanzamento del turno secondo le regole comuni.
  VAI A: tommy.ready
SCELTA B: Gli faccio una foto.
  CONDIZIONE: capacità fotografica disponibile; altrimenti mostra un'alternativa.
  VAI A: tommy.photo_reaction
SCELTA C: «Tommy, il portone è chiuso!»
  VAI A: tommy.interrupted

L'esempio non autorizza collegamenti inesistenti: scrivi ogni nodo destinazione. Valida riferimenti, ID duplicati, condizioni sconosciute, terminali e nodi irraggiungibili. Usa una matrice personaggio × stato × copione × integrazione per dimostrare la copertura. Copri le combinazioni critiche con test mirati, senza moltiplicare inutilmente tutti i testi.

### 8. Direzione visiva e sonora

Direzione proposta: una casa quotidiana trasformata in una piccola leggenda assurda. Pixel art top-down originale, palette calda, ombre leggibili, accenti diversi per stanze, oggetti banali presentati come reliquie. HUD compatto con cinque slot, tre HorcRox separati e orologio. Finestre di dialogo con ritratto, nome, scelta evidenziata e testo leggibile.

Menu iniziale curato, selezione dei tre protagonisti, impostazioni audio, pausa e ripresa. Movimento preciso, prompt d'interazione coerenti, collisioni affidabili, ingresso nelle stanze senza incastrarsi. Usa una griglia e una risoluzione interna coerenti, evitando pixel sfocati e ritratti sproporzionati.

Animazioni: idle caratterizzati, piccoli rimbalzi degli oggetti raccolti, feedback delle scelte, transizioni morbide, fumo leggibile. Il testo progressivo deve poter essere completato subito; rispetta riduzione movimento, contrasto, dimensione testo e navigazione da tastiera. Niente animazioni che impediscono di giocare.

Audio attivato dopo un gesto dell'utente, volume separato musica/effetti, mute persistente. Il DOCX nomina una traccia specifica: conserva il riferimento nel catalogo ma, se il file non è fornito, usa un placeholder sonoro originale/sostituibile; non inventare di aver recuperato la traccia. Le variazioni boss/panico restano configurabili. Registra origine e licenza degli asset esterni; non copiare sprite, musiche o UI dai giochi citati come ispirazione.

Per la demo crea un set minimo coerente e sufficiente a giocare, non soltanto rettangoli indistinguibili. Se mancano strumenti grafici, usa semplici sprite originali e distinguibili, documentando quali sostituire.

### 9. Prima porzione giocabile

Implementa e collega questo percorso: menu → scelta protagonista → intro skippabile → movimento nel salotto → portone bloccato → dialogo di Tommy → cucina → favore a Ori/minigioco semplice dei piatti → ricompensa Mestolo e Spugna → salvataggio e schermata di fine demo con ritorno all'esplorazione.

I tre protagonisti devono poter completare il percorso usando la stessa base di movimento; le abilità ancora indecise non devono bloccarli. Implementa il nucleo dei duelli Parla/Offri/Ricorda/Scappa con fallback chiari; integra almeno un esempio verificabile di scelta riuscita, errore, retry e conseguenza sullo stato.

Le parti successive hanno copioni e dati preparati, ma non devono essere presentate come giocabili. Segnala con discrezione i confini della demo. Un eventuale visualizzatore dei dialoghi in sviluppo può rendere consultabili i copioni futuri senza fingere che le quest siano implementate.

### 10. Documentazione utile per continuare

Crea documenti proporzionati e compilati, non una foresta di file vuoti:
- `README.md`: descrizione, prerequisiti verificati, installazione e comandi reali, controlli, cosa funziona e limiti.
- `AGENTS.md`: istruzioni persistenti brevi, convenzioni, comandi, fonte dei contenuti e vincoli principali; integra quanto esiste.
- `docs/GAME_DESIGN.md`: loop, personaggi, stanze, meccaniche e separazione fra fonte e proposte.
- `docs/NARRATIVE.md`: cronologia, relazioni, grafo delle quest, soluzioni, copertura dei dialoghi e assenza di blocchi.
- `docs/ARCHITECTURE.md`: confini dei moduli, stato, salvataggi e flusso dei contenuti.
- `docs/CONTENT_GUIDE.md`: esempi funzionanti per cambiare una battuta e aggiungere NPC, oggetto, stanza, quest o abilità senza riscrivere il motore.
- `docs/ART_AUDIO.md`: direzione, dimensioni e convenzioni degli asset, catalogo fonti/licenze e sostituzioni pendenti.
- `docs/DECISIONS.md`: decisioni provvisorie e questioni narrative aperte.
- `docs/ROADMAP.md`: ora/prossimo/futuro, stato effettivo e prossimo passo concreto.
- `docs/QA.md`: verifiche eseguite, esiti e limiti riproducibili.
- `docs/SKILLS.md`: inventario e impiego effettivo delle skill.

Usa italiano per testi e documentazione destinata a me; ID e codice coerenti, preferibilmente inglesi. Aggiorna i documenti interessati quando cambia il comportamento. Non presentare come approvate le tue espansioni creative.

### 11. Criteri di completamento

Prima di concludere:
1. Installazione, avvio, typecheck, validazione dei contenuti e build hanno comandi funzionanti e dipendenze bloccate.
2. Il percorso demo è completabile con tutti e tre i protagonisti.
3. Dialoghi, ricompense e transizioni aggiornano davvero lo stato; niente duplicazione di HorcRox, blocchi da inventario pieno o input rimasto disabilitato.
4. Salvataggio e caricamento conservano inventario, protagonista e progresso; controlla anche dati corrotti.
5. I copioni dell'intera bozza esistono, si rigenerano senza divergenze e hanno riferimenti validi; la matrice distingue quelli integrati dagli altri.
6. Test mirati coprono condizioni/effetti dei dialoghi, ricompense uniche, inventario e retry. La logica delle 18, se implementata, viene verificata anche saltando avanti nel tempo.
7. Apri il gioco nel browser se gli strumenti lo consentono, verifica tastiera, layout e console; controlla visivamente menu, dialogo, inventario e ricompensa. Non dichiarare una verifica visiva se non l'hai fatta.
8. Nessun segreto nei file, dipendenza inutilizzata o riferimento a file assenti necessario all'avvio.

Se un controllo fallisce, correggi il problema e riesegui i controlli pertinenti. Se l'ambiente blocca un controllo, indica il limite e il comando da eseguire sul mio computer, senza inventare risultati.

Concludi con: cosa hai creato, come avviarlo, percorso da provare, dove modificare i dialoghi, decisioni da confermare e prossima milestone. Procedi ora dalla ricognizione e continua fino a un risultato concreto e verificabile.

## FINE PROMPT

## Nota sulle fonti e sulle scelte

La struttura obiettivo–contesto–vincoli–criteri di completamento riprende le indicazioni ufficiali OpenAI; l'organizzazione narrativa, la demo fino a Ori e le soluzioni provvisorie sono scelte progettuali specifiche per questa bozza. Nessuna skill esterna è stata verificata come installata sul computer dell'utente.

Fonti consultate l'11 novembre 2026:
- OpenAI, Best practices: https://learn.chatgpt.com/docs/learn/best-practices
- OpenAI, Rethinking skills and prompts: https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra
- OpenAI, Build skills: https://learn.chatgpt.com/docs/build-skills
- Phaser, template ufficiale TypeScript e Vite: https://phaser.io/news/2024/01/phaser-vite-typescript-template

Il template Phaser è un riferimento per la combinazione tecnologica, non un vincolo alle versioni del 2024. Codex dovrà verificare le versioni compatibili al momento dell'implementazione.
