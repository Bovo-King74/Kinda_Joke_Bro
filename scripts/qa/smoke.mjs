import { chromium } from "playwright-core";
import fs from "node:fs";
import assert from "node:assert/strict";
const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const url = process.env.KJB_PREVIEW_URL ?? "http://127.0.0.1:4173";
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ?? (fs.existsSync(chrome) ? chrome : undefined),
  headless: true,
  args: ["--autoplay-policy=no-user-gesture-required", "--disable-audio-output"],
});
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("response", r => { if(r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(url);
  await page.getByRole("button", { name: "Entra nella Oikia", exact: true }).click();
  await page.locator('[data-hero="sbanghe"]').click();
  await page.getByRole("button", { name: "Salta intro e gioca" }).click();
  await page.locator("#loading").waitFor({state:"hidden"});
  await page.locator('[data-nav="explore"]').click();
  await page.locator('[data-point="egg-vaso-in-ferie"]').click();
  await page.getByRole('heading',{name:'Il vaso è in ferie',exact:true}).waitFor();
  await page.locator('.egg-art').evaluate(img=>img.decode());
  await page.screenshot({path:'docs/qa/screenshots/production-smoke.png'});
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:'docs/qa/screenshots/easter-egg-390.png'});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true);
  await page.getByRole('button',{name:'Conserva il ricordo'}).click();
  const report = await page.evaluate(()=>({
    url:location.origin,
    hero:'Sbanghe',
    checks:['menu','asset load','walk','easter egg','image decode','mobile layout','autosave'],
    saved:JSON.parse(localStorage.getItem('kjb-oikia-v1-auto')).flags.includes('egg-vaso-in-ferie'),
    resourceBytes:performance.getEntriesByType('resource').reduce((n,e)=>n+e.decodedBodySize,0),
    assets:performance.getEntriesByType('resource').filter(e=>new URL(e.name).pathname.startsWith('/assets/')).length,
  }));
  assert.equal(report.saved,true); assert.deepEqual(errors,[]);
  fs.writeFileSync('docs/qa/reports/production-smoke.json',JSON.stringify({date:new Date().toISOString(),...report,errors},null,2)+'\n');
  console.log(JSON.stringify(report));
} finally { await browser.close(); }
