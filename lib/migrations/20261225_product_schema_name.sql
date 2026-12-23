-- Add a dedicated concise name for Product structured data.
-- The storefront title remains unchanged; NULL falls back to the existing product title.
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS schema_name TEXT;

COMMENT ON COLUMN public.products.schema_name IS
  'Optional concise product name used in Product JSON-LD structured data. Does not change the customer-facing product title.';
