"""Real local Supabase Postgres only. Requires psycopg and LOCAL_SUPABASE_DB_URL."""
import concurrent.futures, json, os, time, uuid
from urllib.parse import urlparse
url=os.environ.get('LOCAL_SUPABASE_DB_URL','')
target=urlparse(url)
if target.scheme not in ['postgres','postgresql'] or target.hostname not in ['localhost','127.0.0.1','::1']:
    raise SystemExit('Set LOCAL_SUPABASE_DB_URL to local Supabase Postgres. No remote or PGlite fallback.')
import psycopg
parent,kid=str(uuid.uuid4()),str(uuid.uuid4())
hash_value='synthetic-concurrency-hash'
with psycopg.connect(url,autocommit=True) as a, psycopg.connect(url,autocommit=True) as b:
    version=a.execute('select version()').fetchone()[0]
    assert version.startswith('PostgreSQL '),version
    pid_a=a.execute('select pg_backend_pid()').fetchone()[0]
    pid_b=b.execute('select pg_backend_pid()').fetchone()[0]
    assert pid_a!=pid_b
    a.execute("insert into auth.users(id,email,raw_user_meta_data) values(%s,%s,%s::jsonb)",(parent,f'synthetic-{parent}@example.invalid',json.dumps({'display_name':'Synthetic concurrency parent'})))
    try:
        a.execute("insert into kids(id,parent_id,name,login_code,username,hashed_pin) values(%s,%s,%s,%s,%s,%s)",(kid,parent,'Synthetic concurrency child',f'TEST{kid}',f'test_{kid}',hash_value))
        initial=b.execute("select pin_account_status('kid',%s)",(kid,)).fetchone()[0]
        assert initial['attemptsLeft']==5
        # Keep A's first increment uncommitted. B must wait for A's row lock.
        a.execute('begin')
        first=a.execute('select kid_pin_result(%s,%s,false)',(kid,hash_value)).fetchone()[0]
        assert first['attemptsLeft']==4
        with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
            second_future=pool.submit(lambda:b.execute('select kid_pin_result(%s,%s,false)',(kid,hash_value)).fetchone()[0])
            locked=False
            for _ in range(100):
                row=a.execute('select wait_event_type from pg_stat_activity where pid=%s',(pid_b,)).fetchone()
                if row and row[0]=='Lock':locked=True;break
                time.sleep(.02)
            a.execute('commit')
            second=second_future.result(timeout=10)
        assert locked,'Did not observe B waiting on the row lock'
        assert second['attemptsLeft']==3
        failures=a.execute('select failed_login_attempts from kids where id=%s',(kid,)).fetchone()[0]
        assert failures==2
        # An already-open session initially saw 5; its next status read must see 3.
        refreshed=b.execute("select pin_account_status('kid',%s)",(kid,)).fetchone()[0]
        assert refreshed['attemptsLeft']==3
        for conn,left in [(a,2),(b,1),(a,0)]:
            assert conn.execute('select kid_pin_result(%s,%s,false)',(kid,hash_value)).fetchone()[0]['attemptsLeft']==left
        assert b.execute('select kid_pin_result(%s,%s,true)',(kid,hash_value)).fetchone()[0]['status']=='locked'
        report={'engine':version,'connections':2,'distinct_backend_pids':True,'observed_row_lock_wait':locked,'two_wrong_attempts_stored':failures,'already_open_status_before':5,'already_open_status_after':refreshed['attemptsLeft'],'lock_enforced':True,'scope':'Real database RPC and status read; browser polling still needs Playwright verification.'}
        open('analysis/pin-postgres-results.json','w').write(json.dumps(report,indent=2))
        print(json.dumps(report))
    finally:
        a.execute('rollback')
        a.execute('delete from kids where id=%s and parent_id=%s',(kid,parent))
        a.execute('delete from auth.users where id=%s',(parent,))
