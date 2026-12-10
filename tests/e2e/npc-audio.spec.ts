import { test, expect } from "@playwright/test";
import { fresh } from "../../src/domain/engine";
import { rooms } from "../../src/domain/content";
import { pointsFor } from "../../src/domain/world";

const greetings = {
  goat: "nico-paz", tommaso: "n-di-nero", ori: "patrizio-official",
  jb: "10k-per-il-tonno", rebecca: "ciao-sono-enrico-papi", pera: "e-facciamo-calcio",
  baldi: "ha-segnato-mussolini", fosca: "berlusconi", spirito: "tarantella", creams: "bastavrdo",
};

for (const [id, clip] of Object.entries(greetings)) {
  test(`il dialogo di ${id} carica il campione assegnato`, async ({ page }) => {
    const s = fresh();
    s.minutes = id === "rebecca" ? 1081 : 975;
    const room = id === "rebecca" ? rooms.ingresso : Object.values(rooms).find(r => r.points.some(p => p.kind === "npc" && p.ref === id))!;
    s.room = room.id;
    const npc = pointsFor(s).find(p => p.kind === "npc" && p.ref === id)!;
    s.x = npc.x * room.width / 640;
    s.y = npc.y * room.height / 360;
    await page.goto("/");
    await page.evaluate(raw => localStorage.setItem("kjb-oikia-v1-auto", raw), JSON.stringify(s));
    await page.locator("#resume").click();
    await page.locator('[data-load="auto"]').click();
    await expect(page.locator("#loading")).toBeHidden();
    await page.locator('[data-nav="explore"]').click();
    const [response] = await Promise.all([
      page.waitForResponse(r => r.url().endsWith(`/assets/audio/npc/${clip}.ogg`)),
      page.locator(`[data-point="${npc.id}"]`).click(),
    ]);
    expect(response.ok()).toBe(true);
    expect((await response.body()).subarray(0, 4).toString()).toBe("OggS");
  });
}
