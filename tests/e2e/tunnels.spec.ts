import {test,expect} from "@playwright/test";
import {fresh} from "../../src/domain/engine";
import {cells,routeToExit,steps} from "../../src/domain/maze";
import {rooms} from "../../src/domain/content";

test("dal magazzino alla registrazione attraverso le caselle reali",async({page})=>{
  const errors:string[]=[];
  page.on("pageerror",error=>errors.push(error.message));
  page.on("console",msg=>{if(msg.type()==="error")errors.push(msg.text());});
  const s=fresh(),r=rooms.magazzino;
  s.room=r.id;s.visited.push(r.id);s.x=390*r.width/640;s.y=247*r.height/360;
  s.keys.push("torcia","piantina");s.daily.piantina=1;
  await page.goto("/");
  await page.evaluate(raw=>localStorage.setItem("kjb-oikia-v1-auto",raw),JSON.stringify(s));
  await page.locator("#resume").click();await page.locator('[data-load="auto"]').click();
  await expect(page.locator("#loading")).toBeHidden();
  await page.locator('[data-nav="explore"]').click();await page.locator('[data-point="sotterranei"]').click();
  await expect(page.locator("#maze-grid")).toBeVisible();
  const route=routeToExit(cells.indexOf("S"));
  for(let i=1;i<route.length;i++)await page.locator(`[data-step="${steps.indexOf(route[i]-route[i-1])}"]`).click();
  await expect(page.locator("#panel-title")).toHaveText("Sala delle registrazioni");
  await expect(page.locator("#music-control")).toHaveText("Metti in pausa");
  await page.locator("#music-control").click();await expect(page.locator("#music-control")).toHaveText("Riprendi");
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("kjb-oikia-v1-auto")!));
  expect(saved.flags).toContain("maze-won");expect(saved.coins).toBe(4);expect(errors).toEqual([]);
});

test("album finale con sette foto, colonna sonora e salto al menu",async({page})=>{
  const s=fresh();
  s.finished=true;s.bossRound=5;s.flags.push("truth");
  s.relics=["portrait","book","pot"];s.words={portrait:"STAI",book:"CHILL",pot:"BALDI"};
  const errors:string[]=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  await page.goto("/");
  await page.evaluate(raw=>localStorage.setItem("kjb-oikia-v1-auto",raw),JSON.stringify(s));
  await page.locator("#resume").click();await page.locator('[data-load="auto"]').click();
  await expect(page.locator("#loading")).toBeHidden();
  await page.locator('[data-nav="explore"]').click();await page.locator('[data-point="fosca"]').click();
  await page.getByRole("button",{name:"Esci dalla Oikia"}).click();
  await page.getByRole("button",{name:"Resta fuori · Crediti"}).click();
  const images=page.locator(".film-roll img");
  await expect(images).toHaveCount(7);
  await images.evaluateAll(nodes=>Promise.all(nodes.map(img=>(img as HTMLImageElement).decode())));
  await expect(page.locator("#music-control")).toHaveText("Metti in pausa");
  await page.getByRole("button",{name:"Salta i titoli"}).click();
  await page.getByRole("button",{name:"Torna al menu"}).click();
  await expect(page.locator("#new-game")).toBeVisible();expect(errors).toEqual([]);
});
