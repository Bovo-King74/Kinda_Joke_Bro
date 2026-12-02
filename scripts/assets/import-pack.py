"""Importazione riproducibile. Conserva lo ZIP; ignora __MACOSX e file Finder."""
from pathlib import Path
import zipfile, shutil, json, hashlib, xml.etree.ElementTree as E
root=Path(__file__).resolve().parents[2]
archive=root/'reference/KJB_Asset_Pack.zip'
with zipfile.ZipFile(archive) as z:
 for name in z.namelist():
  if '__MACOSX' in name or name.endswith('/') or Path(name).name=='.DS_Store': continue
  if '..' in Path(name).parts or Path(name).is_absolute(): raise ValueError(name)
  p=root/'reference'/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(z.read(name))
pack=root/'reference/KJB_Asset_Pack'
report=[]
for item in json.loads((pack/'MANIFEST_SHA256.json').read_text())['files']:
 p=pack/item['path']; ok=p.exists() and hashlib.sha256(p.read_bytes()).hexdigest()==item['sha256']
 report.append({'path':item['path'],'ok':ok})
(root/'docs/qa/reports/asset-integrity.json').write_text(json.dumps(report,indent=2))
if not all(i['ok'] for i in report): raise ValueError('Asset checksum non corrispondente; controlla il rapporto.')
for folder in ['characters','horcrox']:
 for p in (pack/folder).iterdir():
  if not p.is_dir():continue
  dst=root/'public/assets'/folder/p.name;dst.mkdir(parents=True,exist_ok=True)
  names=['atlas.png','animations.json','idle_preview.png'] if folder=='characters' else ['icon_32.png','icon_128.png','icon_256.png']
  for name in names:shutil.copy2(p/name,dst/name)
for folder in ['music','sfx']:
 dst=root/'public/assets/audio'/folder;dst.mkdir(parents=True,exist_ok=True)
 for p in (pack/'audio'/folder).iterdir():
  if p.suffix in ['.wav','.ogg']:shutil.copy2(p,dst/p.name)
for name in ['audio_manifest.json','rhythm_cues.json']:shutil.copy2(pack/'audio'/name,root/'public/assets/audio'/name)
source=root/'docs/source';source.mkdir(parents=True,exist_ok=True)
docx=pack/'KJB_Oikia_Documento_Illustrato (1).docx';shutil.copy2(docx,source/docx.name)
ns={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main'}
with zipfile.ZipFile(docx) as z:
 lines=[]
 for i,el in enumerate(E.fromstring(z.read('word/document.xml')).find('w:body',ns)):
  if el.tag.endswith('}tbl'):
   lines.append(f'\n[TABELLA {i}]')
   for row in el.findall('w:tr',ns):lines.append(' | '.join(' '.join(t.text or '' for t in c.findall('.//w:t',ns)) for c in row.findall('w:tc',ns)))
  else:
   text=''.join(t.text or '' for t in el.findall('.//w:t',ns));images=[x.attrib for x in el.findall('.//a:blip',ns)]
   if text or images:lines.append(f'[{i}] '+text+(' '+str(images) if images else ''))
 for n in z.namelist():
  if n.startswith('word/media/'):
   p=source/'oikia-media'/Path(n).name;p.parent.mkdir(exist_ok=True);p.write_bytes(z.read(n))
 (source/'oikia-integrale.txt').write_text('\n'.join(lines))
 (source/'oikia-relazioni.xml').write_bytes(z.read('word/_rels/document.xml.rels'))
(root/'public/assets/rooms').mkdir(parents=True,exist_ok=True)
rooms=['ingresso','scale','salotto','cucina','corridoio','piacere','bagno1','bagno2','bagno3','bagno4','magazzino','notte','camera1','camera2']
for i,name in enumerate(rooms,2):shutil.copy2(source/f'oikia-media/image{i}.png',root/f'public/assets/rooms/{name}.png')
shutil.copy2(source/'oikia-media/image1.jpeg',root/'public/assets/rooms/pianta.jpeg')
print(f'Verificati {len(report)} checksum; importate 14 stanze, 12 personaggi, HorcRox e audio.')
