import { z } from 'zod';
import { flags, heroIds, itemIds, memoryIds, relicIds, roomIds, type HeroId } from './schema';
export const StateSchema = z.object({
  version:z.literal(1), hero:z.enum(heroIds),room:z.enum(roomIds),
  position:z.object({x:z.number().finite().min(28).max(612),y:z.number().finite().min(70).max(352)}),
  minutes:z.number().int().min(0).max(1439),
  flags:z.record(z.enum(flags),z.boolean()),
  inventory:z.array(z.enum(itemIds)).max(5), delivery:z.array(z.enum(itemIds)).max(itemIds.length),
  acquired:z.array(z.enum(itemIds)).max(itemIds.length), relics:z.array(z.enum(relicIds)).max(3),
  memories:z.array(z.enum(memoryIds)).max(memoryIds.length),
  duel:z.object({npc:z.string(),patience:z.number().int().min(0).max(6),trust:z.number().int().min(0).max(6)}),
}).superRefine((s,ctx)=>{
  for (const [key, list] of Object.entries({inventory:s.inventory,delivery:s.delivery,acquired:s.acquired,relics:s.relics,memories:s.memories})) {
    if(new Set(list).size!==list.length) ctx.addIssue({code:'custom',message:`Duplicati: ${key}`});
  }
  if(s.inventory.some(i=>s.delivery.includes(i))) ctx.addIssue({code:'custom',message:'Oggetto contemporaneamente in tasca e al deposito'});
  if([...s.inventory,...s.delivery].some(i=>!s.acquired.includes(i))) ctx.addIssue({code:'custom',message:'Provenienza oggetto mancante'});
  if(s.flags.demo_done && (!s.relics.includes('ladle') || !s.acquired.includes('sponge') || !s.flags.dishes_done)) ctx.addIssue({code:'custom',message:'Progresso demo incoerente'});
});
export type GameState = z.infer<typeof StateSchema>;
export function newGame(hero:HeroId):GameState {
  return {version:1,hero,room:'living',position:{x:290,y:230},minutes:17*60+10,
    flags:Object.fromEntries(flags.map(id=>[id,false])) as GameState['flags'],
    inventory:[],delivery:[],acquired:[],relics:[],memories:hero==='matteo'?['photo_album']:[],duel:{npc:'',patience:6,trust:0}};
}
export const clone = (s:GameState):GameState => structuredClone(s);
export const timeLabel = (s:Pick<GameState,'minutes'>) => `${Math.floor(s.minutes/60).toString().padStart(2,'0')}:${(s.minutes%60).toString().padStart(2,'0')}`;
export function advanceTime(s:GameState,minutes:number):GameState {
  const n=clone(s); n.minutes=Math.min(1439,n.minutes+Math.max(0,Math.floor(minutes)));
  if(n.minutes>=1080) n.flags.rebecca_arrived=true;
  return n;
}
