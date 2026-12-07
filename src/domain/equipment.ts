import {flag,has,note,type State} from "./engine";
import descriptions from "../../content/descriptions.json";
import catalog from "../../content/equipment.json";
import { items } from "./content";
export {catalog};
export const describe=(id:string)=>descriptions[id as keyof typeof descriptions] ?? "";
export const itemName=(id:string)=>catalog[id as keyof typeof catalog]?.name ?? items[id] ?? ({aux:"Cavo AUX","pass-amico":"Pass amico",silenzio:"Pass del silenzio"}[id]) ?? id.charAt(0).toUpperCase()+id.slice(1);
export function lightRadius(s:State){
  if(s.keys.includes("lanterna") && s.daily.lanterna)return has(s,"oiled")?190:130;
  return s.keys.includes("torcia") && !s.daily.lampOff?110:0;
}
export function pointsAura(s:State){return Math.max(0,Math.min(100,(s.daily.health??5)*20));}
export function useGear(s:State,id:string):string{
  if(!s.keys.includes(id)&&!s.inventory.includes(id))return "Oggetto assente.";
  function consume(key:string){s.keys=s.keys.filter(k=>k!==key);flag(s,"found-"+key);}
  const toggle=(key:string)=>{s.daily[key]=s.daily[key]?0:1;return s.daily[key];};
  const restore=(n:number)=>{const a=pointsAura(s);s.daily.health=Math.min(100,a+n)/20;return (pointsAura(s)-a)+" Punti Aura recuperati.";};
  switch(id){
    case "torcia":return toggle("lampOff")?"Torcia spenta.":"Torcia accesa.";
    case "lanterna":return toggle(id)?"Lanterna accesa.":"Lanterna spenta.";
    case "olio":if(!s.keys.includes("lanterna"))return "Serve la lanterna.";consume(id);flag(s,"oiled");s.daily.lanterna=1;return "Lanterna rifornita. Il raggio è più ampio.";
    case "sali":if(!s.keys.includes("borraccia"))return "Serve la borraccia.";
    // The salts and the two remedies share the same healing limit.
    case "infuso":case "balsamo":if(pointsAura(s)>=100)return "Punti Aura già al massimo.";consume(id);return restore(id==="sali"?60:id==="infuso"?25:40);
    case "borraccia":if(s.daily.sipped)return "Già utilizzata in questa visita.";if(pointsAura(s)>=100)return "Punti Aura al massimo.";s.daily.sipped=1;return restore(5);
    case "pass-amico":if(has(s,"amico-cura")||pointsAura(s)>=100)return "Conserva il favore per quando ne avrai bisogno.";flag(s,"amico-cura");return restore(30);
    case "fusibile":case "chiavetta":
      if(s.room!=="magazzino")return "Raggiungi il magazzino.";
      consume(id);if(id==="fusibile"){flag(s,"fused");return "Lampada di emergenza ripristinata.";}s.coins+=3;return "Cofanetto aperto. Tre monete recuperate.";
    case "aux":if(s.room!=="camera2")return "Collegalo in Camera 2.";note(s,"Registrazione di Pera: la chiave della nicchia è nel secondo bagno.");return "Indizio registrato nel diario.";
    case "polaroid":if(!s.album.includes("foto-"+s.room))s.album.push("foto-"+s.room);note(s,"Foto ricordo · "+s.room);return "Foto conservata nel diario.";
    case "medaglia":return "Portala a Fosca all’ingresso.";
    case "panno":case "svelto":if(s.room!=="bagno4")return "Usalo nel bagno con doccia.";s.daily[id]=1;return id==="panno"?"Vapore diradato.":"Piastrelle asciugate.";
    case "guanti":case "stivali":case "talismano":case "maschera":case "gesso":case "lente":case "bussola":case "piantina":
      return toggle(id)?itemName(id)+" in uso.":itemName(id)+" riposto.";
    default:return describe(id);
  }
}
