-- Shiprocket checkout quote persistence and shipment references.
-- Existing orders and payment history remain untouched.
alter table public.razorpay_checkout_intents
  add column if not exists shipping_amount numeric(12,2) not null default 0,
  add column if not exists shiprocket_courier_id integer,
  add column if not exists shiprocket_courier_name text,
  add column if not exists shipping_quote jsonb;

alter table public.orders
  add column if not exists shipping_amount numeric(12,2) not null default 0;

alter table public.order_shipments
  add column if not exists shiprocket_order_id bigint,
  add column if not exists shiprocket_shipment_id bigint,
  add column if not exists courier_company_id integer,
  add column if not exists courier_name text,
  add column if not exists shipping_charge numeric(12,2),
  add column if not exists shipment_status text,
  add column if not exists shiprocket_response jsonb;

comment on column public.orders.shipping_amount is 'Courier charge collected from customer through checkout, in INR.';
comment on column public.razorpay_checkout_intents.shipping_amount is 'Server-validated Shiprocket courier rate included in Razorpay amount, in INR.';
comment on column public.razorpay_checkout_intents.shipping_quote is 'Server-calculated parcel dimensions and selected courier snapshot.';
comment on column public.order_shipments.shiprocket_order_id is 'Shiprocket order ID returned after verified payment.';
comment on column public.order_shipments.shiprocket_shipment_id is 'Shiprocket shipment ID used for AWB assignment.';


create table if not exists public.shiprocket_shipping_quotes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  delivery_postcode text not null,
  cart_fingerprint text not null,
  parcel jsonb not null,
  couriers jsonb not null,
  declared_value numeric(12,2) not null,
  expires_at timestamptz not null default (now() + interval '15 minutes'),
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists idx_shiprocket_quotes_user_expiry
  on public.shiprocket_shipping_quotes(user_id, expires_at desc);
alter table public.shiprocket_shipping_quotes enable row level security;
-- Quotes are read/written only by server routes using the service-role client.
