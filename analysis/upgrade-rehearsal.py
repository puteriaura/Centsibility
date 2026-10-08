"""Local-only real Postgres upgrade rehearsal. No production/staging connections."""
import argparse, csv, datetime, hashlib, json, os, re, subprocess, sys, time, uuid
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
PRIVATE = ROOT / 'analysis/private'
PENDING = ('20261006100000','20261008010000','20261008020000','20261008030000')
BASE = '20261005120000'

def target(env=None):
    env = os.environ if env is None else env
    message = 'Explicit disposable localhost/127.0.0.1 rehearsal database required; no remote fallback.'
    try:
        u = urlparse(env.get('LOCAL_REHEARSAL_DATABASE_URL',''))
        valid = (u.scheme in ('postgres','postgresql') and u.hostname in ('localhost','127.0.0.1')
                 and u.port not in (6432,6543) and not u.query and not u.fragment
                 and re.fullmatch(r'/centsibility_rehearsal_[a-z0-9_]+',u.path)
                 and env.get('LOCAL_REHEARSAL_DISPOSABLE') == 'YES')
    except (ValueError,TypeError):
        valid = False
    if not valid:
        raise ValueError(message)
    return env['LOCAL_REHEARSAL_DATABASE_URL']

def private_file(value):
    path = Path(value).resolve()
    if not path.is_relative_to(PRIVATE.resolve()):
        raise ValueError('Private inputs and outputs must stay in ignored analysis/private/.')
    return path

def history(conn):
    return [r[0] for r in conn.execute('select version from supabase_migrations.schema_migrations order by version')]

def snapshot(conn, position_id, at, upgraded):
    # No settle, close, open, PIN-result or other money-changing RPC is called.
    conn.execute('set transaction read only')
    versions = history(conn)
    expected = [p.name.split('_')[0] for p in sorted((ROOT/'supabase/migrations').glob('*.sql')) if p.name.split('_')[0] <= BASE or (upgraded and p.name.split('_')[0] in PENDING)]
    assert versions == expected, 'Migration history differs from the committed rehearsal state'
    columns = ',min_rate,max_rate,protected' if upgraded else ''
    positions = conn.execute("select id,principal,tier,frequency,lock_ticks,status,payout,close_reason,created_at,closed_at"+columns+" from public.investments where mode='fund' order by id").fetchall()
    legacy = []
    for row in positions:
        pid, principal, tier, frequency, ticks, status, payout, reason, created, closed = row[:10]
        seconds = {'minute':60,'day':86400,'week':604800,'quarter':7776000 if upgraded else 86400}.get(frequency,86400)
        ends = created + datetime.timedelta(seconds=seconds*ticks)
        path = conn.execute('select tick,tick_at,rate,value from public.investment_fund_path(%s,%s) order by tick',(pid,at)).fetchall()
        terminal = conn.execute('select value from public.investment_fund_path(%s,%s) where tick=%s',(pid,ends,ticks)).fetchone()
        legacy.append(dict(id=str(pid),principal=str(principal),tier=tier,frequency=frequency,ticks=ticks,status=status,payout=None if payout is None else str(payout),close_reason=reason,created_at=created.isoformat(),closed_at=None if closed is None else closed.isoformat(),ends_at=ends.isoformat(),path=[[str(v) for v in r] for r in path],value=str(path[-1][3] if path else principal),terminal=None if terminal is None else str(terminal[0])))
    live = [p for p in legacy if p['id']==str(position_id)]
    assert len(live)==1, 'Selected live position not found in the private snapshot'
    assert live[0]['principal']=='10.00' and live[0]['tier']=='high' and live[0]['frequency']=='week', 'Selected position is not the reported RM10 High/Weekly row'
    kids = conn.execute('select id,failed_login_attempts,locked_until from public.kids order by id').fetchall()
    parents = conn.execute('select parent_id,failed_attempts,locked_until from public.commander_pins order by parent_id').fetchall()
    money = {}
    for table in ('kids','transactions','goals','loans','approvals','rewards','scheduled_hibahs'):
        money[table] = conn.execute(f"select count(*),md5(coalesce(string_agg(rowdata,'|' order by rowdata),'')) from (select to_jsonb(t)::text as rowdata from public.{table} t) s").fetchone()
    money['investments_core'] = conn.execute("select count(*),md5(coalesce(string_agg(rowdata,'|' order by rowdata),'')) from (select (to_jsonb(t)-'min_rate'-'max_rate'-'protected')::text as rowdata from public.investments t) s").fetchone()
    stored_terms = [dict(id=str(r[0]),min_rate=str(r[10]),max_rate=str(r[11]),protected=r[12]) for r in positions] if upgraded else []
    symbols = [dict(symbol=r[0],name=r[1],kind=r[2],active=r[3]) for r in conn.execute('select symbol,name,kind,active from public.market_symbols order by symbol')]
    return dict(label='CONFIRMED',scope='Read-only real local Postgres snapshot; no production execution',as_of=at.isoformat(),versions=versions,live=live[0],legacy=legacy,pin_kids=kids,pin_parents=parents,money=money,symbols=symbols,stored_terms=stored_terms)

