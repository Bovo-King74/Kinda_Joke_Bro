import { has, type State } from '../domain/engine';
import Phaser from 'phaser';
import type { Room } from '../domain/content';
export interface WorldArt { objects: Phaser.GameObjects.GameObject[]; animated: Phaser.GameObjects.Image[]; occluders: Phaser.GameObjects.Image[] }
const themes:Record<string,[number,number,number]>={
 ingresso:[0x8c6b49,0xccb58b,0x6b775a],cucina:[0xa49a74,0xd6d3ad,0x637e70],
 bagno1:[0x7c9e91,0xc5d5be,0x587b70],bagno2:[0xb3a17e,0xe0d4ae,0x8e825f],
 bagno3:[0x587b72,0x9bb5a2,0x3e625b],bagno4:[0x809995,0xc1cebe,0x536d70],
 magazzino:[0x82745c,0xb4aa8a,0x716349],piacere:[0x745349,0xb49471,0x9a7345],
 camera1:[0x9a7b58,0xd8c7a1,0x58766b],camera2:[0x92734e,0xcbbb97,0x7e6247],
};
export function buildModularWorld(scene:Phaser.Scene,r:Room,s:State):WorldArt {
 const objects:Phaser.GameObjects.GameObject[]=[],animated:Phaser.GameObjects.Image[]=[],occluders:Phaser.GameObjects.Image[]=[];
 const [floor,wall,accent]=themes[r.id]??[0x958366,0xc7b897,0x6c795f];
 const top=r.height*75/360;
 const g=scene.add.graphics().setDepth(-1000);objects.push(g);
 g.fillStyle(floor).fillRect(0,0,r.width,r.height);
 // Quiet material grain, rather than a competing diamond pattern.
 if(r.id.startsWith('bagno')||r.id==='cucina'){
  g.lineStyle(1,0x354f45,.12);
  for(let x=0;x<r.width;x+=64)g.lineBetween(x,top,x,r.height);
  for(let y=top;y<r.height;y+=64)g.lineBetween(0,y,r.width,y);
 }else{
  for(let y=top;y<r.height;y+=32){g.fillStyle(0xe6c998,.05).fillRect(0,y,r.width,1);for(let x=(y%64?0:64);x<r.width;x+=128)g.fillRect(x,y,1,32);}
 }
 g.fillStyle(wall).fillRect(0,0,r.width,top);
 g.fillStyle(accent).fillRect(0,top-32,r.width,24);
 g.fillStyle(0x4a4233).fillRect(0,top-8,r.width,8);
 g.fillStyle(0xe6d2a3).fillRect(0,top-10,r.width,2);
 // Visible side walls and bottom sill lie outside the walkable footprint.
 g.fillStyle(0x4a4233).fillRect(0,top,12,r.height-top).fillRect(r.width-12,top,12,r.height-top).fillRect(0,r.height-12,r.width,12);
 g.fillStyle(wall).fillRect(0,top,7,r.height-top).fillRect(r.width-7,top,7,r.height-top);
 for(let x=90;x<r.width-90;x+=260){
  g.fillStyle(0x635841).fillRect(x,top-106,70,78);g.fillStyle(0xa7c3b4).fillRect(x+5,top-101,60,66);
  g.fillStyle(0xe7d9b1).fillRect(x+32,top-101,4,66).fillRect(x+5,top-70,60,4);
 }
 const prop=(key:string,x:number,y:number,w:number,h:number,depth=y)=>{
  const p=scene.add.image(Math.round(x),Math.round(y),'scenic-'+key).setOrigin(.5,1).setDisplaySize(w,h).setDepth(depth);objects.push(p);return p;
 };
 // Rugs organize a social or resting zone, never every furniture footprint.
 if(['ingresso','salotto','piacere','camera1','camera2'].includes(r.id)){
  const rug=scene.add.graphics().setDepth(-990);objects.push(rug);
  const x=r.width*.28,y=r.height*.48,w=r.width*.4,h=r.height*.24;
  rug.fillStyle(accent,.55).fillRect(x,y,w,h);rug.lineStyle(3,0xd0b681,.55).strokeRect(x+8,y+8,w-16,h-16);
 }
 for(const [i,[a,b,w,h]] of r.obstacles.entries()){
  const x=a*r.width/640,y=b*r.height/360,ww=w*r.width/640,hh=h*r.height/360,k=r.furnitureKinds?.[i]??'table';
  const shadow=scene.add.ellipse(x+ww/2+4,y+hh,ww,12,0x29291e,.2).setDepth(y-1);objects.push(shadow);
  const height=k==='bed'?Math.max(hh+24,85):k==='stairs'?hh+30:k==='shelf'?76:k==='shower'?100:58;
  const art=prop(k,x+ww/2,y+hh,ww+8,height,y+hh);occluders.push(art);
 }
 for(const d of r.doors){
  const x=d.x*r.width/640,y=d.y*r.height/360;
  const side=d.x<=24||d.x>=616;
  const frame=scene.add.graphics().setDepth(y-3);objects.push(frame);
  frame.fillStyle(0x3c3429).fillRect(x-32,y-65,64,68);
  frame.fillStyle(0xb59564).fillRect(x-28,y-61,56,58);
  frame.fillStyle(0x574d39).fillRect(x-22,y-55,44,52);
  frame.fillStyle(0xe3be76).fillRect(x+12,y-28,4,4);
  frame.fillStyle(0xc9b487).fillRect(x-32,y,64,5);
  // A side doorway has its own return wall; the opening meets the perimeter.
  if(side){frame.fillStyle(wall).fillRect(d.x<320?0:x+30,y-70,d.x<320?Math.max(1,x-30):r.width-x-30,76);}
 }
 if(r.id==='ingresso'){
  const x=320*r.width/640,y=105*r.height/360;
  const gate=scene.add.graphics().setDepth(y-2);objects.push(gate);
  gate.fillStyle(0x483d2d).fillRect(x-72,y-118,144,120);gate.fillStyle(0x765237).fillRect(x-64,y-110,128,108);
  gate.lineStyle(3,0xbb9860).strokeRect(x-58,y-104,116,96).lineBetween(x,y-104,x,y);
  for(let i=0;i<3;i++){gate.fillStyle(s.relics.length>i?0xe7c879:0x2f352e).fillCircle(x-36+i*36,y-60,10);}
 }
 for(const p of r.points.filter(p=>p.ref==='leati'))prop('ficus',p.x*r.width/640,p.y*r.height/360,52,72);
 for(const p of r.points.filter(p=>p.kind==='vent')){const fan=prop('fan',p.x*r.width/640,p.y*r.height/360-8,30,30);fan.setData('fan',true);animated.push(fan);}
 if(r.id==='salotto'&&has(s,'exp-done-tovaglia'))prop('table',r.width*.5,r.height*.72,90,55).setTint(0xc5eac3);
 if(r.id==='camera2'&&has(s,'exp-done-antenna'))prop('radio',r.width*.5,r.height*.68,32,32).setTint(0xc5eac3);
 return {objects,animated,occluders};
}
