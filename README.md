# KJB Murder Mistery — L’ultima mezz’ora

Un’avventura 2D dall’alto nell’Oikia: ti svegli sul divano, Giulio blocca il portone e gli utensili di casa hanno improvvisamente un destino leggendario. Umorismo affettuoso, duelli di dialogo e un pomeriggio che nessuno vuole far finire.

**v0.1: demo giocabile fino al primo HorcRox e copioni ramificati dell’intera bozza.** Il titolo del repository è conservato; la storia non introduce un omicidio. Le espansioni creative sono proposte modificabili.

![Menu della demo](docs/qa/menu-desktop.png)

## Dove trovare i file importanti

| Cosa cerchi | Percorso |
| --- | --- |
| **Documento originale e fotografie estratte** | [docs/source/](docs/source/) — DOCX, trascrizione e `media/` |
| **Prompt per l’evoluzione futura** | [docs/briefs/Prompt_Codex_KJB_Evoluzione.md](docs/briefs/Prompt_Codex_KJB_Evoluzione.md) — specifica futura, non descrizione di funzionalità già implementate |
| **Dialoghi da modificare** | [content/dialogues/it/](content/dialogues/it/) — JSON canonici |
| Personaggi, oggetti, reliquie, stanze e quest | [content/](content/) — cataloghi JSON divisi per argomento |
| **Codice del gioco** | [src/](src/) — avvio in `main.ts` |
| Regole, inventario e salvataggi | [src/domain/](src/domain/) |
| Mappe, collisioni, personaggi e disegno degli ambienti | [src/game/](src/game/) — `maps.ts`, `HouseScene.ts`, `art.ts` |
| Menu, dialoghi, stili e audio | [src/ui/](src/ui/) — `App.ts`, `styles.css`, `audio.ts` |
| Asset statici caricabili dal browser | [public/assets/](public/assets/) — attualmente la favicon; gli sprite sono disegnati in codice |
| Design del gioco, trama e grafica/audio | [docs/design/](docs/design/) |
| Piano, roadmap e decisioni | [docs/planning/](docs/planning/) |
| Architettura e guida per modificare i contenuti | [docs/technical/](docs/technical/) |
| Risultati delle verifiche e screenshot | [docs/QA.md](docs/QA.md) e [docs/qa/](docs/qa/) |
| Copioni leggibili esportati | [narrative/scripts/it/](narrative/scripts/it/) — non modificarli a mano |
| Test automatici | [tests/](tests/) — dominio in `domain.test.ts`, browser in `e2e/` |
| Esportazione e validazione | [scripts/](scripts/) — `content.ts` ed `extract_source.py` |

```text
content/          Contenuti modificabili del gioco
src/              Codice TypeScript: domain, game, ui
public/assets/    File statici distribuiti con il gioco
docs/
  briefs/         Richieste e specifiche di evoluzione
  source/         Fonti originali e immagini estratte
  design/         Regole, narrativa, grafica e audio
  planning/       Piano, roadmap e decisioni
  technical/      Architettura e guide operative
  qa/             Screenshot delle verifiche
  QA.md           Rapporto di collaudo
  COVERAGE.md     Matrice generata dai JSON
narrative/        Copioni generati, consultabili senza leggere JSON
scripts/          Strumenti per contenuti e fonti
tests/            Test di dominio e browser
.github/          Controlli automatici su GitHub
```

Nella radice restano README, istruzioni per gli agenti, pagina di avvio e configurazioni degli strumenti. `package.json` contiene i comandi; `package-lock.json` fissa le dipendenze e va conservato. `node_modules/` contiene le dipendenze installate. `dist/` viene ricreata dalla build e `test-results/` dai test: non sono sorgenti e non vengono versionate.

Il DOCX duplicato nella radice è stato rimosso dopo verifica SHA-256: la copia completa resta in `docs/source/`. I percorsi citati nel brief conservato descrivono la struttura precedente; usa questa mappa per trovare i documenti spostati.

## Avvio

Verificato su macOS con Node **24.21.0**, npm **11.12.1** e Google Chrome. Richiesto Node ≥22.12; nessuna chiave API, account o servizio esterno.

```sh
npm ci
npm run dev
```

Apri l’URL stampato da Vite, normalmente `http://127.0.0.1:5173`. Usa un server HTTP: il doppio clic su `index.html` non avvia TypeScript.

```sh
npm run content:export    # rigenera i copioni TXT e la matrice
npm run content:validate  # schema, riferimenti e grafo
npm run content:check     # verifica che gli export siano aggiornati
npm run typecheck
npm test                 # logica, contenuti, progressione e collisioni
npm run test:e2e          # percorso reale nel browser
npm run check            # contenuti + test di dominio + build
npm run build
npm run preview          # serve dist/ per controllare la versione prodotta
```

