-- Public delivery reach map for Vaishnavi Collections.
create table if not exists public.delivery_locations (
  id uuid primary key default gen_random_uuid(),
  city text not null,
  state text not null,
  latitude double precision not null check (latitude between 6 and 38),
  longitude double precision not null check (longitude between 67 and 98),
  is_delivered boolean not null default false,
  is_public boolean not null default true,
  delivered_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists delivery_locations_public_idx
  on public.delivery_locations (is_public, is_delivered);

alter table public.delivery_locations enable row level security;

drop policy if exists "Public can view delivered public locations" on public.delivery_locations;
create policy "Public can view delivered public locations"
  on public.delivery_locations for select
  using (is_public = true and is_delivered = true);

drop policy if exists "Staff can manage delivery locations" on public.delivery_locations;
create policy "Staff can manage delivery locations"
  on public.delivery_locations for all to authenticated
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = (select auth.uid())
        and upper(coalesce(profiles.role, '')) in ('STAFF', 'ADMIN', 'OWNER')
    )
  )
  with check (
    exists (
      select 1 from public.profiles
      where profiles.id = (select auth.uid())
        and upper(coalesce(profiles.role, '')) in ('STAFF', 'ADMIN', 'OWNER')
    )
  );

create or replace function public.set_delivery_locations_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists delivery_locations_updated_at on public.delivery_locations;
create trigger delivery_locations_updated_at
before update on public.delivery_locations
for each row execute function public.set_delivery_locations_updated_at();

insert into public.delivery_locations (city, state, latitude, longitude, is_delivered, is_public)
values
  ('Medinipur', 'West Bengal', 22.4211, 87.3226, true, true),
  ('Chennai', 'Tamil Nadu', 13.0827, 80.2707, true, true),
  ('Chettiyarpatti', 'Tamil Nadu', 10.7971, 78.8375, true, true),
  ('Ghughudanga, Kolkata', 'West Bengal', 22.5553, 88.3558, true, true)
on conflict do nothing;
