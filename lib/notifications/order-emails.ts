import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { getSiteUrl } from "@/lib/site-url";
import { sendTransactionalEmail } from "@/lib/email/resend";

type OrderEmailData = {
  id: string;
  order_number: string | null;
  user_id: string | null;
  customer_name: string | null;
  total_amount: number | string | null;
  shipping_city: string | null;
  shipping_state: string | null;
  payment_status: string | null;
  status: string | null;
};

type OrderItem = {
  product_name: string;
  quantity: number;
  total_price: number | string;
};

function escapeHtml(value: unknown) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character] || character);
}

function money(value: number | string | null) {
  const amount = Number(value ?? 0);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

function emailLayout(title: string, content: string, actionUrl: string, actionLabel: string) {
  const safeUrl = escapeHtml(actionUrl);
  return `
    <div style="margin:0;padding:28px 12px;background:#f5f6f8;font-family:Arial,sans-serif;color:#172033">
      <div style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #e8eaf0;border-radius:14px;overflow:hidden">
        <div style="padding:22px 28px;background:#071A35;color:#ffffff">
          <div style="font-size:12px;letter-spacing:2px;color:#D4AF37;font-weight:700">VAISHNAVI COLLECTIONS</div>
          <h1 style="margin:10px 0 0;font-size:22px;line-height:1.35">${escapeHtml(title)}</h1>
        </div>
        <div style="padding:26px 28px;line-height:1.65;font-size:14px">${content}
          <p style="margin:26px 0 8px">
            <a href="${safeUrl}" style="display:inline-block;padding:12px 18px;background:#071A35;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:700">${escapeHtml(actionLabel)}</a>
          </p>
        </div>
        <div style="padding:16px 28px;background:#fafafa;border-top:1px solid #eee;color:#687083;font-size:12px">
          Thank you for choosing Vaishnavi Collections.
        </div>
      </div>
    </div>`;
}

async function loadOrder(orderId: string) {
  const admin = createAdminClient();
  const { data: order, error } = await admin
    .from("orders")
    .select("id, order_number, user_id, customer_name, total_amount, shipping_city, shipping_state, payment_status, status")
    .eq("id", orderId)
    .maybeSingle();

  if (error || !order) {
    console.error("Order email could not load order:", error?.message || "Order not found.");
    return null;
  }

  const { data: items, error: itemsError } = await admin
    .from("order_items")
    .select("product_name, quantity, total_price")
    .eq("order_id", orderId);

  if (itemsError) {
    console.error("Order email could not load order items:", itemsError.message);
  }

  return {
    order: order as OrderEmailData,
    items: (items ?? []) as OrderItem[],
  };
}

async function getCustomerEmail(userId: string | null) {
  if (!userId) return null;
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.getUserById(userId);
  if (error) {
    console.error("Order email customer lookup failed:", error.message);
    return null;
  }
  return data.user?.email?.trim().toLowerCase() || null;
}

async function getAdminEmails() {
  const admin = createAdminClient();
  const configured = (process.env.ORDER_ADMIN_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

  const { data: profiles, error } = await admin
    .from("profiles")
    .select("id")
    .in("role", ["ADMIN", "OWNER", "STAFF"]);

  if (error) {
    console.error("Order email admin lookup failed:", error.message);
    return [...new Set(configured)];
  }

  const profileEmails = await Promise.all((profiles ?? []).map(async (profile: { id: string }) => {
    const { data } = await admin.auth.admin.getUserById(profile.id);
    return data.user?.email?.trim().toLowerCase() || null;
  }));

  return [...new Set([...configured, ...profileEmails.filter((email): email is string => Boolean(email))])];
}

function renderItems(items: OrderItem[]) {
  if (!items.length) return "<p>Order items are available in your account.</p>";
  return `
    <table role="presentation" style="width:100%;border-collapse:collapse;margin:18px 0">
      <tbody>${items.map((item) => `
        <tr>
          <td style="padding:9px 0;border-bottom:1px solid #eee">${escapeHtml(item.product_name)} × ${Number(item.quantity) || 0}</td>
          <td style="padding:9px 0;border-bottom:1px solid #eee;text-align:right;white-space:nowrap">${money(item.total_price)}</td>
        </tr>`).join("")}</tbody>
    </table>`;
}

export async function sendAdminNewOrderEmail(orderId: string) {
  const loaded = await loadOrder(orderId);
  if (!loaded) return false;
  const { order, items } = loaded;
  const recipients = await getAdminEmails();
  if (!recipients.length) {
    console.warn("New-order email skipped: no ADMIN/OWNER email addresses found. Set ORDER_ADMIN_EMAILS if needed.");
    return false;
  }

  const orderNumber = order.order_number || order.id;
  const siteUrl = getSiteUrl();
  const content = `
    <p>A new online order has been placed.</p>
    <p><strong>Order:</strong> ${escapeHtml(orderNumber)}<br>
    <strong>Customer:</strong> ${escapeHtml(order.customer_name || "Customer")}<br>
    <strong>Location:</strong> ${escapeHtml([order.shipping_city, order.shipping_state].filter(Boolean).join(", ") || "Not provided")}<br>
    <strong>Total:</strong> ${money(order.total_amount)}<br>
    <strong>Payment:</strong> ${escapeHtml(order.payment_status || "PENDING")}</p>
    ${renderItems(items)}`;
  const html = emailLayout("New order received", content, `${siteUrl}/admin/orders`, "View orders");
  const text = `New order ${orderNumber}. Customer: ${order.customer_name || "Customer"}. Total: ${money(order.total_amount)}. Payment: ${order.payment_status || "PENDING"}. View: ${siteUrl}/admin/orders`;
  return sendTransactionalEmail({ to: recipients, subject: `New order ${orderNumber} | Vaishnavi Collections`, html, text });
}

export async function sendOrderPaymentEmails(orderId: string) {
  const loaded = await loadOrder(orderId);
  if (!loaded) return;
  const { order, items } = loaded;
  const orderNumber = order.order_number || order.id;
  const siteUrl = getSiteUrl();
  const customerEmail = await getCustomerEmail(order.user_id);
  const content = `
    <p>Hi ${escapeHtml(order.customer_name || "there")},</p>
    <p>Your payment has been verified and your order is confirmed with Vaishnavi Collections.</p>
    <p><strong>Order:</strong> ${escapeHtml(orderNumber)}<br><strong>Payment status:</strong> PAID<br><strong>Total paid:</strong> ${money(order.total_amount)}</p>
    ${renderItems(items)}`;

  if (customerEmail) {
    await sendTransactionalEmail({
      to: [customerEmail],
      subject: `Payment received for order ${orderNumber}`,
      html: emailLayout("Payment successful", content, `${siteUrl}/orders/${encodeURIComponent(order.id)}`, "View your order"),
      text: `Payment received for order ${orderNumber}. Amount: ${money(order.total_amount)}. View: ${siteUrl}/orders/${encodeURIComponent(order.id)}`,
    });
  }

  const admins = await getAdminEmails();
  if (admins.length) {
    const adminContent = `<p>Payment has been verified for order <strong>${escapeHtml(orderNumber)}</strong>.</p><p>Customer: ${escapeHtml(order.customer_name || "Customer")}<br>Total: ${money(order.total_amount)}</p>${renderItems(items)}`;
    await sendTransactionalEmail({
      to: admins,
      subject: `Payment received for order ${orderNumber}`,
      html: emailLayout("Payment received", adminContent, `${siteUrl}/admin/orders`, "View orders"),
      text: `Payment received for order ${orderNumber}. Total: ${money(order.total_amount)}. View: ${siteUrl}/admin/orders`,
    });
  }
}

export async function sendCustomerOrderStatusEmail(orderId: string) {
  const loaded = await loadOrder(orderId);
  if (!loaded) return;
  const { order } = loaded;
  const customerEmail = await getCustomerEmail(order.user_id);
  if (!customerEmail) return;

  const status = String(order.status || "").toUpperCase();
  const labels: Record<string, { title: string; message: string }> = {
    CONFIRMED: { title: "Order confirmed", message: "Your order has been confirmed by our team." },
    PROCESSING: { title: "Your order is being prepared", message: "We are preparing your order." },
    SHIPPED: { title: "Your order has been shipped", message: "Your order is on its way." },
    OUT_FOR_DELIVERY: { title: "Out for delivery", message: "Your order is out for delivery." },
    DELIVERED: { title: "Order delivered", message: "Your order has been marked as delivered. Thank you for shopping with us!" },
    CANCELLED: { title: "Order cancelled", message: "Your order has been cancelled. Please contact us if you need help." },
  };
  const message = labels[status];
  if (!message) return;

  const orderNumber = order.order_number || order.id;
  const siteUrl = getSiteUrl();
  const content = `<p>Hi ${escapeHtml(order.customer_name || "there")},</p><p>${escapeHtml(message.message)}</p><p><strong>Order:</strong> ${escapeHtml(orderNumber)}<br><strong>Status:</strong> ${escapeHtml(status)}</p>`;
  await sendTransactionalEmail({
    to: [customerEmail],
    subject: `${message.title} - order ${orderNumber}`,
    html: emailLayout(message.title, content, `${siteUrl}/orders/${encodeURIComponent(order.id)}`, "View your order"),
    text: `${message.title}. Order ${orderNumber}. ${message.message} View: ${siteUrl}/orders/${encodeURIComponent(order.id)}`,
  });
}
