"""Type-check server sources with local npm aliases; does not execute or deploy Deno."""
import json
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ANALYSIS = (ROOT / 'analysis').resolve()
output = Path(tempfile.mkdtemp(prefix='server-typecheck-', dir=ANALYSIS)).resolve()
assert output.parent == ANALYSIS
try:
    for source in (ROOT / 'supabase/functions').rglob('*.ts'):
        if source.name.endswith('_test.ts'):
            continue
        destination = output / source.relative_to(ROOT / 'supabase/functions')
        destination.parent.mkdir(parents=True, exist_ok=True)
        code = source.read_text(encoding='utf-8').replace('npm:@anthropic-ai/sdk@0.129.0', '@anthropic-ai/sdk').replace('npm:bcryptjs', 'bcryptjs').replace('https://esm.sh/@supabase/supabase-js@2', '@supabase/supabase-js').replace('npm:@supabase/supabase-js@2', '@supabase/supabase-js')
        destination.write_text(code, encoding='utf-8')
    (output / 'runtime.d.ts').write_text('declare const Deno: { env: { get(name: string): string | undefined } };\ndeclare module "https://deno.land/std@0.168.0/http/server.ts" { export function serve(handler: (request: Request) => Response | Promise<Response>): void; }\ndeclare module "https://deno.land/std@0.208.0/encoding/hex.ts" { export function encodeHex(data: Uint8Array): string; }\n', encoding='utf-8')
    (output / 'tsconfig.json').write_text(json.dumps({'compilerOptions': {'target': 'ES2022', 'module': 'ESNext', 'moduleResolution': 'Bundler', 'allowImportingTsExtensions': True, 'strict': True, 'skipLibCheck': True, 'noEmit': True, 'lib': ['ES2022', 'DOM']}, 'include': ['**/*.ts']}), encoding='utf-8')
    subprocess.run(['node', str(ROOT / 'node_modules/typescript/bin/tsc'), '-p', str(output / 'tsconfig.json')], check=True, cwd=ROOT)
    print('PASS server source types (local npm aliases and Deno declarations)')
finally:
    assert output.resolve().parent == ANALYSIS
    shutil.rmtree(output)
