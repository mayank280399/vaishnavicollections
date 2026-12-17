-- Product-level shipping and fulfilment metadata.
-- Additive migration: does not rewrite historical product, order, or inventory data.
-- All weights are stored in grams; package dimensions are stored in centimetres.

alter table public.products
  add column if not exists weight_grams numeric(12, 3),
  add column if not exists shipping_weight_grams numeric(12, 3),
  add column if not exists package_length_cm numeric(10, 2),
  add column if not exists package_width_cm numeric(10, 2),
  add column if not exists package_height_cm numeric(10, 2),
  add column if not exists is_fragile boolean not null default false,
  add column if not exists requires_special_packaging boolean not null default false,
  add column if not exists handling_time_days integer not null default 2,
  add column if not exists return_eligible boolean not null default true,
  add column if not exists shipping_notes text;

alter table public.product_variants
  add column if not exists weight_grams numeric(12, 3),
  add column if not exists shipping_weight_grams numeric(12, 3),
  add column if not exists package_length_cm numeric(10, 2),
  add column if not exists package_width_cm numeric(10, 2),
  add column if not exists package_height_cm numeric(10, 2);

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'products_weight_grams_positive' and conrelid = 'public.products'::regclass) then
    alter table public.products add constraint products_weight_grams_positive
      check (weight_grams is null or weight_grams > 0) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'products_shipping_weight_grams_positive' and conrelid = 'public.products'::regclass) then
    alter table public.products add constraint products_shipping_weight_grams_positive
      check (shipping_weight_grams is null or shipping_weight_grams > 0) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'products_package_dimensions_positive' and conrelid = 'public.products'::regclass) then
    alter table public.products add constraint products_package_dimensions_positive
      check (
        (package_length_cm is null or package_length_cm > 0) and
        (package_width_cm is null or package_width_cm > 0) and
        (package_height_cm is null or package_height_cm > 0)
      ) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'products_handling_time_days_range' and conrelid = 'public.products'::regclass) then
    alter table public.products add constraint products_handling_time_days_range
      check (handling_time_days between 0 and 90) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'product_variants_shipping_weight_positive' and conrelid = 'public.product_variants'::regclass) then
    alter table public.product_variants add constraint product_variants_shipping_weight_positive
      check (shipping_weight_grams is null or shipping_weight_grams > 0) not valid;
  end if;
end $$;

comment on column public.products.weight_grams is 'Physical product weight excluding packaging, per sellable base unit.';
comment on column public.products.shipping_weight_grams is 'Packed shipping weight including packaging, per sellable base unit. Preferred for weight-based shipping quotes.';
comment on column public.products.package_length_cm is 'Packed parcel length in centimetres.';
comment on column public.products.package_width_cm is 'Packed parcel width in centimetres.';
comment on column public.products.package_height_cm is 'Packed parcel height in centimetres.';
comment on column public.products.handling_time_days is 'Preparation time before dispatch, in calendar days.';
comment on column public.products.return_eligible is 'Product-level return eligibility, subject to the published return policy.';
comment on column public.product_variants.shipping_weight_grams is 'Optional variant-specific packed shipping weight in grams; NULL means use the product default.';
