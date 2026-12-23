-- Vaishnavi Collections: public footer contact and availability settings
-- Values are managed from Admin > Settings > Business Hours.

ALTER TABLE public.app_settings
  ADD COLUMN IF NOT EXISTS shop_open_time TIME,
  ADD COLUMN IF NOT EXISTS shop_close_time TIME,
  ADD COLUMN IF NOT EXISTS online_enquiries_24_hours BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS online_shopping_24_hours BOOLEAN NOT NULL DEFAULT false;

UPDATE public.app_settings
SET shop_open_time = COALESCE(shop_open_time, TIME '09:00'),
    shop_close_time = COALESCE(shop_close_time, TIME '19:30'),
    online_enquiries_24_hours = true,
    online_shopping_24_hours = true
WHERE id = 1;

COMMENT ON COLUMN public.app_settings.shop_open_time IS 'Public physical shop opening time displayed in the website footer.';
COMMENT ON COLUMN public.app_settings.shop_close_time IS 'Public physical shop closing time displayed in the website footer.';
COMMENT ON COLUMN public.app_settings.online_enquiries_24_hours IS 'Whether online enquiries can be submitted 24 hours a day.';
COMMENT ON COLUMN public.app_settings.online_shopping_24_hours IS 'Whether online shopping is available 24 hours a day.';

-- Expose only customer-facing contact and availability fields to the public website.
-- Internal settings such as tax, owner, and notification configuration remain private.
CREATE OR REPLACE VIEW public.public_footer_settings AS
SELECT
  shop_name,
  primary_phone,
  customer_support_phone,
  whatsapp_number,
  business_email,
  customer_support_email,
  address_line_1,
  address_line_2,
  city,
  state,
  postal_code,
  google_business_url,
  shop_open_time,
  shop_close_time,
  online_enquiries_24_hours,
  online_shopping_24_hours
FROM public.app_settings
WHERE id = 1;

GRANT SELECT ON public.public_footer_settings TO anon, authenticated;
