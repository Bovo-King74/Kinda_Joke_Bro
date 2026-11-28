# Verifica dell’interfaccia e uso delle skill

## Direzione

`design-taste-frontend`: percorso per app screen, direzione **True-black flat**, seed **260199485**. Nessun redraw. Il DOCX impone una vista di gioco 16:9: la composizione usa quindi mondo principale, HUD e pannelli contestuali, non la sidebar da dashboard del modello generico. La UI usa toni neutri scuri; le immagini della Oikia conservano il cotto, il legno, il blu e i colori originali del Libro.

Idea: **il portone della Oikia diventa la soglia fra la promessa «due minuti» e la casa da esplorare**. L’azione principale entra davvero nel gioco. La cintura riprende le tre prove della serratura, con stato derivato dal salvataggio; niente dati ornamentali.

Inventario visivo: portone a tre simboli, ficus Leati, cotto, tappeto blu, Foscarinda dorata, Pentola, Libro, divano rosso, personaggi forniti, bacheca e piantina. Nessuna immagine esterna o stock: non sono state cercate fotografie di un’altra casa. Provenienza nelle fonti e nella schermata Crediti.

`stageshow`: letti il workflow e `references/craft.md`; applicati gerarchia del soggetto, testi sulle interazioni significative, frame stabile, pausa coerente e feedback causale. Questo progetto è un gioco funzionante, non un’illustrazione di una falsa app: non è stato copiato un gold React o aggiunto il kit/lucide. Non è stato eseguito né rivendicato il gate video di una demo stageshow. Gli equivalenti pertinenti sono le prove browser di animazioni, azioni e pause reali.

## Look e correzioni

Prima revisione: menu desktop leggibile con un’unica scena dominante; su telefono composizione verticale, senza schiacciare i comandi. Problemi corretti: etichetta del Corridoio troppo larga per il fondo, Fosca con i piedi troppo in alto, screenshot catturati durante il fade di ingresso. Successivamente la camminata verso un NPC è stata fermata di lato per evitare sovrapposizioni nel dialogo.

Sono state aperte le immagini del menu a 1440/768/390, i pannelli dello zaino, le viste di gioco e il diario con testo grande a 1920/2560. Il canvas mantiene il 16:9, i pannelli scorrono indipendentemente, il focus è visibile. Sul telefono verticale i dettagli nel mondo sono piccoli: Esplora e Mappa offrono etichette DOM leggibili e l’orientamento orizzontale è consigliato.

Critica finale (autovalutazione, non giuria esterna):

| Aspetto | Voto / 10 | Evidenza e limite |
|---|---:|---|
| Identità visiva | 8 | Portone, ficus, tre HorcRox e illustrazioni del gruppo dominano la scena. |
| Gerarchia e leggibilità | 8 | Titoli brevi, testo ad alto contrasto, pannelli DOM; etichette nel canvas piccole su telefono verticale. |
| Uso dello spazio | 8 | Mondo grande su desktop, bande coerenti su ultrawide. Su telefono resta spazio sotto i controlli per mantenere il 16:9. |
| Feedback e movimento | 7 | Atlas animati, porte, suoni, cue ritmici e ricariche. Restano da rifinire alcuni contatti visivi con gli arredi dei concept. |
| Fedeltà dei materiali | 8 | Solo materiali del pacchetto/DOCX; tre NPC restano sagome provvisorie dichiarate. |

L’inspector del menu ha dato **0 FAIL** a 1440, 768 e 390. Due WARN motivati: «palette-cream» rileva il testo avorio su fondo scuro, non un fondo crema; «colour-sprawl» rileva la pixel art originale, che va mantenuta a colori per fedeltà alla fonte. Il lint non rileva pattern vietati; segnala soltanto il nome tecnico `unlock` del mixer come se fosse copy commerciale.

Non esistono scroll scene o clip esterne. Nessun asset del gruppo viene presentato come fotografia di una stanza diversa. I testi campione da personalizzare sono marcati [PROPOSTA] nei JSON e nelle decisioni.

## Revisione del 22 novembre 2026

La direzione precedente è conservata come storico. L'evoluzione corrente usa cornici ottone/legno, materiali caldi, nuove miniature della mappa e scena originale del menu prodotte con imagegen. Gli arredi non vengono più ripetuti per riempire gli enormi rettangoli di collisione precedenti: ogni impronta ha un oggetto alla scala dei personaggi e nuovi gruppi lasciano passaggi secondari e la corsia inferiore. I simboli piccoli dei punti sono icone esplicite, non mobili in miniatura.

Sono stati riesaminati i render reali, compreso il Salotto, correggendo l'eccessiva ripetizione. Il nuovo inspector app segnala un FAIL sulle ombre/cornici dei pulsanti e due WARN sulla palette calda, mantenuti intenzionalmente per il brief pixel art. Il precedente esito 0 FAIL si riferisce alla versione precedente, non a questa. Le schermate aggiornate, la demo e i limiti della resa sono nel [rapporto evoluzione](../qa/EVOLUTION.md). Nessun voto numerico precedente certifica la nuova versione.