def save(path, data):
    PRIVATE.mkdir(parents=True,exist_ok=True)
    path.write_text(json.dumps(data,default=str,indent=2),encoding='utf-8')

def restore_sql(url, path):
    text = path.read_text(encoding='utf-8-sig')
    # This is a trusted data-only backup, not arbitrary executable SQL or schema restore.
    if re.search(r'^\s*\\(?!\.(?:\r?$))',text,re.M) or re.search(r'\b(dblink|postgres_fdw|create\s+extension|create\s+function|create\s+trigger|alter\s+|drop\s+|truncate\s+|program\s+|connect\s+)\b',text,re.I):
        raise ValueError('Dump contains unsupported DDL, connection or executable directives. Use reviewed data-only SQL or CSV.')
    from psycopg.conninfo import conninfo_to_dict
    settings = conninfo_to_dict(url)
    # No URL or password is passed on the process command line or printed.
    environment = {k:v for k,v in os.environ.items() if not k.upper().startswith('PG')}
    for key,name in [('host','PGHOST'),('port','PGPORT'),('dbname','PGDATABASE'),('user','PGUSER'),('password','PGPASSWORD')]:
        if key in settings: environment[name]=settings[key]
    environment['PGOPTIONS']='-c session_replication_role=replica -c statement_timeout=120000 -c lock_timeout=5000'
    result = subprocess.run(['psql','--no-psqlrc','--set','ON_ERROR_STOP=1','--single-transaction','--file',str(path)],env=environment,capture_output=True)
    if result.returncode:
        save(PRIVATE/'restore-error.json',dict(label='BLOCKED',stderr=result.stderr.decode(errors='replace')))
        raise ValueError('Restore failed; private diagnostic saved. No raw row contents printed.')

