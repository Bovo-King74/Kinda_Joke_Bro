# Roadmap e stato effettivo

## Ora — fondazione v0.1

| Risultato | Scritto | Integrato | Verifica |
| --- | --- | --- | --- |
| Fonte DOCX, immagini, trascrizioni | Sì | Documentazione | Estrattore riproducibile e lettura visiva |
| Tre protagonisti, intro, portone e tutorial | Sì | Sì | Percorsi reali browser per tutti e tre |
| Salotto, ingresso, cucina | Sì | Sì | Collisioni e interazioni raggiungibili; verifica visiva |
| Ori, tre piatti, Mestolo e Spugna | Sì | Sì | Test dominio e browser, retry dialogo, ripresa partita |
| Inventario, deposito, cintura e memorie | Sì | Sì | Unicità, slot pieni e ritiro premio anche in UI |
| Orologio e soglia 18:00 | Sì | Sì, solo flag/annuncio | Salti di tempo verificati; scena Rebecca futura |
| Copioni dell’intera trama | Sì, 188 nodi in 13 file | 55 nodi/testi usati dalla demo | Schema, grafo, export TXT e matrice aggiornati |
| Spirito, JB, Rebecca, Gobbi e Baldi completo | Sì | No | Dati e percorso narrativo senza renderer; non gameplay |
| Piano KJB, boss pulizie ed epilogo | Sì | No | Copioni ed esiti dichiarativi; nessun minigioco finale |
| Debug e visualizzatore copioni | Sì | Solo sviluppo | Esclusi dalla produzione |

## Prossimo — il secondo HorcRox

Milestone concreta: aprire il corridoio del piacere, renderizzare ripostiglio e stanza di JB, collegare **Polaroid → Spirito → Batterie → JB → Telecomando Supremo**.

Usare i nodi e lo scambio atomico già scritti; aggiungere due ambienti e sprite, confermare la fuga dei medi e collaudare tutti i protagonisti, foto già scambiata e tasche piene. Il risultato atteso è una seconda porzione giocabile, non solo nuove schermate.

Prima di chiudere la milestone: confermare Giovanni/JB e i tratti dei ritratti; verificare se il grafo compatto corrisponde abbastanza all’Oikia reale.

## Dopo

- Integrare l’ingresso di Rebecca dopo il completamento della scena corrente, l’attesa diretta fino alle 18 e la distrazione di Baldi.
- Aprire bagni e zona difficile, collegare indizi e tre domande già scritte. Testare retry e ricordi mancanti senza blocchi.
- Aprire camere 1→2 soltanto con tre reliquie e integrare la rivelazione affettuosa del Piano KJB.
- Prototipare la gara finale separando caos e concentrazione; bilanciare sei zone, Ventaglio e poteri delle reliquie. Solo allora segnare il finale come giocabile.

## Futuro

Sprite più personali e quattro direzioni; mobili con occlusione; fumo a faccine; bagni e quadro segreto; rampe scricchiolanti facoltative; traccia fornita con provenienza e diritti chiari; supporto mobile più comodo e QA Firefox/Safari. Le migrazioni di salvataggio vanno introdotte quando esisterà un reale formato v2. Nessuna dipendenza da backend o AI generativa a runtime è pianificata.
