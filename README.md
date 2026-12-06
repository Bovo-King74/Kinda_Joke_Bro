# KJB Escape Room — Due minuti e poi esci

Gioco creato da **Samuele Gobbi (Bovo-King74)**. I diritti sulle parti originali e le attribuzioni sono descritti in [LICENSE](LICENSE) e nei Crediti del gioco.

Un’avventura browser italiana nella Oikia: quattro protagonisti, 14 stanze esplorabili, tre HorcRox indipendenti e il finale della Gara di Pulizie contro Fosca. TypeScript, Vite e Phaser 3.90, senza backend.

La versione attuale è giocabile dall’arrivo all’uscita, con la scelta di rientrare per la cena. La fonte primaria è [KJB Oikia — Documento illustrato](<docs/source/KJB_Oikia_Documento_Illustrato.docx>). Il vecchio README resta nell’[archivio](docs/archive/README-v0.1.md). Le estensioni narrative restano **[PROPOSTA]**; JB, Nanni e Samuele sono distinti.

![Nuova Oikia modulare](docs/qa/expansion/ingresso.png)

## Avvio

Su Mac, apri **Finder → Applicazioni → KJB Escape Room** con un doppio clic. Il gioco funziona offline. Per ricreare l’app dai sorgenti, vedi [Applicazione desktop](#applicazione-desktop).

Per avviare la versione browser in sviluppo servono Node **22.12+** (verificato con Node 24), npm e un browser moderno.

```sh
npm ci
npm run dev
```

Apri **http://127.0.0.1:5173**. Il doppio clic su `index.html` non avvia TypeScript. Non servono account, chiavi API o connessioni esterne durante il gioco.

```sh
npm run build
npm run preview
```

La build statica è in `build/web/`. Commit e sorgenti sono sul repository GitHub; il gioco non viene automaticamente pubblicato su un hosting.

## Come giocare

| Comando | Azione |
|---|---|
| WASD / frecce | Cammina |
| E / Spazio | Interagisci con il punto vicino |
| Clic nella stanza | Raggiungi un punto; clic su persona/oggetto per interagire |
| Esplora | Elenco accessibile degli oggetti e delle uscite; camminata automatica con collisioni |
| I | Zaino, oggetti chiave e depositi |
| R / J | Diario, indizi, segreti; album completo per Mef |
| M | Mappa e percorso attraverso le porte |
| Maiusc, con Orfy | Scatto di 3 secondi, ricarica 8 |
| Esc | Chiudi il pannello / pausa |
| Tab / Invio; 1–4 | Naviga e conferma le scelte visibili |

Il mondo mantiene il rapporto **16:9**, viewport logica **640 × 360**. Tutti gli ambienti scorrono mantenendo la scala del protagonista: aree maggiori 1632×612, stanze minori 816×459. Sotto 800 px compaiono comandi touch; su telefono è più comodo l’orientamento orizzontale.

Le schermate fermano l’orologio della storia. Le prove hanno pausa e varianti assistite senza rapidità obbligatoria. Testo grande, contrasto, movimento ridotto, mute, volumi separati e calibrazione ritmica sono nelle Impostazioni. Gli effetti visivi dei malus sono attivabili separatamente e disattivati inizialmente.

## Cosa comprende

- Mef, Nanni, Sbanghe e Orfy selezionabili fin dall’inizio.
- Foscarinda mobile fra i bagni, ricerca e retro da decifrare.
- Tommaso, Goat, duello di Aura in due round con JB e acrostico del Libro.
- Sei ingredienti, Base e Cima, panino di Ori, ballo di 30 secondi con 12 cue audio o sequenza assistita.
- Cinque slot, cintura separata, tre cassetti in Cucina e tre slot dello Spirito; combinazioni atomiche e niente scarti obbligatori.
- Quiz di Baldi, favori di Creams, incoraggiamenti di Pera, Rebecca, scatole, piatti facoltativi, aiuti di Leati e 12 segreti.
- Orologio da lunedì 16:00, attesa esplicita, doccia di JB, visite serali e cena; oltre domenica la partita continua.
- Finale: tributi, schivate, memoria/slalom/battute, pulizie con i tre poteri degli HorcRox; retry dal round e riepilogo finale.
- Atlanti e durate JSON del pacchetto; 14 illustrazioni del DOCX conservate come fonti; 10 brani, 18 effetti, 10 stacchi NPC e 24 clip di Leati, in OGG con alternativa WAV.
- Un autosave e tre slot manuali, import/export JSON e copie di recupero.

## Salvataggi

Restano nel browser e nel profilo/dispositivo usati. Autosave dopo azioni concluse e porte, prima del finale e ogni 15 secondi di esplorazione; nessun tempo trascorre a gioco chiuso. Pausa → Salva o carica offre slot manuali ed esportazione.

Il pulsante Importa accetta sia una partita sia il bundle esportato delle copie di recupero, permettendo di scegliere la copia. Le versioni, la struttura e le coordinate libere sono validate prima del caricamento. Un autosave incompatibile resta intatto; una nuova run o la sostituzione esplicita di uno slot conserva una copia sotto `kjb-oikia-v1-recovery-*`. I vecchi salvataggi della demo non sono migrati e non vengono eliminati: il Mestolo precedente non viene convertito nella nuova Pentola. Esporta copie importanti prima di cancellare i dati del browser.

## Verifiche

```sh
npm run content:export
npm run check
npm run test:e2e
```

`check` comprende contenuti, export aggiornati, test unitari e build TypeScript/Vite. I test di dominio coprono i **24 percorsi** (sei ordini dei tre HorcRox × quattro protagonisti), transazioni, orari, salvataggi e rete delle porte.

Il 28 novembre 2026 la suite Playwright completa ha superato **34/34 test**. I test coprono una partita continua dall’inizio al finale, salvataggio e ricaricamento, prove a tempo, fallimento del duello, tastiera/collisioni, mute e cinque larghezze. Usano Chrome installato su macOS oppure Chromium di Playwright; per altri sistemi:

```sh
npx playwright install chromium
npm run test:e2e
```

Per un browser in un percorso personalizzato, imposta `PLAYWRIGHT_CHROMIUM_EXECUTABLE`.

[Rapporto QA aggiornato e limiti](docs/qa/EVOLUTION.md) · [Soluzione completa](docs/design/SOLUZIONE.md) · [Assunzioni rispetto al DOCX](docs/planning/DECISIONS.md).

## Orientarsi nel progetto

| Se cerchi… | Apri… |
|---|---|
| Avvio, comandi, salvataggi | Questo README |
| Regole originali, storia, orari e illustrazioni | [DOCX e fonti](docs/source/) · [testo integrale](docs/source/oikia-integrale.txt) |
| Analisi del codice e difetti corretti | [Revisione del 19 novembre](docs/reviews/2026-11-19.md) |
| Valutazione della giocabilità ispirata a Zelda | [Criteri e limiti del playtest](docs/design/PLAYABILITY.md) |
| Trama e adattamenti dichiarati | [Decisioni](docs/planning/DECISIONS.md) |
| Soluzioni degli enigmi e finale | [Soluzione completa, con spoiler](docs/design/SOLUZIONE.md) |
| Test eseguiti e prove | [QA](docs/QA.md), [rapporti JSON](docs/qa/reports/), [screenshot](docs/qa/screenshots/) |
| Dialoghi e quiz modificabili | [Dialoghi](content/dialogues/it/story.json), [sfide](content/challenges.json) |
| Nuovi easter egg e suggerimenti contestuali | [Easter egg](content/easter-eggs.json), [prossimi passi](content/objectives.json) |
| Mappe, collisioni e porte | [Dati delle stanze](content/rooms.json), [navigazione](src/domain/navigation.ts) |
| Inventario, orologio, premi, finale | [Regole del dominio](src/domain/engine.ts) |
| Formato di salvataggio e importazione | [Validazione](src/domain/validation.ts), [persistenza](src/domain/save.ts) |
| Sprite, camera, animazioni e input nel mondo | [Scena Phaser](src/game/HouseScene.ts) |
| Menu, dialoghi, zaino, diario e opzioni | [Schermate DOM](src/ui/screens/) |
| Ballo, schivate, memoria e pulizia | [Minigiochi](src/ui/challenges/) |
| Riproduzione, loop, volumi e fallback audio | [Mixer](src/audio/Mixer.ts) |
| Colori, impaginazione e responsive | [Stili](src/ui/styles.css) |
| Nuova illustrazione del vaso e prompt usato | [Asset generati](docs/assets/GENERATED.md) |
| Architettura e istruzioni per modificare contenuti | [Architettura](docs/technical/ARCHITECTURE.md) · [Guida contenuti](docs/technical/CONTENT_GUIDE.md) |

## Struttura delle cartelle

```text
content/                    JSON editabili: storia, stanze, regole, easter egg
src/
  domain/                   Logica pura, validazione, percorsi e obiettivi
  game/                     Scena Phaser, mondo e animazioni
  audio/                    Mixer Web Audio
  ui/
    App.ts                  Avvio, stato condiviso e coordinamento
    screens/                Dialoghi, zaino, diario, mappa, salvataggi, opzioni
    challenges/             Una prova per modulo e ciclo comune pausa/cleanup
    shared/                 Tipi UI ed escape HTML
    styles.css              Stili e adattamenti dello schermo
public/assets/
  characters/               Atlanti e JSON originali dei personaggi
  rooms/                    Fondali estratti dal DOCX e piantina
  horcrox/                  Icone delle tre reliquie
  audio/                    music/, sfx/, npc/, voice/leati/, manifest e cue ritmici
  easter-eggs/               Illustrazioni nuove, separate dagli originali
scripts/
  content/                  Validazione ed esportazione copioni/matrice
  assets/                   Importazione riproducibile dallo ZIP
  qa/                       Controllo audio e generazione checkpoint di test
tests/
  unit/                     Dominio, regressioni, audio isolato
  e2e/                      Percorsi nel browser reale
  fixtures/                 Checkpoint esclusivi dei test, fuori dal runtime
docs/
  source/                   Fonti originali conservate, testo, tabelle e immagini
  archive/                  README storico della demo
  design/                   Soluzione, valutazione giocabilità e scelte visive
  planning/                 Assunzioni e lavoro ancora aperto
  technical/                Architettura, guida contenuti, skill usate
  reviews/                  Revisioni del codice con difetti e correzioni
  assets/                   Provenienza e prompt dei nuovi asset
  qa/reports/               Risultati leggibili dalle macchine
  qa/screenshots/           Prove visive
narrative/scripts/it/       TXT generati: non modificare a mano
desktop/                    Avvio Electron, icona macOS e script di creazione del pacchetto
reference/                  ZIP originale, estrazione e patch di ripresa locali
build/
  web/                      Gioco compilato per il browser
  desktop/                  Pacchetti per piattaforma e architettura
  qa/                       Risultati Playwright e catture dei test automatici
```

In radice restano `index.html`, configurazioni TypeScript/Vitest/Playwright, `package.json` e lockfile, `AGENTS.md`, questo README e la licenza. `.github/workflows/ci.yml` esegue i controlli in CI. `.taste-skill/` conserva la direzione grafica e le ispezioni della prima versione. Le dipendenze in `node_modules/` e i risultati in `build/` sono esclusi da Git.

I percorsi di `docs/source/`, `content/`, `public/assets/` e le chiavi dei salvataggi sono rimasti stabili. Lo spostamento delle schermate e degli script non richiede di ricominciare una partita.

## Strumenti di manutenzione

```sh
npm run typecheck         # TypeScript, inclusi import e parametri inutilizzati
npm run content:export   # Rigenera TXT e matrice
npm run check            # Contenuti, test unitari, build
npm run test:e2e          # regressioni in Chrome/Chromium
npm run qa:smoke          # Richiede npm run preview attivo su 4173
npm run qa:audio          # Richiede il server npm run dev attivo
npm run qa:fixtures       # Rigenera soltanto i checkpoint dei test
npm run assets:import     # Ricopia gli originali dallo ZIP nei runtime
```

`assets:import` sovrascrive i runtime originali: conserva prima eventuali ritocchi. Non tocca `public/assets/easter-eggs/`. Non serve eseguirlo per avviare il gioco: gli asset runtime sono già presenti.

## Nuovi easter egg [PROPOSTA]

Tre scoperte facoltative nell’Ingresso, nel Salotto e in Cucina. Restano nel diario dopo il caricamento, non occupano slot, non assegnano monete e non cambiano i dodici segreti canonici o il grado finale. Testi in `content/easter-eggs.json`; la [guida con spoiler](docs/design/PLAYABILITY.md) spiega dove trovarli.

## Percorsi essenziali

| Percorso | Contenuto |
|---|---|
| `content/` | JSON modificabili: stanze, oggetti, quest, sfide, indizi e dialoghi |
| `src/domain/` | Stato, inventario, tempo, progressione, salvataggi, navigazione pura |
| `src/game/` | Phaser, camera, collisioni, sprite e animazioni |
| `src/ui/` / `src/audio/` | DOM accessibile e minigiochi / mixer Web Audio |
| `public/assets/` | Risorse runtime distribuite |
| `docs/source/` | Fonti precedenti e DOCX corrente, testo integrale, tabelle e 20 immagini estratte |
| `narrative/scripts/it/` | Copioni esportati: non modificare a mano |
| `tests/` | Test e checkpoint esclusivi del collaudo, esclusi dalla build |

Una seconda copia prima della revisione è in `../KJB_review_backup_20261119_064118/`: archivio del workspace, patch e stato Git. La copia preventiva dell’intero progetto, Git incluso, è in `../KJB_backup_20261118_153403/`, con patch delle modifiche e stato iniziale. Lo ZIP originale si trova in `reference/KJB_Asset_Pack.zip` accanto all’estrazione di consultazione. Il comando `python3 scripts/assets/import-pack.py` ripete importazione e verifica checksum. Non eseguirlo per conservare eventuali ritocchi locali ai runtime.

## Elementi ancora da rifinire

La progressione principale e il finale sono implementati. Mancano gli sprite definitivi di **Baldi e Rebecca**: hanno sagome provvisorie distinte. Goat usa l’atlante di Samuele Gobbi, anche quando è presente come P2. Leati usa il ficus dell’illustrazione e parla in italiano negli interventi di scena e negli aiuti. I copioni, gli abbinamenti NPC e le licenze musicali sono nella [scheda audio](docs/assets/AUDIO.md). I 14 ambienti hanno fondali originali ispirati ai panorami della Oikia, con arredi interattivi e personaggi su livelli separati. Le ante frontali e laterali condividono la destinazione con il menu Esplora e il comando da tastiera. Il doppiaggio completo, le ambienze lunghe, costumi sbloccabili e controller non sono inclusi. Il bilanciamento lungo e la durata proposta di 90–150 minuti richiedono playtest con persone; non sono certificati dai test automatici. Dettagli e adattamenti sono nelle [decisioni](docs/planning/DECISIONS.md).


## Evoluzione del 22 novembre 2026 · [PROPOSTA]

Le parti nuove sono integrate nel gioco, non mockup. La storia e i tre HorcRox rimangono invariati.

- **Esplorazione:** 14 ambienti illustrati, arredi con collisioni, soglie integrate nelle pareti, zoom 1,075 e pianerottolo con dislivello calpestabile. Gli originali del DOCX restano conservati.
- **Interfacce:** cuori in alto a sinistra, icone con comandi a destra, cornici coerenti, nuova scena animata del menu. Il fullscreen viene richiesto dal gesto di avvio; rifiuto o API assente lasciano giocare in finestra. Input, textarea, contenteditable e composizione sospendono le scorciatoie Phaser.
- **Mappa:** miniature originali soltanto dei luoghi scoperti; stati sbloccato, visitato, esplorato. Nessun nome, miniatura o collegamento della zona bloccata compare nella mappa. Le selezioni percorrono realmente le porte; resta soltanto la scorciatoia di Orfy prevista dalle regole precedenti.
- **Fuori programma:** sei enigmi con risposte equivalenti e tre livelli di aiuto, quattro favori a più tappe e due meccanismi cooperativi. Apri il comando sotto la scena, il Diario oppure lo scaffale della stanza. Testi e soluzioni in `content/expansion.json`, copione esportato in `narrative/scripts/it/expansion.txt`.
- **Cooperativa locale:** dal pannello Fuori programma entra/esce il secondo umano. P1 WASD/E, P2 frecce/Invio; distanza massima 220 pixel e camera condivisa. Nelle prove P1 blocca con F, P2 sceglie con frecce/Invio; il morsetto gratuito permette di risolvere anche soli, senza rapidità. Zaino, token e ricompense sono condivisi. Il salvataggio conserva i progressi, non la presenza del compagno: dopo il caricamento P2 rientra esplicitamente.
- **Token:** ricompense una tantum derivate dalle missioni concluse; 4 per Samuele, 6 per Ori in turno libero come personaggi P2. I quattro protagonisti iniziali restano gratuiti. Non servono personaggi bonus per guadagnare token o completare la trama.
- **Salute:** cinque cuori configurati in `content/vitality.json`, separati dall’Aura e dai tentativi dei minigiochi. Esposizione 100 toglie un cuore e riporta sulla soglia; a zero, recupero completo all’Ingresso senza perdite. Pausa all’Ingresso → Riposa da Leati per curarsi gratis.

I salvataggi Oikia v1 vengono adattati una volta alla nuova scala, conservando il payload precedente prima della prima scrittura. Oggetti, HorcRox, monete, diario e quest restano invariati. Le vecchie demo incompatibili restano protette. Non importare a mano coordinate di una versione diversa.

### Materiali e verifiche della nuova versione

[Rapporto evoluzione e verifica del 28 novembre](docs/qa/EVOLUTION.md) · [Schermate e tempi frame](docs/qa/expansion/) · [Asset e limiti artistici](docs/assets/EVOLUTION.md) · [Strumenti installati e impedimenti](docs/technical/TOOLS.md).

Per rigenerare terreno e atlante sono necessari Python 3 e ImageMagick; non servono per giocare. `node scripts/qa/expansion-demo.mjs` registra una demo del gioco reale con il server Vite avviato. Recordly è installato separatamente su questa macchina; non è una dipendenza web.

Restano **non integrati** il motore di rifrazione Liquid Glass e Figma MCP (nessun file Figma/credenziale fornito). Restano da rifinire le animazioni disegnate di ogni singolo arredo e la varietà artistica dei moduli; non sono inclusi controller, rete online, doppiaggio o una certificazione delle prestazioni su telefoni reali. Questi limiti non vengono presentati come funzionalità consegnate.

## Applicazione desktop

Per creare una nuova copia sul Mac, esegui questi comandi dalla cartella del progetto.

```sh
npm ci
npm run desktop:package
```

Il comando stampa il percorso di **KJB Escape Room.app** dentro `build/desktop/`. Trascina l’app nella cartella **Applicazioni** del Finder. Per aggiornarla, chiudi il gioco e sostituisci la copia precedente. L’app contiene il gioco, le risorse e il runtime Electron. Per giocare bastano il doppio clic e i file installati. La firma è locale a uso di sviluppo.

L’origine privata `oikia://casa` usa lo storage persistente del profilo Electron dell’utente. Chiudere e riaprire la finestra conserva gli slot. Per trasferire una partita dal browser, esportare il JSON da Pausa → Salva o carica e importarlo nell’app. Il renderer usa la sandbox, con Node disabilitato, isolamento del contesto e nessun preload. Per l’edizione web restano disponibili `npm run dev` e `npm run build`.

## Ambienti e interfaccia

Le [schede dei 14 ambienti](docs/design/AMBIENTI.md) riassumono le fonti. In `content/rooms.json` un punto esaminabile può riferirsi all’indice della propria impronta tramite `furniture`. Il punto si trova davanti al mobile e la stessa interazione risponde al clic sulla sua sagoma. La cucina usa una cassettiera disegnata per il gioco. I sorgenti SVG e i fogli PNG dei nuovi oggetti si trovano in `public/assets/world/`. Le illustrazioni del DOCX restano fonti separate.

La piantina usa rettangoli in unità schematiche, con posizione del mirino ottenuta moltiplicando la frazione di stanza percorsa su ciascun asse per la dimensione del relativo rettangolo. La mappa si aggiorna all’apertura, quando il gioco va in pausa. I pulsanti sotto il disegno avviano il percorso attraverso le porte conosciute. In pausa la voce Comandi riepiloga i controlli. In singolo appare il protagonista scelto con gli NPC pertinenti. La cooperativa aggiunge il secondo personaggio.
