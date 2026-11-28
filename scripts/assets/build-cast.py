"""[PROPOSTA] Original pixel silhouettes; rebuild with ImageMagick, no downloaded art."""
import json,subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[2]
for name,coat,hair,skin,detail in [('baldi','#537f72','#594632','#dcaf81','glasses'),('rebecca','#ab5a46','#423d32','#d5a17a','hair'),('goat','#ad9155','#383b32','#c6a27d','vest')]:
 out=root/'public/assets/characters'/name;out.mkdir(exist_ok=True)
 parts=['<svg xmlns="http://www.w3.org/2000/svg" width="384" height="384" shape-rendering="crispEdges">']
 for i in range(64):
  x=i%8*48;y=i//8*48;dy=i%2
  parts.append(f'<g transform="translate({x} {y+dy})">')
  def box(x,y,w,h,c):parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}"/>')
  box(16,37,6,6,'#303d35');box(26,37,6,6,'#303d35');box(14,25,20,14,coat)
  box(15,9,18,14,hair);box(17,14,14,12,skin);box(17,9,14,5,hair)
  box(19,18,2,2,'#2b3028');box(27,18,2,2,'#2b3028');box(22,23,4,1+dy,'#794d3b')
  box(10,26+(i%3)*2,4,10,skin);box(34,26,4,10-(i%3)*2,skin)
  if detail=='glasses':box(17,17,6,4,'#384942');box(25,17,6,4,'#384942');box(22,18,4,1,'#384942')
  if detail=='hair':box(13,12,4,17,hair);box(31,12,4,17,hair)
  if detail=='vest':box(22,26,4,11,'#e1cf9c')
  parts.append('</g>')
 parts.append('</svg>');(out/'source.svg').write_text(''.join(parts))
 subprocess.run(['magick','-background','none',str(out/'source.svg'),str(out/'atlas.png')],check=True)
 anim=json.loads((root/'public/assets/characters/ori_leonardo_andres/animations.json').read_text());anim['id']=name;anim['display_name']=name.capitalize();anim['role']='NPC [PROPOSTA: interpretazione grafica]';(out/'animations.json').write_text(json.dumps(anim,indent=2)+'\n')
