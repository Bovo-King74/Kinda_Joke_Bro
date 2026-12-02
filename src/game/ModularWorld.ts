import Phaser from "phaser";
import interiors from "../../content/interiors.json" with {type:"json"};
import { has, type State } from "../domain/engine";
import { elevations } from "../domain/elevation";
import type { Room } from "../domain/content";

type Image = Phaser.GameObjects.Image;
type Placement = [string,number,number,number,number];
interface Interior {
  wall: [string,number,number,number][];
  carpets: Placement[];
  furniture: Record<string,string>;
}
const roomsArt = interiors as unknown as Record<string,Interior>;
const floorOrder = ["ingresso","scale","salotto","cucina","corridoio","piacere","bagno1",
  "bagno2","bagno3","bagno4","magazzino","notte","camera1","camera2"];

export interface WorldArt {
  objects: Phaser.GameObjects.GameObject[];
  animated: Image[];
  occluders: Image[];
  daylight: Image[];
}

export function buildModularWorld(scene:Phaser.Scene,r:Room,s:State):WorldArt {
  const objects:Phaser.GameObjects.GameObject[] = [], animated:Image[] = [], occluders:Image[] = [], daylight:Image[] = [];
  const design = roomsArt[r.id];
  const floorTop = r.height*75/360;
  const image = (texture:string,frame:string|number|undefined,x:number,y:number,width:number,depth:number,height?:number) => {
    const sprite = scene.add.image(Math.round(x),Math.round(y),texture,frame).setOrigin(.5,1);
    sprite.setDisplaySize(width,height ?? Math.round(width*sprite.height/sprite.width)).setDepth(depth);
    objects.push(sprite);
    return sprite;
  };
  const detail = (frame:string,x:number,y:number,width:number,depth:number,height?:number) =>
    image("interiors",frame,x,y,width,depth,height);
  const oldProp = (frame:string,x:number,y:number,width:number,height:number,depth:number) =>
    image("world-props",frame,x,y,width,depth,height);
  objects.push(scene.add.tileSprite(0,floorTop,r.width,r.height-floorTop,"terrain",floorOrder.indexOf(r.id))
    .setOrigin(0).setDepth(-1000));
  image("facades",r.id,r.width/2,floorTop,r.width,-900);

  const inlay = scene.add.graphics().setDepth(-950);
  objects.push(inlay);
  // A double fillet and corner rosettes sit flush with the walking surface.
  const inset = r.width>1000 ? 34 : 19;
  const edgeY = floorTop+inset;
  const h = r.height-edgeY-inset;
  inlay.lineStyle(3,0x563f36,.40).strokeRect(inset,edgeY,r.width-2*inset,h);
  inlay.lineStyle(1,0xefd8a7,.72).strokeRect(inset+4,edgeY+4,r.width-2*inset-8,h-8);
  for(const x of [inset,r.width-inset]) for(const y of [edgeY,r.height-inset]){
    inlay.fillStyle(0x714f3d,.9).fillPoints([{x,y:y-8},{x:x+9,y},{x,y:y+8},{x:x-9,y}],true);
    inlay.fillStyle(0xe4c28d).fillCircle(x,y,3);
  }
  for(const [frame,cx,cy,w,height] of design.carpets)
    detail(frame,cx*r.width,cy*r.height+height/2,w,-910,height);
  if(r.id==="scale") for(const landing of elevations){
    const x=landing.x*r.width/640,y=landing.y*r.height/360;
    const w=landing.width*r.width/640,length=landing.height*r.height/360;
    for(let i=0;i<8;i++){
      const v=y+length*i/8;
      inlay.fillStyle(i%2?0xa89882:0xb8a995).fillRect(x,v,w,length/8);
      inlay.fillStyle(0x74634f).fillRect(x,v,w,2);
      inlay.fillStyle(0xe6d4ad).fillRect(x,v+2,w,1);
    }
  }

  for(const [key,cx] of design.wall){
    if (!key.includes("window")) continue;
    const night=key==="star-window";
    const glow=image("window-light",undefined,cx*r.width+39,floorTop+100,176,-860);
    if(night) glow.setTint(0x9dbbec);
    glow.setData("moon",night);
    daylight.push(glow);
  }
  image("ambient",r.id,r.width/2,r.height,r.width,-855,r.height-floorTop);
  if(r.id==="bagno1" && has(s,"exp-done-aria")){
    const open=detail("frost-window",.29*r.width,.83*floorTop,103,-890);
    open.setTint(0xd2f6e4);
  }

  for(const [index,[a,b,w,h]] of r.obstacles.entries()){
    const width=w*r.width/640,height=h*r.height/360;
    const x=(a+w/2)*r.width/640,y=(b+h)*r.height/360;
    const kind=r.furnitureKinds?.[index] ?? "table";
    const target=r.points.find(p=>p.furniture===index);
    const shadow=scene.add.ellipse(x+3,y-2,width+10,Math.max(9,height*.65),0x31211d,.23).setDepth(y-2);
    objects.push(shadow);
    const painted=design.furniture[index];
    let sprite:Image;
    if(painted){
      // Respect the actual footprint; tall, slender objects retain their silhouette.
      const native=scene.textures.getFrame("interiors",painted);
      const size=Math.min(Math.max(46,width+12),native.width/native.height*(kind==="stairs"?146:kind==="bed" || kind==="shower"?119:102));
      sprite=detail(painted,x,y,size,y);
    }else if(target?.id==="cassetti"){
      sprite=image("drawers",undefined,x,y,width+14,y,62);
    }else{
      const fixture=target && (target.ref==="specchio"?0:target.ref==="cassetta"?1:
        target.id==="pesce"?2:target.id==="libro"?3:target.id.includes("panca")?4:undefined);
      sprite=fixture===undefined
        ? oldProp(kind,x,y,Math.max(48,width+12),kind==="bed"?84:66,y)
        : image("fixtures",fixture,x,y,Math.max(48,width+12),y,68);
    }
    if(target?.id==="piatti") detail("kitchen-sink",x,y-32,width+8,y+.2);
    if(target?.ref==="specchio" && painted){
      const mirror=r.id==="bagno3"?"mirror-crack":"mirror-glass";
      const pane=detail(mirror,x,y-sprite.displayHeight+7,Math.min(width,48),y-.1);
      pane.setData("pointId",target.id); occluders.push(pane);
    }
    if(target) sprite.setData("pointId",target.id);
    occluders.push(sprite);
  }
  for(const door of r.doors){
    const x=door.x*r.width/640,y=door.y*r.height/360;
    detail("rug-stairs",x,y+13,61,-850,23);
    // Rivets and decorative crests on the club door appear after discovery only.
    if(door.to==="piacere" && has(s,"goat-open")) detail("club-door",x,y-3,62,y-1);
    else if(door.to.startsWith("camera")) detail("bedroom-door",x,y-3,48,y-1);
    else oldProp("door",x,y-3,55,68,y-1);
  }
  for(const point of r.points){
    const x=point.x*r.width/640,y=point.y*r.height/360;
    // Dress existing scenes at their authored anchors; small accessories
    // sit on the floor and do not change the walkable footprint.
    if(point.ref==="pera") detail("weights",x-29,y+2,29,y-1);
    if(point.ref==="creams") detail("pack",x+27,y+3,22,y-1);
    if(point.ref==="goat") detail("hall-stool",x-19,y-2,20,y-3);
    if(point.ref==="leati"){
      const ficus=oldProp("ficus",x,y,73,87,y);
      ficus.setData("pointId",point.id);
      occluders.push(ficus);
      animated.push(ficus);
    }
    if(point.kind==="lock"){
      const gate=detail("portone",x,floorTop+6,115,-880);
      gate.setData("pointId",point.id);
      occluders.push(gate);
      detail("rug-entry",x,(y+floorTop)/2+22,93,-850,42);
    }
    if(point.kind==="vent"){
      const fan=oldProp("fan",x,y-4,38,38,y);
      fan.setData("fan",true);
      animated.push(fan);
    }
  }
  if(r.id==="salotto" && has(s,"exp-done-tovaglia")) detail("rug-entry",r.width*.5,r.height*.72,150,-849,60).setTint(0xc5eac3);
  if(r.id==="camera2" && has(s,"exp-done-antenna")) oldProp("lamp",r.width*.5,r.height*.68,28,45,-800).setTint(0x9fe4f5);
  if(r.id==="salotto" && has(s,"exp-done-museo")) detail("records",r.width*.6,r.height*.7,50,-800).setTint(0xe6c272);
  return {objects,animated,occluders,daylight};
}
