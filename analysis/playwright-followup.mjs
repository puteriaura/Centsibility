import fs from 'node:fs';
import {chromium,expect} from '@playwright/test';
const base=process.env.LOCAL_DEV_URL||'http://127.0.0.1:5175';
if(!['localhost','127.0.0.1'].includes(new URL(base).hostname)) throw new Error('Visual verification is restricted to the local dev server.');
const sizes=[{name:'360',width:360,height:800},{name:'390',width:390,height:844},{name:'desktop',width:1440,height:1000}];
const screens=[['Home','/kid'],['Market','/kid/invest'],['Card','/kid/card'],['Recap','/kid/insights'],['Chat','/kid/chat']];
const report={scope:'Sandboxed Playwright, synthetic development bypass only',screens:[],interactions:[]};
fs.mkdirSync('analysis/visual-verification',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
try {
  for(const size of sizes) {
    const context=await browser.newContext({viewport:{width:size.width,height:size.height}});
    await context.addInitScript(()=>{
      sessionStorage.setItem('centsibility:admin-bypass-kid','true');
      localStorage.setItem('centsibility.demo.market_enabled','true');
      localStorage.setItem('centsibility.kid',JSON.stringify({kidId:'demo-kid-aiman',name:'Aiman',code:'demo-token-aiman',expiresAt:Date.now()+86400000}));
    });
    const page=await context.newPage();
    for(const [screen,path] of screens) {
      const row={screen,viewport:size.name,status:'NOT_RUN'};
      try {
        await page.goto(base+path,{timeout:15000,waitUntil:'networkidle'});
        await expect(page.locator('body')).not.toContainText('Application error');
        if(screen==='Market') {
          await page.getByRole('button',{name:'Start an investment',exact:true}).click();
          await page.getByRole('dialog').getByRole('button',{name:/Market Tracker/}).click();
          const understand=page.getByRole('button',{name:'I understand'});
          if(await understand.isVisible()) await understand.click();
        }
        if(screen==='Recap') {
          await page.getByRole('button',{name:'Open Daily Wrap'}).click();
          const story=page.locator('.story-card');
          const original=await story.innerText();const rect=await story.boundingBox();
          await page.mouse.click(rect.x+rect.width*.8,rect.y+rect.height*.45);
          await expect(story).not.toHaveText(original);
          const next=await story.innerText();
          await page.mouse.move(rect.x+rect.width*.8,rect.y+rect.height*.45);await page.mouse.down();await page.waitForTimeout(100);
          const progress=await page.locator('.story-progress').innerHTML();
          await page.waitForTimeout(600);expect(await page.locator('.story-progress').innerHTML()).toBe(progress);await page.mouse.up();
          expect(await story.innerText()).toBe(next);
          await page.getByRole('button',{name:'Previous slide'}).click();
          expect(await story.innerText()).toBe(original);
          report.interactions.push({viewport:size.name,test:'recap tap, hold, previous',status:'PASS'});
        }
        if(screen==='Card') {
          await page.getByRole('button',{name:'View card details',exact:true}).click();
          for(const digit of '123456') await page.getByRole('button',{name:`Key ${digit}`,exact:true}).click();
          await expect(page.getByText('4556 7812 9034 6553',{exact:false})).toBeVisible();
          await page.screenshot({path:`analysis/visual-verification/card-revealed-${size.name}.png`,fullPage:true});
          await page.waitForTimeout(30500);
          await expect(page.getByRole('button',{name:'View card details',exact:true})).toBeVisible();
          report.interactions.push({viewport:size.name,test:'card reveal and 30-second timeout',status:'PASS'});
        }
        if(screen==='Chat') {
          const textarea=page.locator('textarea');await expect(textarea).toBeVisible();
          const small=(await textarea.boundingBox()).height;
          await textarea.fill(Array(12).fill('Synthetic line for resize verification').join('\n'));
          const large=(await textarea.boundingBox()).height;expect(large).toBeGreaterThan(small);expect(large).toBeLessThanOrEqual(162);
          await textarea.fill('Short');expect((await textarea.boundingBox()).height).toBeLessThan(large);
          report.interactions.push({viewport:size.name,test:'chat grows, caps, shrinks',status:'PASS'});
        }
        const dimensions=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
        expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.width);
        row.screenshot=`analysis/visual-verification/${screen.toLowerCase()}-${size.name}.png`;
        await page.screenshot({path:row.screenshot,fullPage:true});row.status='PASS';
      }catch(error){row.status=error.message.includes('ERR_NETWORK_ACCESS_DENIED')?'BLOCKED_BY_NO_RUNTIME_ACCESS':'FAIL';row.error=error.message.split('\n')[0];}
      report.screens.push(row);console.log(screen,size.name,row.status,row.error||'');
      fs.writeFileSync('analysis/playwright-followup-results.json',JSON.stringify(report,null,2));
    }
    await context.close();
  }
}finally{await browser.close();}
for(const size of sizes) for(const test of ['recap tap, hold, previous','card reveal and 30-second timeout','chat grows, caps, shrinks']) {
  if(!report.interactions.some(row=>row.viewport===size.name&&row.test===test)) report.interactions.push({viewport:size.name,test,status:'BLOCKED_BY_NO_RUNTIME_ACCESS_OR_EARLIER_FAILURE'});
}
fs.writeFileSync('analysis/playwright-followup-results.json',JSON.stringify(report,null,2));
if(report.screens.some(row=>row.status!=='PASS'))process.exitCode=1;
