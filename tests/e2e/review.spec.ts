import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";
import type { State } from "../../src/domain/engine";
const easterEggs = JSON.parse(
  fs.readFileSync("content/easter-eggs.json", "utf8"),
) as { id: string; room: string; title: string; image?: string }[];
const fresh = (hero: State["hero"] = "orfy"): State => ({
  ...JSON.parse(fs.readFileSync("tests/fixtures/fresh.json", "utf8")),
  hero,
  run: crypto.randomUUID(),
});
async function start(page: Page) {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Entra nella Oikia", exact: true })
    .click();
  await page.locator('[data-hero="orfy"]').click();
  await page.getByRole("button", { name: "Salta intro e gioca" }).click();
  await expect(page.locator("#loading")).toBeHidden();
}
async function dance(page: Page) {
  await page.goto("/");
  await page.evaluate(
    (raw) => localStorage.setItem("kjb-oikia-v1-auto", raw),
    fs.readFileSync("tests/fixtures/dance.json", "utf8"),
  );
  await page.getByRole("button", { name: "Riprendi una partita" }).click();
  await page.locator('[data-load="auto"]').click();
  await expect(page.locator("#loading")).toBeHidden();
  await page.locator('[data-nav="explore"]').click();
  await page.locator('[data-point="radio"]').click();
  await page
    .getByRole("button", { name: "Prova a tempo", exact: true })
    .click();
}
test("focus della cintura stabile, spazio nativo e dialogo isolato", async ({
  page,
}) => {
  await start(page);
  const relic = page.locator('[data-relic="portrait"]');
  await relic.focus();
  await page.waitForTimeout(1200);
  await expect(relic).toBeFocused();
  const inventory = page.locator('[data-nav="inventory"]');
  await inventory.focus();
  await page.keyboard.press("Space");
  await expect(page.locator("#panel-title")).toHaveText("Lo zaino");
  await expect(page.locator("main")).toHaveAttribute("inert", "");
  await page.keyboard.press("Escape");
  await expect(inventory).toBeFocused();
  await expect(page.locator("main")).not.toHaveAttribute("inert", "");
});
test("bundle esportato: scelta della copia e ripristino senza perdere l’originale", async ({
  page,
}) => {
  await page.goto("/");
  const a = fresh("mef"),
    b = fresh("nanni");
  b.coins = 7;
  await page.evaluate(
    (raw) => localStorage.setItem("kjb-oikia-v1-auto", raw),
    JSON.stringify(a),
  );
  await page.getByRole("button", { name: "Riprendi una partita" }).click();
  await page.locator("#import-save").setInputFiles({
    name: "recupero.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        "kjb-oikia-v1-auto": JSON.stringify(a),
        "kjb-oikia-v1-recovery-123": JSON.stringify(b),
      }),
    ),
  });
  await expect(page.locator("#panel-title")).toHaveText(
    "Scegli una copia di recupero",
  );
  await page.getByRole("button", { name: /recovery-123/ }).click();
  await expect(page.locator("#status")).toContainText("Nanni");
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("kjb-oikia-v1-auto")!).coins,
    ),
  ).toBe(7);
  expect(
    await page.evaluate(
      () =>
        Object.keys(localStorage).filter((k) => k.includes("recovery")).length,
    ),
  ).toBe(1);
});
test("importazione malformata respinta, testo ostile resta testo", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.getByRole("button", { name: "Riprendi una partita" }).click();
  for (const patch of [
    { room: "constructor" },
    { words: [] },
    { x: 0, y: 0 },
  ]) {
    await page.locator("#import-save").setInputFiles({
      name: "bad.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify({ ...fresh(), ...patch })),
    });
    await expect(page.locator("#toast")).toContainText("File incompatibile");
    expect(
      await page.evaluate(() => localStorage.getItem("kjb-oikia-v1-auto")),
    ).toBeNull();
  }
  const s = fresh();
  s.journal.push('<img src=x onerror="window.ATTACKED=true">');
  await page.locator("#import-save").setInputFiles({
    name: "valid.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(s)),
  });
  await expect(page.locator("#loading")).toBeHidden();
  await page.locator('[data-nav="journal"]').click();
  await expect(page.locator(".panel-body")).toContainText("<img src=x");
  expect(
    await page.evaluate(() => Reflect.get(window, "ATTACKED")),
  ).toBeUndefined();
  expect(errors).toEqual([]);
});
test("audio lento: chiudere la prova impedisce che il caricamento la riapra", async ({
  page,
}) => {
  let release!: () => void;
  const gate = new Promise<void>((r) => (release = r));
  await page.route("**/music/05_borlotti_a_tempo.ogg", async (route) => {
    await gate;
    await route.continue();
  });
  await dance(page);
  await page.keyboard.press("Escape");
  release();
  await page.waitForTimeout(1200);
  await expect(page.locator("#modal-root")).toBeEmpty();
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("kjb-oikia-v1-auto")!).assisted,
    ),
  ).toBe(false);
});
test("audio lento: pausa prima del decode, poi ripresa dallo zero", async ({
  page,
}) => {
  let release!: () => void;
  const gate = new Promise<void>((r) => (release = r));
  await page.route("**/music/05_borlotti_a_tempo.ogg", async (route) => {
    await gate;
    await route.continue();
  });
  await dance(page);
  await page
    .getByRole("button", { name: "Metti in pausa", exact: true })
    .click();
  release();
  await page.waitForTimeout(1200);
  await expect(page.locator("#rhythm-score")).toHaveText("0 / 12");
  await page.getByRole("button", { name: "Riprendi prova" }).click();
  await expect(page.locator("#rhythm-score")).toContainText("successi");
  await page.keyboard.press("Escape");
});
test("senza file musicali passa alla prova assistita e la registra", async ({
  page,
}) => {
  await page.route("**/music/05_borlotti_a_tempo.*", (route) => route.abort());
  await dance(page);
  await expect(page.locator("#panel-title")).toHaveText(
    "Borlotti, un passo alla volta",
  );
  for (const n of ["Sinistra", "Su", "Destra", "Giù"])
    await page.getByRole("button", { name: n, exact: true }).click();
  await expect(page.locator("#panel-title")).toHaveText(
    "Il panino impossibile",
  );
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("kjb-oikia-v1-auto")!).assisted,
    ),
  ).toBe(true);
});
test("tre easter egg scopribili, persistenti e senza ricompense duplicate", async ({
  page,
}) => {
  await start(page);
  for (const egg of easterEggs) {
    await page.locator('[data-nav="map"]').click();
    const target = page.locator(`[data-room="${egg.room}"]`);
    if (await target.isDisabled()) await page.keyboard.press("Escape");
    else {
      await target.click();
      await expect(page.locator("#room-label")).toHaveText(
        egg.room === "salotto"
          ? "Salotto"
          : egg.room === "cucina"
            ? "Cucina"
            : "Ingresso",
        { timeout: 60000 },
      );
    }
    await page.locator('[data-nav="explore"]').click();
    await page.locator(`[data-point="egg-${egg.id}"]`).click();
    await expect(page.locator("#panel-title")).toHaveText(egg.title, {
      timeout: 30000,
    });
    if (egg.image) {
      await page
        .locator(".egg-art")
        .evaluate((i: HTMLImageElement) => i.decode());
      await page.screenshot({ path: "build/qa/screenshots/easter-egg.png" });
    }
    await page.getByRole("button", { name: "Conserva il ricordo" }).click();
  }
  await page.reload();
  await page.getByRole("button", { name: "Riprendi una partita" }).click();
  await page.locator('[data-load="auto"]').click();
  await expect(page.locator("#loading")).toBeHidden();
  await page.locator('[data-nav="journal"]').click();
  await expect(page.locator(".panel-body")).toContainText("3/3 easter egg");
  const s = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("kjb-oikia-v1-auto")!),
  );
  expect(s.flags.filter((f: string) => f.startsWith("egg-"))).toHaveLength(3);
  expect(s.coins).toBe(0);
  expect(s.inventory).toEqual([]);
  expect(s.secrets).toEqual([]);
});
test("memoria negata: il menu salvataggi resta utilizzabile", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new DOMException("Access denied", "SecurityError");
    };
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Riprendi una partita" }).click();
  await expect(
    page.getByText("Memoria del browser non disponibile.", { exact: false }),
  ).toHaveCount(4);
  await expect(page.locator("#import-save")).toBeVisible();
});

