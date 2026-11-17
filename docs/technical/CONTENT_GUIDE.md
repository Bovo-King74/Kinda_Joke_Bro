# Guida ai contenuti

## Una battuta, un solo posto

Apri `content/dialogues/it/tommy.json`, cerca `tommy.interrupted` e cambia soltanto `text`. Poi:

```sh
npm run content:export
npm run check
```

Il gioco legge il JSON; TXT e matrice diventano gli export della stessa modifica. Per un testo della fonte evita di lasciare `provenance: "fonte"` dopo averlo riscritto: usa `proposta` o `misto`. Non modificare né il DOCX né gli export per aggiornare una battuta.

## Forma di un nodo

Questo è un esempio valido per lo schema corrente. Aggiungilo al copione di Tommy con un ID nuovo; `entry: true` lo rende una radice autoriale consultabile. Per usarlo in gioco collegalo da una scelta o dagli ingressi contestuali e imposta `integrated: true` solo dopo il collegamento.

```json
{
  "id": "tommy.example",
  "scene": "living",
  "speaker": "tommy",
  "text": "Aspetta il prossimo boccone, poi ne parliamo.",
  "when": [],
  "onExhausted": null,
  "entry": true,
  "integrated": false,
  "tags": ["esempio"],
  "provenance": "proposta",
  "choices": [{
    "id": "leave",
    "label": "Ti lascio mangiare",
    "tone": "azione",
    "when": [],
    "effects": [],
    "next": null
  }]
}
```

File: `{id, title, note, nodes, notApplicable}`. Gli ingressi vengono valutati **nell’ordine dell’array**: post-finale prima, poi completata/attiva/non disponibile, infine primo contatto. Una radice senza condizioni prima di tutte le altre le nasconderebbe. Le transizioni di sconfitta devono essere dichiarate in `onExhausted`, non costruite come stringhe implicite.

| Condizione | Esempio | Significato |
| --- | --- | --- |
| flag | `{"op":"flag","id":"tutorial_done","value":true}` | Stato di quest/evento |
| item | `{"op":"item","id":"cookie","value":true}` | Oggetto nelle tasche, non al deposito |
| relic | `{"op":"relic","id":"ladle","value":true}` | Reliquia in cintura |
| memory | `{"op":"memory","id":"shared_dinner","value":true}` | Ricordo disponibile anche dopo lo scambio |
| hero | `{"op":"hero","id":"matteo"}` | Variante del protagonista |
| time | `{"op":"time","minutes":1080}` | Almeno le 18:00 |
| stat | `{"op":"stat","id":"trust","min":3}` | Soglia della barra nel tentativo corrente |

Tutte le condizioni di un array sono in AND. Per un’alternativa usa due scelte o ingressi, senza introdurre espressioni JavaScript. `value:false` copre l’assenza esplicita. Non duplicare testi identici per ogni combinazione del mondo.

Effetti ammessi: `flag`, `give`, `exchange`, `relic`, `memory`, `advance`, `stat`, `resetDuel`, `signal`. Guarda `ori.reward`, `spirit.offer` e `tommy.defeat` per esempi funzionanti. `next:null` termina la conversazione; ogni altra destinazione deve esistere. Una scelta con `signal:dishes` deve avere già attivato `ori_active`. `signal:boss` è solo predisposto e non va esposto nella demo.

## Aggiungere un NPC

1. Aggiungi una scheda in `content/characters/cast.json`: ID, nome, ruolo, difficoltà, stanza, colore, descrizione, abilità e provenienza. `playHint` è il testo breve di selezione dei protagonisti.
2. Crea `content/dialogues/it/<id>.json` con ingressi ordinati, nodi, scelte e ragioni degli stati non applicabili. Usa gli ID di stanze, oggetti e flag esistenti, oppure estendili esplicitamente nello schema.
3. Per integrarlo, aggiungi un’interazione `kind:"npc"` in `src/game/maps.ts`, una texture originale in `HouseScene.create` e un attore nella stanza. Il routing generico seleziona automaticamente il suo ingresso. Nessun nuovo gestore per ogni battuta.
4. Se introduce una quest, aggiungi condizioni e flag come sotto. Esporta, valida e prova primo contatto, errore, retry e visita dopo la ricompensa.

La scena di Baldi è deliberatamente instradata al confine demo: rimuovi quel caso in `App.interact` solo quando le sue quest e stanze saranno davvero integrate.

## Oggetto, reliquia o memoria

Gli ID sono un allowlist esplicito in `schema.ts`: aggiungi lì il nuovo ID, poi la sua scheda in `content/items/items.json` o `relics.json`. Questo piccolo cambiamento evita refusi che creano oggetti invisibili. Aggiorna eventuali migrazioni per i vecchi salvataggi prima di distribuire cambiamenti incompatibili.

Un esempio esistente completo è `fan`: ID in schema, scheda oggetto, nodo `environment.fan`, oggetto mappa `fan`, icona in `src/ui/icons.ts`. `give` gestisce duplicati e deposito automaticamente. Non rimuovere un oggetto chiave per fare spazio. Per uno scambio usa `exchange`, mai due callback UI indipendenti.

Per un nuovo ricordo aggiungi l’ID in `memoryIds`, l’effetto `memory` nel JSON e titolo/descrizione nel taccuino UI; per molte nuove memorie sposta quel catalogo in JSON come miglioramento successivo. Le quattro attuali non richiedono un framework.

## Stanza e quest

Stanza: ID in `roomIds`, scheda con collegamenti in `content/rooms/rooms.json`, poi — quando giocabile — layout e spawn in `maps.ts`, sfondo in `art.ts`, texture e attori nella scena. Aggiungi la nuova stanza alla lista delle texture in `HouseScene.create`. Il debug legge automaticamente le schede con `integrated:true`. Ogni interazione deve avere almeno un punto raggiungibile fuori dai solidi; il test di flood fill rileva stanze isolate e mobili che bloccano un obiettivo.

Quest: scheda in `content/quests/quests.json` con condizioni di accesso/completamento e ricompense esistenti. Aggiungi i flag necessari in `schema.ts`, effetti ai nodi e aggiornamento dell’obiettivo UI se appartiene alla demo. I flag sono l’unica verità del progresso: non introdurre un secondo stato duplicato. Il controller aggiorna solo ciò che è realmente successo, come `finishDishes`.

## Abilità e minigiochi

Non assegnare poteri definitivi a Orfeo/Giovanni. Una proposta di abilità può essere prima una scelta condizionata a `hero`, con conseguenze normali e alternativa accessibile a tutti (modello: `tommy.remember`). Se serve un nuovo tipo di effetto, estendi schema ed engine con un ramo esplicito e un test, senza codice eseguibile nei JSON.

Un nuovo minigioco usa un segnale ammesso, un controller UI/Phaser e una funzione di completamento nel dominio che controlli i prerequisiti. La scena decide l’esito; non introdurre scelte di produzione «vinci/perdi» come quelle usate soltanto per descrivere il boss futuro.

## Verifiche prima di segnare “integrato”

`content:export` e `content:validate` controllano forma e grafo; `content:check` impedisce divergenze. I test di dominio verificano gli effetti, mentre `test:e2e` usa il browser e il salvataggio locale. Aggiorna copertura, roadmap e QA quando un contenuto diventa giocabile. Un nodo presente nel visualizzatore di sviluppo rimane soltanto scritto.

Per riestrarre la fonte originale, senza dipendenze Python aggiuntive: `python3 scripts/extract_source.py`. La trascrizione manuale delle immagini non viene sovrascritta.
