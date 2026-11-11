import Phaser from 'phaser';
import { maps, canStand, nearby, type Interaction } from './maps';
import { person, roomArt } from './art';
import type { GameState } from '../domain/state';
import type { RoomId } from '../domain/schema';
export interface HouseBridge {state:()=>GameState;blocked:()=>boolean;move:(x:number,y:number)=>void;interact:(i:Interaction)=>void;prompt:(text:string)=>void;reduced:()=>boolean}
export class HouseScene extends Phaser.Scene {
 private hero!:Phaser.GameObjects.Image;
 private room:RoomId='living';
 private keys!:Record<string,Phaser.Input.Keyboard.Key>;
 private smoke:Phaser.GameObjects.Rectangle[]=[];
 private actors:{image:Phaser.GameObjects.Image;y:number;phase:number}[]=[];
 private bridge:HouseBridge;
 private lastPrompt='';
 private heroKey='';
 private touch={x:0,y:0};
 constructor(bridge:HouseBridge){super('house');this.bridge=bridge;}
 create(){
  const shirts:Record<string,[string,string,string]>={orfeo:['#bf724c','#4c3b2b','plain'],matteo:['#e8d7b4','#57412c','camera'],giovanni:['#c6a34e','#3f302a','glasses'],tommy:['#d2a657','#51412e','food'],ori:['#b76755','#654638','apron'],baldi:['#819365','#714e35','glasses'],giulio:['#8a9687','#555044','smoke']};
  for(const [id,[shirt,hair,style]] of Object.entries(shirts))for(let frame=0;frame<2;frame++)this.textures.addCanvas(`${id}${frame}`,person(shirt,hair,style,frame));
  for(const room of ['living','kitchen','entrance'] as const)this.textures.addCanvas(room,roomArt(room));
  this.keys=this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT') as Record<string,Phaser.Input.Keyboard.Key>;
  this.input.keyboard!.addCapture(['UP','DOWN','LEFT','RIGHT','SPACE']);
  this.drawRoom('living');
  this.game.canvas.setAttribute('aria-label','Oikia: usa WASD o le frecce per muoverti, E per interagire.');
  this.game.canvas.setAttribute('role','img');
  window.addEventListener('blur',()=>this.clearInput());
 }
 clearInput(){this.input.keyboard?.resetKeys();this.touch={x:0,y:0};}
 setTouch(x:number,y:number){this.touch={x,y};}
 private drawRoom(room:RoomId){
  this.children.removeAll(true);this.actors=[];this.smoke=[];this.room=room;
  this.add.image(0,0,room).setOrigin(0);
  const entries=room==='living'?[['tommy',130,130],['baldi',520,130]]:room==='kitchen'?[['ori',416,144]]:[['giulio',320,276]];
  for(const [id,x,y] of entries){const image=this.add.image(x as number,y as number,`${id}0`).setOrigin(.5,1).setScale(2);this.actors.push({image,y:y as number,phase:this.actors.length*2});}
  const s=this.bridge.state();this.heroKey=s.hero;
  this.hero=this.add.image(s.position.x,s.position.y,`${s.hero}0`).setScale(2).setOrigin(.5,1);
  if(room==='entrance')for(let i=0;i<12;i++){const rect=this.add.rectangle(284+(i*19)%80,218+(i*23)%70,18+(i%3)*8,8,0xb4bca5,.23);this.smoke.push(rect);}
  this.hero.setDepth(250);
 }
 update(time:number,delta:number){
  const s=this.bridge.state();if(s.room!==this.room)this.drawRoom(s.room);
  if(this.heroKey!==s.hero){this.heroKey=s.hero;this.hero.setTexture(`${s.hero}0`);}
  if(!this.bridge.reduced()){
   for(const a of this.actors)a.image.y=a.y+Math.round(Math.sin(time/700+a.phase))*2;
   this.smoke.forEach((r,i)=>{r.y=216+((time/60+i*17)%72);r.x=296+Math.sin(time/1800+i)*34;r.alpha=.12+Math.sin(time/800+i)*.07;});
  }
  this.input.keyboard!.manager.preventDefault=!this.bridge.blocked();
  if(this.bridge.blocked()){this.hero.setPosition(s.position.x,s.position.y);return;}
  let dx=this.touch.x,dy=this.touch.y;
  if(this.keys.A.isDown||this.keys.LEFT.isDown)dx--;
  if(this.keys.D.isDown||this.keys.RIGHT.isDown)dx++;
  if(this.keys.W.isDown||this.keys.UP.isDown)dy--;
  if(this.keys.S.isDown||this.keys.DOWN.isDown)dy++;
  const length=Math.hypot(dx,dy);const speed=128*Math.min(delta,40)/1000;
  let {x,y}=s.position;
  if(length){dx/=length;dy/=length;if(canStand(s.room,x+dx*speed,y))x+=dx*speed;if(canStand(s.room,x,y+dy*speed))y+=dy*speed;this.bridge.move(x,y);}
  this.hero.setPosition(Math.round(x),Math.round(y));this.hero.setTexture(`${s.hero}${length&&!this.bridge.reduced()?Math.floor(time/180)%2:0}`);
  for(const a of this.actors)a.image.setDepth(a.y);this.hero.setDepth(y);
  const target=nearby(s.room,x,y);const label=target?target.label:'Esplora la stanza';
  if(label!==this.lastPrompt){this.bridge.prompt(label);this.lastPrompt=label;}
 }
 interactNearby(){const s=this.bridge.state();const i=nearby(s.room,s.position.x,s.position.y);if(i)this.bridge.interact(i);}
 go(room:RoomId){if(!maps[room])return;this.drawRoom(room);}
}
