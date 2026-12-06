import { test, expect, type Page } from "@playwright/test";

async function start(page: Page) {
  await page.goto("/");
  await page.locator("#new-game").click();
  await page.locator('[data-hero="orfy"]').click();
  await page.getByRole("button", { name: "Salta intro e gioca" }).click();
  await expect(page.locator("#loading")).toBeHidden();
}

test("input, textarea e contenteditable: lettere gameplay, spazi, accenti e composizione", async ({ page }) => {
  await start(page);
  await page.evaluate(() => {
    for (const tag of ["input", "textarea", "div"]) {
      const el = document.createElement(tag);
      el.id = "typing-" + tag;
      if (tag === "div") el.contentEditable = "true";
      document.querySelector("main")!.append(el);
    }
  });
  const text = "wasd E I M R J spazio è à ò";
  for (const tag of ["input", "textarea", "div"]) {
    const field = page.locator("#typing-" + tag);
    await field.focus();
    await page.keyboard.type(text);
    await page.keyboard.insertText(" ù incollato");
    if (tag === "div") await expect(field).toHaveText(text + " ù incollato");
    else await expect(field).toHaveValue(text + " ù incollato");
    await field.dispatchEvent("compositionstart", { data: "è" });
    await page.keyboard.press("i");
    await field.dispatchEvent("compositionend", { data: "è" });
    await expect(page.locator("#modal-root")).toBeEmpty();
  }
  // A key held before changing context must never remain pressed afterwards.
  await page.locator("#typing-input").evaluate((el: HTMLElement) => el.blur());
  await page.keyboard.down("w");
  await page.locator("#typing-input").focus();
  await page.keyboard.up("w");
  await page.locator("#typing-input").evaluate((el: HTMLElement) => el.blur());
  await page.keyboard.press("i");
  await expect(page.locator("#panel-title")).toHaveText("Lo zaino");
});

test("fullscreen richiesto nel gesto, rifiuto e API assente non bloccano la partita", async ({ page }) => {
  for (const mode of ["reject", "missing"] as const) {
    await page.addInitScript((mode) => {
      Reflect.set(window, "fullscreenCalls", 0);
      Object.defineProperty(Element.prototype, "requestFullscreen", {
        configurable: true,
        value: mode === "missing" ? undefined : function () {
          Reflect.set(window, "fullscreenCalls", Reflect.get(window, "fullscreenCalls") + 1);
          Reflect.set(window, "hadActivation", navigator.userActivation.isActive);
          return Promise.reject(new DOMException("Denied", "NotAllowedError"));
        },
      });
    }, mode);
    await start(page);
    await expect(page.locator("#play")).toBeVisible();
    await expect(page.locator("#toast")).toContainText("continua nella finestra");
    if (mode === "reject") {
      expect(await page.evaluate(() => Reflect.get(window, "fullscreenCalls"))).toBe(1);
      expect(await page.evaluate(() => Reflect.get(window, "hadActivation"))).toBe(true);
    }
    await page.locator('[data-nav="inventory"]').click();
    await expect(page.locator("#panel-title")).toHaveText("Lo zaino");
  }
});

test("fullscreen nativo, ridimensionamento e uscita conservano la partita", async ({ page }) => {
  await start(page);
  expect(await page.evaluate(() => !!document.fullscreenElement)).toBe(true);
  await page.setViewportSize({ width: 1100, height: 700 });
  // Chromium headless does not route OS fullscreen Esc, so dispatch the real
  // browser exit API then verify the game's Escape handling and state continuity.
  await page.locator('[data-nav="inventory"]').click();
  await page.evaluate(async () => {
    window.dispatchEvent(new Event("blur"));
    await document.exitFullscreen();
  });
  await expect(page.locator("#panel-title")).toHaveText("Lo zaino");
  await page.getByRole("button", {name: "Chiudi pannello"}).click();
  expect(await page.evaluate(() => !!document.fullscreenElement)).toBe(false);
  await page.keyboard.press("Escape");
  await expect(page.locator("#panel-title")).toContainText("pausa");
  await page.keyboard.press("Escape");
  await expect(page.locator("#play")).toBeVisible();
  await expect(page.locator("#modal-root")).toBeEmpty();
});
