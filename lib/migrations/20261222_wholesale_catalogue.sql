-- Wholesale catalogue: independent entries with optional links to retail products.
create table if not exists public.wholesale_catalogue_items (
  id uuid primary key default gen_random_uuid(),
  linked_product_id uuid references public.products(id) on delete set null,
  name text not null,
  category text not null default 'Scrunchies',
  description text,
  available_options text,
  customizable boolean not null default false,
  image_urls text[] not null default '{}',
  whatsapp_number text not null,
  sort_order integer not null default 0,
  status text not null default 'DRAFT' check (status in ('DRAFT', 'PUBLISHED', 'HIDDEN')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint wholesale_catalogue_name_not_blank check (length(trim(name)) > 0),
  constraint wholesale_catalogue_whatsapp_valid check (whatsapp_number ~ '^[0-9]{10,15}$')
);

create index if not exists wholesale_catalogue_public_order_idx
  on public.wholesale_catalogue_items (status, sort_order, created_at desc);

alter table public.wholesale_catalogue_items enable row level security;

drop policy if exists "wholesale_catalogue_public_read" on public.wholesale_catalogue_items;
create policy "wholesale_catalogue_public_read"
  on public.wholesale_catalogue_items for select to anon, authenticated
  using (status = 'PUBLISHED');

drop policy if exists "wholesale_catalogue_admin_manage" on public.wholesale_catalogue_items;
create policy "wholesale_catalogue_admin_manage"
  on public.wholesale_catalogue_items for all to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and upper(coalesce(p.role::text, '')) in ('OWNER', 'ADMIN')
    )
  )
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and upper(coalesce(p.role::text, '')) in ('OWNER', 'ADMIN')
    )
  );

comment on table public.wholesale_catalogue_items is
  'Independent wholesale catalogue entries. Apply this migration before enabling the admin catalogue UI.';
