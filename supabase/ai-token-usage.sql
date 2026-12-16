-- Propuesta independiente de ai_usage y ai_hit. Ejecutar antes de actualizar coach-ai.
-- Una fila por intento enviado a Gemini. Sin texto, id de cuenta ni hora exacta.
create table if not exists public.ai_token_usage (
  id uuid primary key default gen_random_uuid(),
  day date not null default ((now() at time zone 'utc')::date),
  model text not null check (length(model) between 1 and 128),
  kind text not null check (kind in ('chat','vision')),
  outcome text not null check (outcome in ('reported','missing','upstream_error','interrupted')),
  input_tokens int check (input_tokens >= 0),
  output_tokens int check (output_tokens >= 0),
  thought_tokens int check (thought_tokens >= 0),
  tool_prompt_tokens int check (tool_prompt_tokens >= 0),
  cached_tokens int check (cached_tokens >= 0),
  total_tokens int check (total_tokens >= 0),
  check (outcome <> 'reported' or (input_tokens is not null and output_tokens is not null))
);
comment on column public.ai_token_usage.cached_tokens is 'Parte de input_tokens, no sumar de nuevo.';
comment on column public.ai_token_usage.output_tokens is 'Candidatos de Gemini. Razonamiento separado en thought_tokens.';
alter table public.ai_token_usage enable row level security;
revoke all on public.ai_token_usage from public, anon, authenticated;
grant select, insert, delete on public.ai_token_usage to service_role;
create index if not exists ai_token_day on public.ai_token_usage(day);

-- Últimos 30 días UTC con limpieza oportunista al insertar. Si cesa el tráfico,
-- los registros anteriores permanecen hasta otra inserción o una limpieza manual.
create or replace function public.trim_ai_token_usage()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  delete from public.ai_token_usage where day < (now() at time zone 'utc')::date - 29;
  return null;
end $$;
revoke all on function public.trim_ai_token_usage() from public, anon, authenticated;
grant execute on function public.trim_ai_token_usage() to service_role;
drop trigger if exists trim_ai_tokens on public.ai_token_usage;
create trigger trim_ai_tokens after insert on public.ai_token_usage
  for each statement execute function public.trim_ai_token_usage();

-- PostgreSQL 15+. Todos los intentos registrados cuentan en el denominador.
-- Solo 'reported' tiene ambos contadores finales. Gemini puede omitir el
-- razonamiento cuando no lo utiliza. Los percentiles interpolan entre valores.
create or replace view public.ai_token_daily
with (security_invoker = true) as
with samples as (
  select day, model, kind,
    case when outcome = 'reported' then input_tokens end as tokens_in,
    case when outcome = 'reported'
      then output_tokens::bigint + coalesce(thought_tokens, 0) end as billed_out
  from public.ai_token_usage
)
select day, model, kind,
  count(*) as requests,
  count(tokens_in) as complete_requests,
  round(100.0 * count(tokens_in) / count(*), 2) as complete_pct,
  avg(tokens_in) as mean_input,
  percentile_cont(0.5) within group (order by tokens_in) as median_input,
  percentile_cont(0.95) within group (order by tokens_in) as p95_input,
  avg(billed_out) as mean_billed_output,
  percentile_cont(0.5) within group (order by billed_out) as median_billed_output,
  percentile_cont(0.95) within group (order by billed_out) as p95_billed_output
from samples
group by day, model, kind;

revoke all on public.ai_token_daily from public, anon, authenticated;
grant select on public.ai_token_daily to service_role;
comment on view public.ai_token_daily is
  'Día UTC de registro. Medias y percentiles solo de mediciones completas. Salida = candidatos + razonamiento.';
