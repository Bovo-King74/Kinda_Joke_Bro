# Skill e strumenti effettivamente usati

## Inventario della sessione

| Skill disponibile | Impiego |
| --- | --- |
| `design-taste-frontend` | Letti SKILL.md, guida app screens e critica. Applicati gerarchia, contenuti specifici, stati, tastiera, riduzione movimento, screenshot e ciclo look/fix. Eseguiti inspector e lint reali. |
| `sites:sites` | Letti SKILL.md e riferimento preview locale. Applicato il caso **local-only**: repository esistente, stack richiesto, verifica via server locale. Nessuna registrazione, sincronizzazione Sites o pubblicazione, perché il brief richiede un progetto locale e il push Git. |
| `stageshow` | Presente, non invocata: stiamo costruendo un gioco reale, non un’illustrazione di UI finta. |
| `find-skills`, `skill-installer` | Presenti nel catalogo, non invocate: nessuna installazione necessaria. |
| `plugin-management:plugin-management` | Disponibile, non invocata: nessun servizio esterno manca per completare questo lavoro. |
| `sites:sites-remix` | Disponibile, non pertinente: nessun Site sorgente da remixare. |
| `work-pets:create-pet`, `work-pets:pets`, `work-pets:update-pet` | Disponibili, non pertinenti al gioco dell’Oikia. |

Le directory locali `.agents/skills` contengono design-taste-frontend, find-skills e stageshow. Gli altri pacchetti sopra sono quelli esposti dal catalogo della sessione. Nessun pacchetto `benjitaylor/skills` è stato trovato tra quelli disponibili; non sono stati inventati nomi o dichiarate invocazioni inesistenti.

La direzione pixel calda e top-down era già fissata dal brief: non è stato effettuato un sorteggio di layout da dashboard/landing page. La skill è stata adattata alla cornice e ai pannelli di un gioco; non sono stati imposti grafici, fotografie decorative o un framework UI. Gli avvisi relativi a dimensione del titolo da gioco e colore dell’illustrazione sono discussi in QA.

## Capacità richieste e alternative

| Capacità | Strumento effettivo | Limite |
| --- | --- | --- |
| DOCX, celle e immagini | Python standard library (`zipfile`, `ElementTree`), `view_image`, script riproducibile di estrazione | Nessuna skill DOCX dedicata disponibile; letto anche il testo della tabella incorporata come PNG |
| Sviluppo gioco web | Phaser 3.90, TypeScript, Vite, fonti ufficiali consultate | Nessuna skill giochi web dedicata nel catalogo |
| Narrative design | JSON validato, 188 nodi, schema, export e matrice | Nessuna skill narrativa dedicata; contenuti scritti nel progetto |
| UI / direzione artistica | design-taste-frontend, CSS, HTML dialog e screenshot | Regole di dashboard adattate al gioco, senza fingere una landing page |
| Animazioni e interazioni | Phaser, CSS, gestione focus e preferenze | Frame minimi, non un set finale a quattro direzioni |
| Asset grafici/audio | Raster canvas e silhouette originali, Web Audio | Imagegen disponibile ma non necessario; traccia originale del DOCX assente |
| Test/browser | Vitest e Playwright con Chrome installato, inspector della skill | Nessuna skill Playwright dedicata; nessun tool browser nativo esposto nella sessione |
| Architettura e documentazione | Moduli di dominio puri, Markdown e CI | Nessun backend o editor completo introdotto |

È stata valutata una skill riutilizzabile per NPC/quest: al momento una guida concreta in `CONTENT_GUIDE.md` è sufficiente, mentre ID e controller della demo sono ancora in evoluzione. Non è stata creata né dichiarata attivata alcuna skill locale. Non serviva pertanto invocare una skill-creator; normali Markdown di progetto non vengono presentati come skill installate.
