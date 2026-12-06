"""Deterministic atlas extraction; requires ImageMagick, no Python dependencies."""
from pathlib import Path
import subprocess, json
from tempfile import TemporaryDirectory
root=Path(__file__).resolve().parents[2]
out=root/'public/assets/world'
source=root/'docs/assets/world/source-atlas.png'
names=['shelf','sofa','table','bed','ficus','window','door','rug','counter','stove','sink','shower','crate','lamp','fan','stairs']
with TemporaryDirectory() as tmp:
    frames={}
    for i,name in enumerate(names):
     x0=round(i%4*1254/4); y0=round(i//4*1254/4)
     x1=round((i%4+1)*1254/4); y1=round((i//4+1)*1254/4)
     # Generated background is imperfectly translucent; remove connected pale ground.
     cmd=['magick',str(source),'-crop',f'{x1-x0}x{y1-y0}+{x0}+{y0}','+repage','-alpha','on','-fuzz','18%','-fill','none','-draw','alpha 0,0 floodfill','-trim','+repage','-filter','point','-resize','96x96','-gravity','south','-background','none','-extent','96x96',str(Path(tmp)/f'{name}.png')]
     subprocess.run(cmd,check=True)
     frames[name]={'frame':{'x':i%4*96,'y':i//4*96,'w':96,'h':96},'sourceSize':{'w':96,'h':96},'spriteSourceSize':{'x':0,'y':0,'w':96,'h':96},'trimmed':False,'rotated':False}
    subprocess.run(['magick','montage',*[str(Path(tmp)/f'{n}.png') for n in names],'-tile','4x4','-geometry','96x96+0+0','-background','none',str(out/'props.png')],check=True)
    (out/'props.json').write_text(json.dumps({'frames':frames,'meta':{'image':'props.png','size':{'w':384,'h':384},'scale':'1','anchor':[48,96],'projection':'orthographic 60 degrees from floor','grid':16}},indent=2))
    (out/'ficus.png').write_bytes((Path(tmp)/'ficus.png').read_bytes())
