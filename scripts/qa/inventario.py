"""Inventario del progetto, inclusi i file nuovi e le fonti vendorizzate."""
from pathlib import Path
import csv
import subprocess

ROOT = Path(__file__).resolve().parents[2]
REPORT = 'docs/qa/inventario.tsv'
# Il primo prefisso più specifico assegna un solo ruolo a ciascun percorso.
USES = {
    'docs/source/': 'fonte primaria Oikia',
    'docs/assets/sources/': 'master o risorsa archiviata, esclusa dalla distribuzione',
    'docs/assets/': 'fonti e attribuzioni grafiche o audio',
    'docs/qa/': 'prove e rapporti di verifica',
    'docs/archive/': 'cronologia',
    'docs/': 'documentazione di progetto',
    'content/': 'contenuti italiani e regole letti dal gioco o dall’export',
    'narrative/': 'copione generato dai contenuti',
    'src/': 'sorgente del gioco o risorsa importata da Vite',
    'public/assets/characters/': 'atlanti e ritratti caricati da HouseScene e dialoghi',
    'public/assets/horcrox/': 'icone delle tre quest, cintura, diario e favicon',
    'public/assets/icons/': 'comandi, salute e attribuzioni Icons8',
    'public/assets/world/studies/': 'studi di stanza nei pannelli',
    'public/assets/world/': 'texture di scena, ritratti e sfondo del menu',
    'public/assets/audio/': 'catalogo audio verificato da scripts/content/export.ts',
    'public/assets/easter-eggs/': 'illustrazione richiamata dal contenuto degli easter egg',
    'public/': 'file pubblico distribuito da Vite',
    'desktop/': 'avvio e confezionamento Electron',
    'tests/': 'suite o fixture di regressione',
    'scripts/assets/': 'preparazione delle risorse',
    'scripts/qa/': 'strumento di verifica',
    'scripts/content/': 'validazione ed esportazione dei contenuti',
    'tools/vendor/': 'sorgente esterna conservata per riferimento',
    '.taste-skill/': 'materiale di progettazione',
    '.github/': 'verifiche automatiche del repository',
}

def main():
    repo = subprocess.check_output(['git', 'ls-files', '-co', '--exclude-standard', '-z'], cwd=ROOT)
    paths = {p for p in repo.decode().split('\0') if p and (ROOT/p).is_file()}
    with (ROOT/REPORT).open('w', newline='') as stream:
        writer = csv.writer(stream, delimiter='\t', lineterminator='\n')
        writer.writerow(['percorso', 'impiego'])
        for path in sorted(paths | {REPORT}):
            use = next((use for prefix, use in USES.items() if path.startswith(prefix)), None)
            if use is None:
                use = 'documentazione o licenza' if path.endswith('.md') or path == 'LICENSE' else 'ingresso web' if path == 'index.html' else 'configurazione di progetto'
            writer.writerow([path, use])

if __name__ == '__main__':
    main()
