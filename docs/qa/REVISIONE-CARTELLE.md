# Revisione delle cartelle del progetto privato

## Visibilità osservata prima del rilascio

Durante il controllo prima del push, GitHub ha restituito `visibility: PUBLIC` e `isPrivate: false` per `Bovo-King74/Kinda_Joke_Bro`. I media e i documenti già tracciati risultavano quindi accessibili pubblicamente. Il push del bundle è stato sospeso in quel momento. Una successiva modifica della visibilità limita gli accessi futuri, ma non ritira copie già scaricate.

## Risultati prioritari

- **Dipendenze.** Sul lockfile di questa revisione, `npm audit --json` segnala quattro voci moderate e una bassa. Le quattro moderate riguardano `colord`, `i18next`, `i18next-http-backend` e la dipendenza diretta `phaser3-rex-plugins` che eredita segnalazioni transitive. La voce bassa riguarda `minimatch`. Il conteggio indica pacchetti segnalati. Il gioco usa `colord` per i colori interni e importa da Rex un componente Label. Questa verifica non dimostra che un file di salvataggio o un’azione del giocatore raggiungano le funzioni interessate. Ricontrollare gli aggiornamenti compatibili e la navigazione prima di cambiare il lockfile.
- **Distribuzione macOS.** Il bundle arm64 convenzionale contiene un singolo binario di oltre 200 MB. La copia alla radice porta con sé tutto il gioco in parti da massimo 48 MiB, verifica SHA-256 e firma dopo l’estrazione e funziona offline. La firma locale non fornisce notarizzazione Apple. Gatekeeper e le politiche aziendali possono limitare l’avvio su altri Mac. Intel e Windows richiedono build proprie.
- **Privacy e licenze.** Foto, voci, nomi, documenti sorgente e campioni NPC sono presenti nel progetto privato e nella sua cronologia. La MIT riguarda il codice originale. Per i campioni MyInstants manca una licenza di ridistribuzione nel materiale ricevuto. Tenere privato questo repository e continuare a esportare i soli sorgenti nella copia pubblica.
- **Manutenzione.** Distribuire la build dentro Git aumenta la dimensione dei cloni e della cronologia. Ogni nuova build ha una cache distinta sul Mac. Lo spazio occupato dalle vecchie versioni può crescere nel tempo. I salvataggi vivono nel profilo Electron, separato dalla cache del lanciatore.

## Copertura per cartella

| Cartella | Controllo e difficoltà riscontrata |
|---|---|
| `.github/` | La CI usa Node 24, verifica contenuti e test browser. Le Actions utilizzano tag di versione invece di revisioni immutabili. La pipeline Linux non collauda la firma macOS. |
| `.taste-skill/` | Screenshot e rapporti visivi sono tracciati. Verificare che nuove catture non contengano dati personali prima di condividerle. |
| `content/` | JSON usati per testi, stanze e attribuzioni. La convalida rileva riferimenti mancanti. I dati dei personaggi possono identificare persone anche senza foto. |
| `desktop/` | Il renderer usa sandbox e isolamento del contesto, Node è disabilitato. Il protocollo ammette l’host locale previsto e verifica il percorso. La firma e le risorse del bundle richiedono una verifica dopo ogni compilazione. |
| `src/` | Esaminati confini fra dominio, renderer, mixer e UI. Alcune schermate costruiscono HTML dinamico. Continuare a sottoporre i testi importati a escaping e validazione. L’import dei salvataggi applica un limite di 5 MB. |
| `public/` | Le risorse entrano nella build distribuita. Le foto dei crediti e gli audio rimangono estraibili da chi riceve l’app. |
| `docs/` | Contiene fonti originali, allegati, immagini e rapporti di test. Le verifiche storiche si riferiscono alla build descritta in ciascun rapporto. |
| `narrative/` | I copioni sono generati dai JSON. Modificarli a mano li rende incoerenti e l’export successivo sovrascrive le modifiche. |
| `scripts/` | Gli importatori copiano o rigenerano asset e documenti. Eseguire gli import solo con materiali fidati e verificare il diff prima di conservarli. |
| `tests/` | Le fixture isolano i salvataggi di prova. I test su Chrome e in modalità assistita non misurano esperienza umana, Gatekeeper o compatibilità Intel. |
| `tools/` | La copia vendorizzata di Liquid Glass include licenza e revisione. Il controllo npm non esamina codice vendorizzato fuori dal lockfile. |
| `reference/` | Directory locale esclusa da Git con materiale originale, master vocali e archivi. Non aggiungerla automaticamente agli export pubblici. |
| `node_modules/` | Installazione locale rigenerabile dal lockfile. L’audit npm copre avvisi noti, non il comportamento completo del codice installato. |
| `build/` | Include build pregresse, test e ZIP. Per il rilascio usare il risultato della compilazione corrente e confrontare le risorse con la build web. |
| `Kinda Joke Bro.app/` | Controllare permesso di esecuzione, firma, hash del contenuto e avvio dalla copia estratta da GitHub. I dati personali inclusi nel gioco restano nel bundle. |
| `.git/` e radice | Cronologia privata, manifest, lockfile e configurazioni di build. Nessun file con i comuni nomi di chiavi private o configurazioni .env è emerso dalla verifica dei nomi dei file sorgente. Questo controllo non è una scansione dei segreti in tutti i commit. |
