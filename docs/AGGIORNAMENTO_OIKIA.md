# Oikia · guida all’aggiornamento

## Interventi e collaudo

1. **Personaggi.** Verificati percorsi, trasparenza, dimensioni e riferimenti ai fotogrammi. Baldi e Rebecca hanno quattro direzioni di riposo e camminata. Il caricatore registra chiave e percorso di un file mancante. Per i personaggi crea una sagoma di riserva. Prova aggiuntiva in Chrome con l’atlante di Orfy bloccato intenzionalmente.
2. **Grafica degli oggetti.** Mondo e inventario condividono celle trasparenti di 48 × 48 pixel, con descrizioni nello zaino. Le illustrazioni degli HorcRox e i mobili conservano le risorse precedenti.
3. **Contenitori.** Prima si ispeziona il mobile, poi si raccoglie. Lo stato aperto e la raccolta vengono salvati separatamente. La partita end-to-end raccoglie mortadella, Nutella, formaggio, pesce e ketchup per preparare il panino.
4. **Ambienti.** Nel quarto bagno il vapore si apre al passaggio e la scia si richiude in circa 2,6 secondi. Il magazzino è buio, con uscita selezionabile in Esplora. Nel terzo bagno resta la foschia. Salotto e scale hanno particelle di polvere. La maschera del vapore usa un quinto della risoluzione per asse ed è aggiornata al massimo ogni 80 ms.
5. **Zaino.** Sedici strumenti aggiuntivi viaggiano nella tasca degli oggetti chiave. Scegli un oggetto e premi **U** o **Usa**. Per combinare olio e lanterna, usa l’olio mentre hai la lanterna. Per i sali serve la borraccia. Per consegnare la medaglia, raggiungi Fosca. Le ricette continuano a usare il banco della cucina.
6. **Sotterranei.** In Esplora nel magazzino scegli **Scendi nei sotterranei**. Usa le frecce o WASD. La piantina mostra le pareti, la bussola suggerisce una direzione e il gesso segna il percorso. Una grata toglie Aura. La sala delle registrazioni assegna quattro monete una sola volta. Un test calcola un percorso fino all’uscita da ogni casella percorribile.
7. **Movimento.** Velocità base di 118 unità al secondo (+18%). Lo spostamento del protagonista verifica i muri a intervalli di massimo tre unità. Il ritmo della camminata segue la velocità. Verificati bordo, movimento in coppia, pausa e posizione salvata.
8. **Punti Aura.** Le cinque gemme rappresentano 100 punti complessivi, con riempimento parziale. Esposizione, piastrelle bagnate, buio prolungato, grata, sigillo maledetto, pipistrello al buio e risposte sbagliate possono infliggere danni. Dopo un colpo ci sono 1,8 secondi di protezione. Rimedi, borraccia e riposo da Leati recuperano punti. A zero si può riprovare dall’ingresso con i progressi conservati.
9. **Crediti.** Dopo il finale scegli **Resta fuori · Crediti**. Le sette fotografie scorrono sul tempo del mix di 3′21″. Puoi mettere in pausa, saltare i titoli e tornare al menu. I crediti attribuiscono il gioco a Samuele Gobbi e i contributi del gruppo in forma collettiva.
10. **Registratore.** Il brano WhatsApp da 1′03″ parte nella sala alla fine del labirinto. Il trasporto musicale sospende la musica della casa, rispetta volume e muto e sfuma ai due estremi del brano. Se la riproduzione automatica viene bloccata, il pulsante la avvia con un gesto.

**Verifica per blocco.** Dopo ciascun blocco è stata avviata una partita in Chrome con Orfy, verificando ingresso, movimento, apertura dello zaino ed errori in console. Il collaudo completo comprende anche la storia fino al finale, le prove di dominio, la compatibilità dei salvataggi e l’avvio e la riapertura dell’app macOS installata con un profilo temporaneo.

## Personaggi presenti nel mondo

| NPC | Sprite |
|---|---|
| Baldi | Corretto · 12 fotogrammi |
| Rebecca | Corretto · 12 fotogrammi |
| Goat | OK |
| Fosca | OK |
| Ori | OK |
| Tommaso | OK |
| JB | OK |
| Creams | OK |
| Pera | OK |
| Spirito | OK · apparizione sul televisore |
| Leati | OK · ficus animato, fermo nel vaso |

## Oggetti normali e strumenti

