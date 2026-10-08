import fs from 'node:fs';
import { chromium, expect } from '@playwright/test';
const base=process.env.LOCAL_DEV_URL || 'http://127.0.0.1:3011';
if (!['localhost','127.0.0.1'].includes(new URL(base).hostname)) throw new Error('Local target only');
const browser=await chromium.launch({channel:'chrome',headless:true});
const results=[];
try {
  for (const mode of ['kid','parent']) {
    const context=await browser.newContext({viewport:{width:390,height:844}});
    await context.route('**/*',route=>new URL(route.request().url()).origin===new URL(base).origin ? route.continue() : route.abort());
    await context.addInitScript(mode=>{
      sessionStorage.setItem(`centsibility:admin-bypass-${mode}`,'true');
      sessionStorage.setItem('parentSessionValidUntil',String(Date.now()+1800000));
      localStorage.setItem('centsibility.kid',JSON.stringify({kidId:'demo-kid-aiman',name:'Synthetic',code:'demo-token-aiman',expiresAt:Date.now()+86400000}));
    },mode);
    const routes=mode==='kid' ? ['','wallet','goals','loans','card','invest','missions','history','transfer','sadaqah','zakat','rewards','notifications','insights','chat'] : ['','approvals','transfer','settings','reports','insights','penny'];
    for (const route of routes) {
      const page=await context.newPage();
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      const url=`/${mode}${route ? '/'+route : ''}`;
      const result={route:url,label:'CONFIRMED',status:'PASS'};
      try {
        await page.goto(base+url,{waitUntil:'networkidle',timeout:60000});
        const canonical={'/kid/zakat':'/kid/sadaqah','/kid/rewards':'/kid/missions'}[url] || url;
        expect(new URL(page.url()).pathname).toBe(canonical);
        if(canonical!==url) {
          result.redirect=canonical;
          expect(new URL(page.url()).searchParams.get('tab')).toBe(route);
        }
        await expect(page.locator('body')).not.toContainText(/Something went wrong|Failed to load|We couldn't load your account/);
        expect((await page.locator('body').innerText()).trim().length).toBeGreaterThan(40);
        expect(errors).toEqual([]);
        expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
      } catch(e) {result.status='FAIL';result.error=e.message.slice(0,1200);}
      results.push(result);console.log(JSON.stringify(result));await page.close();
    }
    await context.close();
  }
} finally {await browser.close();}
fs.writeFileSync('analysis/route-smoke-results.json',JSON.stringify({scope:'Local DEV synthetic responses, remote requests blocked. Rendering only; no real money writes or backend sign-off.',results},null,2));
if(results.some(r=>r.status==='FAIL'))process.exitCode=1;
