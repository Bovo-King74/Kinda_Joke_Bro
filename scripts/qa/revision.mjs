// Run against a local dev or preview server. Each capture starts in a fresh browser profile.
import { chromium, expect } from "@playwright/test";
import { existsSync } from "node:fs";

const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ?? (existsSync(chrome) ? chrome : undefined),
});
try {
  const page = await browser.newPage({viewport:{width:1280,height:800}});
  const capture = async name => {
    await page.waitForTimeout(650); // Let the camera fade or panel entrance finish.
    await page.screenshot({path:`docs/qa/revisione/${process.argv[2] ?? "dopo"}-${name}.jpg`,quality:79});
  };
  const inspect = async id => {
    await page.locator('[data-nav="explore"]').click();
    await page.locator(`[data-point="${id}"]`).click();
  };
  await page.goto(process.env.KJB_URL ?? "http://127.0.0.1:5173");
  await page.locator("#new-game").waitFor();
  await capture("menu");
  await page.setViewportSize({width:390,height:844});
  await capture("menu-mobile");
  await page.setViewportSize({width:1280,height:800});
  await page.locator("#new-game").click();
  await page.locator('[data-hero="mef"]').click();
  await page.getByText("Salta intro e gioca",{exact:true}).click();
  await page.locator("#loading").waitFor({state:"hidden"});
  await capture("ingresso");
  await page.keyboard.press("m");
  await capture("mappa");
  await page.keyboard.press("m");
  if (process.argv[2] === "prima") {
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
  }
  await expect(page.getByRole("dialog")).toHaveCount(0);
  for (const room of ["cucina","ingresso"]) {
    await page.locator('[data-nav="explore"]').click();
    await page.locator(`[data-door="${room}"]`).click();
    await expect(page.locator("#room-label")).toHaveText(new RegExp(room,"i"),{timeout:90000});
    if (room === "cucina") {
      await capture(room);
      await inspect("pane");
      await expect(page.locator("#toast.show")).toContainText("Pane",{timeout:30000});
      await inspect("cassetti");
      await expect(page.locator("#panel-title")).toContainText("cassetti",{timeout:30000});
      await page.locator('[data-store="pane"]').click();
      await expect(page.locator('[data-take="pane"]')).toBeVisible();
      await capture("cassetti");
      await page.locator('[data-take="pane"]').click();
      await page.keyboard.press("Escape");
    }
  }
  await page.setViewportSize({width:640,height:520});
  await capture("ridotta");
} finally {
  await browser.close();
}