| Oggetto | Dove si trova | A cosa serve |
|---|---|---|
| Pane | Salotto, Cucina | Con Nutella e mortadella forma la Base al banco della Cucina. |
| Nutella | Camera 1 · il cassetto di Creams, Camera 2 · l’armadio | Crema per la Base del panino di Ori. |
| Mortadella | Cucina · il frigorifero | Ripieno della Base, con pane e Nutella. |
| Formaggio | Camera 1 · il comodino | Forma la Cima insieme a pesce e ketchup. |
| Pesce | Magazzino · il congelatore | Ingrediente della Cima del panino. |
| Ketchup | Salotto, Cucina · la dispensa | Completa la Cima con formaggio e pesce. |
| Base del panino | Banco della cucina | Uniscila alla Cima al banco di Ori. |
| Cima del panino | Banco della cucina | Uniscila alla Base al banco di Ori. |
| Panino impossibile | Banco della cucina | Portalo a Ori per la prova di ballo. |
| Pasta · 0,5 kg | Salotto | Offrila a Tommaso oppure a Pera. |
| Biscotto | Salotto | Spuntino da offrire a Pera. |
| Panno | Bagno 1 · Lo Specchio | Rende più sottile il velo della doccia. |
| Svelto | Cucina · il mobile del lavello | Deterge il pavimento scivoloso della doccia. |
| Spugna | Equipaggiamento della gara finale | Rimuove lo sporco nel round di pulizia. |
| Ventaglio | Equipaggiamento della gara finale | Disperde il fumo nel round di pulizia. |
| Coca-Cola | Salotto | Mef può berla per migliorare la precisione. |
| Torcia | Ingresso, Scale · il comodino | Illumina ciò che circonda il personaggio. |
| Programma | Salotto, Corridoio notte | Consegnalo a Rebecca. |
| Polaroid | Salotto | Scatta una foto ricordo nella stanza. |
| Maschera | Tutorial di JB | Protegge da una perdita di Aura. |
| Cavo AUX | Pera in Camera 2 | Collegalo in Camera 2 per ascoltare l’indizio di Pera. |
| Pass del silenzio | Ricompensa del quiz | Pass da mostrare a Rebecca durante la pattuglia. |
| Pass amico | Rebecca, consegna del programma | Ricorda il favore di Rebecca e recupera Aura una volta. |
| Pianta dei sotterranei | Corridoio notte · il carrello della biancheria | Mostra tutte le pareti e l’uscita del labirinto. |
| Gesso da sarta | Corridoio notte · il carrello | Segna le caselle visitate nel labirinto. |
| Bussola tascabile | Scale · la mensola del pianerottolo | Indica il prossimo passo sul percorso più breve. |
| Olio per lampade | Magazzino · lo scaffale | Combinato con la lanterna ne amplia il raggio. |
| Lanterna di servizio | Scale · il ripostiglio delle pulizie | Illumina deposito e sotterranei. |
| Lente da lettura | Stanza del Piacere · la custodia del leggìo | Evidenzia le trappole vicine nel labirinto. |
| Guanti da lavoro | Magazzino · nelle scatole | Assorbono una scarica dalla grata del labirinto. |
| Stivali di gomma | Bagno 4 · La Doccia infinita · sotto la panca | Proteggono dalle piastrelle bagnate. |
| Ciondolo fosforescente | Camera 1 · la custodia alla scrivania | Evita la perdita di Aura al buio. |
| Infuso alla menta | Cucina · la dispensa | Recupera 25 Punti Aura. |
| Balsamo di Leati | Ingresso · il cassetto dei rimedi | Recupera 40 Punti Aura. |
| Sali minerali | Camera 2 · la sacca da allenamento | Versati nella borraccia creano una bevanda da 60 Punti Aura. |
| Borraccia di Pera | Camera 2 · la sacca da allenamento | Una sorsata per visita recupera 5 Punti Aura; si combina con i sali. |
| Chiave della nicchia | Bagno 2 · Il Retroletto · la nicchia | Apre il cofanetto di servizio nel magazzino. |
| Medaglia della casa | Salotto · la credenza | Consegnala a Fosca per un indizio sul sotterraneo e una moneta. |
| Fusibile di ricambio | Cucina · il cassetto degli attrezzi | Ripristina la lampada di emergenza nel magazzino. |

## Scelte di adattamento

Lo sgabuzzino corrisponde al magazzino esistente. Il labirinto è una sezione facoltativa collegata a quella stanza. La torcia base ha autonomia illimitata. I salvataggi conservano la scala interna della salute precedente. L’Aura del duello di JB mantiene il suo punteggio dedicato. Le nuove regole di esplorazione costituiscono una [PROPOSTA].

## File modificati o creati

- `content/descriptions.json`
- `content/equipment.json`
- `content/rooms.json`
- `docs/COVERAGE.md`
- `public/assets/characters/baldi/animations.json`
- `public/assets/characters/baldi/atlas.png`
- `public/assets/characters/rebecca/animations.json`
- `public/assets/characters/rebecca/atlas.png`
- `public/assets/credits/foto-1.webp`
- `public/assets/credits/foto-2.webp`
- `public/assets/credits/foto-3.webp`
- `public/assets/credits/foto-4.webp`
- `public/assets/credits/foto-5.webp`
- `public/assets/credits/foto-6.webp`
- `public/assets/credits/foto-7.webp`
- `public/assets/credits/mix.ogg`
- `public/assets/credits/nastro.ogg`
- `public/assets/icons/aura.png`
- `public/assets/world/objects.png`
- `src/domain/content.ts`
- `src/domain/engine.ts`
- `src/domain/equipment.ts`
- `src/domain/maze.ts`
- `src/domain/vitality.ts`
- `src/domain/world.ts`
- `src/game/HouseScene.ts`
- `src/game/RoomVeil.ts`
- `src/game/objectArt.ts`
- `src/ui/App.ts`
- `src/ui/screens/film.ts`
- `src/ui/screens/inventory.ts`
- `src/ui/screens/maze.ts`
- `src/ui/styles.css`
- `tests/e2e/full-game.spec.ts`
- `tests/e2e/tunnels.spec.ts`
- `tests/unit/discovery.test.ts`
- `tests/unit/domain.test.ts`
- `tests/unit/tunnels.test.ts`
