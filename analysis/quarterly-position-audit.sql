-- Read-only. Run against the explicitly identified staging/production database.
-- Do not export child names, tokens, PIN hashes or random seeds.
select id, kid_id, status, principal, tier, lock_ticks, created_at, closed_at,
       payout, close_reason, min_rate, max_rate, protected,
       created_at + lock_ticks * interval '90 days' as original_maturity,
       case
         when status = 'closed' and close_reason = 'matured'
           and closed_at < created_at + lock_ticks * interval '90 days'
           then 'PREMATURELY_CLOSED_REVIEW_REQUIRED'
         when status = 'closed' and close_reason = 'matured'
           and closed_at = created_at + lock_ticks * interval '90 days'
           then 'FINISHED_UNDER_ORIGINAL_RULES'
         when status = 'active' and now() >= created_at + lock_ticks * interval '90 days'
           then 'DUE_UNDER_ORIGINAL_RULES'
         when status = 'active' then 'KEEP_ORIGINAL_RULES'
         else 'CLOSED_REVIEW_REASON'
       end as audit_state
from public.investments
where mode = 'fund' and frequency = 'quarter'
order by created_at, id;
