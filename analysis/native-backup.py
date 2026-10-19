"""Create a native pg_dump archive using a privately saved Supabase CLI dry run.

No production writes. Connection values never enter command arguments or output.
The archive includes app/auth/storage metadata, not Storage object file contents.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shlex
import subprocess
from datetime import datetime, timezone

ROOT = Path(__file__).resolve().parent.parent
PRIVATE = ROOT / 'analysis/private'
REF = 'uoghvqciodboxhfopuip'


def connection(plan):
    values = {}
    for line in plan.splitlines():
        if line.startswith('export PG'):
            words = shlex.split(line)
            if len(words) != 2 or words[0] != 'export' or '=' not in words[1]:
                raise ValueError('Unexpected private connection plan format')
            key, value = words[1].split('=', 1)
            if key in {'PGHOST', 'PGPORT', 'PGUSER', 'PGPASSWORD', 'PGDATABASE'}:
                values[key] = value
    if set(values) != {'PGHOST', 'PGPORT', 'PGUSER', 'PGPASSWORD', 'PGDATABASE'}:
        raise ValueError('Missing private connection settings')
    direct = values['PGHOST'] == f'db.{REF}.supabase.co'
    pooled = values['PGHOST'].endswith('.pooler.supabase.com') and values['PGUSER'].endswith('.' + REF)
    if not (direct or pooled) or values['PGPORT'] not in {'5432', '6543'}:
        raise ValueError('Connection target does not match the approved project')
    # A transaction pooler cannot supply a reliable long-lived backup session.
    if values['PGPORT'] == '6543':
        raise ValueError('Use a direct or session-mode connection for backup')
    return values


def self_test():
    sample = "\n".join(f'export {k}={shlex.quote(v)}' for k, v in {
        'PGHOST': f'db.{REF}.supabase.co', 'PGPORT': '5432', 'PGUSER': 'postgres',
        'PGPASSWORD': "synthetic '$() secret", 'PGDATABASE': 'postgres',
    }.items())
    assert connection(sample)['PGPASSWORD'] == "synthetic '$() secret"
    for bad in [sample.replace(REF, 'wrong-project'), sample.replace('5432', '6543'), 'export PGHOST=localhost']:
        try:
            connection(bad)
        except ValueError:
            pass
        else:
            raise AssertionError('Unsafe connection accepted')
    print('PASS native backup target, pooler and non-executing credential parser checks')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--self-test', action='store_true')
    parser.add_argument('--directory')
    parser.add_argument('--tools-directory', type=Path, default=PRIVATE / 'postgresql-tools/pgsql/bin')
    args = parser.parse_args()
    if args.self_test:
        self_test()
        return
    directory = (ROOT / args.directory).resolve()
    if not directory.is_relative_to(PRIVATE.resolve()):
        raise ValueError('Backup must stay in the ignored private folder')
    if (ROOT / 'supabase/.temp/project-ref').read_text().strip() != REF:
        raise ValueError('Linked project mismatch')
    archive = directory / 'production.dump'
    if archive.exists():
        raise ValueError('Refusing to overwrite an existing backup archive')
    env = {**os.environ, **connection((directory / 'dump-command.private.txt').read_text(encoding='utf-8-sig')), 'PGSSLMODE': 'require', 'PGCONNECT_TIMEOUT': '20'}
    binaries = args.tools_directory.resolve()
    # One pg_dump process gives schema and table data a consistent MVCC snapshot.
    command = [str(binaries / 'pg_dump.exe'), '--format=custom', '--no-password', '--role=postgres',
               '--lock-wait-timeout=10s', '--file=' + str(archive)]
    for schema in ['public', 'auth', 'storage', 'supabase_migrations', 'extensions']:
        command.append('--schema=' + schema)
    with (directory / 'pg-dump.private.log').open('w') as log:
        result = subprocess.run(command, env=env, stdout=log, stderr=log)
    if result.returncode:
        raise RuntimeError('pg_dump failed; private diagnostics retained. No backup verified.')
    with (directory / 'archive-list.private.txt').open('w') as inventory, (directory / 'pg-restore.private.log').open('w') as log:
        result = subprocess.run([str(binaries / 'pg_restore.exe'), '--list', str(archive)], stdout=inventory, stderr=log)
    if result.returncode:
        raise RuntimeError('Archive inventory failed; private diagnostics retained')
    inventory = (directory / 'archive-list.private.txt').read_text()
    required = ['public kids', 'public transactions', 'public investments', 'public goals',
                'public loans', 'public approvals', 'public commander_pins', 'public market_symbols', 'auth users']
    if not all(any('TABLE DATA ' + name + ' ' in line for line in inventory.splitlines()) for name in required):
        raise RuntimeError('Archive is missing a required table-data entry')
    manifest = {'project_ref': REF, 'finished_at': datetime.now(timezone.utc).isoformat(),
                'archive': archive.name, 'bytes': archive.stat().st_size,
                'sha256': hashlib.file_digest(archive.open('rb'), 'sha256').hexdigest(),
                'schemas': ['public', 'auth', 'storage', 'supabase_migrations', 'extensions'],
                'required_table_entries_checked': len(required), 'restore_tested': False,
                'exclusions': ['Storage object file contents', 'Edge Function deployments and secrets', 'cluster roles', 'other managed schemas']}
    (directory / 'manifest.json').write_text(json.dumps(manifest, indent=2))
    print(f'CONFIRMED: consistent pg_dump archive created ({manifest["bytes"]} bytes); {len(required)} critical table entries checked. Restore verification remains pending.')


if __name__ == '__main__':
    try:
        main()
    except Exception as exc:
        # All diagnostics above use fixed messages; never print subprocess output.
        print(type(exc).__name__ + ': ' + str(exc))
        raise SystemExit(1)
