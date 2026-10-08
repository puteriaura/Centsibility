-- Read-only. Run against the explicitly identified staging/production database.
-- Do not export child names, tokens, PIN hashes or random seeds.
-- Metadata is checked before extracting optional fields from the whole row;
-- no absent min_rate/max_rate/protected column is referenced by the SQL parser.
with schema_flags as (
  select coalesce(bool_or(column_name = 'min_rate'), false) as has_min_rate,
         coalesce(bool_or(column_name = 'max_rate'), false) as has_max_rate,
         coalesce(bool_or(column_name = 'protected'), false) as has_protected
  from information_schema.columns
  where table_schema = 'public' and table_name = 'investments'
)
select i.id, i.kid_id, i.status, i.principal, i.tier, i.lock_ticks,
       i.created_at, i.closed_at, i.payout, i.close_reason,
       case when s.has_min_rate then (to_jsonb(i)->>'min_rate')::numeric else null end as min_rate,
       case when s.has_max_rate then (to_jsonb(i)->>'max_rate')::numeric else null end as max_rate,
       case when s.has_protected then (to_jsonb(i)->>'protected')::boolean else null end as protected,
       s.has_min_rate and s.has_max_rate and s.has_protected as rate_metadata_available,
       i.created_at + i.lock_ticks * interval '90 days' as original_maturity,
       case
         when i.status = 'closed' and i.close_reason = 'matured'
           and i.closed_at < i.created_at + i.lock_ticks * interval '90 days'
           then 'PREMATURELY_CLOSED_REVIEW_REQUIRED'
         when i.status = 'closed' and i.close_reason = 'matured'
           and i.closed_at = i.created_at + i.lock_ticks * interval '90 days'
           then 'FINISHED_UNDER_ORIGINAL_RULES'
         when i.status = 'active' and now() >= i.created_at + i.lock_ticks * interval '90 days'
           then 'DUE_UNDER_ORIGINAL_RULES'
         when i.status = 'active' then 'KEEP_ORIGINAL_RULES'
         else 'CLOSED_REVIEW_REASON'
       end as audit_state
from public.investments i
cross join schema_flags s
where i.mode = 'fund' and i.frequency = 'quarter'
order by i.created_at, i.id;
