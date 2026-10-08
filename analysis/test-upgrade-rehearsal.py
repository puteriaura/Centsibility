import sys
sys.dont_write_bytecode=True
import importlib.util
from pathlib import Path
p=Path(__file__).with_name('upgrade-rehearsal.py')
spec=importlib.util.spec_from_file_location('rehearsal',p); module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
for host in ('localhost','127.0.0.1'):
    env={'LOCAL_REHEARSAL_DATABASE_URL':f'postgresql://synthetic:synthetic@{host}:54322/centsibility_rehearsal_test','LOCAL_REHEARSAL_DISPOSABLE':'YES'}
    assert module.target(env)==env['LOCAL_REHEARSAL_DATABASE_URL']
for url in ('','postgresql://example.com/centsibility_rehearsal_test','postgresql://localhost/postgres','postgresql://127.0.0.1:6543/centsibility_rehearsal_test','postgresql://localhost/centsibility_rehearsal_test?host=remote','postgresql://[::1]/centsibility_rehearsal_test'):
    try: module.target({'LOCAL_REHEARSAL_DATABASE_URL':url,'LOCAL_REHEARSAL_DISPOSABLE':'YES'})
    except ValueError: pass
    else: raise AssertionError('Unsafe target accepted')
assert module.PENDING==('20261006100000','20261008010000','20261008020000','20261008030000')
try: module.private_file(Path.cwd()/'public'/'snapshot.sql')
except ValueError: pass
else: raise AssertionError('Public snapshot path accepted')
source=p.read_text();start=source.index('def snapshot(');end=source.index('\ndef save(',start);queries=source[start:end]
assert 'set transaction read only' in queries
assert 'select kid_investments_settle' not in queries and 'select kid_investment_close' not in queries
assert "before['versions']" in source and "lock_timeout='5s'" in source
print('PASS disposable local Postgres and private-file guards; no DB connected')
