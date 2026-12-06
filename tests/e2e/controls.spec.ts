import { rooms } from "../../src/domain/content";
import { test, expect } from "@playwright/test";
import fs from "node:fs";
test("tastiera, collisione al bordo, pausa e salvataggio della posizione", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Entra nella Oikia", exact: true })
    .click();
  await page.locator('[data-hero="orfy"]').click();
  await page.getByRole("button", { name: "Salta intro e gioca" }).click();
  await expect(page.locator("#loading")).toBeHidden();
  await page.waitForTimeout(350);
  await page.keyboard.down("a");
  await page.waitForTimeout(11000);
  await page.keyboard.up("a");
  await page.keyboard.press("Escape");
  const before = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("kjb-oikia-v1-auto")!),
  );
  await page.getByRole("button", { name: "Salva o carica" }).click();
  await page.locator('[data-save="2"]').click();
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("kjb-oikia-v1-2")!),
  );
  expect(saved.x).toBeGreaterThanOrEqual(16);
  expect(saved.x).toBeLessThan(25);
  expect(saved.y).toBeCloseTo(rooms.ingresso.height * 280 / 360, 0);
  await page.waitForTimeout(1200);
  await page.locator('[data-save="2"]').click();
  const after = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("kjb-oikia-v1-2")!),
  );
  expect(after.minutes).toBe(saved.minutes);
  expect(after.moving).toBe(saved.moving);
  await page.getByRole("button", { name: "Chiudi pannello" }).click();
  await expect(page.locator("#panel-title")).toContainText("pausa");
  await page.keyboard.press("Escape");
  await page.keyboard.down("w");
  await page.waitForTimeout(5000);
  await page.keyboard.up("w");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Salva o carica" }).click();
  await page.locator('[data-save="2"]').click();
  const top = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("kjb-oikia-v1-2")!),
  );
  expect(top.y).toBeGreaterThanOrEqual(rooms.ingresso.height * 75 / 360);
  expect(top.y).toBeLessThan(rooms.ingresso.height * 75 / 360 + 10);
  expect(top.minutes).toBeGreaterThan(before.minutes);
});
test("muto, preferenze persistenti e pannelli a 1920 e ultrawide", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Impostazioni", exact: true }).click();
  await page.locator("#muted").check();
  await page.locator("#large").check();
  await page.locator("#reduced").check();
  await page.getByRole("button", { name: "Salva preferenze" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Impostazioni", exact: true }).click();
  await expect(page.locator("#muted")).toBeChecked();
  await expect(page.locator("#large")).toBeChecked();
  await expect(page.locator("#reduced")).toBeChecked();
  await page.getByRole("button", { name: "Chiudi pannello" }).click();
  await page.evaluate(
    (raw) => localStorage.setItem("kjb-oikia-v1-auto", raw),
    fs.readFileSync("tests/fixtures/duel.json", "utf8"),
  );
  await page.getByRole("button", { name: "Riprendi una partita" }).click();
  await page.locator('[data-load="auto"]').click();
  await expect(page.locator("#loading")).toBeHidden();
  for (const width of [1920, 2560]) {
    await page.setViewportSize({ width, height: 1080 });
    await page.waitForTimeout(350);
    const box = await page.locator("canvas").boundingBox();
    expect(box!.width / box!.height).toBeCloseTo(16 / 9, 1);
    expect(box!.width).toBeLessThan(width);
    await page.screenshot({ path: `build/qa/screenshots/game-${width}.png` });
  }
  await page.locator('[data-nav="journal"]').click();
  await page.screenshot({
    path: "build/qa/screenshots/diario-large-ultrawide.png",
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("esposizione riporta davvero lo sprite sulla soglia senza perdere oggetti", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(
    (raw) => localStorage.setItem("kjb-oikia-v1-auto", raw),
    fs.readFileSync("tests/fixtures/mist.json", "utf8"),
  );
  await page.getByRole("button", { name: "Riprendi una partita" }).click();
  await page.locator('[data-load="auto"]').click();
  await expect(page.locator("#loading")).toBeHidden();
  await page.waitForTimeout(2200);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Salva o carica" }).click();
  await page.locator('[data-save="3"]').click();
  const s = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("kjb-oikia-v1-3")!),
  );
  expect(s.x).toBe(rooms.bagno3.doors[0].x * rooms.bagno3.width / 640);
  expect(s.y).toBe(rooms.bagno3.doors[0].y * rooms.bagno3.height / 360);
  expect(s.exposure).toBe(0);
  expect(s.journal.join(" ")).toContain("nessun oggetto perso");
});

test("la guida spiega il primo passo e restituisce il controllo a menu e pausa", async ({ page }) => {
  await page.goto("/");
  const guide = page.getByRole("button", { name: "Come si gioca", exact: true });
  await guide.click();
  await expect(page.getByRole("dialog")).toContainText("Esamina il poster");
  await page.getByText("Movimento, interazioni e pausa", { exact: true }).click();
  await expect(page.getByText(/Cammina con WASD/)).toBeVisible();
  await page.getByRole("button", { name: "Ho capito" }).click();
  await expect(guide).toBeFocused();
  await page.locator("#new-game").click();
  await page.locator('[data-hero="mef"]').click();
  await page.getByRole("button", { name: "Salta intro e gioca" }).click();
  await page.locator('[data-nav="pause"]').click();
  await guide.click();
  await page.keyboard.press("Escape");
  await expect(page.locator("#panel-title")).toHaveText("Un momento di pausa");
  await expect(guide).toBeFocused();
  await page.getByRole("button", { name: "Riprendi", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.locator('[data-nav="explore"]').click();
  await expect(page.getByRole("button", { name: /Esamina il poster/ })).toBeVisible();
});

test("cliccare la testa di Fosca apre il dialogo dal mondo", async ({page}) => {
  const room = rooms.ingresso;
  const npc = room.points.find(p => p.id === "fosca")!;
  const state = JSON.parse(fs.readFileSync("tests/fixtures/fresh.json", "utf8"));
  state.flags.push("world-v3");
  state.x = npc.x * room.width / 640 - 20;
  state.y = npc.y * room.height / 360;
  await page.goto("/");
  await page.evaluate(s => localStorage.setItem("kjb-oikia-v1-auto", JSON.stringify(s)), state);
  await page.locator("#resume").click();
  await page.locator('[data-load="auto"]').click();
  await expect(page.locator("#room-label")).toHaveText("Ingresso");
  const canvas = page.locator("#game canvas");
  const box = (await canvas.boundingBox())!;
  // Camera centred on player x and 70 pixels above their feet.
  await canvas.click({position:{x:340 * box.width / 640, y:218 * box.height / 360}});
  await expect(page.locator("#panel-title")).toHaveText("Fosca");
});
