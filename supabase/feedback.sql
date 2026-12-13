-- Sugerencias de la app (Ajustes -> Sugerencias). Solo las lee el dueño, desde el panel de Supabase (Table Editor).
create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  msg text not null check (char_length(msg) between 5 and 500),
  plat text not null default '' check (char_length(plat) <= 12),
  name text check (name is null or char_length(name) <= 40)
);
-- Si la tabla ya existía sin nombre (opcional):
alter table public.feedback add column if not exists name text check (name is null or char_length(name) <= 40);
alter table public.feedback enable row level security;
-- Sin políticas: con la clave pública nadie puede leer ni escribir. Solo la función feedback-send (service role).
revoke all on public.feedback from anon, authenticated;
grant usage on schema public to service_role;
grant all on table public.feedback to service_role;
