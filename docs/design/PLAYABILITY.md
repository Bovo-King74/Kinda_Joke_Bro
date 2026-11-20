# Giocabilità: confronto di criteri con Zelda

Il gioco è completabile dall’inizio al finale con tutti i tre archi. Questo non equivale alla qualità produttiva di Zelda, né certifica divertimento o durata per una persona che non conosce le soluzioni. Il riferimento è il ciclo **osservare → capire un’azione → agire → vedere un cambiamento → ricordarlo** delle avventure esplorative; non sono copiati personaggi, mappe, musiche o simboli della serie. La lore della Oikia rimane quella del DOCX.

| Criterio | Evidenza in KJB | Intervento / limite |
|---|---|---|
| Orientamento | 14 stanze con porte reciproche; mappa e camminata con collisioni | Diario con prossimi passi contestuali. Le targhette restano necessarie dove le porte dipinte non coincidono con il grafo. |
| Scelta del percorso | Tre HorcRox indipendenti, sei ordini × quattro protagonisti verificati nel dominio | Nessun favore a pagamento obbligatorio. Le 24 permutazioni sono prove logiche, non 24 playtest umani. |
| Leggibilità delle azioni | E, clic, menu Esplora; prossimo bersaglio unico per prompt e azione | Gli oggetti raccolti o annotati sono identificati nel menu; i marker risolti sono attenuati. Non si eliminano indizi rileggibili. |
| Apprendimento | Indizio ambientale, prova, feedback; Leati dà tre livelli di aiuto | I prossimi passi indicano una persona o un luogo senza anticipare la parola da decifrare. |
| Memoria del giocatore | Diario, inventario, ricetta, parole nella cintura | Il diario resta consultabile; la cintura mantiene il focus. Non serve ricordare tutto fuori dal gioco. |
| Recupero dall’errore | Retry delle prove, soglia sicura, depositi, ricette atomiche | Nessun oggetto chiave scartato e niente reset dei round già vinti. Il salvataggio prima del finale è mantenuto. |
| Ritmo | Esplorazione, dialoghi, ballo, ricerca, duello e finale | Pause e assistenza evitano tempi reali obbligatori. La varietà dei presenter non equivale a un sistema fisico/combat complesso. |
| Controllo | Tastiera, clic e touch; collisione sui piedi, camere nelle stanze grandi | Tastiera verificata; controller e rimappatura non implementati. Nessuna certificazione su dispositivi mobili fisici. |
| Curiosità | Dodici segreti canonici e tre nuovi ricordi facoltativi | Gli easter egg non danno potere, monete o vantaggi nel grado finale. |
| Risposta sensoriale | Animazioni JSON, effetti, indizi visivi e audio separato | Audio lento/assente non blocca il percorso. Tre NPC restano provvisori e i mobili non hanno occlusioni indipendenti. |

## Percorso e feedback

```mermaid
flowchart LR
    E[Esplora la Oikia] --> I[Osserva un indizio]
    I --> D[Diario: prossimo passo]
    D --> A[Persona, oggetto o prova]
    A --> F[Feedback e salvataggio]
    F --> E
    A --> R[Errore: indizio o retry]
    R --> A
    F --> H[Tre HorcRox decifrati]
    H --> G[Gara finale e uscita]
```

## Playtest umano ancora necessario

Consegna a una persona una partita nuova, senza soluzione aperta. Osserva se trova un primo obiettivo, capisce la distinzione fra zaino e cintura e riconosce un oggetto già raccolto. Quando si ferma, registra luogo e aspettativa senza suggerire subito la risposta. Chiedi poi di interrompere, ricaricare e descrivere il passo successivo. Ripeti almeno una prova a tempo e una assistita, una sessione senza audio e una con testo grande.

Annota tempo prima della prima azione significativa, richieste di aiuto, interazioni involontarie, punti in cui torna sui propri passi senza motivo, tentativi necessari e capacità di riprendere dopo il caricamento. Non vengono inventati punteggi o risultati: queste misure sono ancora da raccogliere. La durata di 90–150 minuti della proposta non è certificata dall’automazione che conosce già gli enigmi.

## Easter egg — spoiler

Tutti sono [PROPOSTA], autorizzati come aggiunte umoristiche facoltative il 19 novembre 2026.

1. **Ingresso, cartellino del vaso:** un vaso con caschetto ha smesso di farsi rompere dagli avventurieri. Vignetta originale prodotta con imagegen; provenienza e prompt in [GENERATED](../assets/GENERATED.md).
2. **Salotto, computer al 99%:** ricalcolare il tempo aggiunge una riunione ai famosi due minuti del KJB.
3. **Cucina, coperchio misterioso:** la posa da tesoro trovato rivela soltanto un altro piatto sporco, «oggetto leggendario» lavabile in lavastoviglie.

Puoi trovarli con E/clic o Esplora. Ogni ricordo compare una sola volta nel diario e resta rileggibile; i test ne verificano il salvataggio e l’assenza di premi duplicati. Gli ID sono `egg-vaso-in-ferie`, `egg-aggiornamento-eterno` e `egg-tesoro-del-lavello` nelle flag dello stato, compatibili con i salvataggi v1 esistenti.
