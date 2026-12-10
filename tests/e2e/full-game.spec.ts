import { roomRoute } from "../../src/domain/navigation";
import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";
const rooms = JSON.parse(
  fs.readFileSync("content/rooms.json", "utf8"),
) as Record<string, { name: string }>;
const close = async (p: Page) => {
  // The scheduled dinner has its own locator handler. Let that handler
  // dismiss it when the next world control is used.
  const button = p.getByRole("dialog").filter({hasNot: p.getByRole("heading", {name: "È ora di cena"})})
    .getByRole("button", {name: "Chiudi pannello"});
  if (await button.isVisible()) await button.click();
};
async function start(p: Page, hero = "orfy") {
  await p.goto("/");
  await p
    .getByRole("button", { name: "Entra nella Oikia", exact: true })
    .click();
  await p.locator(`[data-hero="${hero}"]`).click();
  await p.getByRole("button", { name: "Salta intro e gioca" }).click();
  await expect(p.locator("#loading")).toBeHidden();
  await p.waitForTimeout(350);
}
async function openExplore(page: Page) {
  // At dinner time the first click can dismiss the announcement instead.
  await expect(async () => {
    if (!(await page.locator(".explore-list").first().isVisible())) {
      await page.locator('[data-nav="explore"]').click();
    }
    await expect(page.locator(".explore-list").first()).toBeVisible({timeout: 1000});
  }).toPass({timeout: 12000});
}
async function room(p: Page, id: string) {
  console.log("Stanza:", id);
  await close(p);
  const label = await p.locator("#room-label").textContent();
  const current = Object.keys(rooms).find(k => rooms[k].name === label)!;
  for(const next of roomRoute(current,id)) {
    await openExplore(p);
    await p.locator(`[data-door="${next}"]`).click();
    await expect(p.locator("#room-label")).toHaveText(rooms[next].name, {timeout:90000});
    await expect(p.locator("#modal-root")).toBeEmpty();
  }

}
async function point(p: Page, id: string, dialogue?: string | RegExp) {
  console.log("Interazione:", id);
  await close(p);
  await openExplore(p);
  await p.locator("#toast").evaluate((e) => e.classList.remove("show"));
  // NPCs attend the short dinner in the living room. Let the real world clock
  // finish it with the panel closed, then rebuild the destination list.
  if (["ori", "tommaso", "jb"].includes(id) && !(await p.locator(`[data-point="${id}"]`).count())) {
    await close(p);
    await p.waitForTimeout(10000);
    await openExplore(p);
  }
  await p.locator(`[data-point="${id}"]`).click();
  if (["mortadella","nutella","formaggio","pesce","ketchup"].includes(id)) await p.getByRole("button",{name:"Raccogli",exact:true}).click({timeout:30000});
  if (dialogue)
    await expect(p.locator("#panel-title")).toHaveText(dialogue, {
      timeout: 30000,
    });
  else await expect(p.locator("#toast.show")).toBeVisible({ timeout: 30000 });
}
async function decode(p: Page, word: string) {
  await p.locator("#word").fill(word);
  await p.getByRole("button", { name: "Decifra", exact: true }).click();
  await expect(p.locator("#decode-result")).toContainText("registrata");
  await close(p);
}
type Arc = "pentola" | "ritratto" | "libro";
interface Route {
  name: string;
  hero: string;
  arcs: Arc[];
  stop?: [string, string, string];
  market?: boolean;
  pasta?: boolean;
}
const classic: Route = {name:"dall’ingresso ai tre HorcRox e al finale attraverso l’interfaccia",hero:"orfy",arcs:["pentola","ritratto","libro"]};
const audit: Route[] = [
  {name:"01 registro d’ingresso",hero:"mef",arcs:["libro","ritratto","pentola"],stop:["ingresso","segreto-ingresso","Leggi il registro"]},
  {name:"02 cartellino sulle scale",hero:"nanni",arcs:["ritratto","pentola","libro"],stop:["scale","segreto-scale","Leggi il cartellino del letto"]},
  {name:"03 murale e pasta a Tommaso",hero:"sbanghe",arcs:["libro","pentola","ritratto"],stop:["salotto","murale","Fotografa il murale"],pasta:true},
  {name:"04 verdure e cambusa alternativa",hero:"orfy",arcs:["pentola","libro","ritratto"],stop:["cucina","verdure","Esamina le verdure"],market:true},
  {name:"05 trofeo del corridoio",hero:"mef",arcs:["ritratto","libro","pentola"],stop:["corridoio","trofeo","Esamina il trofeo"],pasta:true},
  {name:"06 alfabeto e decifrazione",hero:"nanni",arcs:["ritratto","libro","pentola"],stop:["bagno2","alfabeto","Leggi il foglio"],market:true},
  {name:"07 specchio e vapore",hero:"orfy",arcs:["ritratto","pentola","libro"],stop:["bagno3","crepa","Osserva la crepa"],pasta:true},
  {name:"08 registro nel magazzino buio",hero:"mef",arcs:["pentola","ritratto","libro"],stop:["magazzino","registro-magazzino","Esamina lo scatolone"]},
  {name:"09 turni del corridoio notte",hero:"nanni",arcs:["libro","pentola","ritratto"],stop:["notte","turni","Leggi i turni"],market:true},
  {name:"10 ispezione dei letti",hero:"sbanghe",arcs:["pentola","libro","ritratto"],stop:["camera2","letto-storto","Esamina il letto storto"],pasta:true,market:true},
];
async function pentola(page:Page,market=false) {
  await room(page, "cucina");
  if (market) await room(page,"salotto");
  await point(page, market ? "pane-sala" : "pane");
  if (market) await room(page,"cucina");
  await point(page, "mortadella");
  await room(page, "camera2");
  await point(page, "nutella");
  await room(page, "cucina");
  await point(page, "banco", "Il banco di Ori");
  await page
    .getByRole("button", { name: "Prepara Base", exact: false })
    .click();
  await room(page, "camera1");
  await point(page, "formaggio");
  await room(page, "magazzino");
  await point(page, "ventola");
  await point(page, "pesce");
  await room(page, "cucina");
  if (market) await room(page,"salotto");
  await point(page,market ? "ketchup-sala" : "ketchup");
  if (market) await room(page,"cucina");
  await point(page, "banco", "Il banco di Ori");
  await page
    .getByRole("button", { name: "Prepara Cima", exact: false })
    .click();
  await page.getByRole("button", { name: "Unisci Base e Cima" }).click();
  await point(page, "ori", "Ori");
  await page
    .getByRole("button", { name: "Offri il panino", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Modalità assistita", exact: true })
    .click();
  for (const name of ["Sinistra", "Su", "Destra", "Giù"])
    await page.getByRole("button", { name, exact: true }).click();
  await decode(page, "BALDI");
 }
async function ritratto(page:Page) {
  await room(page, "scale");
  await point(page, "chiodo", "Esamina il chiodo vuoto");
  await close(page);
  // The portrait may have moved during real exploration; the save is read only to select its current destination.
  const target = await page.evaluate(
    () => JSON.parse(localStorage.getItem("kjb-oikia-v1-auto")!).portraitRoom,
  );
  await room(page, target);
  await point(page, target + "-cerca", /Tre nascondigli|La cornice è passata di qui/);
  if (
    await page
      .getByRole("heading", { name: "La cornice è passata di qui" })
      .count()
  ) {
    const dest = await page.evaluate(
      () => JSON.parse(localStorage.getItem("kjb-oikia-v1-auto")!).portraitRoom,
    );
    await room(page, dest);
    await point(page, dest + "-cerca", "Tre nascondigli");
  }
  await page.getByRole("button", { name: "Cerca senza timer" }).click();
  await page.getByRole("button", { name: /bordo dorato/ }).click();
  await decode(page, "STAI");
 }
async function libro(page:Page,pasta=false) {
  await room(page, "salotto");
  if (pasta) await point(page,"pasta");
  else await point(page, "minecraft", "Leggi la lavagnetta");
  await point(page, "tommaso", "Tommaso");
  await page.getByRole("button", { name: pasta ? "Offri 0,5 kg di pasta" : "Parla di Minecraft" }).click();
  await expect(page.locator("#panel-title")).toHaveText(
    "Tommaso mette una buona parola",
  );
  await room(page, "piacere");
  await point(page, "jb", "JB");
  await page.getByRole("button", { name: "Inizia il duello di Aura" }).click();
  for (const name of [
    "Ascolta",
    "Ribalta la battuta",
    "Ricorda",
    "Ascolta",
    "Ribalta la battuta",
    "Ricorda",
  ])
    await page.getByRole("button", { name, exact: true }).click();
  await decode(page, "CHILL");
 }
for (const route of process.env.KJB_AUDIT_ROUTES ? audit : [classic]) test(route.name, async ({page}) => {
  test.setTimeout(1200000);
  page.setDefaultTimeout(15000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await start(page, route.hero);
  await page.addLocatorHandler(page.getByRole('dialog',{name:'È ora di cena'}), async () => {
    await page.getByRole('button',{name:'Continua',exact:true}).click();
  });
  if (!route.stop) await page.screenshot({ path: "build/qa/screenshots/e2e-start.png" });
  await point(page, "torcia");
  if(route.stop){
    const [where,id,title]=route.stop;
    await room(page,where);
    await point(page,id,title);
    await close(page);
  }
  for(const arc of route.arcs){
    if(arc==="pentola") await pentola(page,route.market);
    if(arc==="ritratto") await ritratto(page);
    if(arc==="libro") await libro(page,route.pasta);
  }
  await page.locator('[data-nav="pause"]').click();
  await page.getByRole("button", { name: "Salva o carica" }).click();
  await page.locator('[data-save="1"]').click();
  await page.reload();
  await page.getByRole("button", { name: "Riprendi una partita" }).click();
  await page.locator('[data-load="1"]').click();
  await expect(page.locator("#belt")).toContainText("BALDI");
  await expect(page.locator("#belt")).toContainText("STAI");
  await expect(page.locator("#belt")).toContainText("CHILL");
  await room(page, "ingresso");
  await point(page, "serratura", "La serratura del portone");
  await page.locator("#phrase").fill("STAI CHILL BALDI");
  await page.getByRole("button", { name: "Apri il verbale segreto" }).click();
  await expect(page.locator("#panel-title")).toHaveText("La Verità del KJB");
  await page.getByRole("button", { name: "Comincia la gara" }).click();
  await page.getByRole("button", { name: "Entra nell’arena" }).click();
  await page
    .getByRole("button", { name: "Modalità assistita", exact: true })
    .click();
  for (let i = 0; i < 6; i++)
    await page
      .getByRole("button", {
        name: i % 3 === 1 ? "Centro" : "Sinistra",
        exact: true,
      })
      .click();
  await page
    .getByRole("button", { name: "Modalità assistita", exact: true })
    .click();
  await page.getByRole("button", { name: "Pronto", exact: true }).click();
  for (const name of ["Spazza", "Pausa", "Ventila", "Spazza"])
    await page.getByRole("button", { name, exact: true }).click();
  for (const name of ["Su", "Su", "Su", "Destra", "Destra", "Destra"])
    await page.getByRole("button", { name, exact: true }).click();
  for (const name of ["Ori", "Creams", "Pera"])
    await page.getByRole("button", { name, exact: true }).click();
  await page
    .getByRole("button", { name: "Modalità assistita", exact: true })
    .click();
  await page.locator('[data-power="mestolo"]').click();
  for (
    let i = 0;
    i < 5 && (await page.locator('[data-power="spugna"]').count());
    i++
  )
    await page.locator('[data-power="spugna"]').click();
  await expect(page.locator("#panel-title")).toHaveText("Fuori. Finalmente.");
  await page
    .locator(".ending-art img")
    .evaluate((img: HTMLImageElement) => img.decode());
  if (!route.stop) await page.screenshot({ path: "build/qa/screenshots/finale-1440.png" });
  expect(errors).toEqual([]);
  const end = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("kjb-oikia-v1-auto")!),
  );
  expect(end.finished).toBe(true);
  expect(end.relics).toHaveLength(3);
});
for (const width of [390, 768, 1440])
  test(`menu, pannelli e rapporto 16:9 a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.screenshot({
      path: `build/qa/screenshots/menu-${width}.png`,
      fullPage: true,
    });
    await start(page, "nanni");
    await page.screenshot({
      path: `build/qa/screenshots/game-${width}.png`,
      fullPage: true,
    });
    const box = await page.locator("canvas").boundingBox();
    expect(box!.width / box!.height).toBeCloseTo(16 / 9, 1);
    await page.locator('[data-nav="inventory"]').click();
    await page.screenshot({
      path: `build/qa/screenshots/inventory-${width}.png`,
      fullPage: true,
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await page.keyboard.press("Escape");
    await page.keyboard.press("r");
    await expect(page.locator("#panel-title")).toHaveText("Diario della Oikia");
  });
test("salvataggio futuro protetto e nuova partita con copia di recupero", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() =>
    localStorage.setItem("kjb-oikia-v1-auto", '{"version":999}'),
  );
  await page.getByRole("button", { name: "Riprendi una partita" }).click();
  await expect(
    page.getByText("Salvataggio incompatibile: conservato senza modifiche."),
  ).toBeVisible();
  await close(page);
  await page
    .getByRole("button", { name: "Entra nella Oikia", exact: true })
    .click();
  await page.locator('[data-hero="mef"]').click();
  expect(
    await page.evaluate(() =>
      Object.keys(localStorage)
        .filter((k) => k.includes("recovery"))
        .map((k) => localStorage.getItem(k)),
    ),
  ).toContain('{"version":999}');
});
