import { chromium, expect } from '@playwright/test';
import fs from 'node:fs';
const base=process.env.LOCAL_DEV_URL || 'http://127.0.0.1:5179';
if(!['localhost','127.0.0.1'].includes(new URL(base).hostname)) throw new Error('Local Vite target required');
// Start Vite with VITE_SUPABASE_URL=http://127.0.0.1:9 and VITE_SUPABASE_ANON_KEY=offline.
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-proxy-server','--disable-features=LocalNetworkAccessChecks']});
const results=[];
let stage='start';
try {
 for(const mode of ['parent','kid']) for(const reducedMotion of ['no-preference','reduce']) {
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion});
  let blocked=0;
  await context.route(url => url.origin !== new URL(base).origin && !['data:','blob:'].includes(url.protocol), route => {
   blocked++; return route.abort();
  });
  await context.addInitScript(()=>{
   sessionStorage.setItem('centsibility:admin-bypass-parent','true');
   sessionStorage.setItem('centsibility:admin-bypass-kid','true');
   sessionStorage.setItem('parentSessionValidUntil',String(Date.now()+1800000));
   sessionStorage.setItem('centsibility.just_unlocked','1');
   localStorage.setItem('centsibility.kid',JSON.stringify({kidId:'synthetic',name:'Synthetic',code:crypto.randomUUID(),expiresAt:Date.now()+86400000}));
  });
  const page=await context.newPage();
  page.setDefaultTimeout(20000);
  stage=`${mode}/${reducedMotion}: load`;
  await page.goto(base+(mode==='parent'?'/parent/reports':'/kid'),{waitUntil:'domcontentloaded',timeout:60000});
  stage=`${mode}/${reducedMotion}: open sheet`;
  await page.getByRole('button',{name:'Ask Penny',exact:true}).click();
  const drawer=page.locator('.penny-drawer__content');
  await expect(drawer).toBeVisible();
  await expect(drawer.locator('.penny-assistant').first()).toContainText('Salam');
  const geometry=await drawer.locator('.penny-drawer__body').evaluate(el=>({body:el.clientHeight,sheet:el.closest('.penny-drawer__content').clientHeight}));
  expect(geometry.body).toBeGreaterThanOrEqual(geometry.sheet*0.4-1);
  stage=`${mode}/${reducedMotion}: open full chat`;
  await drawer.getByRole('button',{name:/Open full chat/}).click();
  stage=`${mode}/${reducedMotion}: route`;
  await expect(page).toHaveURL(base+(mode==='kid'?'/kid/chat':'/parent/penny'));
  await expect(drawer).toHaveCount(0);
  await expect.poll(()=>page.locator('body').evaluate(el=>el.style.pointerEvents)).toBe('');
  stage=`${mode}/${reducedMotion}: composer`;
  await expect(page.getByRole('textbox')).toBeVisible();
  await page.getByRole('textbox').fill('Synthetic offline check');
  await expect(page.getByRole('textbox')).toHaveValue('Synthetic offline check');
  results.push({mode,reducedMotion,status:'PASS',path:mode==='kid'?'/kid/chat':'/parent/penny',drawerCount:0,bodyPointerEvents:'',minimumBodyHeight:true,composerInteractive:true,blockedExternalRequests:blocked});
  await context.close();
 }
 console.log(JSON.stringify(results,null,2));
 fs.writeFileSync('analysis/mobile-premium-A-browser.json',JSON.stringify({scope:'Offline Vite; 390 px touch emulation; no account values or screenshots retained',server:base,results},null,2));
} catch (error) {
 console.error(`Offline browser check failed: ${error.name} at ${stage}. No page snapshot retained.`);
 process.exitCode=1;
} finally {await browser.close();}
