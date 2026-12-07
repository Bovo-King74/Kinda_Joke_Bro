import {expect,it} from "vitest";
import {cells,routeToExit,steps} from "../../src/domain/maze";
import {fresh,validateState} from "../../src/domain/engine";
import {lightRadius,useGear,pointsAura} from "../../src/domain/equipment";
import {hurt,retry} from "../../src/domain/vitality";

it("ogni passaggio, compresa la grata, raggiunge l’uscita",()=>{
  for(let i=0;i<cells.length;i++){
    if(cells[i]==="#")continue;
    const route=routeToExit(i);
    expect(route[0]).toBe(i);expect(cells[route.at(-1)!]).toBe("E");
    for(let n=1;n<route.length;n++)expect(steps).toContain(route[n]-route[n-1]);
  }
});
it("conserva equipaggiamento e progressi al ricaricamento e al checkpoint",()=>{
  const s=fresh();s.keys.push("sali","borraccia","olio","lanterna");
  s.daily.health=1.5;
  useGear(s,"sali");expect(pointsAura(s)).toBe(90);expect(s.keys).not.toContain("sali");
  useGear(s,"olio");expect(lightRadius(s)).toBe(190);expect(validateState(JSON.parse(JSON.stringify(s)))).toBe(true);
  expect(hurt(s,10,100)).toBe(10);expect(hurt(s,10,101)).toBe(0);
  hurt(s,100,3000);expect(pointsAura(s)).toBe(0);
  retry(s);expect(pointsAura(s)).toBe(100);expect(lightRadius(s)).toBe(190);
});
