-- Atomic reward request RPC + partial unique index preventing duplicate pending requests.
-- DO NOT apply remotely before checking for existing duplicate pending rewards:
--   SELECT kid_id, lower(btrim(name)), count(*)
--     FROM public.rewards
--    WHERE status = 'requested'
--    GROUP BY 1, 2
--   HAVING count(*) > 1;
--
-- Rollback:
--   DROP INDEX IF EXISTS public.rewards_one_pending_name_per_kid_idx;
--   DROP FUNCTION IF EXISTS public.kid_request_reward(uuid, text, integer);

create unique index if not exists rewards_one_pending_name_per_kid_idx
  on public.rewards (kid_id, lower(btrim(name)))
  where status = 'requested';

create or replace function public.kid_request_reward(
  p_kid_id uuid,
  p_name text,
  p_cost integer
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_kid public.kids%rowtype;
  v_name text;
  v_unlocked boolean;
  v_pending_cost integer;
  v_reward_id uuid;
begin
  v_name := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
  if char_length(v_name) < 1 or char_length(v_name) > 100 then
    raise exception 'invalid_reward_name';
  end if;
  if p_cost is null or p_cost < 1 or p_cost > 100000 then
    raise exception 'invalid_reward_cost';
  end if;

  select * into v_kid from public.kids where id = p_kid_id for update;
  if not found then
    raise exception 'not_found';
  end if;

  v_unlocked := (coalesce(v_kid.quiz_total_correct, 0) >= 3)
    or exists (select 1 from public.quest_completions where kid_id = p_kid_id);
  if not v_unlocked then
    raise exception 'rewards_locked';
  end if;

  if exists (
    select 1
      from public.rewards
     where kid_id = p_kid_id
       and status = 'requested'
       and lower(btrim(name)) = lower(v_name)
  ) then
    raise exception 'duplicate_pending_reward';
  end if;

  select coalesce(sum(cost), 0)::integer
    into v_pending_cost
    from public.rewards
   where kid_id = p_kid_id
     and status = 'requested';

  if v_pending_cost + p_cost > coalesce(v_kid.coins, 0) then
    raise exception 'insufficient_coins';
  end if;

  insert into public.rewards (kid_id, name, cost, status)
  values (p_kid_id, v_name, p_cost, 'requested')
  returning id into v_reward_id;

  return jsonb_build_object('ok', true, 'id', v_reward_id);
end;
$$;

revoke all on function public.kid_request_reward(uuid, text, integer) from public, anon, authenticated;
grant execute on function public.kid_request_reward(uuid, text, integer) to service_role;
