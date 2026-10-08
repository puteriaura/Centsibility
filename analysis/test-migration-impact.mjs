import fs from 'node:fs';
import assert from 'node:assert/strict';
const migrations=fs.readdirSync('supabase/migrations');
const read=version=>fs.readFileSync('supabase/migrations/'+migrations.find(n=>n.startsWith(version+'_')),'utf8');
const old=read('20261005110000'),fund=read('20261006100000'),pin=read('20261008010000'),quarter=read('20261008020000'),market=read('20261008030000');
assert.match(old,/when 'high' then v_lo := -0\.020; v_hi := 0\.050/);
assert.match(fund,/when 'high' then -0\.02000/);assert.match(fund,/when 'high' then 0\.05000/);
for(const sql of [old,fund]) {assert.match(sql,/when 'week' then interval '7 days'/);assert.match(sql,/md5\(inv\.seed \|\| ':' \|\| k::text\)/);assert.match(sql,/v_val := greatest\(inv\.principal, v_val\)/);}
assert.match(fund,/protected = true\s*where mode = 'fund'/);
assert.match(quarter,/when 'quarter' then interval '90 days'/);
assert.doesNotMatch(fund.slice(fund.indexOf('-- 4.'),fund.indexOf('-- 5.')),/when 'quarter'/);
assert.doesNotMatch(pin.slice(0,pin.indexOf('as $$')),/update public\./i);
assert.match(market,/on conflict \(symbol\) do update/);assert.equal([...market.matchAll(/\('[A-Z]+',/g)].length,15);
if(fs.existsSync('analysis/handoff/remote-migration-list.txt')) {
const remote=JSON.parse(fs.readFileSync('analysis/handoff/remote-migration-list.txt','utf8').replace(/^\uFEFF/,''));
assert.equal(remote.migrations.filter(r=>r.remote).at(-1).remote,'20261005120000');
assert.deepEqual(remote.migrations.filter(r=>!r.remote).map(r=>r.local),['20261006100000','20261008010000','20261008020000','20261008030000']);
}
const text=fs.readFileSync('analysis/MIGRATION-IMPACT.md','utf8');assert.match(text,/no exact current or terminal RM amount/);assert.match(text,/not a database column/);
console.log('PASS migration source and handoff impact checks; no database connected');
