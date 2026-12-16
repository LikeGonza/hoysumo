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
