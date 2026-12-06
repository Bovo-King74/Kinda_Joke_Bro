"""Repeatable crop of the generated original miniatures; requires ImageMagick."""
import subprocess,json
from pathlib import Path
ids=['ingresso','scale','salotto','cucina','corridoio','piacere','bagno1','bagno2','bagno3','bagno4','magazzino','notte','camera1','camera2']
source='docs/assets/sources/map-miniatures.png'
out=Path('docs/assets/sources/miniature');out.mkdir(parents=True,exist_ok=True)
for i,name in enumerate(ids):
 subprocess.run(['magick',source,'-crop',f'384x256+{i%4*384}+{i//4*256}','+repage','-filter','point','-resize','192x128',str(out/(name+'.png'))],check=True)
(out/'atlas.json').write_text(json.dumps({'source':source,'grid':[4,4],'cell':[384,256],'runtime':[192,128],'order':ids,'generator':'built-in image_gen','use':'archived room thumbnails'},indent=2))
