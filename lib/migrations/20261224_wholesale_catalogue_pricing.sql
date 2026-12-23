-- Wholesale catalogue pricing: multiple sizes and quantity slabs per product.
alter table public.wholesale_catalogue_items
  add column if not exists prices_include_gst boolean not null default false,
  add column if not exists shipping_included boolean not null default false,
  add column if not exists custom_brand_tags_available boolean not null default false;

create table if not exists public.wholesale_catalogue_pricing (
  id uuid primary key default gen_random_uuid(),
  catalogue_item_id uuid not null references public.wholesale_catalogue_items(id) on delete cascade,
  size_label text not null,
  min_quantity integer not null default 1 check (min_quantity > 0),
  max_quantity integer null check (max_quantity is null or max_quantity >= min_quantity),
  price numeric(12,2) not null check (price > 0),
  price_unit text not null default 'PIECE' check (price_unit in ('PIECE', 'DOZEN', 'PACK')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint wholesale_catalogue_pricing_size_not_blank check (length(trim(size_label)) > 0)
);

create index if not exists wholesale_catalogue_pricing_item_order_idx
  on public.wholesale_catalogue_pricing (catalogue_item_id, sort_order, min_quantity);

alter table public.wholesale_catalogue_pricing enable row level security;

drop policy if exists "wholesale_catalogue_pricing_public_read" on public.wholesale_catalogue_pricing;
create policy "wholesale_catalogue_pricing_public_read"
  on public.wholesale_catalogue_pricing for select to anon, authenticated
  using (exists (
    select 1 from public.wholesale_catalogue_items i
    where i.id = catalogue_item_id and i.status = 'PUBLISHED'
  ));

drop policy if exists "wholesale_catalogue_pricing_admin_manage" on public.wholesale_catalogue_pricing;
create policy "wholesale_catalogue_pricing_admin_manage"
  on public.wholesale_catalogue_pricing for all to authenticated
  using (exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and upper(coalesce(p.role::text, '')) in ('OWNER', 'ADMIN')
  ))
  with check (exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and upper(coalesce(p.role::text, '')) in ('OWNER', 'ADMIN')
  ));

comment on table public.wholesale_catalogue_pricing is
  'Admin-managed size and quantity based wholesale price slabs for catalogue products.';
