# QA v0.1 — 12 novembre 2026

## Ambiente e comandi

macOS, Node 24.21.0, npm 11.12.1, Chrome installato. Nessuna dipendenza Python aggiuntiva per il DOCX. Verificati `npm ci`, avvio Vite locale, `npm run content:export`, `content:validate`, `content:check`, `typecheck`, `npm test`, `npm run build`, `npm run preview` e Playwright. `npm run check` aggrega i controlli di contenuti, dominio e build.

| Verifica | Esito |
| --- | --- |
| Installazione pulita `npm ci` | OK; lockfile utilizzabile, 0 vulnerabilità nell’audit |
| Trascrizione DOCX | 142 paragrafi/celle e 4 immagini; tabella PNG letta visivamente |
| Integrità fonte | SHA-256 identico fra input in radice e copia in docs/source; registro in `source/estrazione.md` |
| Contenuti | 13 file, 188 nodi; schema, ID, scene, parlanti, scelte, riferimenti, sconfitte e terminali validi |
| Coerenza demo | Il validatore rifiuta collegamenti da nodi integrati a nodi futuri |
| Export | TXT e matrice uguali byte per byte al risultato rigenerato |
| TypeScript | Nessun errore |
| Test dominio | **24 passati** |
| Test browser | **10 passati** in circa un minuto |
| Produzione | HTTP 200, menu/scelta/intro/esplorazione funzionanti, nessun errore di console nel controllo |
| Debug produzione | Pannello non visibile, `window.__KJB_DEBUG__` assente |
| Audit dipendenze | `npm audit`: 0 vulnerabilità |

La build emette un avviso di dimensione per Phaser (~1,2 MB minificato, 318 kB gzip), separato dal codice del gioco. Build completata; non è stato nascosto l’avviso. La CI è configurata ma non è stata eseguita su GitHub durante le verifiche locali.

## Copertura di dominio

- Percorso portone → Tommy → Ori → piatti → Mestolo/Spugna per tutti e tre i protagonisti.
- Scelte non disponibili respinte, operatori sconosciuti respinti, errori e sconfitta instradati al nodo dichiarato, retry con barre ripristinate e inventario conservato.
- Ricordi comuni per tutti e vantaggio dell’album di Matteo.
- Ricompense uniche anche con visite ripetute; cinque slot pieni, deposito, ritiro con scambio di posto e cintura separata.
- Scambio atomico Polaroid/Batterie: slot liberato prima della consegna, stato originale intatto in caso d’errore.
- Salvataggio/ripresa, JSON corrotto, versione incompatibile, duplicati, progresso incoerente, quota esaurita e protezione/copia del raw precedente.
- Soglia delle 18 attraversata anche saltando avanti, evento idempotente e limite 23:59.
- Flood fill delle tre mappe: tutte le interazioni hanno un punto accessibile e i solidi impediscono il passaggio.
- Percorso futuro dei dati fino all’epilogo per ciascun protagonista: verifica prerequisiti/ricompense, **non** integrazione delle stanze o collaudo dei minigiochi futuri.

## Percorsi browser

I test usano WASD ed E reali, pulsanti delle scelte e telemetria di sola lettura per osservare la posizione. Non spostano il giocatore con un’API di debug. Alcuni casi mirati partono da un salvataggio valido di checkpoint.

1. Orfeo: percorso completo, tre errori con Tommy, sconfitta e retry, pausa al lavello, nove azioni, ricompensa, inventario, ritorno al menu e ripresa dopo ricarica; nessun secondo Mestolo.
2. Matteo: stesso percorso completo e salvataggio del protagonista.
3. Giovanni: stesso percorso completo e salvataggio del protagonista.
4. Salvataggio corrotto: menu leggibile, ripresa disabilitata, nuova partita con raw precedente in backup.
5. Larghezze 390/768: nessun overflow orizzontale, impostazioni, testo grande, contrasto, movimento ridotto, selezione e inventario.
6. Pausa: nessun avanzamento dell’orologio durante un’attesa reale di oltre cinque secondi; testo progressivo completabile e ricordo della foto realmente assegnato.
7. Cinque tasche piene: Spugna protetta al deposito, deposito di un oggetto, ritiro e stato conservato.
8. Tastiera: scelte con frecce/Invio, I/R/Esc, slider audio con freccia destra, ripresa con Invio.
9. Accesso a localStorage disabilitato: nessun crash, nuova partita in memoria e messaggio di salvataggio indisponibile.
10. Gag «ancora cinque minuti»: pausa vera e ripresa del nodo introduttivo anche con Esc.

