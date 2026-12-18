-- VC flat customer shipping policy with actual courier cost tracked separately.
alter table public.orders add column if not exists actual_shipping_cost numeric(12,2) not null default 0;
alter table public.razorpay_checkout_intents add column if not exists actual_shipping_cost numeric(12,2) not null default 0;
comment on column public.orders.shipping_amount is 'Customer shipping charge in INR.';
comment on column public.orders.actual_shipping_cost is 'Actual Shiprocket courier cost paid by VC, in INR.';
comment on column public.razorpay_checkout_intents.shipping_amount is 'Customer-facing shipping charge included in Razorpay amount, in INR.';
comment on column public.razorpay_checkout_intents.actual_shipping_cost is 'Quoted actual Shiprocket courier cost, in INR.';
create or replace function public.finalize_online_order_shipping(p_order_id uuid,p_user_id uuid,p_shipping_amount numeric,p_actual_shipping_cost numeric) returns boolean language plpgsql security definer set search_path=public as $$
declare v_order public.orders%rowtype;
begin
 if auth.role() <> 'service_role' then raise exception 'Not authorized'; end if;
 if p_shipping_amount < 0 or p_actual_shipping_cost < 0 then raise exception 'Invalid shipping amount'; end if;
 select * into v_order from public.orders where id=p_order_id and user_id=p_user_id for update;
 if not found then raise exception 'Order not found'; end if;
 if v_order.payment_status <> 'PENDING' then raise exception 'Order is not pending payment'; end if;
 update public.orders set shipping_amount=round(p_shipping_amount,2), actual_shipping_cost=round(p_actual_shipping_cost,2), total_amount=round(coalesce(subtotal_amount,0)-coalesce(discount_amount,0)+p_shipping_amount,2), amount_due=round(coalesce(subtotal_amount,0)-coalesce(discount_amount,0)+p_shipping_amount,2), updated_at=now() where id=p_order_id and user_id=p_user_id;
 return true;
end; $$;
revoke all on function public.finalize_online_order_shipping(uuid,uuid,numeric,numeric) from public,anon,authenticated;
grant execute on function public.finalize_online_order_shipping(uuid,uuid,numeric,numeric) to service_role;