import Phaser from "phaser";
import { has, type State } from "../domain/engine";
import { rooms } from "../domain/content";

import { lightRadius } from "../domain/equipment";
/** A low-resolution alpha mask, reused while the room is visible. */
export class RoomVeil {
  private last = -Infinity;
  private trail: {x:number;y:number;t:number}[] = [];
  private image: Phaser.GameObjects.Image;
  private texture: Phaser.Textures.CanvasTexture;
  constructor(scene:Phaser.Scene, room:string) {
    const r=rooms[room];
    this.texture=scene.textures.createCanvas("room-veil",Math.ceil(r.width/5),Math.ceil(r.height/5))!;
    this.image=scene.add.image(0,0,"room-veil").setOrigin(0).setDisplaySize(r.width,r.height).setDepth(15000);
  }
  draw(t:number,s:State) {
    if(t-this.last<80)return;
    this.last=t;
    const dark=s.room==="magazzino",ctx=this.texture.context;
    ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
    if(dark || !has(s,"vent-bagno4")){
      ctx.fillStyle=dark?"#050607":s.daily.panno?"rgba(211,228,224,.44)":"rgba(211,228,224,.78)";
      ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);
      ctx.globalCompositeOperation="destination-out";
      const clear=(x:number,y:number,r:number,a:number)=>{
        if(r<=0)return;
        const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
        gradient.addColorStop(0,`rgba(0,0,0,${a})`);gradient.addColorStop(.58,`rgba(0,0,0,${a*.92})`);gradient.addColorStop(1,"transparent");
        ctx.fillStyle=gradient;ctx.fillRect(x-r,y-r,2*r,2*r);
      };
      if(dark){
        clear(s.x/5,(s.y-12)/5,lightRadius(s)/5,1);
        if(has(s,"fused"))clear(ctx.canvas.width/2,ctx.canvas.height/2,52,1);
      }else{
        this.trail=this.trail.filter(p=>t-p.t<2600);
        const point=this.trail.at(-1);
        if(!point || Math.hypot(s.x-point.x,s.y-point.y)>12)this.trail.push({x:s.x,y:s.y,t});
        for(const p of this.trail)clear(p.x/5,(p.y-12)/5,13,.65*(1-(t-p.t)/2600));
        clear(s.x/5,(s.y-12)/5,16,1);
      }
      ctx.globalCompositeOperation="source-over";
    }
    this.texture.refresh();
  }
  destroy(){this.image.destroy();this.texture.manager.remove("room-veil");}
}
