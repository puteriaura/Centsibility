"""Restore a private archive into a new loopback-only native Postgres cluster.
Never connects to production. Refuses an existing cluster; no reset/delete path.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import secrets
import socket
import subprocess
import sys
from datetime import datetime, timezone
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
PRIVATE = ROOT / 'analysis/private'
BACKUP = PRIVATE / 'production-backup-20261008'
BIN = PRIVATE / 'postgresql-tools/pgsql/bin'
CLUSTER = PRIVATE / 'postgresql-rehearsal'
PORT = 55439
DATABASE = 'centsibility_rehearsal_wrapup'


def main():
    global BACKUP, BIN, CLUSTER, PORT
    parser = argparse.ArgumentParser()
    parser.add_argument('--backup-directory', type=Path, default=BACKUP)
    parser.add_argument('--cluster-directory', type=Path, default=CLUSTER)
    parser.add_argument('--tools-directory', type=Path, default=BIN)
    parser.add_argument('--port', type=int, default=PORT)
    parser.add_argument('--expected-baseline', default='20261005120000')
    parser.add_argument('--retry-restore', action='store_true')
    args = parser.parse_args()
    BACKUP, BIN, CLUSTER, PORT = args.backup_directory.resolve(), args.tools_directory.resolve(), args.cluster_directory.resolve(), args.port
    assert BACKUP.is_relative_to(PRIVATE.resolve()) and CLUSTER.is_relative_to(PRIVATE.resolve()), 'Restore artifacts must stay private'
    assert 1024 <= PORT <= 65535, 'Invalid local port'
    manifest = json.loads((BACKUP / 'manifest.json').read_text())
    archive = BACKUP / 'production.dump'
    with archive.open('rb') as stream:
        assert hashlib.file_digest(stream, 'sha256').hexdigest() == manifest['sha256'], 'Backup hash mismatch'
    retry = args.retry_restore
    database = DATABASE + ('_' + datetime.now(timezone.utc).strftime('%H%M%S') if retry else '')
    if retry:
        previous = dict(line.split('=',1) for line in (CLUSTER/'connection.private.env').read_text().splitlines())
        parsed = urlparse(previous['LOCAL_REHEARSAL_DATABASE_URL'])
        assert parsed.hostname == '127.0.0.1' and parsed.port == PORT and parsed.username == 'postgres'
        password = parsed.password
    else:
        assert not CLUSTER.exists(), 'Existing cluster: refusing to reset or overwrite'
        with socket.socket() as probe:
            probe.bind(('127.0.0.1', PORT))
        CLUSTER.mkdir()
        password = secrets.token_urlsafe(36)
    password_file = CLUSTER / 'password.private.txt'
    password_file.write_text(password)
    env = {**os.environ, 'PGHOST':'127.0.0.1', 'PGPORT':str(PORT), 'PGUSER':'postgres',
           'PGPASSWORD':password, 'PGDATABASE':database, 'PGSSLMODE':'disable', 'PGCONNECT_TIMEOUT':'10'}
    url = f'postgresql://postgres:{password}@127.0.0.1:{PORT}/{database}'
    (CLUSTER / 'connection.private.env').write_text('LOCAL_REHEARSAL_DATABASE_URL=' + url + '\nLOCAL_REHEARSAL_DISPOSABLE=YES\nLOCAL_POSTGRES_TEST_URL=' + url + '\n')

    def run(exe, args, name, stdin=None):
        with (CLUSTER / (name + '.private.log')).open('w') as log:
            result = subprocess.run([str(BIN / exe), *args], env=env, input=stdin, text=True,
                                    stdout=log, stderr=log, creationflags=subprocess.CREATE_NO_WINDOW)
        if result.returncode:
            raise RuntimeError(name + ' failed; private diagnostics retained')

    if not retry:
        run('initdb.exe', ['-D',str(CLUSTER/'data'),'-U','postgres','--auth=scram-sha-256',
                          '--pwfile='+str(password_file),'--encoding=UTF8','--locale=C'], 'initdb')
        run('pg_ctl.exe', ['-D',str(CLUSTER/'data'),'-l',str(CLUSTER/'server.private.log'),
                          '-o',f'-h 127.0.0.1 -p {PORT}', '-w','start'], 'start')
    run('createdb.exe', [database], 'createdb')
    if not retry:
        run('psql.exe', ['-X','-v','ON_ERROR_STOP=1'], 'roles', stdin='\n'.join(
            f'create role {role} nologin;' for role in ['anon','authenticated','service_role','supabase_auth_admin','supabase_storage_admin','authenticator','supabase_admin','dashboard_user']))
    # These standard extensions are dependencies of managed auth/storage schemas;
    # a schema-filtered dump does not include CREATE EXTENSION statements.
    run('psql.exe', ['-X','-v','ON_ERROR_STOP=1'], 'extensions', stdin='create schema extensions; create extension pgcrypto with schema extensions; create extension "uuid-ossp" with schema extensions;')
    # extensions schema exists only to install the standard dependency extensions.
    # Keep every table/data item; omit duplicate CREATE SCHEMA for extensions and
    # the public schema already supplied by initdb.
    toc = '\n'.join(line for line in (BACKUP/'archive-list.private.txt').read_text().splitlines() if not any(' SCHEMA - '+schema+' ' in line for schema in ['extensions','public']))
    restore_list = CLUSTER/'restore-list.private.txt'
    restore_list.write_text(toc)
    run('pg_restore.exe', ['--exit-on-error','--no-owner','--no-privileges','--use-list='+str(restore_list),'--dbname='+database,str(archive)], 'restore')
    run('psql.exe', ['-X','-A','-t','-v','ON_ERROR_STOP=1','-c', "select json_build_object('engine',version(),'kids',(select count(*) from public.kids),'parents',(select count(*) from auth.users),'funds',(select count(*) from public.investments where mode='fund' and status='active'),'market_positions',(select count(*) from public.investments where mode='market' and status='active'),'catalogue',(select count(*) from public.market_symbols),'last_migration',(select max(version) from supabase_migrations.schema_migrations));"], 'counts')
    counts = json.loads((CLUSTER/'counts.private.log').read_text().strip())
    assert counts['last_migration'] == args.expected_baseline, 'Unexpected restored baseline'
    manifest['restore_tested'] = True
    manifest['restore_scope'] = 'Native PostgreSQL 17 on loopback; owners/ACLs omitted for portable local role setup, data/schema restored; no Supabase API services'
    manifest['restored_counts'] = counts
    (BACKUP/'manifest.json').write_text(json.dumps(manifest,indent=2))
    print(json.dumps({'label':'CONFIRMED','restore':'PASS','scope':manifest['restore_scope'],**counts}))


if __name__ == '__main__':
    try:
        main()
    except Exception as exc:
        print(type(exc).__name__ + ': ' + str(exc))
        raise SystemExit(1)
