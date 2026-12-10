import type Phaser from "phaser";
import Prando from "prando";
import { createNoise2D } from "simplex-noise";
import BezierEasing from "bezier-easing";
import { svgPathProperties } from "svg-path-properties";
import { colord } from "colord";
import type { Room } from "../domain/content";
import interiors from "../../content/interiors.json";
import type { WorldArt } from "./ModularWorld";

type Motif = "plane" | "leaf" | "moth" | "steam" | "drip" | "firefly" | "mobile";
type Emitter = { kind: Motif; x: number; y: number; phase: number; period: number };
const fall = BezierEasing(.42, 0, .9, .52);
const settle = BezierEasing(.15, .55, .28, 1);

// Sample once, outside the render loop. The endpoints and tangents meet.
function orbit(path: string) {
  const curve = new svgPathProperties(path);
  return Array.from({length: 160}, (_, i) => curve.getPointAtLength(curve.getTotalLength() * i / 160));
}
const glide = orbit("M0 0 C36 -22 89 -28 104 -6 C121 21 51 24 31 12 C12 0 -19 13 0 0 Z");
const flutter = orbit("M0 0 C18 -22 45 -14 32 0 C17 16 -9 5 -19 19 C-39 40 -42 8 -24 9 C-13 9 -9 11 0 0 Z");
function pigment(hex: string, light: number) {
  const {r,g,b} = colord(hex).lighten(light).toRgb();
  return (r << 16) | (g << 8) | b;
}
const leafTones = ["#897038", "#947341", "#785c32"].map(c => [pigment(c,0),pigment(c,.19)]);
const mothTones = ["#d9b786","#b3a5cc","#a9b5b3"].map(c => [pigment(c,-.16),pigment(c,.12)]);

/** Decorative, world-space details. A single graphics layer is recycled per room. */
export class RoomMotion {
  private readonly emitters: Emitter[] = [];
  private readonly noise: ReturnType<typeof createNoise2D>;
  private elapsed = 0;
  private nextFrame = 0;
  private reduced = false;

  constructor(private readonly g: Phaser.GameObjects.Graphics, room: Room, art: WorldArt) {
    const rng = new Prando("oikia/" + room.id);
    this.noise = createNoise2D(() => rng.next());
    const add = (kind: Motif, x: number, y: number, period: number) =>
      this.emitters.push({kind,x,y,period: period * rng.next(.93,1.08),phase: rng.next()});
    const anchored = (kind: Motif, x: number, y: number, period: number) =>
      add(kind, room.width*x, room.height*y, period);
    if (room.id === "ingresso") {
      anchored("plane",.47,.66,15);
      for(const x of [.20,.48,.78]) anchored("leaf",x,.68,9);
    }
    const design = interiors[room.id as keyof typeof interiors];
    for(const [name,x,y] of design.wall){
      const wx=Number(x)*room.width, wy=Number(y)*room.height*75/360;
      if(name==="violet-lamp") add("moth",wx,wy+12,7);
      if(name==="star-window") add("firefly",wx,wy+28,12);
      if(name==="day-window" && room.id==="scale") add("leaf",wx,wy+30,10);
    }
    for(const prop of art.occluders){
      if(prop.frame.name==="stove")
        for(const offset of [-9,2,11]) add("steam",prop.x+offset,prop.y-prop.displayHeight*.72,3.8);
      if(String(prop.frame.name).startsWith("basin") || prop.frame.name==="sink-pedestal")
        add("drip",prop.x,prop.y-prop.displayHeight*.68,2.4);
    }
    if(room.id==="salotto" || room.id==="camera1") anchored("mobile",.53,.28,5);
  }

  update(dt: number, reduced: boolean, view: Phaser.Geom.Rectangle) {
    if(reduced){
      if(!this.reduced) this.g.clear();
      this.reduced=true;
      return;
    }
    this.elapsed+=dt;
    if(!this.reduced && this.elapsed<this.nextFrame)return;
    this.reduced=false;
    this.nextFrame=this.elapsed+1/30;
    this.g.clear();
    for(const e of this.emitters){
      if(e.x+130<view.left || e.x-60>view.right || e.y+80<view.top || e.y-70>view.bottom)continue;
      this.draw(e);
    }
  }

