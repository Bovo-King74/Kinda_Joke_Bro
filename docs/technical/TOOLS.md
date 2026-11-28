# Strumenti dell’evoluzione · 22 novembre 2026

Il runtime resta Phaser 3.90, TypeScript e Vite. Nessun backend o multiplayer online. Versioni effettive fissate in package-lock.json, non copiate dalle specifiche.

| Strumento e documentazione primaria | Stato concreto |
|---|---|
| [React Three Fiber](https://github.com/pmndrs/react-three-fiber) | 9.8.2 installato con React/ReactDOM 19.3.1. Presentazione del menu isolata in `src/ui/menuAmbience.ts`; nessuno stato di gioco in React. Caricamento dinamico, cleanup all’avvio della partita. |
| [ShaderGradient](https://github.com/ruucm/shadergradient) | 2.4.20 nel menu, piano animato con colori cotto/ottone/verde. Three 0.187 produceva errori `cube_uv_reflection_fragment`; fissato Three a 0.169.0, versione usata dal progetto upstream. Test browser successivo senza errori. Fallback sull’art originale senza WebGL o con movimento ridotto. |
| [Liquid Glass JS](https://github.com/dashersw/liquid-glass-js) | Sorgente MIT preparata in `tools/vendor/liquid-glass-js`, revisione in `REVISION`. **Non attivata nel runtime**: richiede campionare `document.body` con html2canvas e conserva istanze globali; non è un filtro da applicare al canvas Phaser. I pannelli hanno un’alternativa opaca leggibile. Non viene presentata come integrazione completa. |
| [Recordly](https://github.com/webadderallorg/Recordly) | Applicazione macOS ARM64 **1.4.0 installata** in `~/Applications/Recordly.app`, fuori dal repository e dalle dipendenze web. ZIP verificato contro SHA256SUMS upstream: `f5fa4f95d8f090e8fa714148ce0a4f49a1592fe37bff5fa82511279aa9c5e089`. Nessuna registrazione Recordly dichiarata: l’autorizzazione macOS alla cattura schermo richiede il desktop. La demo automatica è registrata realmente da Playwright. |
| [taste-skill](https://github.com/Leonxlnx/taste-skill) | Skill già installate: tasteskill 2.5.1 e ispettore v2 per app. Usate con le istruzioni di stageshow e imagegen. Nessuna seconda copia inutile. Regole da sito marketing adattate al gioco: nessuna sezione promozionale inserita nelle schermate di gameplay. |
| [Figma Context MCP](https://github.com/GLips/Figma-Context-MCP) | Non configurato: nessun file/link Figma fornito, nessuna credenziale Figma disponibile nel contesto. Non legge TypeScript come se fosse un documento Figma. Nessun token aggiunto al repository. |
| [Playwright](https://github.com/microsoft/playwright) | Configurazione esistente riutilizzata. Nuovi test input/fullscreen, enigmi, cooperazione, token, mappa e regressioni. Script `scripts/qa/expansion-demo.mjs` per video, schermate e tempi frame reali. |

## Icone

[Icons8 Color Pixels](https://icons8.com/icons/set/heart-shape--style-pixels): PNG locali in `public/assets/icons/icons8`. Fonte, URL di download, checksum e [licenza gratuita con attribuzione](https://icons8.com/license) nel manifest; attribuzione nei Crediti. Mappa usa il simbolo Address della medesima famiglia. Gli endpoint Color Pixels `map`, `key` e `door` non erano disponibili: porta originale nel nuovo atlante; nessuna licenza inventata per un file mancante. Le icone non utilizzate restano nel catalogo richiesto.

## Limiti della verifica visiva

L’ispettore app è stato eseguito su 1440, 768 e 390 px. Segnala bordi/ombre dei pulsanti e palette calda: sono scelte esplicite del brief pixel art, non difetti nascosti cambiando il checker. Le prove Playwright verificano separatamente focus, overflow, 16:9 e pannelli. Non viene dichiarato un `GATE: PASS` da sito aziendale per un gioco Phaser.

Stageshow è applicata alla composizione e al racconto della demo del prodotto reale: menu → camminata → pannelli → stanze. Non viene distribuita una simulazione React della partita al posto del gioco.
