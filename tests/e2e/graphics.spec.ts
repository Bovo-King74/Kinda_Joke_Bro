import {test,expect,type Page} from '@playwright/test';
import {rooms} from '../../src/domain/content';
import {fresh} from '../../src/domain/engine';
import {blocked} from '../../src/domain/navigation';

async function load(page:Page,id:string){
 await page.goto('/');
 const s=fresh(),r=rooms[id];s.room=id;s.x=r.width/2;s.y=r.height*.56;
 if(blocked(r,s.x,s.y)){s.x=r.width/2;s.y=r.height*320/360;}
 await page.evaluate(s=>localStorage.setItem('kjb-oikia-v1-auto',JSON.stringify(s)),s);
 await page.locator('#resume').click();await page.locator('[data-load="auto"]').click();
 await expect(page.locator('#play')).toBeVisible();
 await expect(page.locator('#modal-root')).toBeEmpty();
 await expect(page.locator('#loading')).toBeHidden();
}
// Repeated native fullscreen transitions race viewport changes on macOS Chrome.
// Dedicated input-v2 tests cover the native API; art captures keep a stable window.
test.beforeEach(async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(Element.prototype,'requestFullscreen',{value:()=>Promise.resolve(),configurable:true}));
});
for(const width of [1440,1024,820,768,390,320])test(`grafica: ambienti a ${width}px`,async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width,height:width<=390?844:width===768?1024:width===820?1180:900});
 for(const r of Object.values(rooms)){
  if(![1440,390].includes(width)&&!['ingresso','cucina','camera2'].includes(r.id))continue;
  await load(page,r.id);await page.waitForTimeout(350);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const box=await page.locator('#game canvas').boundingBox();expect(box!.height).toBeGreaterThan(width<=390?350:400);
  await page.screenshot({path:`docs/qa/graphics/${r.id}-${width}.png`,timeout:15000});
 }
 expect(errors).toEqual([]);
});
test('grafica: Ori su mobile conserva il contesto',async({page})=>{
 await page.setViewportSize({width:390,height:844});await load(page,'cucina');
 await page.locator('[data-nav="explore"]').click();await page.locator('[data-point="ori"]').click();
 await expect(page.locator('.conversation .speaker-portrait')).toBeVisible();
 await expect(page.locator('#panel-title')).toContainText('Ori');
 await page.screenshot({path:'docs/qa/graphics/ori-390.png',timeout:15000});
});
