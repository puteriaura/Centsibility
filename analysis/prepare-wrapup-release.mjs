// Local packaging only. Never invokes a CLI, connects to a database or deploys.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=path.resolve(import.meta.dirname,'..');
const selected=['20261008010000','20261008020000','20261008030000'];
const source=path.join(root,'supabase/migrations');
const migrations=fs.readdirSync(source).filter(name=>name.endsWith('.sql') && (name.slice(0,14)<='20261005120000' || selected.includes(name.slice(0,14))));
assert.ok(!migrations.some(name=>name.startsWith('20261006100000')));
assert.deepEqual(migrations.filter(name=>name.slice(0,14)>'20261005120000').map(name=>name.slice(0,14)).sort(),selected);
assert.match(fs.readFileSync(path.join(root,'.gitignore'),'utf8'),/analysis\/private\//);
if(process.argv.includes('--check')) {
  console.log('PASS release selection: committed baseline plus PIN, quarter compatibility and catalogue; Fund engine migration excluded. No remote operation.');
} else {
  const directory=path.join(root,'analysis/private');fs.mkdirSync(directory,{recursive:true});
  const output=fs.mkdtempSync(path.join(directory,'wrapup-release-'));
  fs.mkdirSync(path.join(output,'supabase/migrations'),{recursive:true});
  for(const name of migrations)fs.copyFileSync(path.join(source,name),path.join(output,'supabase/migrations',name));
  fs.copyFileSync(path.join(root,'supabase/config.toml'),path.join(output,'supabase/config.toml'));
  fs.cpSync(path.join(root,'supabase/functions'),path.join(output,'supabase/functions'),{recursive:true,filter:file=>!path.basename(file).startsWith('.env') && !file.includes(`${path.sep}.temp${path.sep}`)});
  fs.writeFileSync(path.join(output,'RELEASE.json'),JSON.stringify({selected,excluded:['20261006100000'],scope:'Prepared only; release approval and backend runtime checks outstanding'},null,2));
  console.log(output);
}
