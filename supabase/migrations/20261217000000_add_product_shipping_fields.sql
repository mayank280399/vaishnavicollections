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
  add column if not exists shipping_notes text,
  add column if not exists hsn_code text,
  add column if not exists gst_rate numeric(5, 2),
  add column if not exists country_of_origin text,
  add column if not exists manufacturer_details text,
  add column if not exists brand text,
  add column if not exists barcode text,
  add column if not exists meta_description text,
  add column if not exists reorder_level numeric(14, 3),
  add column if not exists preferred_supplier text,
  add column if not exists supplier_sku text,
  add column if not exists minimum_order_quantity numeric(14, 3),
  add column if not exists purchase_lead_time_days integer;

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


do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'products_gst_rate_range' and conrelid = 'public.products'::regclass) then
    alter table public.products add constraint products_gst_rate_range
      check (gst_rate is null or gst_rate between 0 and 100) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'products_reorder_level_nonnegative' and conrelid = 'public.products'::regclass) then
    alter table public.products add constraint products_reorder_level_nonnegative
      check (reorder_level is null or reorder_level >= 0) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'products_minimum_order_quantity_positive' and conrelid = 'public.products'::regclass) then
    alter table public.products add constraint products_minimum_order_quantity_positive
      check (minimum_order_quantity is null or minimum_order_quantity > 0) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'products_purchase_lead_time_range' and conrelid = 'public.products'::regclass) then
    alter table public.products add constraint products_purchase_lead_time_range
      check (purchase_lead_time_days is null or purchase_lead_time_days between 0 and 365) not valid;
  end if;
end $$;

comment on column public.products.hsn_code is 'Optional HSN/SAC classification code for tax and invoicing.';
comment on column public.products.gst_rate is 'Optional product GST percentage; no tax calculation behaviour is changed by this metadata migration.';
comment on column public.products.country_of_origin is 'Optional country where the product was manufactured or produced.';
comment on column public.products.manufacturer_details is 'Optional manufacturer/packer name and address details for product compliance.';
comment on column public.products.brand is 'Optional product brand or label.';
comment on column public.products.barcode is 'Optional GTIN/EAN/UPC or internal barcode value.';
comment on column public.products.meta_description is 'Optional SEO meta description.';
comment on column public.products.reorder_level is 'Optional low-stock threshold in the product base unit.';
comment on column public.products.preferred_supplier is 'Optional preferred supplier name/reference.';
comment on column public.products.supplier_sku is 'Optional supplier catalogue SKU.';
comment on column public.products.minimum_order_quantity is 'Optional supplier minimum purchase quantity in the product base unit.';
comment on column public.products.purchase_lead_time_days is 'Optional expected supplier replenishment lead time in calendar days.';
