import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const read=path=>execFileSync('git',['show','40f8c94:'+path],{encoding:'utf8'});
const kid=read('supabase/functions/kid-finance/index.ts'),parent=read('supabase/functions/parent-finance/index.ts'),market=read('supabase/functions/_shared/market.ts'),config=read('supabase/config.toml');
assert.match(kid,/case "market-symbols"/);assert.match(parent,/kid-investments/);assert.match(market,/getCuratedSymbols/);assert.doesNotMatch(market,/verified\s*:/);
assert.match(config,/\[functions.kid-finance\][\s\S]*?verify_jwt = false/);assert.match(config,/\[functions.parent-finance\][\s\S]*?verify_jwt = true/);
assert.match(read('supabase/functions/_shared/deepseek.ts'),/https:\/\/api.deepseek.com\/anthropic/);
const predecessor=execFileSync('git',['show','ccec1ab:supabase/functions/kid-finance/index.ts'],{encoding:'utf8'});assert.doesNotMatch(predecessor,/case "market-symbols"/);
const commitTime=Date.parse(execFileSync('git',['show','-s','--format=%cI','40f8c94'],{encoding:'utf8'}).trim());
assert.equal(new Date(commitTime).toISOString(),'2026-10-06T08:59:44.000Z');
if(fs.existsSync('analysis/handoff/remote-functions-list.txt')) {
 const handoff=JSON.parse(fs.readFileSync('analysis/handoff/remote-functions-list.txt','utf8').replace(/^\uFEFF/,''));
 for(const [name,version] of [['kid-finance',11],['parent-finance',7]]) {
  const row=handoff.functions.find(r=>r.slug===name);assert.equal(row.version,version);assert.ok(row.updated_at<commitTime);assert.ok(commitTime-row.updated_at<120000);
 }
}
const doc=fs.readFileSync('analysis/DEPLOY-RUNBOOK.md','utf8');assert.match(doc,/SUSPECTED rollback source/);assert.match(doc,/do not claim equality/);
console.log('CONFIRMED: candidate source tree and deployment-window evidence checked. Exact deployed bundle match remains SUSPECTED; redeployment not run.');
