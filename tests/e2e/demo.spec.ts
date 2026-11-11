import {test,expect,type Page} from '@playwright/test';
import type {HeroId} from '../../src/domain/schema';
const state=(page:Page)=>page.evaluate(()=>window.__KJB_DEBUG__!.state());
async function moveTo(page:Page,x:number,y:number){
 for(const [axis,target,positive,negative] of [['x',x,'d','a'],['y',y,'s','w']] as const){
  const before=(await state(page)).position[axis];if(Math.abs(target-before)<4)continue;
  const sign=target>before?1:-1,key=sign>0?positive:negative;
  await page.keyboard.down(key);
  try{await page.waitForFunction(({axis,target,sign})=>{const pos=window.__KJB_DEBUG__!.state().position[axis];return sign>0?pos>=target-2:pos<=target+2;},{axis,target,sign},{timeout:7000,polling:16});}
  finally{await page.keyboard.up(key);}
 }
}
async function start(page:Page,hero:HeroId){
 await page.goto('/');await page.waitForFunction(()=>!!window.__KJB_DEBUG__);
 await page.getByRole('button',{name:'Entra nell’Oikia'}).click();
 await page.locator(`[data-hero="${hero}"]`).click();
 await page.getByRole('button',{name:'Svegliati all’Oikia'}).click();
 await page.getByRole('button',{name:'Salta l’intro'}).click();
}
async function doorAndTommy(page:Page,exerciseRetry=false){
 await moveTo(page,320,310);await page.keyboard.press('e');
 await expect(page.locator('#room-name')).toContainText('Ingresso');
 await moveTo(page,320,220);await page.keyboard.press('e');
 await page.getByRole('button',{name:'Come si ottiene il permesso?'}).click();
 await page.getByRole('button',{name:'Torno in salotto'}).click();
 await moveTo(page,320,115);await page.keyboard.press('e');await expect(page.locator('#room-name')).toContainText('Salotto');
 await moveTo(page,240,290);await moveTo(page,240,132);await moveTo(page,177,132);await page.keyboard.press('e');
 if(exerciseRetry){
  for(let i=0;i<3;i++){
   await page.getByRole('button',{name:/Parla$/,exact:false}).click();
   await page.locator('[data-choice="meme"]').click();
   if(i<2)await page.getByRole('button',{name:'Riprovo con calma'}).click();
  }
  await expect(page.getByRole('button',{name:'Riprova: aspetto il prossimo boccone'})).toBeVisible();
  await page.screenshot({path:'docs/qa/tommy-retry-desktop.png'});
  await page.getByRole('button',{name:'Riprova: aspetto il prossimo boccone'}).click();
 }
 await page.locator('[data-choice="talk"]').click();
 await page.locator('[data-choice="serious"]').click();
 await page.getByRole('button',{name:'Ho capito. Prima Ori.'}).click();
 await page.getByRole('button',{name:'Verso la cucina'}).click();
 expect((await state(page)).flags.tutorial_done).toBe(true);
}
async function oriAndDishes(page:Page,screenshots=false){
 await moveTo(page,240,132);await moveTo(page,240,240);await moveTo(page,566,240);await page.keyboard.press('e');
 await expect(page.locator('#room-name')).toContainText('Cucina');
 await moveTo(page,230,236);await moveTo(page,230,150);await moveTo(page,365,150);await page.keyboard.press('e');
 if(screenshots){await page.getByRole('button',{name:'Mostra tutto'}).click();await page.screenshot({path:'docs/qa/dialogo-desktop.png'});}
 await page.locator('[data-choice="talk"]').click();await page.locator('[data-choice="serious"]').click();await page.getByRole('button',{name:'Al lavello'}).click();
 if(screenshots){await page.screenshot({path:'docs/qa/piatti-desktop.png'});await page.keyboard.press('Escape');await expect(page.getByText('Pausa al lavello.')).toBeVisible();await page.getByRole('button',{name:'Riprendi i piatti'}).click();}
 for(let i=0;i<9;i++)await page.locator('#wash').click();
 await page.getByRole('button',{name:'Prendi Mestolo e Spugna'}).click();
 await expect(page.getByText('Un oggetto normale. Un pomeriggio decisamente meno.')).toBeVisible();
 if(screenshots)await page.screenshot({path:'docs/qa/ricompensa-desktop.png'});
 await page.getByRole('button',{name:'Resta ancora un po’'}).click();
 expect((await state(page)).relics).toEqual(['ladle']);
 expect((await state(page)).inventory).toContain('sponge');
 await page.keyboard.press('i');await expect(page.getByRole('heading',{name:'Le tue cinque tasche.'})).toBeVisible();
 if(screenshots)await page.screenshot({path:'docs/qa/inventario-desktop.png'});
 await page.keyboard.press('Escape');
}
for(const hero of ['orfeo','matteo','giovanni'] as const)test(`${hero}: completa la demo da tastiera e riprende il salvataggio`,async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await start(page,hero);await doorAndTommy(page,hero==='orfeo');await oriAndDishes(page,hero==='orfeo');
 await page.keyboard.press('Escape');await page.getByRole('button',{name:'Salva e torna al menu'}).click();
 await page.reload();await page.getByRole('button',{name:'Riprendi partita'}).click();
 const s=await state(page);expect(s.hero).toBe(hero);expect(s.flags.demo_done).toBe(true);expect(s.relics).toEqual(['ladle']);expect(s.inventory).toContain('sponge');
 await page.keyboard.press('e');await expect(page.getByText('Il Mestolo te l’ho dato.',{exact:false})).toBeVisible();await page.getByRole('button',{name:'Grazie, Ori'}).click();expect((await state(page)).relics).toEqual(['ladle']);
 expect(errors).toEqual([]);
});
test('salvataggio corrotto: menu leggibile e copia preservata dopo nuovo avvio',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('kjb.oikia.save','{corrotto'));
 await page.goto('/');await expect(page.getByRole('button',{name:'Riprendi partita'})).toBeDisabled();
 await expect(page.locator('#save-note')).toContainText('illeggibile');
 await page.getByRole('button',{name:'Entra nell’Oikia'}).click();await page.getByRole('button',{name:'Svegliati all’Oikia'}).click();await page.getByRole('button',{name:'Salta l’intro'}).click();
 expect(await page.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('kjb.oikia.save.backup.')&&localStorage.getItem(k)==='{corrotto'))).toBe(true);
});
test('menu e impostazioni a 390 e 768 px: tastiera, contrasto, movimento ridotto, nessun overflow',async({page})=>{
 for(const width of [390,768]){
  await page.setViewportSize({width,height:900});await page.goto('/');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.getByRole('heading',{name:'L’ultima mezz’ora.'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:`docs/qa/menu-${width}.png`,fullPage:true});
  await page.getByRole('button',{name:'Impostazioni',exact:true}).click();await page.getByLabel('Testo più grande').check();await page.getByLabel('Contrasto elevato').check();await page.getByRole('button',{name:'Fatto'}).click();
  await page.getByRole('button',{name:'Entra nell’Oikia'}).click();await page.screenshot({path:`docs/qa/selezione-${width}.png`,fullPage:true});await page.getByRole('button',{name:'Svegliati all’Oikia'}).click();
  expect(await page.locator('#dialogue-text').innerText()).toContain('Ti svegli sul divano');
  await page.getByRole('button',{name:'Salta l’intro'}).click();await page.keyboard.press('i');await page.screenshot({path:`docs/qa/inventario-${width}.png`,fullPage:true});await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:'Riprendi →'})).toBeVisible();await page.keyboard.press('Escape');
 }
});
test('pausa e dialogo fermano l’orologio, il testo progressivo si completa subito',async({page})=>{
 await start(page,'orfeo');await page.keyboard.press('Escape');const before=(await state(page)).minutes;await page.waitForTimeout(5400);expect((await state(page)).minutes).toBe(before);await page.keyboard.press('Escape');
 await page.keyboard.press('e');await page.keyboard.press('Space');await expect(page.locator('#dialogue-text')).toContainText('Una Polaroid');await page.getByRole('button',{name:'Guarda la Polaroid'}).click();expect((await state(page)).memories).toContain('shared_dinner');
});

