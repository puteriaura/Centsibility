import fs from 'node:fs';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
const audit=fs.readFileSync('analysis/quarterly-position-audit.sql','utf8');
for(const shape of ['before','partial','after']) {
 const db=new PGlite();
 try {
  await db.exec(`create table investments(id uuid,kid_id uuid,status text,principal numeric,tier text,lock_ticks int,created_at timestamptz,closed_at timestamptz,payout numeric,close_reason text,mode text,frequency text);`);
  if(shape==='partial')await db.exec('alter table investments add column min_rate numeric;');
  if(shape==='after')await db.exec('alter table investments add column min_rate numeric,add column max_rate numeric,add column protected boolean;');
  assert.equal((await db.query(audit)).rows.length,0,'Zero quarterly rows must be safe even before the migration');
  await db.exec(`insert into investments values('00000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000002','active',10,'high',4,'2099-01-01',null,null,null,'fund','quarter'${shape==='after'?',-0.02,0.05,true':shape==='partial'?',-0.02':''});`);
  const row=(await db.query(audit)).rows[0];
  assert.equal(row.audit_state,'KEEP_ORIGINAL_RULES');
  assert.equal(row.rate_metadata_available,shape==='after');
  assert.equal(row.min_rate,shape==='before'?null:'-0.02');
  assert.equal(row.max_rate,shape==='after'?'0.05':null);assert.equal(row.protected,shape==='after'?true:null);
  await db.exec("update investments set status='closed',close_reason='matured',closed_at=created_at+interval '1 day';");
  assert.equal((await db.query(audit)).rows[0].audit_state,'PREMATURELY_CLOSED_REVIEW_REQUIRED');
 }finally{await db.close();}
}
console.log('CONFIRMED: audit query works with absent, partial and complete rate metadata, including zero quarterly rows. PGlite syntax/functional check only; real Postgres execution BLOCKED.');
