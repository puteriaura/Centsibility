-- Read-only population audit. No migrations or writes.
select protected, frequency, status, close_reason,
       count(*) as position_count,
       count(*) filter (where status = 'active' and created_at + lock_ticks *
         case frequency when 'minute' then interval '1 minute'
                        when 'day' then interval '1 day'
                        when 'week' then interval '7 days'
                        when 'quarter' then interval '90 days'
                        else interval '1 day' end <= now()) as settlement_pending_count
from public.investments
where mode = 'fund'
group by protected, frequency, status, close_reason
order by protected, frequency, status, close_reason;
