import { expect, it } from 'vitest';
import { fresh } from '../../src/domain/engine';
import { migrateWorld } from '../../src/domain/worldVersion';
import { readSave,save,PREFIX } from '../../src/domain/save';
import { rooms } from '../../src/domain/content';
it('migrates old positions once and keeps the old payload before autosave',()=>{
 const old={...fresh(),x:320,y:280};old.flags=old.flags.filter(f=>f!=='world-v2');
 const data=new Map([[PREFIX+'auto',JSON.stringify(old)]]);
 const storage={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v);}} as Storage;
 const s=readSave(storage,'auto').state!;
 expect(s.x).toBe(rooms.ingresso.width/2);expect(s.y).toBe(rooms.ingresso.height*280/360);
 expect(migrateWorld(s)).toEqual(s);expect(data.get(PREFIX+'auto')).toBe(JSON.stringify(old));
 save(storage,'auto',s);expect([...data.entries()].some(([k,v])=>k.includes('recovery')&&v===JSON.stringify(old))).toBe(true);
});
it('does not coerce malformed coordinate types during migration',()=>{
 const old={...fresh(),x:'320',y:280};old.flags=old.flags.filter(f=>f!=='world-v2');
 expect(migrateWorld(old).x).toBe('320');
});
