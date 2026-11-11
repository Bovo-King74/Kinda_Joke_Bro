import { clone, advanceTime, type GameState } from './state';
import type { Condition, DialogueNode, Effect, ItemId } from './schema';
export type Signal = 'dishes'|'pause'|'boss'|'demo';
export const meets = (s:GameState,c:Condition):boolean => {
  switch(c.op){
    case 'flag':return s.flags[c.id]===c.value;
    case 'item':return s.inventory.includes(c.id)===c.value;
    case 'relic':return s.relics.includes(c.id)===c.value;
    case 'memory':return s.memories.includes(c.id)===c.value;
    case 'hero':return s.hero===c.id;
    case 'time':return s.minutes>=c.minutes;
    case 'stat':return s.duel[c.id]>=c.min;
  }
};
export const eligible = (s:GameState,conditions:Condition[]) => conditions.every(c=>meets(s,c));
export function give(s:GameState,id:ItemId):void {
  if(s.acquired.includes(id))return;
  s.acquired.push(id);
  (s.inventory.length<5?s.inventory:s.delivery).push(id);
}
export function applyEffects(state:GameState,effects:Effect[]):{state:GameState;signals:Signal[]} {
  let s=clone(state); const signals:Signal[]=[];
  for(const e of effects){
    switch(e.op){
      case 'flag': s.flags[e.id]=e.value;break;
      case 'give':give(s,e.id);break;
      case 'exchange':{
        if(s.acquired.includes(e.give))break;
        if(!s.inventory.includes(e.take))throw new Error(`Scambio non disponibile: ${e.take}`);
        s.inventory=s.inventory.filter(i=>i!==e.take);give(s,e.give);break;
      }
      case 'relic':if(!s.relics.includes(e.id))s.relics.push(e.id);break;
      case 'memory':if(!s.memories.includes(e.id))s.memories.push(e.id);break;
      case 'advance':s=advanceTime(s,e.minutes);break;
      case 'stat':s.duel[e.id]=Math.max(0,Math.min(6,s.duel[e.id]+e.delta));break;
      case 'resetDuel':s.duel.patience=6;s.duel.trust=0;break;
      case 'signal':signals.push(e.id);break;
    }
  }
  return {state:s,signals};
}
export function choose(s:GameState,node:DialogueNode,choiceId:string,nodes:Map<string,DialogueNode>){
  if(!eligible(s,node.when))throw new Error(`Nodo non disponibile: ${node.id}`);
  const choice=node.choices.find(c=>c.id===choiceId);
  if(!choice||!eligible(s,choice.when))throw new Error('Scelta non disponibile');
  const result=applyEffects(s,choice.effects);
  let next=choice.next;
  const defeat=node.onExhausted;
  if(result.state.duel.patience===0 && defeat && nodes.has(defeat))next=defeat;
  if(next && !nodes.has(next))throw new Error(`Destinazione assente: ${next}`);
  if(next && !eligible(result.state,nodes.get(next)!.when))throw new Error(`Condizione destinazione non soddisfatta: ${next}`);
  return {...result,next};
}
export function startDialogue(s:GameState,npc:string,nodes:DialogueNode[]){
  const state=clone(s);state.duel={npc,patience:6,trust:0};
  const node=nodes.find(n=>n.id.startsWith(`${npc}.`)&&n.entry&&eligible(state,n.when));
  if(!node)throw new Error(`Nessun ingresso per ${npc}`);
  return {state,node};
}
export function claimDelivery(s:GameState,id:ItemId,deposit?:ItemId):GameState {
  const n=clone(s);
  if(!n.delivery.includes(id))return n;
  if(n.inventory.length>=5){
    if(!deposit||!n.inventory.includes(deposit))return n;
    n.inventory=n.inventory.filter(i=>i!==deposit);n.delivery.push(deposit);
  }
  n.delivery=n.delivery.filter(i=>i!==id);n.inventory.push(id);return n;
}
export function finishDishes(s:GameState):GameState {
  if(!s.flags.ori_active||!s.flags.tutorial_done||!s.flags.door_seen||s.flags.dishes_done)return s;
  const n=advanceTime(s,5);n.flags.dishes_done=true;return n;
}
export function objective(s:GameState):string {
  if(s.flags.demo_done)return 'Primo HorcRox trovato. Esplora ancora l’Oikia.';
  if(!s.flags.door_seen)return 'Prova il portone. È davvero chiuso?';
  if(!s.flags.tutorial_done)return 'Parla con Tommy, in alto a sinistra nel salotto.';
  if(!s.flags.ori_active)return 'Raggiungi Ori in cucina, a destra del salotto.';
  if(!s.flags.dishes_done)return 'Aiuta Ori: lava i tre piatti nel lavello.';
  return 'Torna da Ori per il Mestolo del Destino.';
}
