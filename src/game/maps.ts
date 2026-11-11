import type { RoomId } from '../domain/schema';
export interface Rect {x:number;y:number;w:number;h:number}
export interface Interaction {id:string;label:string;x:number;y:number;kind:'npc'|'object'|'door';target:string;radius?:number}
export interface MapData {name:string;subtitle:string;spawn:{x:number;y:number};solids:Rect[];interactions:Interaction[]}
export const maps:Partial<Record<RoomId,MapData>>={
 living:{name:'Salotto',subtitle:'Il pomeriggio ha preso residenza.',spawn:{x:290,y:246},solids:[{x:66,y:172,w:140,h:50},{x:282,y:166,w:78,h:42},{x:74,y:66,w:120,h:36},{x:450,y:66,w:112,h:36},{x:56,y:262,w:64,h:48},{x:480,y:262,w:76,h:40},{x:116,y:112,w:25,h:18},{x:506,y:112,w:25,h:18}],interactions:[
  {id:'tommy',label:'Parla con Tommy',x:130,y:136,kind:'npc',target:'tommy',radius:67},
  {id:'baldi',label:'Parla con Baldi',x:520,y:136,kind:'npc',target:'baldi'},
  {id:'photo',label:'Guarda la Polaroid',x:320,y:220,kind:'object',target:'photo'},
  {id:'cookie',label:'Apri il barattolo',x:90,y:288,kind:'object',target:'jar'},
  {id:'shelf',label:'Guarda lo scaffale',x:214,y:90,kind:'object',target:'shelf'},
  {id:'kitchen',label:'Entra in cucina',x:596,y:226,kind:'door',target:'kitchen',radius:52},
  {id:'entrance',label:'Vai al portone',x:320,y:336,kind:'door',target:'entrance',radius:48},
  {id:'future',label:'Guarda il corridoio',x:44,y:226,kind:'object',target:'future'},
 ]},
 entrance:{name:'Ingresso',subtitle:'Uscita prevista: prima o poi.',spawn:{x:320,y:115},solids:[{x:68,y:96,w:114,h:36},{x:486,y:108,w:72,h:80},{x:278,y:280,w:84,h:44}],interactions:[
  {id:'living',label:'Torna in salotto',x:320,y:76,kind:'door',target:'living'},
  {id:'giulio',label:'Prova il portone · Giulio',x:320,y:274,kind:'npc',target:'giulio',radius:78},
  {id:'sign',label:'Leggi il cartello',x:196,y:244,kind:'object',target:'sign'},
 ]},
 kitchen:{name:'Cucina',subtitle:'Qui la leggenda si lava a mano.',spawn:{x:88,y:236},solids:[{x:168,y:64,w:420,h:48},{x:538,y:112,w:52,h:74},{x:286,y:200,w:130,h:54},{x:478,y:268,w:94,h:40},{x:402,y:124,w:26,h:20}],interactions:[
  {id:'living',label:'Torna in salotto',x:44,y:236,kind:'door',target:'living'},
  {id:'ori',label:'Parla con Ori',x:416,y:148,kind:'npc',target:'ori',radius:64},
  {id:'sink',label:'Lava i piatti',x:446,y:112,kind:'object',target:'sink',radius:62},
  {id:'fan',label:'Apri il cassetto',x:526,y:294,kind:'object',target:'fan'},
  {id:'fridge',label:'Ascolta il frigo',x:564,y:172,kind:'object',target:'fridge'},
 ]},
};
export function canStand(room:RoomId,x:number,y:number):boolean {
 const map=maps[room];if(!map||x<40||x>600||y<91||y>340)return false;
 return !map.solids.some(r=>x+8>r.x&&x-8<r.x+r.w&&y+4>r.y&&y-4<r.y+r.h);
}
export function nearby(room:RoomId,x:number,y:number):Interaction|undefined {
 return maps[room]?.interactions.map(i=>({i,d:Math.hypot(i.x-x,i.y-y)})).filter(v=>v.d<(v.i.radius??58)).sort((a,b)=>a.d-b.d)[0]?.i;
}