Ulteriore prova in produzione: lasciare scadere realmente i 45 secondi dei piatti, osservare la sconfitta, riprovare e completare le nove azioni fino al premio. Screenshot `piatti-timeout.png`; nessun errore nel controller durante il controllo.

## Controllo visivo

Aperti e osservati screenshot di menu, selezione, salotto, dialogo con Ori, inventario e ricompensa a 1440 px; menu/selezione/inventario anche a 390 e 768 px. Le immagini sono in `docs/qa/`, prodotte dal browser reale. Il menu desktop e la selezione/salotto desktop sono catturati dalla build di produzione.

Inspector `design-taste-frontend --app`: prima lettura con 3 FAIL (etichette minuscole, micro-label, ombra pesante). Correzioni: minimo 11 px, etichette in frase, due famiglie tipografiche, rimossa l’ombra della superficie principale e pannelli più leggibili su telefono. Esito finale: **0 FAIL, 4 WARN**. Lint: **0 FAIL, 1 WARN**, relativo al corretto `padStart` dell’orologio.

Gli avvisi dell’inspector sono mantenuti e motivati:

- Titolo 88 px: è il menu di un videogioco, il titolo è il suo punto focale; non è il titolo operativo di una dashboard.
- Colore sopra il budget da dashboard: proviene dall’illustrazione pixel della casa, richiesta dal brief.
- Corsivo nel titolo: stessa famiglia Georgia, enfasi sul tormentone specifico «mezz’ora»; il contenuto resta leggibile in due righe.
- Molti testi sotto 13 px: sono metadati e comandi secondari da 11–12 px; testo narrativo 17–19 px, con opzione grande. Nessun testo sotto 11 px nel menu controllato.

### Critica del render

ROUND 1

Seen in one second: casa pixel e promessa di una piccola avventura domestica.
Idea (one sentence): un mestolo diventa la reliquia e il segno grafico di un pomeriggio che non vuole finire.
Live thing: il salotto mostrato nel menu è la stanza in cui si entra giocando.
Layout words by section: menu=due campi / gioco=stanza e taccuino / dialogo=carta e scelte / ricompensa=reliquia.
Scores: design 7 · usability 7 · creativity 7 · content 8 → overall 7.1.
Caps applied: valutazione adattata a un gioco/app; non si applicano le quote fotografiche di una landing page.
Top three problems:
1. Etichette troppo piccole nel primo menu: alzate a 11 px.
2. Frame troppo pesante: eliminata l’ombra rigida.
3. Segni del pavimento fuori dalla parete destra: applicato clipping al raster del pavimento.

ROUND 2 / controllo finale

Seen in one second: titolo e Oikia riconoscibile; scelta primaria leggibile.
Idea (one sentence): la stessa piccola epica degli utensili passa dal logo alla ricompensa.
Live thing: stanza esplorabile e conseguenze reali sul taccuino.
Layout words by section: menu=due campi / telefono=colonna / dialogo=scelte leggibili.
Scores: design 7 · usability 8 · creativity 7 · content 8 → overall 7.4.
Caps applied: nessun FAIL residuo; giudizio interno, non una recensione esterna.
Top three problems rimasti:
1. Gli sprite sono ancora provvisori e poco personali: sostituzione pianificata, senza promettere somiglianza ai volti.
2. Il telefono richiede scorrimento per taccuino e comandi: accettato per una demo desktop-first.
3. I mobili non hanno occlusione separata davanti/dietro: miglioramento del renderer nella roadmap.

Il punteggio interno resta 7.4, senza arrotondarlo a una qualità “da premio”. Non sono necessarie modifiche estetiche ulteriori per provare il percorso richiesto.

## Limiti riproducibili

Firefox/Safari e dispositivi touch fisici non collaudati; i layout stretti sono verificati con Chrome. I controlli audio sono presenti e lo slider è testato, ma non è stato effettuato un ascolto umano della sintesi. Nessuna prova di accessibilità completa con screen reader. Il timer dei piatti ricomincia dopo ricarica o uscita dal lavello; lo stato temporaneo non è un salvataggio di minigioco.

Le scene successive a Ori non sono giocabili. Il lettore sviluppo non esegue effetti. Fumo a faccina, rampa, quadro segreto e variazioni audio boss/panico rimangono scritti o pianificati dove indicato. Per riprodurre tutti i controlli locali: `npm ci && npm run check && npm run test:e2e` con Chrome, oppure Chromium Playwright come descritto nel README.
