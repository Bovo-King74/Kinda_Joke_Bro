"""Export reviewable scenic plans from the same anchors used by art and collision."""
from pathlib import Path
import json,html
root=Path(__file__).resolve().parents[2]
rooms=json.loads((root/'content/rooms.json').read_text())
for rid,r in rooms.items():
 svg=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 390"><rect width="640" height="390" fill="#e8ddbf"/>',f'<text x="16" y="24" font-family="sans-serif" font-size="16">{html.escape(r["name"])} — [PROPOSTA] scenografia</text>','<path d="M16 326V75H624V326Z" fill="#b5ad8c" stroke="#4b5749" stroke-width="6"/>','<path d="M320 320V210" stroke="#f5e7be" stroke-width="12" opacity=".5"/>']
 for (x,y,w,h),kind in zip(r['obstacles'],r['furnitureKinds']):
  svg += [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#64785f"/>',f'<text x="{x}" y="{y-3}" font-size="8" font-family="sans-serif">{kind}</text>']
 for d in r['doors']:
  svg += [f'<rect x="{d["x"]-8}" y="{d["y"]-6}" width="16" height="12" fill="#f5d084"/>',f'<text x="{max(10,min(550,d["x"]-24))}" y="{d["y"]+18}" font-size="9" font-family="sans-serif">→ {d["to"]}</text>']
 for p in r['points']:
  svg += [f'<circle cx="{p["x"]}" cy="{p["y"]}" r="3" fill="#9f5034"/>',f'<text x="{p["x"]+4}" y="{p["y"]-3}" font-size="8" font-family="sans-serif">{html.escape(p["id"])}</text>']
 svg += ['<text x="16" y="370" font-size="11" font-family="sans-serif">Verde: ingombri · ocra: soglie · rosso: interazioni · percorso centrale libero</text></svg>']
 (root/'docs/art/maps'/f'{rid}.svg').write_text(''.join(svg))