def restore_csv(conn, folder):
    # Explicit trusted tables only; no dynamic SQL identifiers from file names.
    allowed = ['auth.users','public.profiles','public.kids','public.goals','public.loans','public.approvals','public.rewards','public.scheduled_hibahs','public.investments','public.transactions','public.commander_pins','public.market_symbols']
    conn.execute('set local session_replication_role=replica')
    from psycopg import sql
    if any(not (folder/(table+'.csv')).exists() for table in allowed):
        raise ValueError('Every baseline CSV, including header-only empty tables and auth.users, is required')
    for table in allowed:
        file = folder/(table+'.csv')
        if not file.exists(): continue
        schema,name = table.split('.')
        actual = {r[0] for r in conn.execute('select column_name from information_schema.columns where table_schema=%s and table_name=%s',(schema,name))}
        with file.open(encoding='utf-8-sig',newline='') as stream:
            reader=csv.reader(stream); columns=next(reader)
            if not columns or len(set(columns))!=len(columns) or not set(columns)<=actual: raise ValueError('CSV columns do not match local pre-pending schema')
            statement=sql.SQL('insert into {}.{} ({}) values ({})').format(sql.Identifier(schema),sql.Identifier(name),sql.SQL(',').join(map(sql.Identifier,columns)),sql.SQL(',').join(sql.Placeholder()*len(columns)))
            for row in reader:
                if len(row)!=len(columns): raise ValueError('CSV row width mismatch')
                conn.execute(statement,[None if value=='' else value for value in row])
    # Parent identities are required for valid restored kid foreign keys.
    assert conn.execute('select count(*) from kids k left join auth.users a on a.id=k.parent_id where a.id is null').fetchone()[0]==0, 'Missing auth parent identity mapping'

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command',choices=['init','restore','before','upgrade','check'])
    parser.add_argument('--dump'); parser.add_argument('--csv-directory')
    args=parser.parse_args()
    for path in (ROOT/'supabase/migrations').glob('*.sql'):
        committed=subprocess.run(['git','show','HEAD:supabase/migrations/'+path.name],cwd=ROOT,capture_output=True,check=True).stdout.decode('utf-8')
        if committed.replace('\r\n','\n')!=path.read_text(encoding='utf-8'):
            raise ValueError('Migration differs from committed source; refusing rehearsal')
    url=target() # Validate before importing a DB driver or opening any connection.
    import psycopg
    with psycopg.connect(url) as conn:
        assert conn.execute('select version()').fetchone()[0].startswith('PostgreSQL ')
        conn.commit()
        if args.command=='init':
            assert conn.execute("select to_regclass('public.kids')").fetchone()[0] is None, 'Rehearsal DB is not pristine; refusing initialization'
            assert conn.execute("select to_regclass('auth.users'),to_regclass('storage.objects')").fetchone()==('auth.users','storage.objects'), 'Fresh local Supabase auth/storage base required'
            conn.execute('create schema if not exists supabase_migrations')
            conn.execute('create table if not exists supabase_migrations.schema_migrations (version text primary key, statements text[], name text)')
            for path in sorted((ROOT/'supabase/migrations').glob('*.sql')):
                version=path.name.split('_')[0]
                if version>BASE: continue
                conn.execute(path.read_text(encoding='utf-8-sig'))
                conn.execute('insert into supabase_migrations.schema_migrations(version,name) values(%s,%s)',(version,path.stem))
            print('CONFIRMED: local pre-pending schema initialized from committed migrations only.'); return
        if args.command=='restore':
            assert history(conn)[-1]==BASE, 'Restore requires pre-pending state'
            assert conn.execute('select count(*) from public.kids').fetchone()[0]==0, 'Refusing restore over existing children'
            if bool(args.dump)==bool(args.csv_directory): raise ValueError('Choose one private data-only dump or CSV directory')
            assert conn.execute('select count(*) from auth.users').fetchone()[0]==0, 'Refusing restore over existing auth users'
            from psycopg import sql
            tables = [sql.Identifier('public', r[0]) for r in conn.execute("select tablename from pg_tables where schemaname='public'")]
            # Clear committed seed rows so data-only backups do not collide with them.
            # This operation is restricted to the explicitly disposable rehearsal DB.
            conn.execute(sql.SQL('truncate {} restart identity cascade').format(sql.SQL(',').join(tables)))
            conn.commit()
            if args.dump: restore_sql(url,private_file(args.dump))
            else: restore_csv(conn,private_file(args.csv_directory))
            assert conn.execute('select count(*) from kids k left join auth.users a on a.id=k.parent_id where a.id is null').fetchone()[0]==0, 'Restore lacks auth parent identities'
            print('CONFIRMED: private data restored locally; run before to inspect fixed-time values.'); return
        position_id=uuid.UUID(os.environ.get('LOCAL_REHEARSAL_POSITION_ID',''))
        at=datetime.datetime.fromisoformat(os.environ.get('LOCAL_REHEARSAL_AS_OF','').replace('Z','+00:00'))
        if at.tzinfo is None: raise ValueError('Fixed as-of timestamp must include a timezone')
        baseline=PRIVATE/'rehearsal-before.json'
        if args.command=='before':
            if baseline.exists(): raise ValueError('Before snapshot exists; retain it and choose a fresh rehearsal directory before starting again')
            save(baseline,snapshot(conn,position_id,at,False)); print('CONFIRMED: read-only before snapshot saved privately.'); return
        before=json.loads(baseline.read_text(encoding='utf-8'))
        assert before['as_of']==at.isoformat() and before['live']['id']==str(position_id), 'Baseline target/time mismatch'
        if args.command=='upgrade':
            assert history(conn)==before['versions'], 'Upgrade requires the exact pre-pending migration state'
            conn.commit()
            timings={}
            with conn.transaction():
                conn.execute("set local lock_timeout='5s'");conn.execute("set local statement_timeout='2min'")
                for version in PENDING:
                    path=next((ROOT/'supabase/migrations').glob(version+'_*.sql')); start=time.monotonic()
                    conn.execute(path.read_text(encoding='utf-8-sig'))
                    conn.execute('insert into supabase_migrations.schema_migrations(version,name) values(%s,%s)',(version,path.stem))
                    timings[version]=round(time.monotonic()-start,3)
            save(PRIVATE/'rehearsal-timings.json',timings)
        after=snapshot(conn,position_id,at,True)
        save(PRIVATE/'rehearsal-after.json',after)
        unchanged=[name for name in ('live','legacy','pin_kids','pin_parents','money') if json.loads(json.dumps(after[name],default=str))==before[name]]
        report=dict(label='CONFIRMED' if len(unchanged)==5 else 'SUSPECTED',unchanged=unchanged,catalogue_count=len(after['symbols']),nvda_present=any(r['symbol']=='NVDA' for r in after['symbols']),scope='SQL comparison only; verified response metadata checked by local catalogue helper separately')
        report['label']='CONFIRMED' if len(unchanged)==5 and report['catalogue_count']==27 and report['nvda_present'] else 'SUSPECTED'
        save(PRIVATE/'rehearsal-result.json',report)
        assert len(unchanged)==5, 'Legacy paths, maturity, money or PIN data changed; inspect private result and stop release'
        assert report['catalogue_count']==27 and report['nvda_present'], 'Unexpected catalogue'
        print('CONFIRMED: local read-only legacy/PIN/money comparison and 27-row NVDA catalogue checks pass. No production claims.')

if __name__=='__main__':
    try: main()
    except Exception as error:
        save(PRIVATE/'rehearsal-error.json',dict(label='BLOCKED',error_type=type(error).__name__,message=str(error)))
        # Avoid database URLs, passwords and row contents in terminal errors.
        print('BLOCKED: rehearsal stopped. Check local prerequisites, private inputs and diagnostics; no remote fallback.',file=sys.stderr)
        sys.exit(1)
