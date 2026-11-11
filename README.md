# KJB Murder Mistery — L’ultima mezz’ora

Un’avventura 2D dall’alto nell’Oikia: ti svegli sul divano, Giulio blocca il portone e gli utensili di casa hanno improvvisamente un destino leggendario. Umorismo affettuoso, duelli di dialogo e un pomeriggio che nessuno vuole far finire.

**v0.1: demo giocabile fino al primo HorcRox e copioni ramificati dell’intera bozza.** Il titolo del repository è conservato; la storia non introduce un omicidio. Le espansioni creative sono proposte modificabili.

![Menu della demo](docs/qa/menu-desktop.png)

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

Salvataggio sul dispositivo: automatico dopo azioni e cambi stanza, ogni 15 secondi durante l’esplorazione e manuale in pausa. Un salvataggio corrotto/incompatibile è protetto; una nuova partita ne conserva prima una copia locale. Vedi [architettura](docs/ARCHITECTURE.md).

## Modificare e continuare

I testi si modificano **solo** in [`content/dialogues/it/`](content/dialogues/it/). `npm run content:export` produce i 13 copioni TXT in [`narrative/scripts/it/`](narrative/scripts/it/) e la [matrice di copertura](docs/COVERAGE.md). Non modificare gli export a mano.

Leggi la [guida ai contenuti](docs/CONTENT_GUIDE.md), il [disegno del gioco](docs/GAME_DESIGN.md), la [guida narrativa con soluzioni](docs/NARRATIVE.md), le [decisioni aperte](docs/DECISIONS.md) e gli [esiti QA](docs/QA.md).

Da confermare: identità/distinzione Giovanni–JB, personalità proposte, topologia, reliquie e finale della cena. Prossima milestone: rendere giocabile il ciclo **Polaroid → Spirito → Batterie → JB → secondo HorcRox**.

La [fonte originale e le trascrizioni](docs/source/) sono conservate. Grafica e motivo audio della demo sono originali e sostituibili; la traccia nominata nel DOCX non è stata fornita né recuperata. Nessun sito è stato pubblicato: questo progetto si esegue localmente e viene versionato su GitHub.
