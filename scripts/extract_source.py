#!/usr/bin/env python3
"""Extract DOCX paragraphs, table cells and media using only the standard library.
The manually verified image text lives in docs/source/immagini.md and is not overwritten.
"""
from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree as ET
import argparse
import hashlib

ROOT = Path(__file__).resolve().parent.parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('source', nargs='?', type=Path, default=ROOT / 'docs/source/KJB_Murder_Mistery (1).docx')
args = parser.parse_args()
source = args.source.resolve()
output = ROOT / 'docs/source'
output.mkdir(parents=True, exist_ok=True)
ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
      'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
      'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
with ZipFile(source) as archive:
    document = ET.fromstring(archive.read('word/document.xml'))
    relationships = {r.attrib['Id']: r.attrib.get('Target') for r in ET.fromstring(archive.read('word/_rels/document.xml.rels'))}
    lines = []
    for block in document.find('w:body', ns):
        for paragraph in block.iter('{' + ns['w'] + '}p'):
            text = ''.join(t.text or '' for t in paragraph.findall('.//w:t', ns))
            if text:
                lines.append(text)
    (output / 'trascrizione.md').write_text('# Trascrizione testuale del DOCX\n\nEstratta dai paragrafi e dalle celle; le immagini sono conservate in `media/`. Trascrizione delle immagini in `immagini.md`.\n\n' + '\n\n'.join(lines) + '\n', encoding='utf8')
    (output / 'media').mkdir(exist_ok=True)
    media = []
    for entry in archive.namelist():
        if entry.startswith('word/media/') and not entry.endswith('/'):
            name = Path(entry).name
            (output / 'media' / name).write_bytes(archive.read(entry))
            media.append(name)
    table_rows = []
    for row in document.findall('.//w:tr', ns):
        images = [relationships.get(blip.attrib.get('{' + ns['r'] + '}embed')) for blip in row.findall('.//a:blip', ns)]
        if images:
            text = ' / '.join(t.text or '' for t in row.findall('.//w:t', ns))
            table_rows.append(f'- Riga «{text}»: {", ".join(images)}')
    (output / 'estrazione.md').write_text('# Registro di estrazione\n\nSHA-256 DOCX: `' + hashlib.sha256(source.read_bytes()).hexdigest() + '`\n\nMedia: ' + ', '.join(media) + '\n\nAssociazioni determinate dalle celle XML, senza riconoscimento facciale:\n\n' + '\n'.join(table_rows) + '\n', encoding='utf8')
print(f'{len(lines)} paragrafi/celle, {len(media)} immagini. Originale non modificato.')
