GATE: OPEN 29 (rounds used up)

# Revisione di Grafica.md — 28 novembre 2026

Implementate composizioni specifiche per le 14 stanze, superfici più quiete, arredi pertinenti e un sistema di texture pixel coerente; portone con tre sedi, banco continuo, oggetti domestici riconoscibili, soglie perimetrali, prompt contestuali, clic sulla sagoma reale, richiamo al passaggio del cursore, percorso di Esplora, dialoghi inferiori con ritratto e posa del parlante. Le silhouette di Baldi, Rebecca e Goat sono originali [PROPOSTA], con generatore e fonti conservati. Camera e HUD sono adattivi; i supporti della cucina trascinano le coordinate degli oggetti. Salvataggi validi v2 recuperati senza cancellare gli originali.

## Verifiche

- `npm run content:export`: PASS.
- `npm run check`: PASS; 77 test unitari, validazione/esportati, TypeScript e build. Vite avvisa dei bundle oltre 500 kB.
- Suite browser completa prima delle ultime rifiniture: 33/35; il percorso intero fino al finale passa in 7,6 minuti, incluse raccolte, enigmi, tre HorcRox, salvataggio/caricamento e finale. Due attese obsolete sul rapporto mobile 16:9 sono state aggiornate alla camera adattiva richiesta dall'audit.
- Ripetizione finale dei tre test di menu/pannelli a 390, 768 e 1440: 3/3 PASS.
- Ripetizione finale della suite grafica: 7/7 PASS, 31,4 secondi. Tutte le 14 stanze a 1440 e 390; Ingresso, Cucina e Camera 2 anche a 1024, 820, 768 e 320; dialogo Ori mobile. Nessun errore JavaScript, nessun overflow orizzontale. 41 catture di gioco, oltre al menu.
- La prima estensione delle catture ha incontrato una race nelle transizioni fullscreen; la fixture finale simula il completamento dell'API fullscreen, mantenendo stabile la finestra per queste sole catture. I test originali del fullscreen rimangono attivi e sono passati nella suite completa. Un errore nell'inizializzazione della fixture è stato corretto prima del risultato 7/7.
- `git diff --check`: PASS.

## Skill e limiti del gate

Tipo gaming / software, mondo giocabile Phaser. Sistema esistente conservato: crema, legno, salvia e ottone, Georgia e sans già presenti. Nessun nuovo deal di hero, shader, scena decorativa o momento promozionale: il soggetto della consegna è il gioco reale. Voce: italiano diretto, testi narrativi conservati, azioni brevi; nuove interpretazioni artistiche [PROPOSTA]. La guida e le piante sono in [ART_DIRECTION.md](../../art/ART_DIRECTION.md).

Il gate è stato eseguito tre volte sulla build: OPEN, 29 rilievi residui. Nessuna waiver; nessun file del kit modificato. I rilievi non sono dichiarati risolti. Molti prescrivono la struttura di una landing (hero, wrap, sezioni da 900 px, momenti di scroll), diversa dal menu e dal canvas di un gioco. Gli avvisi shader includono codice minificato di Phaser/Three e shader di libreria: non provano da soli un errore degli asset disegnati, che sono visibili nelle catture. Il controllo rileva zero visual vuoti nel fallback WebGL. I rilievi su pulsanti, proporzioni e sovrapposizioni del menu rimangono segnalati per una successiva revisione del menu.

### Tutti i FAIL aperti del gate

1. **shader-lint** — `compiled by div "gl_DrawID"` (1440 px): a shader uses "gl_DrawID" as a name (line 487: vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );): GLSL ES reserves it, so a strict GPU rejects the whole shader and the picture stays empty

2. **shader-lint** — `assets/index-Coy33JMs.js "this"` (1440 px): a shader uses "this" as a name (line 1: ),w=z[0].trim();w.indexOf("#define SHADER_NAME")>-1&&(L=w.substring(20))}I&&b&&A.push(new ): GLSL ES reserves it, so a strict GPU rejects the whole shader and the picture stays empty

3. **shader-lint** — `assets/index-Coy33JMs.js "active"` (1440 px): a shader uses "active" as a name (line 1: ),w=z[0].trim();w.indexOf("#define SHADER_NAME")>-1&&(L=w.substring(20))}I&&b&&A.push(new ): GLSL ES reserves it, so a strict GPU rejects the whole shader and the picture stays empty

4. **shader-lint** — `assets/index-Coy33JMs.js "__DEFAULT"` (1440 px): a shader uses "__DEFAULT" as a name (line 1: ),w=z[0].trim();w.indexOf("#define SHADER_NAME")>-1&&(L=w.substring(20))}I&&b&&A.push(new ): GLSL ES reserves it, so a strict GPU rejects the whole shader and the picture stays empty

5. **shader-lint** — `assets/index-Coy33JMs.js "__NORMAL"` (1440 px): a shader uses "__NORMAL" as a name (line 1: ),w=z[0].trim();w.indexOf("#define SHADER_NAME")>-1&&(L=w.substring(20))}I&&b&&A.push(new ): GLSL ES reserves it, so a strict GPU rejects the whole shader and the picture stays empty

