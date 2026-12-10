# Kinda Joke Bro

*Due minuti e poi esci* è un’avventura italiana in pixel art creata da **Samuele Gobbi (Bovo-King74)**. Il portone della Oikia è chiuso. Scegli Mef, Nanni, Sbanghe oppure Orfy, esplora le 14 stanze e ricostruisci il segreto del gruppo. Puoi affrontare i tre HorcRox nell’ordine che preferisci. La storia arriva fino alla Gara di Pulizie contro Fosca, con la scelta finale di rientrare per cena.

![Ingresso della Oikia](docs/qa/expansion/ingresso.png)

## Giocare su Mac

Apri la cartella `Kinda_Joke_Bro` nel Finder e fai doppio clic su **Kinda Joke Bro.app**, accanto a questo README. Il gioco si avvia e funziona offline.

Con un Mac Apple Silicon puoi usare **Code → Download ZIP** nel repository privato, decomprimere la cartella e aprire l’app che trovi alla radice. Funziona anche con un normale `git clone`. Al primo avvio l’app verifica ed estrae il gioco nella cache dell’utente. Prevedi circa 600 MB di spazio temporaneo libero per l’estrazione. Gli avvii successivi riutilizzano la copia estratta. La firma è locale e Gatekeeper può richiedere l’autorizzazione in **Impostazioni di Sistema → Privacy e sicurezza**. Il bundle incluso richiede un Mac con chip Apple.

### Compilare l’app dai sorgenti

Per creare l’app dai sorgenti su macOS, usa Node.js 24 e npm. Dalla radice del progetto esegui

```sh
npm ci
npm run desktop:package
```

Il comando compila il gioco, crea il bundle per l’architettura del Mac e ne verifica la firma locale. Al termine stampa il percorso di **Kinda Joke Bro.app** dentro `build/desktop/`. Chiudi la copia eventualmente aperta e sposta il nuovo bundle in Applicazioni.

La versione chiamata **KJB Escape Room** e quella rinominata usano lo stesso profilo Electron e la stessa origine locale `oikia://casa`. Gli slot esistenti sono disponibili alla riapertura con lo stesso utente macOS.

## Comandi e progressi

| Comando | Azione |
|---|---|
| WASD o frecce | Cammina. Con Orfy, Maiusc attiva lo scatto. |
| E o Spazio | Interagisci con la persona, l’oggetto o la porta vicina. |
| Clic oppure **Esplora** | Scegli una destinazione e raggiungila camminando. |
| I | Apri lo zaino. Seleziona un oggetto e premi **Usa** o **U**. |
| M | Apri la mappa delle stanze scoperte. |
| R o J | Apri il diario per consultare obiettivi e indizi. |
| Esc | Chiudi il pannello corrente o metti in pausa il gioco. |

Lo zaino ha cinque slot. Chiavi e HorcRox hanno spazi dedicati. I cassetti in Cucina e il deposito dello Spirito permettono di mettere da parte gli ingredienti. I Punti Aura si recuperano anche riposando da Leati all’Ingresso. Dal pannello **Fuori programma** puoi affrontare attività facoltative e attivare la cooperativa locale sulla stessa tastiera.

Il gioco effettua salvataggi automatici. In **Pausa → Salva o carica** trovi tre slot manuali e i comandi per esportare e importare le partite in JSON. Per trasferire una partita dal browser all’app, esportala dal browser e importala nell’app. Le impostazioni includono sottotitoli di Leati, testo grande, movimento ridotto e controlli audio. Le prove a tempo offrono modalità assistite.

## Sviluppo e versione web

Il gioco usa TypeScript, Vite e Phaser 3.90. La versione web gira nel browser e conserva le partite nel profilo locale. Dopo `npm ci`, avvia il server di sviluppo con

```sh
npm run dev
```

Apri l’indirizzo stampato da Vite, normalmente `http://127.0.0.1:5173`. Per provare la build di distribuzione esegui `npm run build` e poi `npm run preview`. I file da distribuire sono in `build/web/`.

## Verifiche

```sh
npm run content:export
npm run check
npm run test:e2e
```

Il primo comando rigenera copioni e matrice dai JSON. Il secondo verifica i contenuti, controlla gli export, esegue i test unitari e compila il gioco. Playwright verifica percorsi e interazioni nel browser. Su Mac usa Chrome se disponibile. Per installare Chromium per i test esegui `npx playwright install chromium`.

Dopo aver installato la build in Applicazioni, verifica quella copia con

```sh
KJB_DESKTOP_EXECUTABLE="/Applications/Kinda Joke Bro.app/Contents/MacOS/Kinda Joke Bro" npm run qa:desktop
```

Il test confronta le risorse dell’app con la build web e verifica avvio, salvataggio e ripresa dopo la chiusura usando un profilo temporaneo.

## Contenuti e fonti

| Dove | Cosa contiene |
|---|---|
| `content/` | JSON editabili di stanze, oggetti, dialoghi, sfide e audio. |
| `src/domain/` | Regole di progressione, inventario, navigazione e salvataggi. |
| `src/game/`, `src/ui/`, `src/audio/` | Scene Phaser, interfaccia accessibile, minigiochi e mixer. |
| `public/assets/` | Risorse distribuite con il gioco. |
| `desktop/` | Avvio Electron, icona e creazione del pacchetto macOS. |
| `docs/source/` | Documenti originali e materiali illustrati. |
| `narrative/scripts/it/` | Copioni generati dai JSON tramite `content:export`. |

Il documento illustrato della Oikia è la fonte primaria per storia e ambienti. Le aggiunte narrative e le nuove regole sono contrassegnate **[PROPOSTA]**. [Documento illustrato](docs/source/KJB_Oikia_Documento_Illustrato.docx) · [Schede delle stanze](docs/design/AMBIENTI.md) · [Soluzione con spoiler](docs/design/SOLUZIONE.md) · [Registro delle verifiche e dei problemi](Modifiche_videogioco.md).

## Autore e licenze

**Kinda Joke Bro è stato creato da Samuele Gobbi (Bovo-King74).** Il codice originale del progetto è disponibile con [licenza MIT](LICENSE). Puoi usarlo, modificarlo e ridistribuirlo, anche commercialmente. Le copie e le porzioni sostanziali devono conservare l’avviso di copyright del creatore e il testo della licenza.

La licenza MIT si applica al codice originale. Fotografie, voci, campioni audio, illustrazioni, contenuti narrativi e materiali di terzi conservano i rispettivi diritti. Le due composizioni originali «Passo del ficus» e «Fermata a soffietto» sono pubblicate in CC0. Per gli asset consulta i crediti nel gioco e la [scheda audio](docs/assets/AUDIO.md).
