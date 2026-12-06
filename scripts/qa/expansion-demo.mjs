import {chromium} from '@playwright/test';
import fs from 'node:fs';
const out='docs/qa/expansion';fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE??'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--autoplay-policy=no-user-gesture-required','--disable-audio-output']});
const context=await browser.newContext({viewport:{width:1440,height:900},recordVideo:{dir:out,size:{width:1280,height:800}}});
const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://127.0.0.1:5173');await page.waitForTimeout(2000);await page.screenshot({path:out+'/menu.png'});
await page.locator('#new-game').click();await page.locator('[data-hero="orfy"]').click();await page.getByRole('button',{name:'Salta intro e gioca'}).click();await page.locator('#loading').waitFor({state:'hidden'});
await page.keyboard.down('a');await page.waitForTimeout(1400);await page.keyboard.up('a');await page.screenshot({path:out+'/ingresso.png'});
for(const panel of ['inventory','map','journal','expansion','pause']) {await page.locator(`[data-nav="${panel}"]`).click();await page.waitForTimeout(350);await page.screenshot({path:out+'/'+panel+'.png'});await page.locator('#close-panel').click();}
const sample=()=>page.evaluate(()=>new Promise(resolve=>{let previous=performance.now(),frames=[];function step(now){frames.push(now-previous);previous=now;if(frames.length<180)requestAnimationFrame(step);else {frames.sort((a,b)=>a-b);resolve({frames:frames.length,medianMs:frames[90],p95Ms:frames[171],maxMs:frames.at(-1)});}}requestAnimationFrame(step);}));
const performanceResult={normal:await sample()};
const rooms=JSON.parse(fs.readFileSync('content/rooms.json'));const fresh=JSON.parse(fs.readFileSync('tests/fixtures/fresh.json'));
for(const [id,r] of Object.entries(rooms)) {
 const state=structuredClone(fresh);Object.assign(state,{room:id,x:r.doors[0].x*r.width/640,y:r.doors[0].y*r.height/360,visited:['ingresso',id].filter((v,i,a)=>a.indexOf(v)===i)});state.flags.push('world-v4','goat-open');
 await page.goto('about:blank');await page.goto('http://127.0.0.1:5173');await page.evaluate(s=>localStorage.setItem('kjb-oikia-v1-auto',JSON.stringify(s)),state);await page.locator('#resume').click();await page.locator('[data-load="auto"]').click();await page.locator('#loading').waitFor({state:'hidden'});await page.waitForFunction(name=>document.querySelector('#room-label')?.textContent===name,r.name);await page.waitForTimeout(300);await page.screenshot({path:out+'/room-'+id+'.png'});
}
await page.locator('[data-nav="pause"]').click();await page.getByRole('button',{name:'Impostazioni',exact:true}).click();await page.locator('#reduced').check();await page.getByRole('button',{name:'Salva preferenze'}).click();performanceResult.reduced=await sample();
for(const width of [1024,768,390]) {await page.setViewportSize({width,height:width===390?844:900});await page.screenshot({path:out+`/game-${width}.png`});}
fs.writeFileSync(out+'/performance.json',JSON.stringify({environment:'Chrome headless macOS; 1440x900; concurrent QA may affect timing',...performanceResult,errors},null,2));
await context.close();await browser.close();console.log(JSON.stringify({performanceResult,errors}));
