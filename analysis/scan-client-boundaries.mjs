import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const forbidden = [
  'centsibility:admin-bypass-parent', 'centsibility:admin-bypass-kid',
  'demo-bypass-access-token', 'demo-bypass-refresh-token',
  'DEEPSEEK_API_KEY', 'STAGING_DEEPSEEK_API_KEY', 'ANTHROPIC_API_KEY',
  'AI_MODEL', 'api.deepseek.com', 'api.anthropic.com',
  'PENNY_CHILD_SAFETY_SYSTEM_PROMPT', 'You are Penny, the money buddy',
  'Grounding: use only numbers and names from',
];
function files(dir) { return fs.readdirSync(dir,{withFileTypes:true}).flatMap(item => item.isDirectory() ? files(path.join(dir,item.name)) : [path.join(dir,item.name)]); }
const output = files('dist');
const hits = Object.fromEntries(forbidden.map(term => [term,output.filter(file => fs.readFileSync(file).includes(Buffer.from(term)))]));
const report = { label:'CONFIRMED',scope:'Local vite build output only; no deployed bundle checked',files_scanned:output.length,hits };
fs.writeFileSync('analysis/client-boundary-scan.json',JSON.stringify(report,null,2));
assert.equal(Object.values(hits).flat().length,0,'Server secrets, prompts or bypass strings found in client output');
console.log(`PASS: ${output.length} build files; no forbidden bypass/provider strings`);
