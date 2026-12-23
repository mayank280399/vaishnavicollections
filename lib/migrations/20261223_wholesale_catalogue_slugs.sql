-- Add SEO-friendly, unique slugs for individual wholesale catalogue pages.
alter table public.wholesale_catalogue_items
  add column if not exists slug text;

with prepared as (
  select
    id,
    trim(both '-' from regexp_replace(
      regexp_replace(lower(coalesce(name, '')), '[^a-z0-9]+', '-', 'g'),
      '-+', '-', 'g'
    )) as base_slug
  from public.wholesale_catalogue_items
  where slug is null or btrim(slug) = ''
),
counted as (
  select
    id,
    base_slug,
    count(*) over (partition by base_slug) as slug_count
  from prepared
)
update public.wholesale_catalogue_items as item
set slug = case
  when counted.base_slug = '' then 'wholesale-item-' || left(item.id::text, 8)
  when counted.slug_count > 1 then counted.base_slug || '-' || left(item.id::text, 8)
  else counted.base_slug
end
from counted
where item.id = counted.id;

alter table public.wholesale_catalogue_items
  alter column slug set not null;

create unique index if not exists wholesale_catalogue_items_slug_uidx
  on public.wholesale_catalogue_items (slug);

create index if not exists wholesale_catalogue_items_published_slug_idx
  on public.wholesale_catalogue_items (slug)
  where status = 'PUBLISHED';

comment on column public.wholesale_catalogue_items.slug is
  'Unique SEO-friendly URL slug for the public wholesale product detail page.';
