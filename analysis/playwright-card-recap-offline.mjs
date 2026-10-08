import fs from 'node:fs';
import path from 'node:path';
import {build} from 'esbuild';
import {chromium,expect} from '@playwright/test';

// Actual routes and PIN sheet; replace only routing, service/data boundaries and icons.
// This fixture cannot establish server authorization or compiled-app visual correctness.
const mocks={
  '@tanstack/react-router':`import React from 'react';export const createFileRoute=()=>options=>({options});export const Link=({to,children,...props})=><a href={to} {...props}>{children}</a>;`,
  '@/hooks/use-kid-data':`export const useKidData=()=>({data:window.fixture,loading:false,error:null,refresh:()=>{}});`,
  '@/features/kid/components':`import React from 'react';export const KidLoadError=()=> <div>Fixture load error</div>;`,
  '@/features/privacy':`import React from 'react';export const usePrivacy=()=>({locked:false,openUnlockSheet:()=>{}});export const Money=({amount})=><span>RM{Number(amount).toFixed(2)}</span>;export const LogInToView=({children})=><>{children}</>;export const maskAmounts=value=>value;`,
  '@/features/penny':`export const usePenny=()=>({openPenny:()=>{}});`,
  '@/components/ui/app-icon':`import React from 'react';export const AppIcon=({name})=><span aria-hidden="true" data-icon={name}>◆</span>;`,
  '@/lib/sounds':`export const sfx=new Proxy({},{get:()=>()=>{}});`,
  '@/lib/kid-session':`export const getKidSession=()=>({code:'synthetic-offline-session'});`,
  '@/lib/edge':`export const edgeKidSetCardControls=async()=>({});export const edgeParentVerifyPin=async()=>({valid:false});export const edgePinStatus=async()=>({attemptsLeft:window.attempts??5,lockedUntil:null});export const edgeKidUnlock=async({pin})=>{const ok=pin==='123456';if(!ok)window.attempts=(window.attempts??5)-1;return {ok}};`,
};
const bundle=await build({
  stdin:{contents:`
    import React from 'react';import {createRoot} from 'react-dom/client';
    import {Route as Card} from './src/routes/kid.card';
    import {Route as Recap} from './src/routes/kid.insights';
    const Component=window.fixtureScreen==='Card'?Card.options.component:Recap.options.component;
    createRoot(document.getElementById('root')).render(<Component/>);
  `,loader:'tsx',resolveDir:process.cwd()},
  bundle:true,write:false,format:'iife',platform:'browser',jsx:'automatic',
  alias:{'@':path.resolve('src')},define:{'process.env.NODE_ENV':'"production"'},
  plugins:[{name:'explicit-offline-boundaries',setup(builder){
    builder.onResolve({filter:/.*/},args=>Object.hasOwn(mocks,args.path)?{path:args.path,namespace:'offline-boundary'}:undefined);
    builder.onLoad({filter:/.*/,namespace:'offline-boundary'},args=>({contents:mocks[args.path],loader:'tsx',resolveDir:process.cwd()}));
  }}],
});
const report={scope:'Actual Card/Recap routes and PIN sheet; synthetic services, routing, data and icons; minimal fixture CSS; not full-app visual or backend security sign-off',providerCalls:0,checks:[]};
const browser=await chromium.launch({channel:'chrome',headless:true});
async function mount(screen,width,reducedMotion='no-preference') {
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion});
  await context.route('**/*',route=>route.abort());
  const page=await context.newPage();
  if(screen==='Card')await page.clock.install();
  await page.setContent(`<html><head><style>
    *{box-sizing:border-box}body{margin:0;padding:16px;font:14px/1.4 sans-serif}
    button{min-height:44px;min-width:44px}svg{max-width:32px}
    .flex{display:flex}.items-center{align-items:center}.justify-between{justify-content:space-between}
    .fixed{position:fixed}.inset-0{inset:0}.bottom-0{bottom:0}.w-full{width:100%}.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}.absolute{position:absolute}.left-0{left:0}.right-0{right:0}.top-20{top:80px}.bottom-0{bottom:0}[data-story-zone]{width:35%;background:transparent;border:0}[data-story-zone]+[data-story-zone]{width:65%}
  </style></head><body><div id="root"></div></body></html>`);
  await page.evaluate(screen=>{
    window.fixtureScreen=screen;
    window.fixture={kid:{id:'synthetic-kid',name:'Synthetic',balance:100,coins:20,card_frozen:false,card_daily_limit:50,card_online_enabled:true},goals:[],txs:[{id:'synthetic-tx',type:'WITHDRAWAL',amount:2,label:'food',created_at:new Date(Date.now()-86400000).toISOString()}]};
  },screen);
  await page.addScriptTag({content:bundle.outputFiles[0].text});
  return {context,page};
}
try {
  for(const width of [360,390,1440]) {
    for(const screen of ['Card','Recap']) {
      const row={screen,width,status:'NOT_RUN'};let context;
      try {
        const mounted=await mount(screen,width);context=mounted.context;const page=mounted.page;
        if(screen==='Card') {
          const details=page.getByRole('button',{name:'View card details',exact:true});
          const number=page.getByText('4556 7812 9034 6553',{exact:false});
          await expect(number).not.toBeVisible();await details.click();
          for(const digit of '111111')await page.getByRole('button',{name:`Key ${digit}`,exact:true}).click();
          await expect(page.getByRole('alert')).toContainText('PIN verification failed');
          await expect(number).not.toBeVisible();
          for(const digit of '123456')await page.getByRole('button',{name:`Key ${digit}`,exact:true}).click();
          await expect(number).toBeVisible();
          await page.clock.runFor(29900);await expect(number).toBeVisible();
          await page.clock.runFor(200);await expect(number).not.toBeVisible();
          await details.click();
          for(const digit of '123456')await page.getByRole('button',{name:`Key ${digit}`,exact:true}).click();
          await expect(number).toBeVisible();
          await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
          await expect(number).not.toBeVisible();
          row.checks=['initially masked','failed mock PIN stays masked','successful mock PIN reveals','visible before 30 seconds','hidden after 30 seconds','hidden on visibility change'];
        } else {
          await page.getByRole('button',{name:'Open Daily Wrap'}).click();
          const story=page.locator('.story-card');await expect(story).toBeVisible();
          const original=await story.innerText();const rect=await story.boundingBox();
          await page.keyboard.press('ArrowRight');expect(await story.innerText()).not.toBe(original);await page.keyboard.press('ArrowLeft');expect(await story.innerText()).toBe(original);
          await page.mouse.click(rect.x+rect.width*.8,rect.y+rect.height*.45);
          await expect(story).not.toHaveText(original);const next=await story.innerText();
          await page.mouse.move(rect.x+rect.width*.8,rect.y+rect.height*.45);await page.mouse.down();
          await page.waitForTimeout(100);const paused=await page.locator('.story-progress').innerHTML();
          await page.waitForTimeout(600);expect(await page.locator('.story-progress').innerHTML()).toBe(paused);
          await page.mouse.up();expect(await story.innerText()).toBe(next);
          await page.getByRole('button',{name:'Previous slide'}).click();expect(await story.innerText()).toBe(original);
          await page.getByRole('button',{name:'Next slide'}).focus();await page.keyboard.press('ArrowRight');expect(await story.innerText()).not.toBe(original);await page.keyboard.press('ArrowLeft');expect(await story.innerText()).toBe(original);
          await expect(page.getByText('Previous slide',{exact:true})).toHaveCount(0);await expect(page.getByRole('status')).toContainText('Slide 1 of');
          await page.getByRole('button',{name:'Close story'}).click();await expect(story).not.toBeVisible();
          row.checks=['tap advances','hold pauses progress','hold release does not advance','previous returns','arrow keys work immediately and after tapping','visible slide controls absent','screen reader position retained','close dismisses'];
        }
        row.status='PASS';
      } catch(error) {row.status='FAIL';row.error=error.message.split('\n')[0]}
      finally {if(context)await context.close()}
      report.checks.push(row);console.log(JSON.stringify(row));
    }
  }
  const row={screen:'Recap',width:390,reducedMotion:true,status:'NOT_RUN'};let context;
  try {
    const mounted=await mount('Recap',390,'reduce');context=mounted.context;const page=mounted.page;
    await page.getByRole('button',{name:'Open Daily Wrap'}).click();
    await page.waitForTimeout(100);const progress=await page.locator('.story-progress').innerHTML();
    await page.waitForTimeout(600);expect(await page.locator('.story-progress').innerHTML()).toBe(progress);
    const story=page.locator('.story-card');const original=await story.innerText();await page.getByRole('button',{name:'Next slide'}).click();expect(await story.innerText()).not.toBe(original);
    row.status='PASS';row.checks=['reduced motion disables automatic progress','reduced motion tap advances'];
  } catch(error) {row.status='FAIL';row.error=error.message.split('\n')[0]}
  finally {if(context)await context.close()}
  report.checks.push(row);console.log(JSON.stringify(row));
} finally {await browser.close()}
fs.writeFileSync('analysis/offline-card-recap-results.json',JSON.stringify(report,null,2));
if(report.checks.some(row=>row.status!=='PASS'))process.exitCode=1;
