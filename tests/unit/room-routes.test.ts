import { expect, it } from "vitest";
import { rooms } from "../../src/domain/content";
import { blocked, pathTo } from "../../src/domain/navigation";

it("raggiunge porte e punti delle 14 stanze senza attraversare ostacoli tra due passi", () => {
  for (const room of Object.values(rooms)) {
    const world = (p: {x:number; y:number}) => ({
      x:p.x*room.width/640, y:p.y*room.height/360,
    });
    const spawn = world(room.doors[0]);
    for (const target of [...room.doors.slice(1), ...room.points]) {
      const end = world(target);
      const path = pathTo(room, spawn.x, spawn.y, end.x, end.y);
      let from = spawn;
      for (const p of path) {
        const length = Math.ceil(Math.hypot(p.x-from.x, p.y-from.y));
        for (let i=1; i<=length; i++) {
          const x = from.x+(p.x-from.x)*i/length, y = from.y+(p.y-from.y)*i/length;
          if (blocked(room,x,y)) throw Error(`${room.id}: passaggio occupato a ${x},${y}`);
        }
        from = p;
      }
      expect(from, room.id + "/" + ("id" in target ? target.id : target.to)).toEqual(end);
    }
  }
});

it("consente di sfiorare la cassetta del Bagno 1 e blocca il piede sul suo bordo dipinto", () => {
  const room = rooms.bagno1;
  const [a,b,w,h,base] = room.obstacles[2];
  const y = (b+h/2)*room.height/360;
  const left = (a+(w-base)/2)*room.width/640;
  expect(blocked(room,left-6.1,y)).toBe(false);
  expect(blocked(room,left-5.9,y)).toBe(true);
  expect(blocked({...room,obstacles:room.obstacles.map(r=>r.slice(0,4))},left-6.1,y)).toBe(true);
});
