"""Original deterministic floor modules: seamless 32x28 raster atlas, no image editing."""
from pathlib import Path
import subprocess,json
out=Path('public/assets/world'); colors=[('#9b5538','#b56a43'),('#527a72','#68988d'),('#987d55','#b69c71'),('#2f5553','#416b64'),('#536f88','#67869e'),('#6e6651','#857b61'),('#654335','#805742'),('#8a603f','#a2754c')]
for i,(a,b) in enumerate(colors):
 svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="32" height="28"><rect width="32" height="28" fill="{a}"/><path d="M16 0L32 14 16 28 0 14Z" fill="{b}" stroke="#c79665" stroke-width=".5"/><path d="M0 0L16 14 0 28M32 0L16 14 32 28" fill="none" stroke="#583d30" stroke-width=".5"/><path d="M6 6h2v1H6zM24 18h2v1h-2z" fill="#d4ac76" opacity=".35"/></svg>'
 source=out/f'floor-{i}.svg';source.write_text(svg)
 subprocess.run(['magick','-background','none',str(source),str(out/f'floor-{i}.png')],check=True)
subprocess.run(['magick','montage',*[str(out/f'floor-{i}.png') for i in range(8)],'-tile','8x1','-geometry','32x28+0+0',str(out/'terrain.png')],check=True)
(out/'terrain.json').write_text(json.dumps({'grid':[32,28],'frames':8,'themes':['cotto','mint','ochre','mist','blue','storage','club','wood'],'anchor':[0,0],'seamless':True,'source':'scripts/assets/build-terrain.py','projection':'60 degree oblique floor; vertical height separate'},indent=2))