test("clock audio bloccato: assistenza automatica invece di attesa infinita", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const Original = window.AudioContext;
    window.AudioContext = class extends Original {
      override get currentTime() {
        return 0;
      }
    };
  });
  await dance(page);
  await expect(page.locator("#panel-title")).toHaveText(
    "Borlotti, un passo alla volta",
    { timeout: 10000 },
  );
  await page.getByRole("button", { name: "Chiudi pannello" }).click();
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("kjb-oikia-v1-auto")!).assisted,
    ),
  ).toBe(true);
});

test("chiudere i salvataggi annulla un'importazione in lettura", async ({page}) => {
  await page.goto("/");
  await page.locator("#resume").click();
  await page.evaluate(() => {
    const read = File.prototype.text;
    File.prototype.text = async function () {
      const result = await read.call(this);
      document.documentElement.dataset.importPending = "true";
      await new Promise<void>(resolve => window.addEventListener("finish-read", () => resolve(), {once:true}));
      return result;
    };
  });
  await page.locator("#import-save").setInputFiles("tests/fixtures/fresh.json");
  await expect(page.locator("html")).toHaveAttribute("data-import-pending", "true");
  await page.locator("#close-panel").click();
  await page.evaluate(() => window.dispatchEvent(new Event("finish-read")));
  await expect(page.locator("#welcome")).toBeVisible();
  expect(await page.evaluate(()=>localStorage.getItem("kjb-oikia-v1-auto"))).toBeNull();
});