6. **shader-lint** — `assets/index-Coy33JMs.js "__WHITE"` (1440 px): a shader uses "__WHITE" as a name (line 1: ),w=z[0].trim();w.indexOf("#define SHADER_NAME")>-1&&(L=w.substring(20))}I&&b&&A.push(new ): GLSL ES reserves it, so a strict GPU rejects the whole shader and the picture stays empty

7. **shader-lint** — `assets/index-Coy33JMs.js "enum"` (1440 px): a shader uses "enum" as a name (line 1: ),w=z[0].trim();w.indexOf("#define SHADER_NAME")>-1&&(L=w.substring(20))}I&&b&&A.push(new ): GLSL ES reserves it, so a strict GPU rejects the whole shader and the picture stays empty

8. **shader-lint** — `assets/index-Coy33JMs.js "__DIST__"` (1440 px): a shader uses "__DIST__" as a name (line 1: )}),98656:(c=>{c.exports=["#define SHADER_NAME GLOW_FS","precision mediump float;","unifor): GLSL ES reserves it, so a strict GPU rejects the whole shader and the picture stays empty

9. **button-styles** — `button#resume "Riprendi una partita"` (1440, 390 px): one button style (square, fill #3e3929, outline #8e7144) in 2 heights: 44, 51px ("Riprendi una partita" 51px, "Impostazioni" 44px)

10. **copy-fact** — `div#app > header.topbar > h1 "KJB Escape Room"` (1440 px): the first screen holds no number, price, date, place, platform or genre

11. **copy-actions** — `button#welcome-settings "Impostazioni"` (1440, 390 px): 4 actions in the hero ("Entra nella Oikia", "Riprendi una partita", "Impostazioni", "Crediti e fonti"); at most 2

12. **heading-scale** — `div#welcome > div.welcome-copy > h2 "Due minuti. Poi esci."` (1440, 390 px): an h2 at 80.6px, as large as the h1 (20px) or larger

13. **moment-none** — `(the page)` (1440 px): a gaming page (--type) deals no moment: every kind carries one, two on a long page (moments.md)

14. **hero-screen** — `div#welcome "Due minuti.Poi esci.Una porta chiusa, tr"` (1440 px): the hero ends at 765px on a 900px screen, 135px above the fold: it ends at the fold, 1px either way (SR-1)

15. **hero-screen** — `footer#footer "Kinda Joking Bro · Oikia, Bovolone · Un’"` (1440 px): 79px of the next section shows on the first screen (from 821px on a 900px screen): nothing below the hero shows at load (SR-1)

16. **section-height** — `footer#footer "Kinda Joking Bro · Oikia, Bovolone · Un’"` (1440 px): the section is 40px tall (0 screens), 860px short of one screen (900px): every section after the hero is one screen or two, 2px either way (SR-2)

17. **section-height** — `div#welcome "Due minuti.Poi esci.Una porta chiusa, tr"` (1440 px): the section starts at 96px, 96px below the screen grid (0 x 900px): sections start on whole screens (SR-2)

18. **one-section** — `footer#footer "Kinda Joking Bro · Oikia, Bovolone · Un’"` (1440 px): the screen at scroll 0px (stride 0) shows 40px of section 2 beside section 1: a screen shows one section (another may peek 8px, 24px WARN) (SR-4)

19. **one-section** — `div#welcome "Due minuti.Poi esci.Una porta chiusa, tr"` (1440 px): a <div> sits directly in <main>: every part of <main> is a <section> (SR-4)

20. **one-heading** — `div#welcome > div.welcome-copy > h2 "Due minuti.Poi esci."` (1440 px): the hero holds an h2 (1): its heading is the h1, and an h2 opens the next section (SR-5)

21. **container-edges** — `div#welcome "Due minuti.Poi esci.Una porta chiusa, tr"` (1440 px): the content of section 1 runs 24px from the left and 102px from the right (read from its outermost blocks: no .wrap): 24 and 102px are not one margin; the margin is 64-120px at 1440px (one container, equal margins, 2px either way) (SR-6)

22. **container-edges** — `div#app > header.topbar "KJB Escape RoomSchermo intero"` (1440 px): the nav's content runs 24px from the left and 24px from the right (read from its outermost blocks: no .wrap): the margin is 64-120px at 1440px (one container, equal margins, 2px either way) (SR-6)

23. **container-edges** — `a.skip-link "Vai al gioco"` (1440 px): a <a> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)

24. **container-edges** — `div#app "KJB Escape RoomSchermo interoDue minuti."` (1440 px): a <div> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (and 2 more like it: "Due minuti.Poi esci.Una ", "Kinda Joking Bro · Oikia") (SR-6)

25. **container-edges** — `button#fullscreen "Schermo intero"` (1440 px): a box runs 1294-1416px, outside the container lines of the nav at 24-1338px: full width is for background layers and grounds only (SR-6)

26. **container-edges** — `div#welcome > div.welcome-copy > h2 "Due minuti.Poi esci."` (1440 px): the h2 starts 874px right of the container's left: every h1 and h2 starts on it, 2px either way (SR-6)

27. **container-edges** — `div#welcome > div.welcome-art` (1440 px): a box over half the container wide runs 24-826px, not on the container's lines at 24-1338px (SR-6)

28. **spill** — `div#welcome > div.welcome-art > div.welcome-relics > img:nth-of-type(3) "img: Il panino impossibile"` (390 px): runs 13px past the bottom edge of the panel it sits on (div#welcome > div.welcome-art > span.menu-character)

29. **container** — `page` (1440, 390 px): no .wrap

### WARN conservati

- **copy-headings** — `div#welcome > div.welcome-copy > h2`: "Due minuti. Poi esci." names no product, part, place or section (the one brand line a page may have). Conservato nel rapporto del menu; non equivale a PASS.
- **copy-buttons** — `button#fullscreen`: "Schermo intero" does not start with a verb (book, buy, try, start, get, see...) (and 4 more like it: "Entra nella Oikia", "Riprendi una partita", "Impostazioni", "Crediti e fonti"). Conservato nel rapporto del menu; non equivale a PASS.
- **label-centre** — `button#new-game`: its label sits 174px off-centre (21px of room at the left, 195px at the right) (and 1 more like it: "Riprendi una partita"). Conservato nel rapporto del menu; non equivale a PASS.
- **moment-none** — `(the page)`: a gaming page (--type) deals no moment: every kind carries one, two on a long page (moments.md). Conservato nel rapporto del menu; non equivale a PASS.
- **skip-link** — `a.skip-link`: the first Tab stop is "Vai al gioco", not a skip link: a keyboard user tabs through the whole nav on every visit. Conservato nel rapporto del menu; non equivale a PASS.
- **share-meta** — `head`: the head lacks twitter:card: a shared link shows no picture or title of its own. Conservato nel rapporto del menu; non equivale a PASS.
- **off-grid** — `div#welcome > div.welcome-art`: left edge at 19px, 3px off the page margin at 16px (8 elements, like h1). Conservato nel rapporto del menu; non equivale a PASS.
- **photo-weight** — `div#welcome > div.welcome-art > img`: a photograph is 3x or more wider than drawn on the phone, with no srcset: menu-oikia.png is 1672px (3120 KB) for a 352px frame; on a phone it arrives late and its frame shows only its ground until then. Conservato nel rapporto del menu; non equivale a PASS.
- A 320 px: **fold-cut** — the hero's button "Impostazioni" is cut by the bottom of the first screen (16px of its 44px below the fold).

## Prestazioni: FAIL, 10 righe e 2 WARN su due risoluzioni

| Misura | 1440 | 390 |
|---|---:|---:|
| Trasferimento totale | 4051,4 KiB — FAIL | 4049,3 KiB — FAIL |
| Immagini totali | 3313,8 KiB — FAIL | 3313,8 KiB — FAIL |
| Immagine maggiore, menu-oikia.png | 3120,1 KiB — FAIL | 3120,1 KiB — FAIL |
| JavaScript analizzato | 2662,3 KiB — FAIL | 2662,3 KiB — FAIL |
| Immagini senza width/height espliciti | 8 — FAIL | 8 — FAIL |
| Layout shift | 0,000 — PASS | 0,000 — PASS |
| FCP CPU relativo | 84 ms | 80 ms |
| LCP CPU relativo | 108 ms | 100 ms |
| Richieste fallite | 0 | 0 |
| WebGL live | 1 | 1 |

WARN: atlante mostrato a dimensioni inferiori alle naturali; su mobile anche artwork del menu sovradimensionato. La compressione dell'immagine di menu e la riduzione dei bundle restano da fare: non è dichiarata conformità prestazionale alla skill. Non sono stati rimossi framework o dipendenze preesistenti durante una revisione grafica del gioco.

I controlli di layout/consistency inclusi nel gate sono a 1440 e 390 con sweep intermedi; il controllo del mondo alle altre risoluzioni è nella suite e2e, non una dichiarazione di PASS delle regole marketing. La modalità quick non controlla l'intero elenco scroll/hover/forms/reduced-motion: i controlli omessi sono registrati nel JSON originale del gate. Il gioco non introduce moduli di invio o servizi remoti.

## Materiali e validazione umana

Nessun fatto commerciale assunto, nome coniato, contatto .example, fotografia stand-in o client slot aggiunto. Gli asset originali e le fonti narrative restano conservati. Nessun dominio canonico fornito: la build è locale. Le nuove silhouette richiedono approvazione artistica del gruppo. Le piante esportate sono schematiche, non bozzetti dipinti a mano. Non sono stati svolti test su telefono fisico o il riconoscimento con cinque persone proposto nell'audit; recitazione ed espressioni definitive restano una fase artistica da validare. Il rapporto non dichiara chiusa ogni voce produttiva di Grafica.md.
