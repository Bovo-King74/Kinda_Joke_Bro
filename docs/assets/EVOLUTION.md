# Asset modulari Oikia · [PROPOSTA]

Le fonti originali DOCX/ZIP restano intatte. I 14 fondali del DOCX sono conservati, ma la scena giocabile usa ora terreno modulare, pareti, atlante di arredi e livelli separati. Il concept allegato orienta materiali e atmosfera; non è usato come mappa di collisione.

## Produzione

Tre produzioni con lo strumento integrato **image_gen**, senza CLI/API:

- `docs/assets/world/source-atlas.png`: arredi separati in griglia 4×4, estratti in `public/assets/world/props.png` e JSON Phaser. Richiesta: pixel art obliqua 60° sul pavimento, cotto/legno/ottone, libreria, divano, tavolo, letto, ficus, finestra, porta, tappeto, banco, fornello, lavabo, doccia, cassa, lampada, ventola, scale. Trasparenza richiesta; bordi ripuliti deterministicamente durante l’estrazione.
- `docs/assets/sources/map-miniatures.png`: miniature in griglia 4×4 di ingresso, scale, salotto, cucina, corridoio, club, quattro bagni, magazzino, corridoio notte, due camere; nessuna persona o scritta. Prompt: «original Italian KJB Oikia pixel-art adventure; orthographic oblique overhead 60 degrees above floor; warm terracotta, dark wood, cream walls, gold light; each cutaway room centered in its own cell». Output con fondo bruno: usato come miniature opache, **non dichiarato trasparente**. Ritagli 192×128 in `public/assets/map/`, mostrati solo dopo scoperta; manifest `atlas.json`.
- `public/assets/world/menu-oikia.png`: nuova scena del menu, «wide 16:9 original 32-bit pixel-art Italian parish club house, terracotta floor, cream plaster, dark beams, ficus in blue ceramic pot, arched door with three brass sockets, red sofa, blue kitchen, bean pot, stairs; no characters, HUD, words or logo». Sprite del protagonista e illuminazione sono strati separati animati.

`build-world.py` usa ImageMagick per estrazione e atlante 384×384, celle 96×96. Origine arredi al piede, scala runtime 45–112 px a seconda della funzione. Gli sprite originali restano 48×48 con ancora [24,42]. `build-terrain.py` produce otto moduli raster 32×28 raccordabili e il relativo atlante: il pavimento non è un’illustrazione ingrandita.

## Strati e geometria

- Terrain: TileSprite raster raccordabile, profondità negativa; bordi e decorazioni a pavimento separati.
- Pareti/strutture: intonaco, travi e battiscopa deterministici.
- Arredi: atlante RGBA, impronta di collisione e tipo separati in `content/rooms.json` (`obstacles` e `furnitureKinds`); `legacyObstacles` conserva soltanto la geometria usata per migrare i salvataggi; trasparenza quando coprono il personaggio.
- Animazioni: finestre, piante, fornelli e ventole; atmosfera limitata alla camera, fermata in pausa e ridotta dalle preferenze.
- Personaggi: ordinamento dai piedi; quota del pianerottolo in `content/elevation.json`, separata dalle coordinate di navigazione/salvataggio. Non sono introdotti piani non documentati o sovrappassi.
- Luci/ombre/particelle: oggetti distinti dal terreno e dalle collisioni; sei particelle temporanee per una raccolta riuscita.

Aree maggiori 1920×720 (3×2 viewport 640×360), stanze minori 960×540. Tutte le uscite e tutti i punti vengono verificati da `content:validate` con la navigazione reale. Gli arredi aggiunti lasciano un’ampia corsia bassa e nicchie laterali; identità delle stanze dai materiali e dagli oggetti.

## Limiti artistici dichiarati

È un sistema modulare giocabile, non una riproduzione pittorica identica al concept. Restano sagome provvisorie di Baldi, Rebecca e Goat. Ogni impronta ha un solo mobile, senza riempire i vecchi ingombri con file di copie. La disposizione usa moduli ripetuti; mancano varianti artigianali per ogni singolo mobile, animazioni disegnate a frame di ciascun rubinetto/tenda e ritratti espressivi completi. L’angolo è una convenzione grafica obliqua, non una camera 3D sulla simulazione Phaser.
