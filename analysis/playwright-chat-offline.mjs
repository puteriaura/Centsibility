import fs from 'node:fs';
import path from 'node:path';
import {build} from 'esbuild';
import {chromium,expect} from '@playwright/test';

// Exercise the actual input component without a server or external requests.
// Minimal sizing CSS is a fixture, not a substitute for full application visual QA.
const bundle=await build({
  stdin:{contents:`
    import React from 'react';
    import {createRoot} from 'react-dom/client';
    import {AIInputWithLoading} from './src/components/AIInputWithLoading';
    window.sent=[];
    function Fixture(){
      const [busy,setBusy]=React.useState(false);
      return <AIInputWithLoading busy={busy} onSubmit={async value=>{
        window.sent.push(value);setBusy(true);
        await new Promise(resolve=>{window.finish=resolve});setBusy(false);
      }}/>;
    }
    createRoot(document.getElementById('root')).render(<Fixture/>);
  `,loader:'tsx',resolveDir:process.cwd()},
  bundle:true,write:false,format:'iife',platform:'browser',jsx:'automatic',
  alias:{'@':path.resolve('src')},define:{'process.env.NODE_ENV':'"production"'},
});
const report={scope:'Actual Chat input in an offline Playwright fixture; minimal sizing CSS, not full app visual sign-off',providerCalls:0,viewports:[]};
const browser=await chromium.launch({channel:'chrome',headless:true});
try {
  for(const width of [360,390,1440]) {
    const context=await browser.newContext({viewport:{width,height:900}});
    await context.route('**/*',route=>route.abort());
    const page=await context.newPage();
    const row={width,status:'NOT_RUN'};
    try {
      await page.setContent(`<html><head><style>
        *{box-sizing:border-box}body{margin:0;padding:16px;font-family:sans-serif}
        textarea{display:block;width:100%;font:14px/1.375 sans-serif;padding:16px 56px 16px 16px;border:1px solid #ccc}
      </style></head><body><div id="root"></div></body></html>`);
      await page.addScriptTag({content:bundle.outputFiles[0].text});
      const input=page.getByRole('textbox',{name:'Ask Penny'});
      await expect(input).toBeVisible();
      const small=(await input.boundingBox()).height;
      await input.fill(Array(12).fill('Synthetic resize line').join('\n'));
      const large=(await input.boundingBox()).height;
      expect(large).toBeGreaterThan(small);expect(large).toBeLessThanOrEqual(160);
      expect(await input.evaluate(el=>el.style.overflowY)).toBe('auto');
      await input.fill('Short');
      const shrunk=(await input.boundingBox()).height;
      expect(shrunk).toBeLessThan(large);
      await input.press('Shift+Enter');await expect(input).toHaveValue('Short\n');
      await input.evaluate(el=>el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',isComposing:true,bubbles:true})));
      expect(await page.evaluate(()=>window.sent.length)).toBe(0);
      await input.fill('  Synthetic question  ');
      await input.evaluate(el=>{
        el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
        el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
      });
      await expect(input).toBeDisabled();
      await expect(page.getByRole('button',{name:'Send message to Penny'})).toBeDisabled();
      expect(await page.evaluate(()=>window.sent)).toEqual(['Synthetic question']);
      await page.evaluate(()=>window.finish());
      await expect(input).toBeEnabled();await expect(input).toHaveValue('');
      expect((await input.boundingBox()).height).toBe(small);
      row.status='PASS';row.heights={empty:small,expanded:large,shrunk};
      row.checks=['grow','160px cap','scroll overflow','shrink','Shift+Enter newline','IME Enter ignored','duplicate-submit guard','busy disabled','clear after completion'];
    } catch(error) {row.status='FAIL';row.error=error.message.split('\n')[0]}
    report.viewports.push(row);await context.close();
    console.log(JSON.stringify(row));
  }
} finally {await browser.close()}
fs.writeFileSync('analysis/offline-chat-results.json',JSON.stringify(report,null,2));
if(report.viewports.some(row=>row.status!=='PASS'))process.exitCode=1;
