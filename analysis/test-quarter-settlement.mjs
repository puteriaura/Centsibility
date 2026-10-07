import fs from 'node:fs';
import assert from 'node:assert/strict';
import { openDb } from '../tests/sql/harness.mjs';
import { tests } from '../tests/sql/quarter-settlement.test.mjs';
const db=await openDb();
try {
  const sql=fs.readFileSync('supabase/migrations/20261006100000_fund_ups_and_downs.sql','utf8');
  const grant='grant execute on function public.kid_investments_settle(uuid) to service_role;';
  await db.exec(sql.slice(sql.indexOf('create or replace function public.kid_investments_settle'),sql.indexOf(grant)+grant.length));
  await assert.rejects(tests[0].fn(db),/closed.*active|active/);
  console.log('CONFIRMED: original settlement fails the 90-day maturity regression.');
  await db.exec(fs.readFileSync('supabase/migrations/20261008020000_fix_quarter_settlement.sql','utf8'));
  await tests[0].fn(db);
  console.log('PASS: fixed maturity, original stored terms, correct payout, idempotence. PGlite functional test only; not the requested PIN concurrency test.');
  const audit=(await db.query(fs.readFileSync('analysis/quarterly-position-audit.sql','utf8'))).rows;
  assert.ok(audit.some(row=>row.audit_state==='PREMATURELY_CLOSED_REVIEW_REQUIRED'));
  assert.equal(audit.filter(row=>row.audit_state==='FINISHED_UNDER_ORIGINAL_RULES').length,4);
  console.log('PASS: read-only audit flags the synthetic premature closure and recognizes four positions closed at their original maturities. No deployed positions were accessed.');
}finally{await db.close();}
