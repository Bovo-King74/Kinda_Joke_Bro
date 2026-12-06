// npm run build && node scripts/qa/interiors.mjs
// Screenshots come from the production game with a temporary local origin and profile.
import { chromium, expect } from "@playwright/test";
import { preview } from "vite";
import { existsSync, readFileSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const out = "docs/qa/interni";
const rooms = JSON.parse(readFileSync("content/rooms.json", "utf8"));
const fresh = JSON.parse(readFileSync("tests/fixtures/fresh.json", "utf8"));
const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const server = await preview({ preview: { host: "127.0.0.1", port: 0, open: false } });
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ?? (existsSync(chrome) ? chrome : undefined),
});
const faults = [];
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on("pageerror", e => faults.push(e.message));
page.on("response", r => { if (r.status() >= 400) faults.push(r.status() + " " + r.url()); });
const url = server.resolvedUrls.local[0];
async function settle() {
  await expect(page.locator("#loading")).toBeHidden();
  await page.waitForTimeout(500); // camera fade
}
async function photograph(name, subject = page) {
  await subject.screenshot({path:join(out,name+".jpg"),quality:84});
}
async function point(id) {
  await page.locator('[data-nav="explore"]').click();
  await page.locator(`[data-point="${id}"]`).click();
}
async function door(id) {
  await page.locator('[data-nav="explore"]').click();
  await page.locator(`[data-door="${id}"]`).click();
  await expect(page.locator("#room-label")).toHaveText(rooms[id].name,{timeout:60000});
  await settle();
}
async function load(state) {
  await page.goto(url);
  await page.evaluate(s=>localStorage.setItem("kjb-oikia-v1-auto",JSON.stringify(s)),state);
  await page.locator("#resume").click();
  await page.locator('[data-load="auto"]').click();
  await settle();
}
try {
  await mkdir(join(out,"stanze"),{recursive:true});
  // Start an actual run, walk between rooms, collect bread and reopen its drawer.
  await page.goto(url);
  await page.locator("#new-game").click();
  await page.locator('[data-hero="mef"]').click();
  await page.getByText("Salta intro e gioca",{exact:true}).click();
  await settle();
  await photograph("ingresso");
  await door("cucina");
  await photograph("cucina");
  await point("pane");
  await expect(page.locator("#toast.show")).toContainText("Pane",{timeout:30000});
  await point("cassetti");
  await expect(page.locator("#panel-title")).toContainText("cassetti",{timeout:30000});
  await page.locator('[data-store="pane"]').click();
  await expect(page.locator(".open-drawers .bag-sprite")).toBeVisible();
  await photograph("cassetti");
  await page.locator('[data-take="pane"]').click();
  await page.keyboard.press("Escape");
  await door("ingresso");

  // Fixed camera samples for visual review. Only this part uses QA states.
  const anchors = {
    ingresso:"serratura",scale:"chiodo",salotto:"minecraft",cucina:"banco",
    corridoio:"goat",piacere:"libro",bagno1:"bagno1-specchio",bagno2:"bagno2-specchio",
    bagno3:"bagno3-specchio",bagno4:"bagno4-specchio",magazzino:"spirito",
    notte:"turni",camera1:"orari",camera2:"nutella",
  };
  for (const room of Object.values(rooms)) {
    const p = room.points.find(p=>p.id===anchors[room.id]);
    const state = {...fresh,room:room.id,x:p.x*room.width/640,y:p.y*room.height/360,
      flags:[...fresh.flags,"world-v4","goat-open"],visited:[...new Set(["ingresso",room.id])]};
    await load(state);
    await expect(page.locator("#room-label")).toHaveText(room.name);
    await photograph("stanze/"+room.id,page.locator("#game-frame"));
    if(room.id==="corridoio") {
      await page.keyboard.press("e");
      await expect(page.locator("#panel-title")).toHaveText("Goat");
      await expect(page.locator(".speaker-portrait img")).toHaveAttribute("src",/samuele_gobbi/);
      await photograph("goat");
    }
    await page.goto("about:blank");
  }
  await load({...fresh,flags:[...fresh.flags,"world-v4"],inventory:["nutella","pasta","cola","biscotto","formaggio"],
    keys:["aux","torcia","polaroid","pass-amico"],relics:["portrait"]});
  await page.locator('[data-nav="inventory"]').click();
  await expect(page.locator(".inventory-slots .bag-sprite")).toHaveCount(5);
  await photograph("zaino");
  await page.setViewportSize({width:390,height:844});
  await photograph("zaino-mobile");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.keyboard.press("Escape");
  await page.locator('[data-nav="explore"]').click();
  await expect(page.locator(".room-study img")).toBeVisible();
  await photograph("esplora-mobile");
  expect(faults).toEqual([]);
  console.log("Verificati percorso Ingresso–Cucina e ritorno, cassetti, 14 scene, Goat, inventario e finestra da 390 px.");
} finally {
  await browser.close();
  await new Promise(resolve=>server.httpServer.close(resolve));
}
