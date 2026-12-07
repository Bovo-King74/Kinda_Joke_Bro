import config from '../../content/vitality.json' with { type: "json" };
import { rooms } from './content';
import { note, type State } from './engine';
// Legacy saves store one health unit for every twenty Aura points.
export const MAX_HEARTS = config.maxHearts;
export function hearts(s:State){return Math.max(0,Math.min(MAX_HEARTS,s.daily.health??MAX_HEARTS));}
export function recoverHealth(s:State){s.daily.health=MAX_HEARTS;}
export function hurt(s:State,amount:number,now=Date.now()){
  if(!hearts(s)||now<(s.daily.invincibleUntil??0))return 0;
  s.daily.invincibleUntil=now+1800;
  if(s.daily.maschera){s.daily.maschera=0;return 0;}
  const lost=Math.min(hearts(s)*20,amount);
  s.daily.health=hearts(s)-lost/20;
  return lost;
}
export function exposureDamage(s:State){return hurt(s,20*config.exposureDamage);}
export function retry(s:State){
  s.room=config.checkpointRoom;
  s.x=rooms[s.room].width/2;s.y=rooms[s.room].height*280/360;
  s.portraitLocked=false;s.exposure=0;s.ventSeconds=0;s.daily.darkSeconds=0;
  s.daily.mazePos=16;recoverHealth(s);
  note(s,"[PROPOSTA] Leati ti ha riportato all’ingresso. Punti Aura recuperati.");
}
