import { test,expect,type Page } from '@playwright/test';
async function start(p:Page) {
 await p.goto('/');await p.locator('#new-game').click();await p.locator('[data-hero="orfy"]').click();await p.getByRole('button',{name:'Salta intro e gioca'}).click();await expect(p.locator('#loading')).toBeHidden();
}
test('map contains only known miniatures and retains discovery after reload',async({page})=>{
 await start(page);await page.keyboard.press('m');
 await expect(page.locator('[data-room="ingresso"]')).toBeVisible();await expect(page.locator('[data-room="camera2"]')).toHaveCount(0);await expect(page.locator('[data-room="piacere"]')).toHaveCount(0);
 await expect(page.locator('.panel-body')).not.toContainText('Stanza del Piacere');
 await page.locator('#close-panel').click();await page.reload();await page.locator('#resume').click();await page.locator('[data-load="auto"]').click();await expect(page.locator('#loading')).toBeHidden();await page.keyboard.press('m');
 await expect(page.locator('[data-room="camera2"]')).toHaveCount(0);await expect(page.locator('[data-room="ingresso"]')).toBeVisible();
});
test('partner arrows do not move P1 and leaving restores solo arrows',async({page})=>{
 await start(page);await page.locator('[data-nav="expansion"]').click();await page.locator('#coop-toggle').click();await page.locator('#close-panel').click();
 await expect(page.locator('#game')).toBeFocused();
 await page.keyboard.press('Enter');await expect(page.locator('#panel-title')).toContainText('Fuori programma');await page.locator('#close-panel').click();
 const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('kjb-oikia-v1-auto')!));
 await page.keyboard.down('ArrowLeft');await page.waitForTimeout(600);await page.keyboard.up('ArrowLeft');await page.locator('[data-nav="expansion"]').click();
 await page.locator('#close-panel').click();await page.locator('[data-nav="expansion"]').click();
 const joined=await page.evaluate(()=>JSON.parse(localStorage.getItem('kjb-oikia-v1-auto')!));expect(joined.x).toBeCloseTo(before.x,0);
 await page.locator('#coop-toggle').click();await page.locator('#close-panel').click();await page.keyboard.down('ArrowLeft');await page.waitForTimeout(600);await page.keyboard.up('ArrowLeft');await page.locator('[data-nav="expansion"]').click();
 await page.locator('#close-panel').click();
 const solo=await page.evaluate(()=>JSON.parse(localStorage.getItem('kjb-oikia-v1-auto')!));expect(solo.x).toBeLessThan(joined.x-20);
});
