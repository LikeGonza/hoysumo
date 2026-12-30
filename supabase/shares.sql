-- Contador interno de «Compartir WellMaxxing AI». Se ejecuta una vez en Supabase → SQL Editor.
-- Solo se puede INSERTAR desde la app; leerlo solo se puede desde el panel de Supabase.
create table if not exists public.shares (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  device text not null check (char_length(device) between 8 and 40),
  user_id uuid references auth.users(id) on delete set null,
  via text not null default 'enlace' check (via in ('hoja','copiado','enlace'))
);
alter table public.shares enable row level security;
drop policy if exists shares_insert on public.shares;
create policy shares_insert on public.shares for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());
grant insert on public.shares to anon, authenticated;

-- Vista para mirarlo cómodo desde el panel (quién, cuándo y cómo). No la ve nadie desde la app.
create or replace view public.panel_compartidos with (security_invoker = on) as
  select s.at as cuando, coalesce(u.email, '(sin cuenta)') as quien, s.via as como, s.device as movil
  from public.shares s left join auth.users u on u.id = s.user_id
  order by s.at desc;
revoke all on public.panel_compartidos from anon, authenticated;

-- Resumen: compartidos y personas registradas.
create or replace view public.panel_resumen with (security_invoker = on) as
  select (select count(*) from public.shares) as compartidos_total,
         (select count(*) from public.shares where at > now() - interval '7 days') as compartidos_7_dias,
         (select count(distinct device) from public.shares) as moviles_que_compartieron,
         (select count(*) from auth.users) as personas_registradas;
revoke all on public.panel_resumen from anon, authenticated;

-- Freno: como mucho 20 al día por móvil y 500 a la hora en total. Lo que pase de ahí no se guarda (sin dar error).
create index if not exists shares_at on public.shares (at);
create or replace function public.shares_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('wm_shares', 0)); -- de uno en uno: nadie se cuela en la última plaza
  new.at := clock_timestamp();
  if (select count(*) from public.shares s where s.at > now() - interval '1 hour') >= 500
     or (select count(*) from public.shares s where s.at > now() - interval '1 day' and s.device = new.device) >= 20
  then return null; end if;
  return new;
end $$;
revoke all on function public.shares_limit() from public, anon, authenticated;
drop trigger if exists shares_limit on public.shares;
create trigger shares_limit before insert on public.shares for each row execute function public.shares_limit();
