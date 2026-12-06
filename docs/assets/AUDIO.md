# Audio della Oikia

| Personaggio | ID nel gioco | Originale MyInstants fornito | Estratto archiviato in locale |
|---|---|---|---|
| Samuele Gobbi (Goat) | goat | nico-paz.mp3 | nico-paz.ogg |
| Tommaso Bianchini | tommaso | n-di-nero.mp3 | n-di-nero.ogg |
| Ori | ori | patrizio-official.mp3 | patrizio-official.ogg |
| JB | jb | 10k-per-il-tonno.mp3 | 10k-per-il-tonno.ogg |
| Rebecca Portulano | rebecca | ciao-sono-enrico-papi.mp3 | ciao-sono-enrico-papi.ogg |
| Federico Perazzani | pera | e-facciamo-calcio.mp3 | e-facciamo-calcio.ogg |
| Baldi | baldi | ha-segnato-mussolini.mp3 | ha-segnato-mussolini.ogg |
| Fosca | fosca | berlusconi-poveri-comunisti (1).mp3 | berlusconi.ogg |
| Spirito | spirito | ibuttons-tarantella-napolitana.mp3 | tarantella.ogg |
| Crema | creams | bastavrdo_psjKcIl.mp3 | bastavrdo.ogg |

Gli estratti ricevuti durano circa 1–4 secondi, con dissolvenze ai bordi e normalizzazione a circa −21 LUFS prima del mixer. I diritti dei campioni restano dei rispettivi titolari. Fra i file forniti manca una licenza di ridistribuzione per questi estratti.

La versione distribuita usa dieci brevi saluti strumentali originali, uno per personaggio. Le partiture e la sintesi sono in `scripts/assets/compose-npc.py`; nessuna registrazione di terzi entra in queste tracce. Per rigenerarle eseguire `python3 scripts/assets/compose-npc.py public/assets/audio/npc`. Gli abbinamenti sono in `content/audio.json`. I dieci MP3 ricevuti e le precedenti coppie OGG/WAV restano nell’archivio privato `reference/audio-originali/`, fuori dalla distribuzione.

## Musica

**Passo del ficus** accompagna l’esplorazione con un valzer pizzicato e accordi di organetto. **Fermata a soffietto** risponde in pausa con una melodia di fisarmonica in sei ottavi. Le partiture e la sintesi in `scripts/assets/compose-oikia.py` sono originali per il progetto, senza campionamenti. Queste due composizioni e le loro registrazioni sono dedicate al pubblico con [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). I file sono in `public/assets/audio/music/`, con nomi `passo-del-ficus` e `fermata-a-soffietto`, nei formati OGG e WAV.

## Leati

Il [copione esportato](../../narrative/scripts/it/leati-voce.txt) riunisce le 24 battute e i nomi delle clip. Le fonti modificabili sono i dialoghi italiani, le quest e `content/audio.json`. Le battute sono sintetizzate in italiano con Qwen3-TTS Base 0.6B. Ogni registrazione usa come riferimento tre estratti trascritti dei vocali OPUS del 16 luglio. I file distribuiti sono le nuove battute, in OGG e WAV a 24 kHz. [Modello MLX](https://huggingface.co/mlx-community/Qwen3-TTS-12Hz-0.6B-Base-4bit)

Su Apple Silicon, il generatore usa Python con mlx-audio, numpy e soundfile, oltre a ffmpeg. Per rigenerare una singola battuta eseguire `python3 scripts/assets/record-leati.py intro`. L’opzione `--model` accetta anche il percorso di una copia locale del modello. Senza ID il generatore produce l’intero copione. Per aggiornare il testo esportato eseguire `npm run content:export`. Gli originali di lavoro sono conservati localmente in `reference/audio-originali/`, con checksum SHA-256 dei tredici file ricevuti.
