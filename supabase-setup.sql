-- Ejecuta en Supabase > SQL Editor. No elimina ni modifica las tablas de NK Nail Studio.
create table if not exists public.piyosrl_data (
 user_id uuid primary key references auth.users(id) on delete cascade,
 payload jsonb not null default '{}'::jsonb,
 updated_at timestamptz not null default now()
);
alter table public.piyosrl_data enable row level security;
grant select,insert,update,delete on public.piyosrl_data to authenticated;
drop policy if exists "piyosrl_select_own" on public.piyosrl_data;
drop policy if exists "piyosrl_insert_own" on public.piyosrl_data;
drop policy if exists "piyosrl_update_own" on public.piyosrl_data;
drop policy if exists "piyosrl_delete_own" on public.piyosrl_data;
create policy "piyosrl_select_own" on public.piyosrl_data for select to authenticated using ((select auth.uid())=user_id);
create policy "piyosrl_insert_own" on public.piyosrl_data for insert to authenticated with check ((select auth.uid())=user_id);
create policy "piyosrl_update_own" on public.piyosrl_data for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy "piyosrl_delete_own" on public.piyosrl_data for delete to authenticated using ((select auth.uid())=user_id);
