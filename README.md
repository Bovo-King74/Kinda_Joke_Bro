# KJB Escape Room — Due minuti e poi esci

Un’avventura browser italiana nella Oikia: quattro protagonisti, 14 stanze esplorabili, tre HorcRox indipendenti e il finale della Gara di Pulizie contro Fosca. TypeScript, Vite e Phaser 3.90, senza backend.

La versione attuale è giocabile dall’arrivo all’uscita, con la scelta di rientrare per la cena. La fonte primaria è [KJB Oikia — Documento illustrato](<docs/source/KJB_Oikia_Documento_Illustrato (1).docx>). Il vecchio README resta nell’[archivio](docs/archive/README-v0.1.md). Le estensioni narrative restano **[PROPOSTA]**; JB, Nanni e Samuele sono distinti.

![Ingresso della Oikia](docs/qa/screenshots/game-1440.png)

## Avvio

Node **22.12+** (verificato con Node 24), npm e un browser moderno:

```sh
npm ci
npm run dev
```

Apri **http://127.0.0.1:5173**. Il doppio clic su `index.html` non avvia TypeScript. Non servono account, chiavi API o connessioni esterne durante il gioco.

```sh
npm run build
npm run preview
```

La build statica è in `dist/`. Il progetto non è stato pubblicato né inviato a servizi esterni.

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

Il mondo mantiene il rapporto **16:9**, viewport logica **640 × 360**. Salotto, Camera 2, Scale e corridoi scorrono mantenendo la scala del protagonista. Sotto 800 px compaiono comandi touch; su telefono è più comodo l’orientamento orizzontale.

Le schermate fermano l’orologio della storia. Le prove hanno pausa e varianti assistite senza rapidità obbligatoria. Testo grande, contrasto, movimento ridotto, mute, volumi separati e calibrazione ritmica sono nelle Impostazioni. Gli effetti visivi dei malus sono attivabili separatamente e disattivati inizialmente.

## Cosa comprende

- Mef, Nanni, Sbanghe e Orfy subito selezionabili; cameo degli altri tre.
- Foscarinda mobile fra i bagni, ricerca e retro da decifrare.
- Tommaso, Goat, duello di Aura in due round con JB e acrostico del Libro.
- Sei ingredienti, Base e Cima, panino di Ori, ballo di 30 secondi con 12 cue audio o sequenza assistita.
- Cinque slot, cintura separata, tre cassetti in Cucina e tre slot dello Spirito; combinazioni atomiche e niente scarti obbligatori.
- Quiz di Baldi, favori di Creams, incoraggiamenti di Pera, Rebecca, scatole, piatti facoltativi, aiuti di Leati e 12 segreti.
- Orologio da lunedì 16:00, attesa esplicita, doccia di JB, visite serali e cena; oltre domenica la partita continua.
- Finale: tributi, schivate, memoria/slalom/battute, pulizie con i tre poteri degli HorcRox; retry dal round e riepilogo finale.
- Atlanti e durate JSON del pacchetto; 14 illustrazioni del DOCX; 8 brani e 18 effetti, OGG con fallback WAV.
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

`check` comprende contenuti, export aggiornati, 62 test unitari e build TypeScript/Vite. I test di dominio coprono i **24 percorsi** (sei ordini dei tre HorcRox × quattro protagonisti), transazioni, orari, salvataggi e rete delle porte.

I 20 test Playwright coprono una partita continua dall’inizio al finale, salvataggio e ricaricamento, prove a tempo, fallimento del duello, tastiera/collisioni, mute e cinque larghezze. Usano Chrome installato su macOS oppure Chromium di Playwright; per altri sistemi:

```sh
npx playwright install chromium
npm run test:e2e
```

Per un browser in un percorso personalizzato, imposta `PLAYWRIGHT_CHROMIUM_EXECUTABLE`.

[Rapporto QA e limiti](docs/QA.md) · [Soluzione completa](docs/design/SOLUZIONE.md) · [Assunzioni rispetto al DOCX](docs/planning/DECISIONS.md).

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
  audio/                    music/, sfx/, manifest e cue ritmici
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
reference/                 Estrazione locale del pack, ignorata da Git
dist/                      Build generata, ignorata da Git
```

In radice restano `index.html`, configurazioni TypeScript/Vitest/Playwright, `package.json` e lockfile, `AGENTS.md`, questo README e lo ZIP originale. `.github/workflows/ci.yml` esegue i controlli in CI. `.taste-skill/` conserva la direzione grafica e le ispezioni della prima versione. `node_modules/`, `test-results/` e `playwright-report/` sono directory generate, non sorgenti.

I percorsi di `docs/source/`, `content/`, `public/assets/` e le chiavi dei salvataggi sono rimasti stabili. Lo spostamento delle schermate e degli script non richiede di ricominciare una partita.

## Strumenti di manutenzione

```sh
npm run typecheck         # TypeScript, inclusi import e parametri inutilizzati
npm run content:export   # Rigenera TXT e matrice
npm run check            # Contenuti, test unitari, build
npm run test:e2e          # 20 test in Chrome/Chromium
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

Una seconda copia prima della revisione è in `../KJB_review_backup_20261119_064118/`: archivio del workspace, patch e stato Git. La copia preventiva dell’intero progetto, Git incluso, è in `../KJB_backup_20261118_153403/`, con patch delle modifiche e stato iniziale. Lo ZIP originale resta nella radice, escluso da Git. `reference/` contiene l’estrazione di consultazione, senza `__MACOSX`; `python3 scripts/assets/import-pack.py` ripete importazione e verifica checksum. Non eseguirlo per conservare eventuali ritocchi locali ai runtime.

## Elementi ancora da rifinire

La progressione principale e il finale sono implementati. Mancano gli sprite definitivi di **Baldi, Rebecca e Goat**: hanno sagome provvisorie distinte. Leati usa il ficus dell’illustrazione. I concept sono fondali con collisioni e punti interattivi separati, non un nuovo tileset con ogni mobile estraibile. Doppiaggio, ambienze lunghe, costumi sbloccabili e controller non sono inclusi. Il bilanciamento lungo e la durata proposta di 90–150 minuti richiedono playtest con persone; non sono certificati dai test automatici. Dettagli e adattamenti sono nelle [decisioni](docs/planning/DECISIONS.md).
