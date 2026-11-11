# Game design v0.1

## Intento e provenienza

L’Oikia è una casa quotidiana diventata una leggenda domestica. Il tono resta affettuoso, le battute brevi, i conflitti conversazioni. Nessun combattimento fisico e nessun omicidio aggiunto al nome storico del repository.

Fonte: `source/KJB_Murder_Mistery (1).docx`, letta in testo, tabelle e quattro immagini. `source/trascrizione.md` e `source/immagini.md` permettono la consultazione. Nei JSON `provenance` distingue citazione (`fonte`), espansione (`proposta`) e combinazione (`misto`). Gli ID non dipendono dai nomi visualizzati.

Stabiliti nella fonte: premessa, NPC e difficoltà, orario di Rebecca, tre selezionabili, abilità fotografica di Matteo, dialoghi a turni, oggetti quotidiani e quest descritte. Reliquie, cintura e finale rimangono [PROPOSTA] anche se necessari alla demo. Voce di Orfeo e Giovanni, topologia, numeri delle barre, deposito e regole dei piatti sono [PROPOSTA] di implementazione.

## Loop e demo

Esplora → leggi il prompt → interagisci → scegli una frase, un’offerta o un ricordo → ottieni una conseguenza verificabile → aggiorna il taccuino e la cintura.

La demo comprende tre stanze, due duelli facili e il blocco iniziale di Giulio. Quest obbligatorie: controllare il portone, capire Tommy, aiutare Ori, lavare tre piatti, ritirare la ricompensa. Nessuna quest accessoria impedisce di finire. Baldi e l’uscita verso il resto della casa indicano il confine della demo.

Tre protagonisti usano movimento e inventario identici. Matteo ha un album già disponibile e una risposta extra efficace con Tommy; tutti ottengono una Polaroid e il ricordo della cena dal tavolino. Non sono assegnate abilità esclusive definitive a Orfeo e Giovanni. JB rimane un NPC distinto.

## Regole provvisorie dei duelli

- Apertura: Pazienza 6, Fiducia 0; si azzerano i contatori del tentativo precedente, conservando quest, memorie e oggetti.
- Fiducia 3 abilita la collaborazione nei duelli di Tommy e Ori. Matteo può arrivare a 4: l’HUD visualizza il raggiungimento della soglia, lo stato è limitato a 6.
- Risposta seria a Tommy/Ori: +3 Fiducia. Meme: −2 Pazienza; assurda: −3. Le conseguenze effettive di ogni battuta sono nei JSON, senza una formula universale segreta.
- Il nodo dichiara `onExhausted`: se la Pazienza raggiunge 0, si passa alla sconfitta. Retry: barre 6/0 e +5 minuti di gioco. Nessun oggetto perso; si può anche interrompere e tornare.
- Offerta sbagliata: mostra una reazione, non consuma oggetti. Il Biscotto a Tommy è una dimostrazione: resta nell’inventario. L’unico scambio con consumo preparato è Polaroid → Batterie.
- Ricorda: usa memorie permanenti, conservate anche dopo lo scambio della foto. Se assenti, il dialogo spiega come ottenerle. Matteo ha una risposta extra, non una chiave esclusiva.
- Scappa: facile, uscita libera e +1 minuto. [PROPOSTA] medi, uscita con +2 minuti. Difficili: feedback d’ansia scritto, scelta di restare (−1 Pazienza) o interrompere (+3 minuti); il blocco assoluto non viene introdotto. Boss: interruzione libera, +3 minuti. Le varianti oltre Ori sono soltanto scritte.

## Piatti, oggetti e orologio

Piatti: 3 × (insapona, strofina, risciacqua), 9 azioni; 45 secondi attivi. Il tempo perso apre un retry libero. Pausa/Esc o perdita del focus fermano il timer; riprendere la pausa conserva lo stadio, lasciare il lavello o ricaricare ricomincia la prova. Il completamento valido aggiunge 5 minuti di gioco e rende disponibile la ricompensa di Ori. La ricompensa aggiunge altri 3 minuti e salva; non occorre spostarsi al lavello dopo l’accordo.

Inventario: cinque oggetti unici, niente stack. HorcRox in cintura separata. Il deposito senza limite pratico conserva le eccedenze; si può depositare e ritirare qualsiasi oggetto, mai distruggerlo. Le ricompense consultano `acquired`, perciò spostarle al deposito o scambiarle non permette duplicazioni. Scambi atomici liberano lo slot prima di consegnare il nuovo oggetto.

Fonti senza circoli: Biscotto dal barattolo o dal tutorial (un solo ID); Polaroid dal tavolino; Ventaglio dal cassetto libero in cucina. La Spugna arriva dopo i piatti. Per la demo nessuno dei tre oggetti accessori è obbligatorio.

Partenza 17:10. Un minuto ogni cinque secondi attivi di esplorazione, +2 per cambio stanza, costi espliciti nei dialoghi, attesa istantanea di 10 minuti dal taccuino. Il tempo non avanza automaticamente in menu, dialoghi, inventario, ricordi, impostazioni, piatti, pausa o scheda nascosta. Effetti narrativi possono aggiungere minuti alla conferma di una scelta. La soglia `>=18:00` attiva un flag idempotente anche con salti di tempo; il valore è limitato a 23:59. Nella demo viene annunciato il confine, senza far apparire Rebecca. In futuro la sua scena avrà priorità all’uscita della scena corrente, prima di un’altra conversazione; mai sopra un dialogo già aperto. Nessuna attesa reale obbligatoria.

## Topologia proposta

```mermaid
flowchart LR
  E[Ingresso / Giulio] --- L[Salotto / Tommy e Baldi]
  L --- K[Cucina / Ori]
  L -. futuro .-> P[Corridoio del piacere]
  P --- J[Stanza del piacere / JB]
  P --- S[Ripostiglio / Spirito]
  P --- B[Bagni 1–4 / Gobbi nel 3]
  B --- X[Segreto dietro il bagno 4]
  L -. futuro .-> A[Scale]
  A --- N[Corridoio notte]
  N --- C1[Camera 1]
  C1 -- tre HorcRox --> C2[Camera 2 / Piano KJB]
```

Questo grafo non è la pianta reale dell’Oikia. Tutti i 15 ambienti sono catalogati in `content/rooms/rooms.json`; solo tre hanno renderer e collisioni. Le scale e i bagni non hanno un minigioco obbligatorio inventato.

## Finale: solo progetto

[PROPOSTA] Gli amici organizzano la cena più lunga della storia; Rebecca non è complice. Gara di pulizie: sei zone, caos 0–100, concentrazione 0–100. La Spugna pulisce una zona; Ventaglio disperde il fumo. Mestolo dimezza il caos, Telecomando ferma Giulio cinque secondi, Tazza ripristina la concentrazione: un uso ciascuno, ripristinato a ogni tentativo. Sconfitta a caos 100/concentrazione 0, vittoria con sei zone pulite. Velocità, cooldown e input saranno bilanciati quando il minigioco esisterà. Il nodo `giulio.game` descrive gli esiti del futuro controller, non offre un pulsante «vinci» nel prodotto. Epilogo: esci e ti richiamano per cena.