  private draw(e: Emitter) {
    const g=this.g, t=(this.elapsed/e.period+e.phase)%1, a=t*2*Math.PI;
    const wind=this.noise(e.phase*23,this.elapsed*.42);
    const index=Math.floor(e.phase*3);
    if(e.kind==="drip"){
      const drop=fall(Math.min(t/.62,1));
      if(t<.62) g.fillStyle(0xacd7dc,.85).fillEllipse(e.x,e.y+drop*13,2,3+drop*2);
      else {
        const ring=settle((t-.62)/.38);
        g.lineStyle(1,0xcee7df,1-ring).strokeEllipse(e.x,e.y+14,2+ring*17,1+ring*6);
      }
    }else if(e.kind==="steam"){
      const x=e.x+Math.sin(a+e.phase*8)*3+wind*8, y=e.y-settle(t)*34;
      g.lineStyle(2,0xf5ebd7,.6*Math.sin(t*Math.PI)).beginPath().moveTo(x,y+5)
        .lineTo(x+2,y+2).lineTo(x-1,y-2).lineTo(x+1,y-6).strokePath();
    }else if(e.kind==="leaf"){
      const x=e.x+t*85+wind*9,y=e.y+t*44+Math.sin(a*2)*4;
      const [dark,light]=leafTones[index],alpha=Math.min(1,t*9,(1-t)*9);
      g.fillStyle(dark,alpha).fillTriangle(x-5,y,x+4,y-4,x+2,y+2);
      g.lineStyle(1,light,alpha).lineBetween(x-5,y+1,x+3,y-2);
    }else if(e.kind==="mobile"){
      const pivot=e.x+Math.sin(a)*3, y=e.y+16;
      g.lineStyle(1,0x785c39,.85).lineBetween(e.x,e.y-16,pivot,y);
      g.lineStyle(2,0xa78350).lineBetween(pivot-13,y-2,pivot+13,y+2);
      for(const i of [-1,0,1]){
        const end=pivot+i*12+wind*2,base=y+14+i*4;
        g.lineStyle(1,0x8c784d).lineBetween(pivot+i*12,y+i*2,end,base);
        g.fillStyle(i===0?0xc99758:0x79a69d).fillTriangle(end,base,end-3,base+6,end+3,base+6);
      }
    }else{
      const path=e.kind==="plane"?glide:flutter;
      const i=Math.floor(t*path.length),p=path[i],next=path[(i+1)%path.length];
      const x=e.x+p.x,y=e.y+p.y;
      if(e.kind==="plane"){
        const angle=Math.atan2(next.y-p.y,next.x-p.x),dx=Math.cos(angle),dy=Math.sin(angle);
        const tipX=x+10*dx,tipY=y+10*dy,tailX=x-7*dx,tailY=y-7*dy;
        g.fillStyle(0x645741,.16).fillEllipse(x,y+12,13,4);
        g.fillStyle(0xf0dfbb).fillTriangle(tipX,tipY,tailX-5*dy,tailY+5*dx,tailX,tailY);
        g.fillStyle(0xc09061).fillTriangle(tipX,tipY,tailX+4*dy,tailY-4*dx,tailX,tailY);
      }else if(e.kind==="moth"){
        const [shadow,light]=mothTones[index],wing=2+Math.abs(Math.sin(this.elapsed*11))*4;
        g.fillStyle(shadow).fillTriangle(x,y,x-wing,y-4,x-2,y+2);
        g.fillStyle(light).fillTriangle(x,y,x+wing,y-4,x+2,y+1);
        g.fillStyle(0x584038).fillRect(x,y-2,1,4);
      }else{
        const glow=.5+.3*Math.sin(a);
        g.fillStyle(0xe4c774,glow*.22).fillCircle(x,y,4);
        g.fillStyle(0xffe6a1,glow).fillRect(x-1,y-1,2,2);
      }
    }
  }
}
