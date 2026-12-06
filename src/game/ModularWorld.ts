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
function doorFinish(room: string, destination: string, state: State) {
  if (destination === "piacere" && has(state, "goat-open")) return "club";
  if (room.startsWith("bagno") || destination.startsWith("bagno")) return "ceramica";
  if (destination === "magazzino" || destination === "camera2" || room === "magazzino") return "pietra";
  return "legno";
}

export interface WorldArt {
  objects: Phaser.GameObjects.GameObject[];
  animated: Image[];
  occluders: Image[];
  daylight: Image[];
  portals: Image[];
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
  const gallery = r.id === "ingresso";
  const portals: Image[] = [];
  const background = gallery ? "ingresso-galleria" : "ambiente-" + r.id;
  image(background, undefined, r.width / 2, r.height, r.width, -1000, r.height);
  if (!gallery) {
    // At the playable limit the side wall turns toward the camera. Door bays
    // are attached to this return, with an approach on the inside of the room.
    const inlay = scene.add.graphics().setDepth(-950);
    objects.push(inlay);
    inlay.fillStyle(0x453123, .8).fillRect(0, floorTop - 4, r.width, 4);
    inlay.fillStyle(0xe4c89d, .7).fillRect(0, floorTop - 4, r.width, 1);
    inlay.fillStyle(0x392d25, .16).fillRect(0, floorTop, r.width, 3);
    for (const side of ["west", "east"] as const) {
      if (!r.doors.some(door => door.wall === side)) continue;
      const left = side === "west";
      const edge = left ? 0 : r.width - 12;
      inlay.fillStyle(0x584638).fillRect(edge, floorTop, 12, r.height - floorTop);
      inlay.fillStyle(0xbd9e76).fillRect(left ? 3 : edge + 2, floorTop, 7, r.height - floorTop);
      for (let y = floorTop; y < r.height; y += 32) {
        inlay.fillStyle(0x806c59).fillRect(edge, y, 12, 1);
      }
    }
    if (["salotto", "camera1", "camera2"].includes(r.id)) {
      for (const [frame, cx, cy, width, height] of design.carpets)
        detail(frame, cx * r.width, cy * r.height + height / 2, width, -910, height);
    }
    if(r.id==="scale") for(const landing of elevations){
      const x=landing.x*r.width/640,y=landing.y*r.height/360;
      const w=landing.width*r.width/640,length=landing.height*r.height/360;
      image("rampa", undefined, x + w / 2, y + length, w, -930, length);
    }

    for(const [key,cx] of design.wall){
      if (!key.includes("window")) continue;
      const night=key==="star-window";
      const glow=image("window-light",undefined,cx*r.width+39,floorTop+100,176,-860);
      if(night) glow.setTint(0x9dbbec);
      glow.setData("moon",night);
      daylight.push(glow);
    }

  }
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
  for (const door of r.doors) {
    if (!door.wall) continue; // The entrance gallery has doors painted into its facade.
    const x = door.x * r.width / 640, y = door.y * r.height / 360;
    const front = door.wall === "north";
    const finish = doorFinish(r.id, door.to, s);
    const frame = (front ? "frontale-" : "laterale-") + finish;
    const center = front ? x : door.wall === "west" ? 13 : r.width - 13;
    const base = front ? floorTop + 1 : y + 15;
    const portal = image("soglie", frame, center, base, front ? 92 : 46,
      front ? -890 : base, front ? Math.min(floorTop, 96) : 88);
    portal.setFlipX(door.wall === "west").setData("destination", door.to);
    portals.push(portal);
    if (!front) occluders.push(portal);
    detail("rug-stairs", x, y + 11, front ? 62 : 46, -850, 19);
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
    if(point.kind==="lock" && !gallery){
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
  return {objects,animated,occluders,daylight,portals};
}
