import {chromium} from '@playwright/test';
import fs from 'node:fs';
import {join} from 'node:path';
const output = 'build/qa/rooms';
fs.mkdirSync(output, {recursive: true});
const rooms=JSON.parse(fs.readFileSync('content/rooms.json'));
const fresh=JSON.parse(fs.readFileSync('tests/fixtures/fresh.json'));
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
try {
  const page=await browser.newPage({viewport:{width:1080,height:700}});
  for(const r of Object.values(rooms)){
    const target=r.points.find(p=>p.furniture!==undefined);
    const state={...fresh,room:r.id,x:target.x*r.width/640,y:target.y*r.height/360,visited:[...new Set(['ingresso',r.id])],flags:[...fresh.flags,'world-v4','goat-open']};
    await page.goto(process.env.KJB_URL ?? 'http://127.0.0.1:5173');
    await page.evaluate(s=>localStorage.setItem('kjb-oikia-v1-auto',JSON.stringify(s)),state);
    await page.locator('#resume').click();
    await page.locator('[data-load="auto"]').click();
    await page.locator('#loading').waitFor({state:'hidden'});
    await page.waitForTimeout(650);
    await page.locator('#game-frame').screenshot({path:join(output, r.id+'.jpg'),quality:78});
    await page.goto('about:blank');
  }
} finally { await browser.close(); }
