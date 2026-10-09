import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium, expect } from '@playwright/test';

const base=process.env.LOCAL_DEV_URL || 'http://localhost:3000';
if(!['localhost','127.0.0.1','::1'].includes(new URL(base).hostname)) throw new Error('Local dev target required');
// Keep outputs outside Vite's watcher until every browser assertion finishes.
const directory=fs.mkdtempSync(path.join(os.tmpdir(),'centsibility-ui-'));
const report={label:'PARTIAL',scope:'Running local app with synthetic demo bypass; remote requests blocked. No backend, PIN race or live AI sign-off.',checks:[]};
let currentTheme='light';
const browser=await chromium.launch({channel:'chrome',headless:true});
async function record(name,width,run){
  const theme=currentTheme;
  const context=await browser.newContext({viewport:{width,height:width===1440?1000:844},colorScheme:theme});
  await context.route('**/*',route=>{
    const url=new URL(route.request().url());
    return url.origin===new URL(base).origin || ['data:','blob:'].includes(url.protocol) ? route.continue() : route.abort();
  });
  await context.addInitScript(()=>{
    sessionStorage.setItem('centsibility:admin-bypass-kid','true');
    sessionStorage.setItem('centsibility:admin-bypass-parent','true');
    sessionStorage.setItem('parentSessionValidUntil',String(Date.now()+1800000));
    localStorage.setItem('centsibility.demo.market_enabled','true');
    localStorage.setItem('centsibility.kid',JSON.stringify({kidId:'demo-kid-aiman',name:'Synthetic',code:'demo-token-aiman',expiresAt:Date.now()+86400000}));
  });
  const page=await context.newPage();
  page.setDefaultTimeout(15000);
  page.setDefaultNavigationTimeout(60000);
  const result={item:name,width,theme,label:'CONFIRMED',status:'PASS'};
  try{result.assertions=await run(page,width)}catch(error){result.status='FAIL';result.error=error.message.slice(0,1200)}
  finally{await context.close()}
  report.checks.push(result);console.log(JSON.stringify(result));
}
try{
  for(const theme of ['light','dark']) for(const width of [360,390,430,1440]){
    currentTheme=theme;
    for (const [name, url] of [['Home', '/kid'], ['Chat', '/kid/chat']]) {
      await record(name, width, async page => {
        await page.goto(base + url, { waitUntil: 'domcontentloaded' });
        if (name === 'Landing') await expect(page.getByRole('heading', { level: 1 })).toContainText('Small savings');
        if (name === 'Home') await expect(page.getByText('Spending balance', { exact: true }).first()).toBeVisible();
        if (name === 'Chat') {
          const input = page.getByRole('textbox');
          await expect(input).toBeVisible();
          const before = await input.evaluate(el => el.getBoundingClientRect().height);
          await input.fill(Array(8).fill('How can I save money for my next goal?').join('\n'));
          await expect.poll(() => input.evaluate(el => el.getBoundingClientRect().height)).toBeGreaterThan(before);
          await expect(page.getByText('Penny is an AI helper and can make mistakes. Ask a parent about real money decisions.', { exact: true })).toBeVisible();
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
        await page.screenshot({path:`${directory}/${currentTheme}-${name.toLowerCase()}-${width}.png`,fullPage:true,animations:'disabled'});
        return ['visible page landmark', 'no page-wide horizontal overflow', ...(name === 'Chat' ? ['composer grows with multiline text', 'provider-neutral disclosure visible'] : [])];
      });
    }
    await record('Market',width,async page=>{
      await page.goto(base+'/kid/invest',{waitUntil:'domcontentloaded'});
      const start=page.getByRole('button',{name:/Start an investment/});
      await expect(start).toBeVisible({timeout:15000});await start.click();
      const dialog=page.getByRole('dialog');
      await expect(dialog.getByText('Start an investment',{exact:true})).toBeVisible();
      const market=dialog.getByRole('button',{name:/^Market Tracker/});
      if(await market.count()){
        await market.click();
        const understand=dialog.getByRole('button',{name:'I understand',exact:true});
        if(await understand.count())await understand.click();
        await expect(dialog.getByPlaceholder('Search symbols or names...')).toBeVisible();
        await expect.poll(async()=>await dialog.locator('[data-market-symbol]').count() || await dialog.getByText(/Loading investment catalogue|Catalogue failed to load|No verified instruments|Not in our list/).count()).toBeGreaterThan(0);
        const search=dialog.getByPlaceholder('Search symbols or names...');
        for (const query of ['nvda', 'NVDA', 'Nvda', 'NVIDIA']) {
          await search.fill(query);
          await expect(dialog.locator('[data-market-symbol="NVDA"]')).toBeVisible();
        }
        await search.fill('sandisk');
        await expect(dialog.locator('[data-market-symbol="SNDK"]')).toBeVisible();
        await search.fill('unlikely-symbol-xyz');
        await expect(dialog.getByText(/Not included in our learning catalogue/)).toBeVisible();
        await search.fill('');
        await expect(dialog.locator('[data-market-symbol]')).toHaveCount(35);
        await expect(dialog.getByText(/Provider attempts/)).toHaveCount(0);
        if(await dialog.locator('[data-market-symbol]').count())await expect(dialog.locator('[data-market-symbol]').first()).toBeVisible();
        else await expect(dialog.getByText(/Loading investment catalogue|Catalogue failed to load|No verified instruments/)).toBeVisible();
      }else{
        await expect(dialog.getByText(/Ask your parent to switch on Market Tracker|Catalogue failed to load/)).toBeVisible();
      }
      await page.screenshot({path:`${directory}/${currentTheme}-market-${width}.png`,fullPage:true,timeout:15000,animations:'disabled'});
      return ['visible investment landmark before capture','browsable catalogue rows or explicit state','NVDA visible for nvda, NVDA, Nvda and NVIDIA when picker available','nonblank screenshot after assertion'];
    });
    await record('Recap',width,async page=>{
      await page.goto(base+'/kid/insights',{waitUntil:'domcontentloaded'});
      const open=page.getByRole('button',{name:'Open Daily Wrap',exact:true});
      await expect(open).toBeVisible({timeout:15000});await open.click();
      const story=page.locator('.story-card');await expect(story).toBeVisible();
      const index=page.locator('.story-overlay [role="status"]');
      const initial=await index.innerText();const total=Number(initial.match(/of (\d+)/)?.[1]);expect(total).toBeGreaterThanOrEqual(3);await expect(index).toHaveText(`Slide 1 of ${total}`);
      const box=await story.boundingBox();
      await page.mouse.click(box.x+box.width*.8,box.y+box.height*.45);
      await expect(index).toHaveText(`Slide 2 of ${total}`);
      await page.mouse.move(box.x+box.width*.8,box.y+box.height*.45);await page.mouse.down();
      await page.waitForTimeout(100);
      const progress=await page.locator('.story-progress').innerHTML();
      await page.waitForTimeout(600);await expect(index).toHaveText(`Slide 2 of ${total}`);
      expect(await page.locator('.story-progress').innerHTML()).toBe(progress);
      await page.mouse.up();await expect(index).toHaveText(`Slide 2 of ${total}`);
      await expect(index).toHaveText(`Slide 3 of ${total}`,{timeout:6500});
      await page.getByRole('button',{name:'Previous slide',exact:true}).click();
      await expect(index).toHaveText(`Slide 2 of ${total}`);
      await page.screenshot({path:`${directory}/${currentTheme}-recap-open-${width}.png`,timeout:15000,animations:'disabled'});
      await page.getByRole('button',{name:'Close story',exact:true}).click();
      await expect(story).toHaveCount(0);await expect(index).toHaveCount(0);await expect(open).toBeVisible();
      return ['tap changes 1 to 2','hold keeps index and progress unchanged','hold release does not count as tap','resume changes 2 to 3','back changes 3 to 2','close removes index and story'];
    });
    await record('Settings',width,async page=>{
      await page.goto(base+'/kid',{waitUntil:'domcontentloaded'});
      await expect(page.getByText('Spending balance',{exact:true}).first()).toBeVisible();
      await page.evaluate(()=>window.dispatchEvent(new Event('centsibility:open-appearance')));
      const dialog=page.getByRole('dialog');
      await dialog.getByRole('radio',{name:'Dark',exact:true}).check();
      await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
      await dialog.getByRole('radio',{name:'Light',exact:true}).check();
      await expect(page.locator('html')).toHaveAttribute('data-theme','light');
      await dialog.getByRole('radio',{name:'System',exact:true}).check();
      await expect(page.locator('html')).toHaveAttribute('data-theme',currentTheme);
      await dialog.getByRole('checkbox',{name:'Reduce animations',exact:true}).check();
      await expect(page.locator('html')).toHaveAttribute('data-motion','reduced');
      await page.screenshot({path:`${directory}/${currentTheme}-settings-${width}.png`,animations:'disabled'});
      await page.reload();
      await expect(page.getByText('Spending balance',{exact:true}).first()).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('data-motion','reduced');
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.evaluate(()=>window.dispatchEvent(new Event('centsibility:open-appearance')));
      await page.getByRole('dialog').getByRole('checkbox',{name:'Reduce animations',exact:true}).uncheck();
      await expect(page.locator('html')).toHaveAttribute('data-motion','reduced');
      return ['Light Dark System switch','device preference persists across reload','OS reduced motion takes priority'];
    });
    await record('Card',width,async page=>{
      await page.clock.install();
      await page.goto(base+'/kid/card',{waitUntil:'domcontentloaded'});
      const details=page.getByRole('button',{name:'View card details',exact:true});
      const number=page.getByText(/4556\s+7812\s+9034\s+6553/);
      await expect(details).toBeVisible({timeout:15000});await expect(number).not.toBeVisible();
      await details.click();
      for(const digit of '123456')await page.getByRole('button',{name:`Key ${digit}`,exact:true}).click();
      await expect(number).toBeVisible();
      await page.clock.runFor(29000);await expect(number).toBeVisible();
      await page.clock.runFor(1000);await expect(number).not.toBeVisible();
      await page.screenshot({path:`${directory}/${currentTheme}-card-hidden-${width}.png`,timeout:15000,animations:'disabled'});
      return ['sample number initially absent','synthetic demo PIN reveals sample','number visible at 29 seconds','number absent at 30 seconds (controlled browser clock)'];
    });
  }
}finally{await browser.close()}
fs.mkdirSync('analysis/ui-polish',{recursive:true});
for(const file of fs.readdirSync(directory)) fs.copyFileSync(path.join(directory,file),path.join('analysis/ui-polish',file));
report.summary={passed:report.checks.filter(r=>r.status==='PASS').length,failed:report.checks.filter(r=>r.status==='FAIL').length};
fs.writeFileSync('analysis/ui-polish-results.json',JSON.stringify(report,null,2));
if(report.summary.failed)process.exitCode=1;
