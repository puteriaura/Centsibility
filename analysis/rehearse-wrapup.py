"""Apply only the approved wrap-up subset to the private LOCAL restored database."""
import datetime
import hashlib
import json
import os
from pathlib import Path
import sys
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
PRIVATE = ROOT/'analysis/private'
sys.path.insert(0,str(PRIVATE/'python-tools'))
import psycopg
from psycopg import sql

SELECTED = ['20261008010000','20261008020000','20261008030000']


def main():
    config=dict(line.split('=',1) for line in (PRIVATE/'postgresql-rehearsal/connection.private.env').read_text().splitlines())
    url=config['LOCAL_REHEARSAL_DATABASE_URL']
    parsed=urlparse(url)
    assert parsed.hostname=='127.0.0.1' and parsed.port==55439 and parsed.path.startswith('/centsibility_rehearsal_wrapup') and not parsed.query
    at=datetime.datetime.fromisoformat(json.loads((PRIVATE/'production-backup-20261008/manifest.json').read_text())['finished_at'])
    result_file=PRIVATE/'postgresql-rehearsal/upgrade-result.private.json'
    assert not result_file.exists(), 'Refusing to overwrite a previous rehearsal result'
    with psycopg.connect(url) as conn:
        assert Path(conn.execute('show data_directory').fetchone()[0]).resolve()==(PRIVATE/'postgresql-rehearsal/data').resolve()
        history=[r[0] for r in conn.execute('select version from supabase_migrations.schema_migrations order by version')]
        assert history[-1]=='20261005120000', 'Unexpected local baseline'
        tables=[r[0] for r in conn.execute("select tablename from pg_tables where schemaname='public' order by tablename")]

        def snapshot():
            hashes={}
            for table in tables:
                query=sql.SQL("select count(*),md5(coalesce(string_agg(rowdata,'|' order by rowdata),'')) from (select to_jsonb(t)::text rowdata from public.{} t) s").format(sql.Identifier(table))
                hashes[table]=conn.execute(query).fetchone()
            funds=[]
            for row in conn.execute("select id,principal,tier,frequency,lock_ticks,status,created_at,payout,closed_at from public.investments where mode='fund' order by id").fetchall():
                pid,principal,tier,freq,ticks,status,created,payout,closed=row
                end=created+datetime.timedelta(seconds={'minute':60,'day':86400,'week':604800,'quarter':7776000}[freq]*ticks)
                current=conn.execute('select tick,tick_at,rate,value from public.investment_fund_path(%s,%s) order by tick',(pid,at)).fetchall()
                terminal=conn.execute('select tick,tick_at,rate,value from public.investment_fund_path(%s,%s) order by tick',(pid,end)).fetchall()
                funds.append({'row':row,'current':current,'terminal':terminal,'ends_at':end})
            return {'hashes':hashes,'funds':funds}

        before=snapshot()
        conn.execute("set local lock_timeout='5s'")
        conn.execute("set local statement_timeout='120s'")
        for version in SELECTED:
            migration=next((ROOT/'supabase/migrations').glob(version+'_*.sql'))
            conn.execute(migration.read_text(encoding='utf-8'))
            conn.execute('insert into supabase_migrations.schema_migrations(version) values(%s)',(version,))
        after=snapshot()
        assert before['funds']==after['funds'], 'Fund terms, paths or statuses changed'
        for table in tables:
            if table!='market_symbols':
                assert before['hashes'][table]==after['hashes'][table], 'Unexpected row change in '+table
        assert conn.execute('select count(*) from market_symbols where active').fetchone()[0]==27
        assert conn.execute("select count(*) from market_symbols where symbol='NVDA' and active").fetchone()[0]==1
        assert conn.execute("select count(*) from information_schema.columns where table_schema='public' and table_name='investments' and column_name in ('min_rate','max_rate','protected')").fetchone()[0]==0
        symbols=[dict(zip(['symbol','name','kind','active'],row)) for row in conn.execute('select symbol,name,kind,active from market_symbols order by symbol')]
        (PRIVATE/'rehearsal-market-symbols.json').write_text(json.dumps(symbols))
        result_file.write_text(json.dumps({'as_of':at.isoformat(),'selected':SELECTED,'before':before,'after':after},default=str,indent=2))
    print(json.dumps({'label':'CONFIRMED','engine':'real local PostgreSQL 17','selected_migrations':SELECTED,
                      'fund_positions_unchanged':len(before['funds']),'other_public_tables_unchanged':len(tables)-1,
                      'catalogue':27,'NVDA':True,'fund_engine_migration_applied':False}))
    # Existing test has its own loopback guard. Credentials never enter argv.
    import subprocess
    env={**os.environ,'LOCAL_POSTGRES_TEST_URL':url,'PYTHONPATH':str(PRIVATE/'python-tools')}
    outcome=subprocess.run([sys.executable,str(ROOT/'analysis/pin-postgres-two-connections.py')],env=env,cwd=ROOT,capture_output=True,text=True)
    (PRIVATE/'postgresql-rehearsal/pin-test.private.log').write_text(outcome.stdout+outcome.stderr)
    if outcome.returncode:
        raise RuntimeError('Local PIN test failed; private diagnostics retained')
    report=json.loads((ROOT/'analysis/pin-postgres-results.json').read_text())
    assert report['connections']==2 and report['observed_row_lock_wait'] and report['lock_enforced']
    print('CONFIRMED: real two-connection PIN concurrency and stale-session status checks passed.')


if __name__=='__main__':
    try:
        main()
    except Exception as exc:
        # Avoid SQL errors printing rows/credentials; full diagnostics stay private.
        (PRIVATE/'postgresql-rehearsal/rehearsal-error.private.txt').write_text(str(exc))
        print('BLOCKED: rehearsal failed; inspect private diagnostics. No production changes.')
        raise SystemExit(1)
