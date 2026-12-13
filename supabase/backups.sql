create table if not exists public.backups (
  user_id uuid primary key references auth.users(id) on delete cascade,
  vault jsonb not null,
  iv text not null,
  ct text not null,
  z boolean not null default false,
  rev integer not null default 1,
  updated_at timestamptz not null default now(),
  constraint backups_ct_size check (octet_length(ct) <= 8000000),
  constraint backups_vault_size check (octet_length(vault::text) <= 4000)
);
alter table public.backups enable row level security;
revoke all on public.backups from anon, authenticated;
grant select, insert, update, delete on public.backups to authenticated;
drop policy if exists backups_select on public.backups;
drop policy if exists backups_insert on public.backups;
drop policy if exists backups_update on public.backups;
drop policy if exists backups_delete on public.backups;
create policy backups_select on public.backups for select to authenticated using (user_id = (select auth.uid()));
create policy backups_insert on public.backups for insert to authenticated with check (user_id = (select auth.uid()));
create policy backups_update on public.backups for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy backups_delete on public.backups for delete to authenticated using (user_id = (select auth.uid()));
