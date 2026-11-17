# Narrativa, soluzioni e copertura

## Fonte unica e stato

I 13 file JSON in `content/dialogues/it/` sono l’unica fonte editabile dei dialoghi. Gli export TXT e `COVERAGE.md` sono generati. `integrated` significa che il testo è utilizzato dalla demo; gli stati con dialoghi futuri rimangono `false`. La selezione legge le voci dei protagonisti e il risveglio comune include la loro battuta; le osservazioni successive sono scritte ma non integrate.

188 nodi coprono prologo, tre protagonisti, otto NPC, ambiente, rivelazione ed epilogo. I nodi hanno condizioni, scelte, effetti, destinazioni, ingressi e transizioni di sconfitta. Il validatore verifica il grafo statico senza promettere di dimostrare ogni combinazione logica. I test seguono i percorsi critici, incluso il finale come esecuzione dei dati **senza** renderer: ciò non equivale a un finale giocabile.

La [matrice completa](../COVERAGE.md) associa personaggio, stato, nodo, TXT e integrazione. I raccordi senza tag sono comunque esportati. Il deposito pieno è trasversale a ogni ricompensa (`environment.inventory_full` e messaggio UI); gli indizi e le memorie non occupano slot. Gli stati non pertinenti hanno una ragione nei `notApplicable` dei singoli copioni.

## Cronologia e prerequisiti

```mermaid
flowchart TD
  Start[Scelta e risveglio] --> Door[Portone bloccato]
  Door --> Tommy[Tutorial Tommy]
  Tommy --> Ori[Accordo con Ori]
  Ori --> Dishes[Tre piatti]
  Dishes --> Ladle[Mestolo e Spugna / fine demo]
  Photo[Polaroid libera sul tavolino] --> Spirit[Scambio con lo Spirito]
  Ladle --> Spirit
  Spirit --> Battery[Batterie quasi scariche]
  Battery --> JB[Duello con JB]
  JB --> Remote[Telecomando Supremo]
  Wait[Esplora o aspetta senza tempo reale obbligatorio] --> Rebecca[Rebecca dopo le 18]
  Rebecca --> Gobbi[Tre bugie di Gobbi]
  Gobbi --> Baldi[Tre domande di Baldi]
  Baldi --> Cup[Tazza Eterna]
  Ladle --> All[Tre HorcRox]
  Remote --> All
  Cup --> All
  All --> Plan[Camera 1 → 2 / Piano KJB]
  Fan[Ventaglio libero nel cassetto] --> Boss[Gara di pulizie di Giulio]
  Plan --> Boss
  Boss --> Out[Esci]
  Out --> Dinner[Ti richiamano per cena]
```

L’ordine degli atti 2 e 3 è consigliato, non reso artificiosamente esclusivo. L’evento Rebecca dipende dal tempo, non dalle batterie. Il grafo dei dati è in `content/quests/quests.json`; `requires` e `complete` descrivono le condizioni di ogni quest, mentre i flag sono aggiornati dai dialoghi/controller. Non esiste un secondo contatore di quest da sincronizzare.

## Voci e relazioni

Tommy mastica, interrompe i pensieri e apprezza chi aspetta. Ori taglia le digressioni con gentilezza pratica. Spirito promette molto e consegna due pile: satira del personaggio della bozza, senza fare promesse al giocatore tramite l’interfaccia. JB difende il silenzio; Gobbi nega fatti, mentre le scelte del giocatore esplicitano l’interpretazione; Baldi fa domande precise con reazioni secche. Rebecca entra con energia e offre un indizio affidabile. Giulio è l’amico che fatica a salutare.

Tommy mangia ciò che prepara Ori; lei lo sgrida per gli avanzi. Spirito e JB si scambiano pessimi consigli sulle serate lunghe. Baldi e Gobbi non si fidano l’uno dell’altro. Rebecca distrae tutti ed è estranea al Piano KJB. Giulio presidia l’uscita e sa tutto. Le battute nuove, le personalità di Orfeo e Giovanni e gli sviluppi del piano rimangono [PROPOSTA].

## Soluzione autoriale di Gobbi e Baldi

L’indizio è accessibile da Rebecca, senza oggetti: «Mente sempre: prendi il contrario delle sue tre frasi». Il ricordo rimane nel taccuino. Uno specchio nel bagno 2 offre un richiamo facoltativo, non necessario.

| Bugia di Gobbi | Interpretazione esplicita | Domanda di Baldi | Risposta |
| --- | --- | --- | --- |
| «Baldi non vuole mai che aspetti il suo via.» | Aspettare il via | Quando rispondere, dopo il suo «Via» già scritto | «Ho aspettato il via: rispondo adesso.» |
| «Se distribuisci sei biscotti in parti uguali a tre persone, nessuno ne riceve due.» | Due a persona | Sei biscotti / tre persone | Due |
| «Dopo aver portato via due tazze da tre, sul tavolo non ne rimane una.» | Sul tavolo rimane una tazza | Tre tazze, due portate via: quante sul tavolo? | Una |

Non serve rispondere prima che il testo venga completato: la prima domanda è un trabocchetto scritto, senza trappola temporale. Le altre alternative dichiarano chiaramente ciò che si sta rispondendo. Un errore permette di rileggere e ripartire; Pazienza 0 dà un retry completo. Non vengono consumati indizi o oggetti.

Dopo la soluzione, il nodo opzionale `gobbi.truth` può dire «Questo è un bagno» e mostrare «ERRORE». È solo un copione futuro, fuori dall’enigma obbligatorio; nessuna risposta giusta viene resa falsa retroattivamente.

## Assenza di blocchi e confini

- Tutti possono prendere la Polaroid e usare Ricorda; l’album di Matteo facilita solo il tutorial.
- Il Biscotto non è un prerequisito per Tommy; basta aspettare. Il Ventaglio non dipende dal boss.
- Le batterie sono quasi scariche ma sufficienti, senza nuova quest di ricarica.
- La foto consumata nello scambio non cancella la memoria; `acquired` impedisce di ristamparla per ottenere altre batterie.
- Gli oggetti chiave non vengono distrutti. Il deposito protegge le eccedenze; lo scambio è atomico.
- Riparlare con Ori dopo la demo seleziona un nodo di visita ripetuta; nessun secondo Mestolo.
- Le risposte di sconfitta e le interruzioni mantengono oggetti e progresso. Non si rimane con input disattivato.
- Rebecca non compare sopra una conversazione. Nella demo si verifica solo la soglia e si annuncia che la scena è futura.
- Tre HorcRox aprono il passaggio proposto; le stanze del Piano e il boss sono ancora dati e copioni.

Restano da confermare l’identità di JB rispetto a Giovanni, le voci dei protagonisti, i nomi delle reliquie, il finale e l’effettiva disposizione della casa. Nessun legame viene dedotto dalle fotografie tramite riconoscimento facciale.