test('inventario pieno: premio protetto e ritiro della Spugna dal deposito',async({page})=>{
 const {newGame}=await import('../../src/domain/state');
 const s=newGame('giovanni');s.room='kitchen';s.position={x:365,y:150};s.flags.door_seen=true;s.flags.tutorial_done=true;s.flags.ori_active=true;s.flags.dishes_done=true;s.flags.intro_done=true;
 s.inventory=['cookie','polaroid','fan','coaster','receipt'];s.acquired=[...s.inventory];
 await page.addInitScript(({s})=>localStorage.setItem('kjb.oikia.save',JSON.stringify({version:1,savedAt:new Date().toISOString(),state:s})),{s});
 await page.goto('/');await page.getByRole('button',{name:'Riprendi partita'}).click();await page.keyboard.press('e');await page.getByRole('button',{name:'Prendi Mestolo e Spugna'}).click();
 await expect(page.getByText('ti aspetta al deposito',{exact:false})).toBeVisible();await page.getByRole('button',{name:'Resta ancora un po’'}).click();await page.keyboard.press('i');
 await expect(page.locator('[data-claim="sponge"]')).toBeDisabled();await page.locator('[data-deposit="coaster"]').click();await page.locator('[data-claim="sponge"]').click();
 expect((await state(page)).inventory).toContain('sponge');expect((await state(page)).delivery).toEqual(['coaster']);expect((await state(page)).relics).toEqual(['ladle']);
});
test('dialoghi, inventario, ricordi e volume sono navigabili da tastiera',async({page})=>{
 await start(page,'orfeo');await page.keyboard.press('e');await expect(page.locator('#dialogue-text')).toBeVisible();await page.keyboard.press('Space');await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');
 expect((await state(page)).memories).toContain('shared_dinner');await page.keyboard.press('i');await expect(page.getByRole('heading',{name:'Le tue cinque tasche.'})).toBeVisible();await page.keyboard.press('Escape');await page.keyboard.press('r');await expect(page.getByRole('heading',{name:'Ricordi & indizi.'})).toBeVisible();await page.keyboard.press('Escape');
 await page.getByRole('button',{name:'Impostazioni',exact:true}).click();await page.getByLabel('Volume musica').focus();await page.waitForTimeout(40);const before=+(await page.getByLabel('Volume musica').inputValue());await page.keyboard.press('ArrowRight');expect(+(await page.getByLabel('Volume musica').inputValue())).toBeGreaterThan(before);
 await page.getByRole('button',{name:'Fatto'}).click();await page.keyboard.press('Enter');await expect(page.locator('#modal')).not.toBeVisible();
});

test('storage disabilitato: nuovo gioco in memoria senza crash',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Blocked','SecurityError');}}));
 await page.goto('/');await expect(page.locator('#save-note')).toContainText('non accessibile');await page.getByRole('button',{name:'Entra nell’Oikia'}).click();await page.getByRole('button',{name:'Svegliati all’Oikia'}).click();await page.getByRole('button',{name:'Salta l’intro'}).click();await page.keyboard.press('Escape');await page.getByRole('button',{name:'Salva partita',exact:true}).click();await expect(page.locator('#toast')).toContainText('in memoria');expect(errors).toEqual([]);
});

test('ancora cinque minuti: Esc riprende l’intro dopo la pausa',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Entra nell’Oikia'}).click();await page.getByRole('button',{name:'Svegliati all’Oikia'}).click();await page.getByRole('button',{name:'Mi alzo',exact:false}).click();await page.getByRole('button',{name:'«Ancora cinque minuti»'}).click();
 await expect(page.getByRole('button',{name:'Riprendi →'})).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:'Va bene, mi alzo davvero'})).toBeVisible();await page.getByRole('button',{name:'Va bene, mi alzo davvero'}).click();expect((await state(page)).flags.intro_done).toBe(true);
});
