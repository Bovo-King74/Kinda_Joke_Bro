import { describe,it,expect } from 'vitest';
import { readContent,validate,exportScript } from '../scripts/content';
import { newGame,StateSchema,advanceTime } from '../src/domain/state';
import { applyEffects,choose,claimDelivery,eligible,finishDishes,give,startDialogue } from '../src/domain/engine';
import { archivePrevious,loadGame,saveGame,SAVE_KEY,type StorageLike } from '../src/domain/save';
import { ConditionSchema,EffectSchema,heroIds } from '../src/domain/schema';
import { canStand,maps } from '../src/game/maps';
const data=await readContent();const nodes=data.files.flatMap(f=>f.nodes);const map=new Map(nodes.map(n=>[n.id,n]));
class MemoryStore implements StorageLike {
 values=new Map<string,string>();getItem(k:string){return this.values.get(k)??null;}setItem(k:string,v:string){this.values.set(k,v);}removeItem(k:string){this.values.delete(k);}
}
const act=(s:ReturnType<typeof newGame>,id:string,c:string)=>choose(s,map.get(id)!,c,map).state;
describe('copioni e dati',()=>{
 it('valida l’intera bozza ed esporta metadati leggibili',()=>{expect(validate(data)).toEqual([]);expect(nodes.length).toBeGreaterThan(170);expect(exportScript(data.files.find(f=>f.id==='giulio')!)).toContain('solo scritto');});
 it('rifiuta operatori ignoti senza eseguire codice',()=>{expect(ConditionSchema.safeParse({op:'eval',code:'1'}).success).toBe(false);expect(EffectSchema.safeParse({op:'give',id:'unknown'}).success).toBe(false);});
 it('trova duplicati, riferimenti mancanti, nodi irraggiungibili e cicli senza uscita',()=>{
  const copy=structuredClone(data);const f=copy.files[0];f.nodes.push({...structuredClone(f.nodes[0]),id:'test.orphan',entry:false,choices:[{id:'loop',label:'Loop',tone:'azione',when:[],effects:[],next:'test.orphan'}]});
  f.nodes[0].integrated=true;f.nodes[0].choices.push({id:'future',label:'Futuro',tone:'azione',when:[],effects:[],next:'giulio.final'});
  f.nodes[0].choices.push({id:'bad',label:'Bad',tone:'azione',when:[],effects:[],next:'missing.node'});
  f.nodes.push(structuredClone(f.nodes[0]));const errors=validate(copy).join('\n');expect(errors).toContain('non integrato');expect(errors).toContain('duplicato');expect(errors).toContain('riferimento assente');expect(errors).toContain('irraggiungibile');expect(errors).toContain('Nessuna uscita');
 });
 it('ogni NPC da duello ha tre toni distinti, azioni e retry',()=>{
  for(const id of ['tommy','ori','spirit','jb','gobbi','baldi','giulio']){
   const talk=map.get(`${id}.talk`)!;expect(talk.choices.map(c=>c.tone)).toEqual(['seria','meme','assurda']);
   for(const suffix of ['offer','remember','flee','defeat'])expect(map.has(`${id}.${suffix}`)).toBe(true);
  }
 });
});
describe('percorso demo per tre protagonisti',()=>{
 for(const hero of heroIds)it(`${hero}: portone → Tommy → Ori → piatti → ricompensa`,()=>{
  let s=newGame(hero);s=act(s,'prologue.wake','skip');s=act(s,'giulio.blocked','ask');
  expect(s.flags.door_seen).toBe(true);s=startDialogue(s,'tommy',nodes).state;
  s=act(s,'tommy.talk','serious');s=act(s,'tommy.won','thanks');expect(s.flags.tutorial_done).toBe(true);
  s=startDialogue(s,'ori',nodes).state;s=act(s,'ori.talk','serious');
  s=act(s,'ori.accept','start');expect(s.flags.ori_active).toBe(true);
  s=finishDishes(s);s=act(s,'ori.reward','take');expect(s.flags.demo_done).toBe(true);expect(s.relics).toEqual(['ladle']);expect(s.inventory).toContain('sponge');expect(StateSchema.safeParse(s).success).toBe(true);
  const again=act(s,'ori.reward','take');expect(again.relics).toEqual(['ladle']);expect(again.inventory.filter(i=>i==='sponge')).toHaveLength(1);
  expect(startDialogue(s,'ori',nodes).node.id).toBe('ori.repeat');
  const storage=new MemoryStore();expect(saveGame(storage,s).ok).toBe(true);expect(loadGame(storage)).toEqual({ok:true,state:s});
 });
 it('non permette la pulizia prima del tutorial o senza favore',()=>{const s=newGame('orfeo');expect(finishDishes(s)).toEqual(s);});
 it('errore, sconfitta e retry ripristinano le barre senza perdere oggetti',()=>{
  let s=newGame('orfeo');s.flags.door_seen=true;give(s,'polaroid');s=startDialogue(s,'tommy',nodes).state;
  for(let i=0;i<3;i++){const result=choose(s,map.get('tommy.talk')!,'meme',map);s=result.state;if(i===2)expect(result.next).toBe('tommy.defeat');}
  expect(s.duel.patience).toBe(0);s=act(s,'tommy.defeat','retry');expect(s.duel).toMatchObject({patience:6,trust:0});expect(s.inventory).toContain('polaroid');expect(s.minutes).toBe(1041);
 });
 it('blocca scelte senza ricordo e applica quelle disponibili',()=>{
  let s=newGame('giovanni');expect(()=>act(s,'tommy.remember','shared')).toThrow('Scelta non disponibile');
  s=applyEffects(s,[{op:'memory',id:'shared_dinner'}]).state;s=act(s,'tommy.remember','shared');expect(s.duel.trust).toBe(3);
 });
 it('l’album di Matteo facilita senza rendere esclusivo Ricorda',()=>{expect(newGame('matteo').memories).toContain('photo_album');for(const hero of heroIds){let s=newGame(hero);s=act(s,'environment.photo','take');expect(s.memories).toContain('shared_dinner');expect(s.inventory).toContain('polaroid');}});
});
describe('inventario e idempotenza',()=>{
 it('cinque slot pieni: la Spugna resta al deposito e il Mestolo in cintura',()=>{
  let s=newGame('orfeo');for(const id of ['cookie','polaroid','batteries','fan','coaster'] as const)give(s,id);
  s.flags.door_seen=true;s.flags.tutorial_done=true;s.flags.ori_active=true;s=finishDishes(s);s=act(s,'ori.reward','take');
  expect(s.inventory).toHaveLength(5);expect(s.delivery).toEqual(['sponge']);expect(s.relics).toEqual(['ladle']);
  s=claimDelivery(s,'sponge','coaster');expect(s.inventory).toContain('sponge');expect(s.delivery).toEqual(['coaster']);expect(StateSchema.safeParse(s).success).toBe(true);
 });
 it('scambio atomico: prima libera lo slot e non duplica la ricompensa',()=>{
  let s=newGame('matteo');for(const id of ['cookie','polaroid','sponge','fan','coaster'] as const)give(s,id);
  s=act(s,'spirit.offer','photo');expect(s.inventory).toHaveLength(5);expect(s.inventory).not.toContain('polaroid');expect(s.inventory).toContain('batteries');expect(s.delivery).toEqual([]);
  const result=applyEffects(s,[{op:'exchange',take:'polaroid',give:'batteries'}]);expect(result.state).toEqual(s);
 });
 it('fallimento atomico non muta lo stato di partenza',()=>{
  const s=newGame('orfeo');expect(()=>applyEffects(s,[{op:'give',id:'cookie'},{op:'exchange',take:'polaroid',give:'batteries'}])).toThrow();expect(s.inventory).toEqual([]);
 });
 it('ricompense, ricordi e flag unici resistono alla ripetizione',()=>{
  let s=newGame('orfeo');for(let i=0;i<4;i++)s=act(s,'environment.photo','take');expect(s.acquired).toEqual(['polaroid']);expect(s.memories).toEqual(['shared_dinner']);
 });
});
describe('orologio e salvataggi',()=>{
 it('Rebecca scatta una volta anche saltando oltre le 18',()=>{
  let s=newGame('orfeo');s=advanceTime(s,49);expect(s.flags.rebecca_arrived).toBe(false);s=advanceTime(s,80);expect(s.flags.rebecca_arrived).toBe(true);expect(advanceTime(s,10).flags.rebecca_arrived).toBe(true);expect(advanceTime(s,9999).minutes).toBe(1439);
 });
 it('corrotto/incompatibile non vengono sovrascritti, una nuova partita conserva il raw',()=>{
  for(const raw of ['{rotto',JSON.stringify({version:42,state:{}}),JSON.stringify({version:1,state:newGame('orfeo'),savedAt:'non-data'})]){
   const storage=new MemoryStore();storage.setItem(SAVE_KEY,raw);expect(loadGame(storage).ok).toBe(false);expect(saveGame(storage,newGame('matteo')).ok).toBe(false);expect(storage.getItem(SAVE_KEY)).toBe(raw);
   expect(archivePrevious(storage).ok).toBe(true);expect([...storage.values.values()]).toContain(raw);expect(saveGame(storage,newGame('matteo')).ok).toBe(true);
  }
 });
 it('duplicati e progressi incoerenti vengono rifiutati',()=>{const s=newGame('orfeo');s.inventory=['cookie','cookie'];expect(StateSchema.safeParse(s).success).toBe(false);s.inventory=[];s.flags.demo_done=true;expect(StateSchema.safeParse(s).success).toBe(false);});
 it('quota esaurita: mantiene il salvataggio precedente e comunica l’errore',()=>{
  const storage=new MemoryStore();saveGame(storage,newGame('orfeo'));const raw=storage.getItem(SAVE_KEY);storage.setItem=()=>{throw new Error('quota');};expect(saveGame(storage,newGame('matteo')).ok).toBe(false);expect(storage.getItem(SAVE_KEY)).toBe(raw);expect(archivePrevious(storage).ok).toBe(false);expect(storage.getItem(SAVE_KEY)).toBe(raw);
 });
});
describe('trama futura: esecuzione dei dati senza renderer, non gameplay integrato',()=>{
 for(const hero of heroIds)it(`${hero}: tre HorcRox e finale senza prerequisiti circolari`,()=>{
  let s=newGame(hero);s.flags.door_seen=true;s.flags.tutorial_done=true;s.flags.ori_active=true;s=finishDishes(s);s=act(s,'ori.reward','take');s=act(s,'environment.photo','take');s=act(s,'environment.fan','take');
  s=act(s,'spirit.offer','photo');s=act(s,'jb.offer','batteries');s=act(s,'jb.power','reason');s=act(s,'jb.won','take');
  s=advanceTime(s,60);s=act(s,'rebecca.tip','thanks');s=act(s,'gobbi.lie1','invert');s=act(s,'gobbi.lie2','invert');s=act(s,'gobbi.lie3','invert');s=act(s,'gobbi.won','note');
  s=act(s,'baldi.q1','wait');s=act(s,'baldi.q2','two');s=act(s,'baldi.q3','one');s=act(s,'baldi.won','take');
  expect(eligible(s,map.get('revelation.locked')!.choices[0].when)).toBe(true);s=act(s,'revelation.plan','read');expect(s.flags.plan_read).toBe(true);
  s=act(s,'giulio.rules','start');s=act(s,'giulio.game','win');s=act(s,'epilogue.call','back');expect(s.flags.epilogue_done).toBe(true);expect(s.relics).toHaveLength(3);expect(StateSchema.safeParse(s).success).toBe(true);
 });
 it('gli indizi corrispondono alle tre risposte di Baldi',()=>{expect(map.get('gobbi.won')!.choices[0].label).toContain('aspetta il via / due / una');expect(map.get('baldi.q2')!.choices.find(c=>c.id==='two')!.next).toBe('baldi.q3');expect(map.get('baldi.q3')!.choices.find(c=>c.id==='one')!.next).toBe('baldi.won');});
});
describe('collisioni e accessibilità delle interazioni',()=>{
 it('ogni stanza e ogni interazione demo è raggiungibile senza attraversare solidi',()=>{
  for(const [room,m] of Object.entries(maps)){
   const id=room as keyof typeof maps;const seen=new Set<string>();const queue=[m.spawn];
   for(let head=0;head<queue.length;head++){
    const pos=queue[head];const key=`${pos.x},${pos.y}`;if(seen.has(key))continue;seen.add(key);
    for(const [dx,dy] of [[8,0],[-8,0],[0,8],[0,-8]]){const x=pos.x+dx,y=pos.y+dy;if(canStand(id,x,y)&&!seen.has(`${x},${y}`))queue.push({x,y});}
   }
   for(const i of m.interactions)expect([...seen].some(p=>{const [x,y]=p.split(',').map(Number);return Math.hypot(x-i.x,y-i.y)<(i.radius??58);}),`${room}.${i.id}`).toBe(true);
   expect(canStand(id,0,0)).toBe(false);for(const r of m.solids)expect(canStand(id,r.x+r.w/2,r.y+r.h/2)).toBe(false);
  }
 });
});
