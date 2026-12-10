import { test, expect } from "@playwright/test";
import { fresh } from "../../src/domain/engine";

test("al game over Tab resta sul comando Riprova in entrambe le direzioni", async ({page}) => {
  const state = fresh();
  state.daily.health = 0;
  await page.goto("/");
  await page.evaluate(raw => localStorage.setItem("kjb-oikia-v1-auto", raw), JSON.stringify(state));
  await page.locator("#resume").click();
  await page.locator('[data-load="auto"]').click();
  const retry = page.getByRole("button", {name: "Riprova dall’ingresso"});
  await retry.focus();
  for (const key of ["Tab", "Shift+Tab"]) {
    await page.keyboard.press(key);
    await expect(retry).toBeFocused();
  }
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
