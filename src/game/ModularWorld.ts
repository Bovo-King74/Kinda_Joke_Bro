import { has, type State } from "../domain/engine";
import { elevations } from "../domain/elevation";
import Phaser from 'phaser';
import type { Room } from '../domain/content';

/** Art and physics are independent: each authored obstacle supplies a furniture footprint. */
export interface WorldArt { objects: Phaser.GameObjects.GameObject[]; animated: Phaser.GameObjects.Image[]; occluders: Phaser.GameObjects.Image[] }
const themes:Record<string,[number,number,number]>={
 bagno1:[0x527a72,0x68988d,0xb8c4ac],bagno2:[0x987d55,0xb69c71,0xead8a5],
 bagno3:[0x2f5553,0x416b64,0x8ba58c],bagno4:[0x536f88,0x67869e,0xb6c3bf],
 magazzino:[0x6e6651,0x857b61,0xa29672],piacere:[0x654335,0x805742,0xc8a871],
 camera1:[0x8a603f,0xa2754c,0xd9be87],camera2:[0x8a603f,0xa2754c,0xd9be87],
};
export function buildModularWorld(scene:Phaser.Scene,r:Room,s:State):WorldArt {
 const objects:Phaser.GameObjects.GameObject[]=[], animated:Phaser.GameObjects.Image[]=[],occluders:Phaser.GameObjects.Image[]=[];
 const [base,,wall]=themes[r.id]??[0x9b5538,0xb56a43,0xd6aa70];
 const floorTop=r.height*75/360;
 const ground=scene.add.graphics().setDepth(-1000);objects.push(ground);
 const backing=scene.add.rectangle(0,0,r.width,r.height,base).setOrigin(0).setDepth(-1001);objects.push(backing);
 const floorFrame=({bagno1:1,bagno2:2,bagno3:3,bagno4:4,magazzino:5,piacere:6,camera1:7,camera2:7} as Record<string,number>)[r.id]??0;
 const tiles=scene.add.tileSprite(0,floorTop,r.width,r.height-floorTop,'terrain',floorFrame).setOrigin(0).setDepth(-999);
 objects.push(tiles);
 ground.setDepth(-998);
 for(let x=0;x<r.width;x+=16) {
  ground.fillStyle(0x31506a,.7).fillRect(x,r.height*.81,14,5);
  ground.fillStyle(0xe2bf76,.8).fillRect(x+5,r.height*.81+1,4,3);
 }
 if(r.id==='scale') for(const e of elevations) {
  const x=e.x*r.width/640,y=e.y*r.height/360,w=e.width*r.width/640,h=e.height*r.height/360;
  for(let i=0;i<8;i++) {ground.fillStyle(i%2?0xc9b99a:0x9b8c75).fillRect(x+i*5,y+i*5,w-i*10,h-i*10);}
 }
 const walls=scene.add.graphics().setDepth(-900);objects.push(walls);
 walls.fillStyle(wall).fillRect(0,0,r.width,floorTop-6);
 for(let x=0;x<r.width;x+=6) for(let y=0;y<floorTop-10;y+=6)
  if((x*17+y*13)%19<5) walls.fillStyle(0x57371e,.12).fillRect(x,y,2,3);
 walls.fillStyle(0x523627).fillRect(0,floorTop-10,r.width,10);
 walls.fillStyle(0xd49a56).fillRect(0,floorTop-11,r.width,2);
 walls.fillStyle(0x2f241e).fillRect(0,0,r.width,16);
 for(let x=20;x<r.width;x+=180){walls.fillStyle(0x4f3020).fillRect(x,0,15,floorTop-8);walls.fillStyle(0x95623c).fillRect(x+2,0,3,floorTop-8);}
 const prop=(key:string,x:number,y:number,w=64,h=64,depth=y)=>{
  const p=scene.add.image(Math.round(x),Math.round(y),'world-props',key).setOrigin(.5,1).setDisplaySize(w,h).setDepth(depth);
  objects.push(p);return p;
 };
 for(let x=110;x<r.width;x+=360){
  const win=prop('window',x,floorTop-12,74,90,-850);animated.push(win);if(r.id==='bagno1' && has(s,'exp-done-aria'))win.setTint(0xd2f6e4).setScale(win.scaleX*1.12,win.scaleY);
  prop('lamp',x+130,floorTop+3,34,58,-840);
  const glow=scene.add.ellipse(x+130,floorTop-28,90,90,0xffdc7e,.08).setDepth(-830);objects.push(glow);
 }
 // One authored object per footprint: never tile a huge legacy collider with furniture.
 for(const [i,[a,b,w,h]] of r.obstacles.entries()) {
  const x=a*r.width/640,y=b*r.height/360,ww=w*r.width/640,hh=h*r.height/360;
  const k=r.furnitureKinds?.[i] ?? 'table';
  const shadow=scene.add.ellipse(x+ww/2,y+hh,ww+8,18,0x211a16,.28).setDepth(y-2);objects.push(shadow);
  const base=scene.add.graphics().setDepth(y-1);objects.push(base);
  // Footprint is the visible base; transparent upper art can occlude the actor.
  base.fillStyle(k==='shower'?0x819d93:0x64442c).fillRoundedRect(x,y,ww,hh,3);
  base.lineStyle(1,0xc49a61,.65).strokeRoundedRect(x,y,ww,hh,3);
  if(k==='sofa'||k==='table'||k==='bed') prop('rug',x+ww/2,y+hh+15,ww+38,hh+36,-800);
  const artH=k==='bed'?84:k==='stairs'?110:k==='ficus'?64:66;
  const p=prop(k,x+ww/2,y+hh,Math.max(k==='ficus'?45:54,ww+12),artH,y+hh);
  occluders.push(p);
  if(k==='stove'||k==='ficus')animated.push(p);
 }
 for(const d of r.doors){const x=d.x*r.width/640,y=d.y*r.height/360;prop('rug',x,y+12,58,28,-800);prop('door',x,y-3,55,68,y-1);}
 // Rugs mark destination islands without adding invisible walls.
 for(const p of r.points.filter(p=>p.kind==='npc')){
  const x=p.x*r.width/640,y=p.y*r.height/360;
  prop('rug',x,y+10,94,48,-800);
  if(p.ref==='leati'){const plant=prop('ficus',x,y,66,78,y);animated.push(plant);occluders.push(plant);}
 }
 for (const p of r.points.filter(p => p.kind === 'vent')) {
   const fan=prop('fan',p.x*r.width/640,p.y*r.height/360-4,36,36,p.y*r.height/360);
   fan.setData('fan',true);animated.push(fan);
 }
 if(r.id==='salotto' && has(s,'exp-done-tovaglia')) prop('rug',r.width*.5,r.height*.72,150,60,-800).setTint(0xc5eac3);
 if(r.id==='camera2' && has(s,'exp-done-antenna')) prop('lamp',r.width*.5,r.height*.68,28,45,-800).setTint(0x9fe4f5);
 if(has(s,'exp-done-museo') && r.id==='salotto')prop('shelf',r.width*.6,r.height*.7,38,44,-800).setTint(0xe6c272);
 // Decorative plants occupy the wall strip, never a walking cell.
 for(let x=42;x<r.width;x+=250){const p=prop('ficus',x,floorTop-1,48,62,floorTop-1);animated.push(p);}
 return {objects,animated,occluders};
}
