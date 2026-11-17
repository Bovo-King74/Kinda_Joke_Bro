# Direzione artistica e audio

## Sistema della demo

Una casa calda in una cornice verde scura. Il mestolo è il segno del gioco: logo, favicon, oggetto di quest e ricompensa condividono la silhouette. Il contrasto tra il titolo morbido e gli oggetti pixel segue la piccola epica domestica del brief. Il sottotitolo «L’ultima mezz’ora» è una proposta, non il nome sostitutivo del repository.

Colori principali: verde `#192e2a`, carta `#f1e7cb`, miele `#edb369`, legno, salvia e terracotta negli ambienti. Le finestre di dialogo usano testo scuro su carta, mai testo pixel minuscolo. Dopo il controllo browser nessun testo UI del menu scende sotto 11 px. Per la lettura narrativa: 19 px desktop, 17 px su telefono, impostazione testo grande fino a 23 px. Focus visibile, contrasto elevato e riduzione movimento disponibili.

Canvas 640 × 384, riferimento 32 px. Sfondo raster originale composto con segni di 2 px; personaggi 16 × 24, scala 2, due frame. Piedi come punto di ancoraggio; mobili, piante, foto, biscotto, cucina e portone hanno forme distinguibili. L’ordinamento per Y dei personaggi gestisce la sovrapposizione fra attori; gli arredi sono parte dello sfondo e non hanno ancora livelli separati per un’occlusione completa.

`src/game/art.ts` genera soltanto texture effettivamente usate. `src/ui/icons.ts` contiene silhouette pixel vettoriali originali per oggetti e reliquie. `public/assets/ladle.svg` è la favicon. Per sostituire uno sprite: PNG RGBA, nearest-neighbor, piede al centro in basso, stessa risoluzione o mapping esplicito in `HouseScene`. Per stanze più ricche: separare pavimento e mobili davanti/dietro anziché aggiungere PNG inutilizzati.

Movimento: 128 px/s, diagonale normalizzata; passi a due frame, idle brevi dei PNG generati, deriva del fumo di Giulio, transizione stanza di 250 ms, feedback dei pulsanti, piccolo rimbalzo della reliquia nella ricompensa. La riduzione movimento ferma queste animazioni e completa subito il testo. Il testo normale può essere completato con Spazio o «Mostra tutto». Nessuna animazione blocca l’input.

## Catalogo e provenienza

| Risorsa | Origine | Uso / diritti |
| --- | --- | --- |
| Texture di casa, sprite e ritratti pixel | Codice originale di questo progetto, `art.ts` | Usate nella demo, nessun asset di terzi copiato |
| Icone di oggetti e favicon | Disegni originali del progetto | Usate da HUD, inventario, ricompensa e browser |
| Motivo audio e suoni UI | Sintesi originale in `audio.ts` | Otto note di accompagnamento, click e fanfara; nessuna registrazione esterna |
| Font Georgia e Trebuchet MS | Famiglie di sistema con fallback locali | Nessun file font distribuito o scaricato dal gioco |
| Quattro immagini del DOCX | Fornite dall’utente nel documento | Conservate **solo come fonte**; nessuna licenza esterna attribuita o uso negli sprite |
| «Everybody w il duce» e sue variazioni boss/panico/remix | Riferimento testuale della bozza, file assente | Non recuperata, non riprodotta, diritti non verificati; sostituzione futura se fornita e utilizzabile |
| Screenshot `docs/qa/` | Catturati dal gioco locale in Chrome | Evidenza QA, non fotografie dell’Oikia reale |

Non è stabilita una licenza generale del repository: questa tabella documenta la provenienza, non attribuisce licenze non concesse. Nessun asset esterno richiede una connessione per l’avvio. Non sono stati usati imagegen, librerie di sprite commerciali o materiale Nintendo/Undertale.

## Audio e sostituzioni pendenti

Web Audio si sblocca dopo un gesto dell’utente. Musica ed effetti hanno volumi separati; mute e volumi persistono sul dispositivo. La musica parte solo durante la partita, si sospende quando la scheda viene nascosta e si ferma al menu. Il mute resta disponibile nella barra superiore. Le preferenze persistono anche se non si salva la partita.

Per una futura traccia autorizzata: aggiungere il file a `public/assets/audio/`, collegarlo al controller audio, aggiornare origine/licenza e mantenere la stessa impostazione di volume. Le variazioni boss/panico/remix sono soltanto una richiesta di progetto; non esistono file fittizi o riferimenti mancanti nell’avvio corrente.

Da migliorare: sprite più caratterizzati e quattro direzioni, faccine del fumo effettivamente disegnate (oggi descritte nel dialogo), occlusione dei mobili e passaggi più scenografici. Le immagini del DOCX sono riferimenti per una futura personalizzazione, senza promettere somiglianza con gli sprite provvisori.
