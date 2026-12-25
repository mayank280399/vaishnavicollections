-- Optional custom SEO metadata for wholesale product detail pages.
alter table public.wholesale_catalogue_items
  add column if not exists meta_title text,
  add column if not exists meta_description text;

comment on column public.wholesale_catalogue_items.meta_title is
  'Optional custom HTML title for the public wholesale product detail page.';

comment on column public.wholesale_catalogue_items.meta_description is
  'Optional custom meta description for the public wholesale product detail page.';
