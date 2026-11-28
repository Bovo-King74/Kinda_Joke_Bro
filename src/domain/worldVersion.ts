import previousRooms from "../../content/rooms-v2.json" with { type: "json" };
import { blocked } from "./navigation";
import { rooms } from './content';
import type { State } from './engine';
/** v1 authored coordinates, preserved solely for non-destructive migration. */
export const legacyWorldSizes: Record<string, [number, number]> = {
 ingresso:[640,360],scale:[640,540],salotto:[1280,720],cucina:[640,360],
 corridoio:[640,720],piacere:[640,360],bagno1:[640,360],bagno2:[640,360],
 bagno3:[640,360],bagno4:[640,360],magazzino:[640,360],notte:[1280,360],camera1:[640,360],camera2:[1280,720],
};
export function migrateLegacyWorld<T>(input:T):T {
 if (!input || typeof input !== 'object') return input;
 const s=input as unknown as State;
 if (s.version !== 1 || typeof s.room !== 'string' || !Object.hasOwn(legacyWorldSizes,s.room) || !Number.isFinite(s.x) || !Number.isFinite(s.y) || !Array.isArray(s.flags) || s.flags.includes('world-v2')) return input;
 const [w,h]=legacyWorldSizes[s.room], r=rooms[s.room];
 const legacy={...r,width:w,height:h,obstacles:r.legacyObstacles ?? r.obstacles.slice(0,r.furnitureStart)};
 if(blocked(legacy,s.x,s.y))return input;
 let x=s.x*r.width/w,y=s.y*r.height/h;
 if(blocked(r,x,y)) {
  outer:for(let radius=8;radius<160;radius+=8)for(let angle=0;angle<16;angle++) {
   const px=x+Math.cos(angle*Math.PI/8)*radius,py=y+Math.sin(angle*Math.PI/8)*radius;
   if(!blocked(r,px,py)){x=px;y=py;break outer;}
  }
 }
 return {...s,x,y,flags:[...s.flags,'world-v2']} as T;
}

/** Preserve valid v2 saves when an authored furniture footprint moved under the actor. */
export function migrateWorld<T>(input:T):T {
 const migrated=migrateLegacyWorld(input);
 if(!migrated || typeof migrated!== 'object')return migrated;
 const s=migrated as unknown as State;
 if(s.version!==1 || !Object.hasOwn(rooms,s.room) || !Number.isFinite(s.x) || !Number.isFinite(s.y) || !Array.isArray(s.flags) || !s.flags.includes('world-v2') || s.flags.includes('scenery-v3'))return migrated;
 const old=previousRooms[s.room as keyof typeof previousRooms];
 // Do not turn corrupt coordinates into a valid save.
 if(migrated===input && blocked(old,s.x,s.y))return migrated;
 const r=rooms[s.room];let x=s.x,y=s.y;
 if(blocked(r,x,y)){
  outer:for(let radius=8;radius<r.width+r.height;radius+=8)for(let angle=0;angle<32;angle++){
   const px=s.x+Math.cos(angle*Math.PI/16)*radius,py=s.y+Math.sin(angle*Math.PI/16)*radius;
   if(!blocked(r,px,py)){x=px;y=py;break outer;}
  }
 }
 return {...s,x,y,flags:[...s.flags,'scenery-v3']} as T;
}
