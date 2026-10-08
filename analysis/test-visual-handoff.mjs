import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
const cardTime=Date.parse(execFileSync('git',['show','-s','--format=%cI','ee6d241'],{encoding:'utf8'}).trim());
let inspected=0;
for(const name of ['visual-verification-report.json','visual-verification-v2.json']) {
 const file='analysis/handoff/'+name;
 if(!fs.existsSync(file))continue;
 const report=JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
 assert.ok(Date.parse(report.timestamp)<cardTime,'New handoff exists: review it instead of relying on the older-image finding');
 inspected++;
}
const text=fs.readFileSync('analysis/VISUAL-FOLLOWUP.md','utf8');
assert.match(text,/BLOCKED/);assert.match(text,/does not establish a populated catalogue/);assert.match(text,/do not measure slide index or hold pause/);
console.log(inspected ? 'CONFIRMED: both available report dates predate the card redesign; current screenshot verification BLOCKED.' : 'BLOCKED: Worker B handoff files are absent; no runtime visual claims.');
