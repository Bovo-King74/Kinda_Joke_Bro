import { test, expect, type Page } from "@playwright/test";
import { fresh, type State } from "../../src/domain/engine";
import { expansionContent as data, sideStep } from "../../src/domain/expansion";
import { rooms } from "../../src/domain/content";
import { blocked } from "../../src/domain/navigation";

async function load(page: Page, room = "ingresso", setup?: (state: State) => void) {
  const state = fresh(); state.room = room; state.visited = ["ingresso", room].filter((x,i,a)=>a.indexOf(x)===i);
  setup?.(state);
  // Fixture placement follows current collision data, never a hardcoded old room size.
  outer: for(let y=100; y<rooms[room].height-40;y+=24) for(let x=80;x<rooms[room].width-40;x+=24)
    if(!blocked(rooms[room],x,y)) { state.x=x;state.y=y;break outer; }
  await page.goto("/");
  await page.evaluate(s => localStorage.setItem("kjb-oikia-v1-auto", JSON.stringify(s)), state);
  await page.locator("#resume").click();
  await page.locator('[data-load="auto"]').click();
  await expect(page.locator("#loading")).toBeHidden();
  await page.locator('[data-nav="expansion"]').click();
}

test("new riddle accepts text shortcuts, persists hints and pays once", async ({ page }) => {
  await load(page);
  await page.locator('[data-clue="minuti-1"]').click();
  await page.locator('[data-riddle="minuti"]').click();
  await page.locator("#exp-answer-text").fill("WASD E I M R J Spazio è");
  await page.getByRole("button",{name:"Verifica la risposta"}).click();
  await expect(page.locator("#exp-result")).toContainText("Puoi riprovare");
  await page.getByRole("button",{name:"Suggerimento progressivo"}).click();
  await expect(page.locator("#exp-result")).toContainText("Non serve aspettare");
  await page.locator("#exp-answer-text").fill("VARIE ED EVENTUALI!");
  await page.locator("#exp-answer-text").press("Enter");
  await expect(page.locator(".panel-body")).toContainText("Il verbale si chiude");
  let flags = await page.evaluate(() => JSON.parse(localStorage.getItem("kjb-oikia-v1-auto")!).flags as string[]);
  expect(flags.filter(f=>f==="exp-done-minuti")).toHaveLength(1);
  await page.reload(); await page.locator("#resume").click(); await page.locator('[data-load="auto"]').click();
  await expect(page.locator("#loading")).toBeHidden();
  await page.locator('[data-nav="expansion"]').click();
  await expect(page.locator(".panel-body")).toContainText("1 token disponibili");
  await page.locator('[data-riddle="minuti"]').click();
  await expect(page.locator("#exp-answer-text")).toHaveCount(0);
  flags = await page.evaluate(() => JSON.parse(localStorage.getItem("kjb-oikia-v1-auto")!).flags as string[]);
  expect(flags.filter(f=>f==="exp-done-minuti")).toHaveLength(1);
});

for (const q of data.riddles) test(`riddle ${q.id}: full backpack, equivalent answer and saved reward`, async ({page}) => {
  await load(page,q.room,s=> {
    s.inventory=["pane","nutella","mortadella","pesce","formaggio"];
    s.flags.push(...q.clues.map(c=>`exp-clue-${c.id}`));
  });
  await page.locator(`[data-riddle="${q.id}"]`).click();
  await page.getByRole("button",{name:"Suggerimento progressivo"}).click();
  await expect(page.locator("#exp-result")).toHaveText(q.hints[0]);
  await page.getByRole("button",{name:"Suggerimento progressivo"}).click();
  await expect(page.locator("#exp-result")).toHaveText(q.hints[1]);
  await page.getByRole("button",{name:"Suggerimento progressivo"}).click();
  await expect(page.locator("#exp-result")).toHaveText(q.hints[2]);
  await page.locator("#exp-answer-text").fill(q.answers.at(-1)!);
  await page.locator("#exp-answer-text").press("Enter");
  await expect(page.locator(".panel-body")).toContainText(q.success);
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("kjb-oikia-v1-auto")!));
  expect(saved.inventory).toHaveLength(5); expect(saved.flags).toContain(`exp-done-${q.id}`);
});

test("solo clamp completes a coop quest and token unlock remains purchased on reload",async({page})=>{
  await load(page,"camera2",s=>{
    for(const q of data.sidequests) for(const step of q.steps) {s.room=step.room;sideStep(s,q.id);}
    s.room="camera2";
  });
  await page.locator('[data-unlock="samuele"]').click();
  await expect(page.locator('[data-unlock="samuele"]')).toBeDisabled();
  await page.locator('[data-coop="antenna"]').click();
  await page.keyboard.press("f"); await page.keyboard.press("ArrowDown"); await page.keyboard.press("ArrowDown"); await page.keyboard.press("Enter");
  await expect(page.locator(".panel-body")).toContainText("Ricompensa già condivisa: 2 token");
  await page.reload();await page.locator("#resume").click();await page.locator('[data-load="auto"]').click();
  await expect(page.locator("#loading")).toBeHidden();await page.locator('[data-nav="expansion"]').click();
  await expect(page.locator('[data-unlock="samuele"]')).toBeDisabled();
  await expect(page.locator(".panel-body")).toContainText("6 token disponibili");
  await expect(page.locator("#coop-toggle")).toHaveText("Fai entrare il giocatore 2");
  await page.locator('[data-unlock="ori"]').click();
  await expect(page.locator(".panel-body")).toContainText("0 token disponibili");
  await page.selectOption("#coop-character","ori");await page.locator("#coop-toggle").click();
  await expect(page.locator("#coop-toggle")).toHaveText("Fai uscire il giocatore 2");
});

test("two human inputs cooperate and leaving resets the uncompleted mechanism", async ({ page }) => {
  await load(page,"salotto");
  await page.locator("#coop-toggle").click();
  await page.locator('[data-coop="tovaglia"]').click();
  await page.keyboard.press("ArrowDown"); await page.keyboard.press("Enter");
  await expect(page.locator("#coop-feedback")).toContainText("deve prima bloccare");
  await page.keyboard.press("f");
  await expect(page.locator("#coop-feedback")).toContainText("Meccanismo bloccato");
  await page.getByRole("button",{name:"Torna ai fuori programma"}).click();
  await page.locator("#coop-toggle").click(); await page.locator("#coop-toggle").click();
  await page.locator('[data-coop="tovaglia"]').click();
  await page.keyboard.press("ArrowDown"); await page.keyboard.press("Enter");
  await expect(page.locator("#coop-feedback")).toContainText("deve prima bloccare");
  await page.keyboard.press("f"); await page.keyboard.press("Enter");
  await expect(page.locator(".panel-body")).toContainText("Ricompensa già condivisa: 2 token");
  await page.getByRole("button",{name:"Torna ai fuori programma"}).click();
  await expect(page.locator(".panel-body")).toContainText("2 token disponibili");
});
