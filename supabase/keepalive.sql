-- Tabla de una fila para la consulta diaria (.github/workflows/keepalive-supabase.yml).
-- En el proyecto real ya existe: solo hace falta al montar uno nuevo. Se puede repetir sin riesgo.
create table if not exists public.keepalive (id int primary key check (id = 1));
insert into public.keepalive values (1) on conflict do nothing;
alter table public.keepalive enable row level security;
drop policy if exists "keepalive: leer" on public.keepalive;
create policy "keepalive: leer" on public.keepalive for select to anon, authenticated using (true);
revoke all on public.keepalive from anon, authenticated;
grant select on public.keepalive to anon, authenticated;
