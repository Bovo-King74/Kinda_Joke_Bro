import { _electron as electron, expect } from "@playwright/test";
import { mkdtemp, rm, readFile, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";

const profile = await mkdtemp(join(tmpdir(),"kjb-desktop-"));
const executablePath = process.env.KJB_DESKTOP_EXECUTABLE ??
  `build/desktop/KJB Escape Room-darwin-${process.arch}/KJB Escape Room.app/Contents/MacOS/KJB Escape Room`;
try {
  for (const resume of [false,true]) {
    const app = await electron.launch({executablePath,args:["--user-data-dir="+profile]});
    try {
      const page = await app.firstWindow();
      if (!resume) {
        const root = "build/web";
        const files = (await readdir(root, {recursive:true, withFileTypes:true}))
          .filter(entry => entry.isFile());
        for (const entry of files) {
          const file = join(entry.parentPath, entry.name);
          const resource = relative(root, file).split("/").map(encodeURIComponent).join("/");
          const response = await page.evaluate(async path => {
            const response = await fetch("/" + path);
            if (!response.ok) throw new Error("Risorsa assente " + path);
            const bytes = await response.arrayBuffer();
            return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)));
          }, resource);
          const expected = new Uint8Array(await crypto.subtle.digest("SHA-256",await readFile(file)));
          expect(response, resource).toEqual([...expected]);
        }
        console.log(files.length + " risorse del bundle uguali alla build web (SHA-256).");
      }
      const faults = [];
      page.on("pageerror",error=>faults.push(error.message));
      if (resume) {
        await page.locator("#resume").click();
        await page.locator('[data-load="auto"]').click();
      } else {
        await page.locator("#new-game").click();
        await page.locator('[data-hero="mef"]').click();
        await page.getByText("Salta intro e gioca",{exact:true}).click();
      }
      await expect(page.locator("#loading")).toBeHidden();
      await expect(page.locator("#room-label")).toHaveText("Ingresso");
      expect(page.url()).toBe("oikia://casa/");
      if (!await page.evaluate(()=>!!document.fullscreenElement)) await page.locator("#fullscreen").click();
      await page.waitForFunction(()=>!!document.fullscreenElement);
      await expect(page.locator("#fullscreen")).toHaveText("Esci da schermo intero");
      await page.waitForTimeout(1000); // Attende la transizione di Space su macOS.
      await page.locator("#fullscreen").click();
      await expect(page.locator("#fullscreen")).toHaveText("Schermo intero");
      await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].setSize(1050,710));
      await page.keyboard.press("m");
      await expect(page.locator(".house-plan")).toBeVisible();
      await page.screenshot({path:"build/qa/screenshots/desktop.jpg"});
      await page.keyboard.press("Escape");
      expect(faults).toEqual([]);
      console.log(resume ? "Ripristino dopo riapertura riuscito" : "Prima sessione riuscita");
    } finally {
      await app.close();
    }
  }
} finally {
  await rm(profile,{recursive:true,force:true});
}
