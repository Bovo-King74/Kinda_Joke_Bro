import { expect,it } from 'vitest';
import { rooms,resolveRoom } from '../../src/domain/content';
import { blocked,pathTo } from '../../src/domain/navigation';
import { migrateWorld } from '../../src/domain/worldVersion';
import { fresh } from '../../src/domain/engine';
import { readSave,save,PREFIX } from '../../src/domain/save';
it('every authored point and doorway has a route from the arrival sill',()=>{
 for(const r of Object.values(rooms)){
  const sx=r.width/2,sy=r.height*320/360;
  for(const p of [...r.points,...r.doors]){
   const x=p.x*r.width/640,y=p.y*r.height/360;
   expect(blocked(r,x,y),`${r.id}: ${JSON.stringify(p)}`).toBe(false);
   expect(Math.hypot(x-sx,y-sy)<=12 ? 1 : pathTo(r,sx,sy,x,y).length,`${r.id}: ${JSON.stringify(p)}`).toBeGreaterThan(0);
  }
 }
});
it('a v2 save under a new counter moves safely and its original survives autosave',()=>{
 const old={...fresh(),room:'cucina',x:600,y:210};
 old.flags=old.flags.filter(f=>f!=='scenery-v3');
 expect(blocked(rooms.cucina,old.x,old.y)).toBe(true);
 const raw=JSON.stringify(old),data=new Map([[PREFIX+'auto',raw]]);
 const storage={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v);}} as Storage;
 const s=readSave(storage,'auto').state!;
 expect(s).toBeDefined();expect(blocked(rooms.cucina,s.x,s.y)).toBe(false);
 expect(migrateWorld(s)).toEqual(s);save(storage,'auto',s);
 expect([...data.entries()].some(([k,v])=>k.includes('recovery')&&v===raw)).toBe(true);
});

it('moving a kitchen support carries the real object and interaction together',()=>{
 const r=rooms.cucina,p=r.points.find(p=>p.id==='pane')!,index=p.visual!.furniture!;
 const obstacles=r.obstacles.map(o=>[...o]);obstacles[index][0]+=12;
 const moved=resolveRoom({...r,obstacles}).points.find(q=>q.id===p.id)!;
 expect(moved.x-p.x).toBe(12);expect(moved.y).toBe(p.y);
});
