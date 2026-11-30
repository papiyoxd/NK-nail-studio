-- NK Nail Studio — esquema inicial de demostración
-- Ejecutar en Supabase > SQL Editor. Las políticas RLS protegen datos personales.
create extension if not exists pgcrypto;

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  price numeric(10,2) not null check (price >= 0),
  duration_minutes integer not null default 60 check (duration_minutes > 0),
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  service_ids uuid[] not null,
  requested_date date not null,
  requested_time time not null,
  note text not null default '',
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled','completed')),
  created_at timestamptz not null default now()
);
create table if not exists public.schedule_blocks (
  id uuid primary key default gen_random_uuid(),
  block_date date not null,
  block_time time not null,
  label text not null default 'Horario ocupado',
  is_demo boolean not null default true,
  created_at timestamptz not null default now(),
  unique(block_date, block_time)
);
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.services enable row level security;
alter table public.bookings enable row level security;
alter table public.schedule_blocks enable row level security;
alter table public.admin_users enable row level security;

drop policy if exists "Public can read active services" on public.services;
create policy "Public can read active services" on public.services for select to anon, authenticated using (active = true);
drop policy if exists "Admin can manage services" on public.services;
create policy "Admin can manage services" on public.services for all to authenticated
using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())))
with check (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())));
drop policy if exists "Public can request bookings" on public.bookings;
create policy "Public can request bookings" on public.bookings for insert to anon, authenticated
with check (status = 'pending' and length(trim(customer_name)) between 2 and 100 and length(trim(customer_phone)) between 6 and 30);
drop policy if exists "Admin can view bookings" on public.bookings;
create policy "Admin can view bookings" on public.bookings for select to authenticated
using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())));
drop policy if exists "Admin can update bookings" on public.bookings;
create policy "Admin can update bookings" on public.bookings for update to authenticated
using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())))
with check (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())));
drop policy if exists "Public can see schedule blocks" on public.schedule_blocks;
create policy "Public can see schedule blocks" on public.schedule_blocks for select to anon, authenticated using (true);
drop policy if exists "Admin can manage schedule blocks" on public.schedule_blocks;
create policy "Admin can manage schedule blocks" on public.schedule_blocks for all to authenticated
using (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())))
with check (exists (select 1 from public.admin_users a where a.user_id = (select auth.uid())));
drop policy if exists "Admin can view own admin record" on public.admin_users;
create policy "Admin can view own admin record" on public.admin_users for select to authenticated using (user_id = (select auth.uid()));

grant select on public.services to anon, authenticated;
grant insert, update, delete on public.services to authenticated;
grant insert on public.bookings to anon, authenticated;
grant select, update on public.bookings to authenticated;
grant select on public.schedule_blocks to anon, authenticated;
grant insert, update, delete on public.schedule_blocks to authenticated;
grant select on public.admin_users to authenticated;

insert into public.services(name,description,price,duration_minutes,sort_order)
select v.name,v.description,v.price,v.duration_minutes,v.sort_order
from (values
 ('Uñas acrílicas','Set de uñas acrílicas con acabado prolijo.',80::numeric,120,1),
 ('Uñas de pies','Cuidado y esmaltado de uñas de los pies.',100::numeric,75,2),
 ('Manicura en gel','Manicura con esmaltado en gel.',70::numeric,60,3),
 ('Diseño personalizado','Detalle de diseño adicional.',20::numeric,30,4)
) as v(name,description,price,duration_minutes,sort_order)
where not exists(select 1 from public.services);

insert into public.schedule_blocks(block_date,block_time,label,is_demo)
values ('2026-12-02','10:00','Cita de demostración',true),('2026-12-02','14:00','Cita de demostración',true)
on conflict(block_date,block_time) do nothing;

-- Después de crear el usuario de Niurka/administración en Authentication > Users,
-- autorízalo ejecutando:
-- insert into public.admin_users(user_id,email)
-- select id,email from auth.users where lower(email)=lower('CORREO_AUTORIZADO');
