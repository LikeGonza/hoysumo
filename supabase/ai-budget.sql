-- Aplicar antes de coach-ai. Reutiliza RLS y la limpieza de ai_hit.
alter table public.ai_usage add column if not exists tokens bigint not null default 0;
create or replace function public.ai_budget(p_user uuid,p_kind text,p_day date,p_delta bigint,p_limit bigint)
returns boolean language plpgsql set search_path=public as $$
begin
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,0));
 if p_delta>0 and (select coalesce(sum(tokens),0) from public.ai_usage where user_id=p_user and day=p_day)+p_delta>p_limit then
   return false;
 end if;
 update public.ai_usage set tokens=greatest(0,tokens+p_delta) where user_id=p_user and day=p_day and kind=p_kind;
 return found;
end $$;
revoke all on function public.ai_budget(uuid,text,date,bigint,bigint) from public,anon,authenticated;
grant execute on function public.ai_budget(uuid,text,date,bigint,bigint) to service_role;
