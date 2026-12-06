import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";
async function load(page: Page, file: string) {
  await page.goto("/");
  await page.evaluate(
    (raw) => localStorage.setItem("kjb-oikia-v1-auto", raw),
    fs.readFileSync("tests/fixtures/" + file + ".json", "utf8"),
  );
  await page.getByRole("button", { name: "Riprendi una partita" }).click();
  await page.locator('[data-load="auto"]').click();
  await expect(page.locator("#loading")).toBeHidden();
}
test("ritmo audio: 12 cue, pausa coerente, vittoria e panino conservato", async ({
  page,
}) => {
  test.setTimeout(90000);
  page.setDefaultTimeout(10000);
  await load(page, "dance");
  await page.locator('[data-nav="explore"]').click();
  await page.locator('[data-point="radio"]').click();
  await page
    .getByRole("button", { name: "Prova a tempo", exact: true })
    .click();
  const names = ["Sinistra", "Su", "Destra", "Giù"];
  for (let i = 0; i < 12; i++) {
    await page.waitForFunction(
      (name) => {
        const dot = document.querySelector<HTMLElement>("#beat-dot");
        return (
          document
            .querySelector("#rhythm-cue")
            ?.textContent?.startsWith(name) &&
          dot &&
          Math.abs(parseFloat(dot.style.left) - 50) < 3
        );
      },
      names[i % 4],
      { polling: "raf", timeout: 6000 },
    );
    await page.getByRole("button", { name: names[i % 4], exact: true }).click();
    if (i === 5) {
      await page.evaluate(() => window.dispatchEvent(new Event("blur")));
      const before = await page.locator("#rhythm-score").textContent();
      await page.waitForTimeout(500);
      expect(await page.locator("#rhythm-score").textContent()).toBe(before);
      await page.getByRole("button", {name: "Riprendi prova"}).click();
    }
    if (i === 2) {
      await page
        .getByRole("button", { name: "Metti in pausa", exact: true })
        .click();
      const before = await page.locator("#rhythm-score").textContent();
      await page.waitForTimeout(700);
      expect(await page.locator("#rhythm-score").textContent()).toBe(before);
      await page.evaluate(() => {
        Object.defineProperty(document, "hidden", {configurable: true, value: true});
        document.dispatchEvent(new Event("visibilitychange"));
        Reflect.deleteProperty(document, "hidden");
        document.dispatchEvent(new Event("visibilitychange"));
      });
      await expect(page.getByRole("button", {name: "Riprendi prova"})).toBeVisible();
      await page.getByRole("button", { name: "Riprendi prova" }).click();
    }
  }
  await expect(page.locator("#panel-title")).toHaveText(
    "Il panino impossibile",
    { timeout: 5000 },
  );
  const s = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("kjb-oikia-v1-auto")!),
  );
  expect(s.relics).toContain("pot");
  expect(s.flags).toContain("sandwich");
});
test("boss a tempo: schivate reali e round di pulizia con cooldown", async ({
  page,
}) => {
  test.setTimeout(120000);
  await load(page, "boss");
  await page.locator('[data-nav="explore"]').click();
  await page.locator('[data-point="fosca"]').click();
  await page.getByRole("button", { name: "Riprendi la gara" }).click();
  await page
    .getByRole("button", { name: "Prova a tempo", exact: true })
    .click();
  await page.evaluate(() => {
    const interval = setInterval(() => {
      const lanes = [...document.querySelectorAll(".lane")];
      if (!lanes.length) {
        clearInterval(interval);
        return;
      }
      const safe = lanes.findIndex((l) => !l.classList.contains("danger"));
      const button = document.querySelector<HTMLButtonElement>(
        `[data-action="${safe}"]`,
      );
      button?.click();
    }, 100);
  });
  await expect(page.locator("#panel-title")).toHaveText("Le gare stupide", {
    timeout: 55000,
  });
  await page
    .getByRole("button", { name: "Prova a tempo", exact: true })
    .click();
  await page.getByRole("button", { name: "Pronto", exact: true }).click();
  for (const n of ["Spazza", "Pausa", "Ventila", "Spazza"])
    await page.getByRole("button", { name: n, exact: true }).click();
  for (const n of ["Su", "Su", "Su", "Destra", "Destra", "Destra"])
    await page.getByRole("button", { name: n, exact: true }).click();
  for (const n of ["Ori", "Creams", "Pera"])
    await page.getByRole("button", { name: n, exact: true }).click();
  await page
    .getByRole("button", { name: "Prova a tempo", exact: true })
    .click();
  await page.locator('[data-power="mestolo"]').click();
  for (
    let i = 0;
    i < 5 && (await page.locator('[data-power="spugna"]').count());
    i++
  ) {
    await expect(page.locator('[data-power="spugna"]')).toBeEnabled();
    await page.locator('[data-power="spugna"]').click();
  }
  await expect(page.locator("#panel-title")).toHaveText("Fuori. Finalmente.");
});
test("fallire un duello non consuma oggetti e annota la soluzione", async ({
  page,
}) => {
  page.setDefaultTimeout(15000);
  await load(page, "duel");
  await page.locator('[data-nav="explore"]').click();
  await page.locator('[data-point="jb"]').click();
  await page.getByRole("button", { name: "Inizia il duello di Aura" }).click();
  for (let i = 0; i < 6; i++)
    await page
      .getByRole("button", { name: "Urla più forte", exact: true })
      .click();
  await expect(page.locator("#panel-title")).toHaveText("JB · Puoi riprovare");
  const s = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("kjb-oikia-v1-auto")!),
  );
  expect(s.inventory).toEqual(["biscotto"]);
  expect(s.relics).toEqual([]);
  expect(s.journal.join(" ")).toContain("Retry gratuito");
});