I test browser locali usano Chrome già installato. Per Chromium Playwright: `npx playwright install chromium`, poi `CI=1 npm run test:e2e`. In alternativa `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/percorso/al/browser npm run test:e2e`. La CI installa Chromium autonomamente.

## Percorso da provare

1. Entra nell’Oikia, scegli Orfeo, Matteo o Giovanni e segui o salta l’intro.
2. Nel salotto scendi alla porta in basso; nell’ingresso avvicinati a Giulio e prova il portone.
3. Torna in salotto e raggiungi Tommy, in alto a sinistra. Aspetta che finisca di mangiare. Puoi anche sbagliare tre volte e riprovare.
4. Vai alla porta sulla destra del salotto: è la cucina. Parla con Ori e offriti di aiutarla.
5. Insapona, strofina e risciacqua ciascuno dei tre piatti, poi ritira **Mestolo del Destino e Spugna**.
6. La fine demo salva la partita e permette di tornare all’esplorazione. Metti in pausa, torna al menu e prova «Riprendi partita».

Sul tavolino trovi una Polaroid accessibile a tutti; il Biscotto è nel barattolo, il Ventaglio nel cassetto della cucina. Gli oggetti secondari dello scaffale permettono di provare i cinque slot e il deposito. Nessuna fotografia originale è necessaria per giocare.

| Comando | Azione |
| --- | --- |
| WASD / frecce | Movimento con collisioni |
| E / Spazio | Interagisci con l’elemento indicato |
| Tab / Invio | Navigazione e conferma nei pannelli |
| ↑ ↓ / 1–4 | Scelte di dialogo; i numeri disponibili seguono le scelte visibili |
| Spazio nei dialoghi | Completa subito il testo |
| Spazio al lavello | Passo successivo del lavaggio |
| I / R | Inventario / ricordi |
| Esc | Pausa, chiudi pannello o interrompi dialogo; al lavello apre la sua pausa |

Impostazioni: musica ed effetti separati, mute persistente, testo grande, contrasto e movimento ridotto. Sotto gli 800 px compaiono controlli touch. La demo è progettata soprattutto per desktop.

## Cosa esiste davvero

| Ambito | Stato |
| --- | --- |
| Menu, tre protagonisti, intro, salotto, ingresso e cucina | Integrati |
| Tommy, blocco di Giulio, Ori, piatti, ricompense | Integrati e collaudati |
| Parla / Offri / Ricorda / Scappa, Pazienza, Fiducia, retry | Integrati nei dialoghi facili |
| Cinque slot, cintura separata, deposito, salvataggi locali versionati | Integrati e collaudati |
| Orologio, attesa di 10 minuti e soglia delle 18 | Logica integrata; ingresso scenico di Rebecca futuro |
| Tutta la trama, enigmi di Gobbi/Baldi e finale | **Scritti e validati, non giocabili** oltre Ori |
| Altre stanze e gara finale contro Giulio | Dati/progetto; rendering e minigiochi futuri |

Salvataggio sul dispositivo: automatico dopo azioni e cambi stanza, ogni 15 secondi durante l’esplorazione e manuale in pausa. Un salvataggio corrotto/incompatibile è protetto; una nuova partita ne conserva prima una copia locale. Vedi [architettura](docs/technical/ARCHITECTURE.md).

## Modificare e continuare

I testi si modificano **solo** in [`content/dialogues/it/`](content/dialogues/it). `npm run content:export` produce i 13 copioni TXT in [`narrative/scripts/it/`](narrative/scripts/it) e la [matrice di copertura](docs/COVERAGE.md). Non modificare gli export a mano.

Leggi la [guida ai contenuti](docs/technical/CONTENT_GUIDE.md), il [disegno del gioco](docs/design/GAME_DESIGN.md), la [guida narrativa con soluzioni](docs/design/NARRATIVE.md), le [decisioni aperte](docs/planning/DECISIONS.md) e gli [esiti QA](docs/QA.md).

Da confermare: identità/distinzione Giovanni–JB, personalità proposte, topologia, reliquie e finale della cena. Prossima milestone: rendere giocabile il ciclo **Polaroid → Spirito → Batterie → JB → secondo HorcRox**.

La [fonte originale e le trascrizioni](docs/source) sono conservate. Grafica e motivo audio della demo sono originali e sostituibili; la traccia nominata nel DOCX non è stata fornita né recuperata. Nessun sito è stato pubblicato: questo progetto si esegue localmente e viene versionato su GitHub.
