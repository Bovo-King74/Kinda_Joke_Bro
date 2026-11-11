import { z } from 'zod';
import { StateSchema, type GameState } from './state';
export const SAVE_KEY='kjb.oikia.save';
export interface StorageLike { getItem(key:string):string|null; setItem(key:string,value:string):void; removeItem(key:string):void }
const Envelope=z.object({version:z.literal(1),savedAt:z.string().datetime(),state:StateSchema});
export type SaveResult={ok:true;state:GameState}|{ok:false;reason:'missing'|'corrupt'|'incompatible'|'unavailable';message:string};
export function loadGame(storage:StorageLike):SaveResult {
  let raw:string|null;
  try{raw=storage.getItem(SAVE_KEY);}catch{return {ok:false,reason:'unavailable',message:'Archivio locale non accessibile. Puoi giocare senza salvataggio.'};}
  if(!raw)return {ok:false,reason:'missing',message:'Nessun salvataggio: l’Oikia ti aspetta.'};
  let data:unknown;
  try{data=JSON.parse(raw);}catch{return {ok:false,reason:'corrupt',message:'Salvataggio illeggibile. L’originale viene conservato prima di un nuovo avvio.'};}
  const v=z.object({version:z.number()}).safeParse(data);
  if(v.success&&v.data.version!==1)return {ok:false,reason:'incompatible',message:`Salvataggio versione ${v.data.version}: migrazione non disponibile. L’originale viene conservato prima di un nuovo avvio.`};
  const parsed=Envelope.safeParse(data);
  if(!parsed.success)return {ok:false,reason:'corrupt',message:'Dati del salvataggio non validi. L’originale viene conservato prima di un nuovo avvio.'};
  return {ok:true,state:parsed.data.state};
}
export function saveGame(storage:StorageLike,state:GameState):{ok:boolean;message:string} {
  const valid=StateSchema.safeParse(state);
  if(!valid.success)return {ok:false,message:'Stato non valido: salvataggio precedente conservato.'};
  const previous=loadGame(storage);
  if(!previous.ok&&previous.reason!=='missing')return {ok:false,message:'Archivio protetto: avvia una nuova partita per conservare una copia del salvataggio precedente.'};
  try{storage.setItem(SAVE_KEY,JSON.stringify({version:1,savedAt:new Date().toISOString(),state}));return {ok:true,message:'Partita salvata su questo dispositivo.'};}
  catch{return {ok:false,message:'Spazio locale non disponibile. La partita continua in memoria.'};}
}
export function archivePrevious(storage:StorageLike):{ok:boolean;message:string} {
  try{
    const raw=storage.getItem(SAVE_KEY);
    if(raw){storage.setItem(`${SAVE_KEY}.backup.${Date.now()}.${Math.random().toString(36).slice(2,8)}`,raw);storage.removeItem(SAVE_KEY);}
    return {ok:true,message:'Partita precedente conservata in una copia locale.'};
  }catch{return {ok:false,message:'Impossibile conservare il salvataggio: il nuovo gioco userà solo la memoria.'};}
}
