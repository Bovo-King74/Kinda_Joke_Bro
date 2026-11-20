# Modificare i contenuti

La fonte narrativa primaria è il DOCX Oikia conservato in `docs/source/`. Il README della vecchia demo è un documento storico.

- `content/dialogues/it/story.json`: dialoghi, autore della battuta, riferimento alla fonte, `proposal`.
- `content/challenges.json`: dissing, 15 domande del quiz, sequenze, acrostico e abbinamenti. Nuovi testi [PROPOSTA].
- `content/rooms.json`: dimensioni, immagini, ostacoli, porte e punti; non dedurre nuove porte dalle illustrazioni.
- `content/characters.json`: protagonisti e associazione degli atlanti. Non identificare JB con Nanni.
- `content/items.json`: oggetti dello zaino. Chiavi e HorcRox restano fuori dai cinque slot.
- `content/quests.json`: parole, riferimenti e tre livelli di aiuto.
- `content/clues.json` / `secrets.json`: osservazioni e segreti verificati.
- `content/easter-eggs.json`: tre ricordi facoltativi [PROPOSTA], ID, stanza, testo e illustrazione opzionale. I punti corrispondenti in `rooms.json` usano `kind: "easter-egg"`.
- `content/objectives.json`: testi [PROPOSTA] dei prossimi passi; la selezione dipende dallo stato in `src/domain/objectives.ts`.

Dopo una modifica:

```sh
npm run content:export
npm run check
npm run test:e2e # per UI, porte o progressione
```

I TXT in `narrative/scripts/it/` e `docs/COVERAGE.md` sono generati: non curarli a mano. Il validatore controlla porte reciproche, coordinate libere, percorsi verso ogni punto, riferimenti a oggetti, fonti dei dialoghi, quattro protagonisti e frase finale.

Per aggiungere un nuovo tipo di interazione, implementarne la transazione nel dominio e il controllo UI corrispondente. Non assegnare ricompense modificando direttamente il DOM. Conservare gli ID per non rompere i salvataggi; per modifiche incompatibili aumentare la versione e mantenere la copia precedente recuperabile.

I fondali runtime possono essere sostituiti mantenendo topologia e punti. Prima di cambiare collisioni controllare piedi, ostacoli, spawn e tutti i percorsi. Non lanciare l’importazione asset sopra ritocchi non salvati: ricopia le risorse originali dallo ZIP.

Gli easter egg sono esportati anche in `narrative/scripts/it/easter-eggs.txt` e nella matrice. Mantieni `proposal: true`; gli ID salvati non vanno rinominati senza una strategia di compatibilità. Non incrementano il contatore dei segreti canonici.
