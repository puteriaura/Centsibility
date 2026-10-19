// Local packaging only. History must come from the approved project's CLI listing.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const selected = Array.from({ length: 6 }, (_, i) => `202610190${i}0000`);
const historyFile = process.argv[2];
assert.ok(historyFile, 'Supply the production migration-list JSON file');
const history = JSON.parse(fs.readFileSync(historyFile, 'utf8').replace(/^\uFEFF/, ''));
const applied = history.migrations.filter(row => row.remote).map(row => row.remote).sort();
assert.equal(applied.at(-1), '20261008030000', 'Unexpected production baseline');
assert.ok(!applied.includes('20261006100000'));
assert.ok(!applied.includes('20261009010000'));
assert.ok(selected.every(version => !applied.includes(version)));
assert.ok(history.migrations.every(row => !row.remote || row.remote === row.local), 'Unknown remote migration');
const source = path.join(root, 'supabase/migrations');
const versions = [...applied, ...selected];
const migrations = fs.readdirSync(source).filter(name => name.endsWith('.sql') && versions.includes(name.slice(0, 14)));
assert.deepEqual(migrations.map(name => name.slice(0, 14)).sort(), versions.sort());
if (process.argv.includes('--check')) {
  console.log(`PASS: ${applied.length} applied migrations plus exactly six audit migrations; Fund and pending catalogue migrations excluded.`);
  process.exit(0);
}
const output = fs.mkdtempSync(path.join(root, 'analysis/private/audit-release-'));
const backend = path.join(output, 'backend');
fs.mkdirSync(path.join(backend, 'supabase/migrations'), { recursive: true });
for (const file of migrations) fs.copyFileSync(path.join(source, file), path.join(backend, 'supabase/migrations', file));
fs.copyFileSync(path.join(root, 'supabase/config.toml'), path.join(backend, 'supabase/config.toml'));
fs.cpSync(path.join(root, 'supabase/functions'), path.join(backend, 'supabase/functions'), {
  recursive: true, filter: file => !path.basename(file).startsWith('.env') && !file.split(path.sep).includes('.temp'),
});
const frontend = path.join(output, 'frontend');
const files = execFileSync('git', ['ls-files', '-z'], { cwd: root }).toString().split('\0').filter(Boolean);
const rootFiles = ['index.html', 'package.json', 'package-lock.json', 'tsconfig.json', 'vite.config.ts', 'vercel.json', 'components.json'];
const shared = ['market-screening.ts', 'market-calendar.ts', 'market-types.ts', 'penny-intents.ts'];
for (const file of files.filter(file => file.startsWith('src/') || file.startsWith('public/') || rootFiles.includes(file) || shared.some(name => file === `supabase/functions/_shared/${name}`))) {
  const destination = path.join(frontend, file);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(path.join(root, file), destination);
}
// The exact upload is built in a separate folder, so generated output is never uploaded.
fs.writeFileSync(path.join(output, 'RELEASE.json'), JSON.stringify({ source: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root }).toString().trim(), applied, selected, excluded: ['20261006100000', '20261009010000'], backend, frontend }, null, 2));
console.log(output);
