# Decisioni provvisorie e questioni aperte

Tutte le scelte di questa tabella sono reversibili [PROPOSTA], salvo gli elementi attribuiti espressamente alla fonte.

| Problema | Soluzione v0.1 | Motivazione | Impatto / conferma |
| --- | --- | --- | --- |
| Nome Murder Mistery, nessun omicidio | Conservare il repository e raccontare il mistero del Piano KJB | Rispetta la trama esistente | Non aggiungere vittime arbitrariamente |
| «Rubino per Nintendo DS» | Pixel art top-down di ispirazione epoca GBA, tutta originale | Corregge il riferimento tecnico senza copiarne gli asset | Non riprodurre sprite o UI Nintendo |
| Roxcrux / HorcRox | HorcRox visualizzato; ID `ladle`, `remote`, `cup` | Cambiare il nome non rompe i salvataggi | Nome ancora da confermare |
| Repo sostanzialmente vuoto | TypeScript 5.9.3, Vite 8.3.8, Phaser 3.90.0; lockfile | Combinazione verificata con build e browser; Phaser 3 è il ramo usato dal template ufficiale consultato | Non è dichiarato “Phaser più recente”: il registry offre anche il ramo 4 |
| Abilità dei protagonisti | Solo l’album di Matteo; movimento e Ricorda comuni | Fonte incompleta per gli altri | Voci di Orfeo/Giovanni proposte, poteri da definire |
| Giovanni e JB | ID e personaggi separati | Ambiguità della fonte | Confermare se correlati o identici prima di un’eventuale migrazione |
| Fotografie del DOCX | Associazioni lette dalle righe XML, sprite stilizzati originali | Riferimento documentale chiaro, nessuna deduzione dal volto | Futuri ritratti personalizzati da approvare |
| Nessuna pianta definitiva | Grafo compatto; tre stanze renderizzate | Percorso breve e verificabile | Rivedere dimensioni e collegamenti con una pianta reale |
| Batterie scariche | Quasi scariche ma sufficienti a JB | Evita una nuova quest obbligatoria | Etichetta modificabile senza cambiare ID |
| Polaroid e Ricorda per tutti | Tavolino comune, memoria permanente; album di Matteo come vantaggio | Nessun protagonista bloccato | La foto scambiata non cancella il ricordo |
| Fonte del Biscotto | Barattolo libero; anche Tommy lo offre, sempre lo stesso ID | Tutorial comprensibile, nessun circolo | Non viene consumato nella dimostrazione |
| Fonte del Ventaglio | Menù piegato nel cassetto libero della cucina | Preparazione del boss senza prerequisiti circolari | Il Ventaglio non ha ancora un uso giocabile |
| Orologio e 18:00 | 17:10 iniziali; 5 s attivi/minuto, attesa istantanea di 10 minuti | Tempo leggibile e testabile, nessuna attesa lunga | Scena Rebecca futura, flag già implementato; vedi GAME_DESIGN |
| Pazienza/Fiducia | 6/0 iniziali, soglia Fiducia 3, retry a Pazienza 0 | Regole esplicite senza fallimento permanente | Parametri da bilanciare; conseguenze dichiarate per scelta |
| Fuga dei medi non descritta | Uscita +2 minuti | Regola semplice e non bloccante | Solo scritta; verificare preferenza autoriale |
| Fuga dei difficili | Reazione d’ansia, poi restare o interrompere | Conserva il tono della fonte e consente una pausa | Non viene implementata una trappola permanente |
| Inventario pieno | Cinque slot e deposito, cintura reliquie separata | Nessun premio perso, nessun oggetto essenziale distrutto | Confermare l’interfaccia del deposito |
| Duplicazione/scambi | `acquired`, memorie/reliquie uniche, scambi atomici | Ripetere un’interazione non moltiplica le ricompense | Test di dominio e UI con tasche piene |
| Gobbi mente e UI chiara | Bugie nella voce; interpretazioni esplicite nelle scelte | L’enigma rimane risolvibile | L’easter egg della verità è successivo e facoltativo |
| Barra della Tazza non definita | Concentrazione, separata dal caos | «Ripristina» non deve riempire la barra di sconfitta | Solo specifica futura; numeri da bilanciare |
| Finale KJB | Cena infinita, tutti un po’ complici eccetto Rebecca | Mantiene il finale affettuoso proposto | Da confermare prima di integrare il boss |
| Musica nominata, file assente | Conservare il titolo nel catalogo, motivo sintetizzato originale | Avvio autonomo senza recuperi o licenze inventate | Eventuale sostituzione con file autorizzato |
| Contenuti in JSON | Zod e grafo dichiarativo, export TXT | Fonte unica leggibile dal gioco e dagli autori | Niente YAML parser, Ink o editor complesso al momento |
| Salvataggio incompatibile | Protezione, spiegazione, copia prima del nuovo avvio | Non sovrascrivere dati illeggibili | Nessuna migrazione finché non esiste un formato precedente reale |
| Pubblicazione | Lavoro nel repository; commit principali e push finale richiesti dall’utente | La richiesta successiva aggiorna il “non push” del prompt | Nessuna pubblicazione su Sites o hosting |

## Riferimenti tecnici consultati

- [Template ufficiale Phaser + TypeScript + Vite](https://github.com/phaserjs/template-vite-ts/blob/main/package.json).
- [Configurazione del gioco Phaser](https://docs.phaser.io/phaser/concepts/game).
- [Guida Vite e requisiti Node](https://vite.dev/guide/).
- Versioni disponibili verificate anche con `npm view`; dipendenze effettive riproducibili in `package-lock.json`. Node 24.21.0 soddisfa i requisiti; non si dichiara di aver collaudato ogni versione di Node ammessa.
