import fs from 'node:fs';
import { chromium, expect } from '@playwright/test';
const base='http://127.0.0.1:3000';
const browser=await chromium.launch({channel:'chrome',headless:true});
const checks=[];
const context=await browser.newContext({viewport:{width:360,height:844},reducedMotion:'reduce',colorScheme:'dark'});
await context.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
await context.addInitScript(()=>{sessionStorage.setItem('centsibility:admin-bypass-kid','true');localStorage.setItem('centsibility.demo.market_enabled','true');sessionStorage.setItem('centsibility:admin-bypass-parent','true');sessionStorage.setItem('parentSessionValidUntil',String(Date.now()+1800000));localStorage.setItem('centsibility.kid',JSON.stringify({kidId:'demo-kid-aiman',name:'Synthetic',code:'demo-token-aiman',expiresAt:Date.now()+86400000}));});
try {
 const page=await context.newPage();
 for(const route of ['/kid','/kid/card']) {
   await page.goto(base+route);await expect(page.locator('.quick-circle').first()).toBeVisible();
   const ratio=await page.locator('.quick-circle').first().evaluate(el=>{
     const style=getComputedStyle(el); const rgb=value=>value.match(/\d+/g).slice(0,3).map(Number);
     const lum=value=>rgb(value).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((v,n,i)=>v+n*[.2126,.7152,.0722][i],0);
     const a=lum(style.color),b=lum(style.backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
   });expect(ratio).toBeGreaterThanOrEqual(3);
   await page.screenshot({path:`analysis/ui-polish/dark-${route==='/kid'?'home':'card-hidden'}-360.png`,fullPage:true});
 }
 checks.push('Dark action icons meet 3:1 contrast against their circle backgrounds');
 await page.goto(base+'/kid');await expect(page.getByText('Spending balance',{exact:true}).first()).toBeVisible();
 await page.emulateMedia({colorScheme:'light'});await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 await page.emulateMedia({colorScheme:'dark'});await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 checks.push('System theme follows live OS appearance changes');
 await page.goto(base+'/kid/insights');
 await page.getByRole('button',{name:'Open Daily Wrap',exact:true}).click();
 const index=page.locator('.story-overlay [role="status"]');
 const total=Number((await index.innerText()).match(/of (\d+)/)[1]);
 await page.getByRole('button',{name:'Next slide',exact:true}).click();
 await expect(index).toHaveText(`Slide 2 of ${total}`);
 await page.waitForTimeout(6500);
 await expect(index).toHaveText(`Slide 2 of ${total}`);
 await page.keyboard.press('ArrowLeft');await expect(index).toHaveText(`Slide 1 of ${total}`);
 checks.push('Reduced-motion recap advances by tap and arrow, with no automatic advance');
 await page.getByRole('button',{name:'Close story',exact:true}).click();
 await page.goto(base+'/parent/settings');
 await page.getByRole('button',{name:/Sound.*appearance/i}).click();
 await expect(page.getByRole('radio',{name:'Dark',exact:true})).toBeVisible();
 await page.getByRole('radio',{name:'Light',exact:true}).check();await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 await page.getByRole('radio',{name:'System',exact:true}).check();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 checks.push('Parent appearance controls switch Light and System');
 await page.screenshot({path:'analysis/ui-polish/parent-settings-dark-360.png',fullPage:true});
 await page.goto(base+'/kid/invest');
 await page.getByRole('button',{name:/Start an investment/}).click();
 let dialog=page.getByRole('dialog');await dialog.getByRole('button',{name:/^Market Tracker/}).click();
 const understand=dialog.getByRole('button',{name:'I understand',exact:true});if(await understand.count())await understand.click();
 await dialog.getByPlaceholder('Search symbols or names...').focus();
 await page.evaluate(()=>{Object.defineProperty(window.visualViewport,'height',{configurable:true,value:500});window.visualViewport.dispatchEvent(new Event('resize'));});
 await expect(page.locator('html')).toHaveAttribute('data-keyboard','open');
 const back=dialog.getByRole('button',{name:'Back',exact:true});await expect(back).toBeVisible();
 const bounds=await back.boundingBox();expect(bounds.y+bounds.height).toBeLessThanOrEqual(500);
 await expect(page.locator('.shell-bottomnav')).not.toBeVisible();
 await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);
 checks.push('Simulated 500px visual viewport keeps Market Back button reachable, hides dock and supports Escape');
 fs.writeFileSync('analysis/ui-polish-motion-results.json' ,JSON.stringify({label:'CONFIRMED',scope:'Local synthetic demo only; remote requests blocked',checks},null,2));console.log(JSON.stringify(checks));
} finally {await browser.close();}
