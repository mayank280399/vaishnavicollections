import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCourierOptions, type ShippingPackage } from "@/lib/shiprocket/client";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ success: false, error: "Please sign in to calculate delivery." }, { status: 401 });

    const body = await request.json();
    const postalCode = String(body?.postalCode || "").trim();
    const items = Array.isArray(body?.items) ? body.items : [];
    if (!/^\d{6}$/.test(postalCode) || !items.length) {
      return NextResponse.json({ success: false, error: "Enter a valid delivery PIN code and add items to your bag." }, { status: 400 });
    }

    const quantities = new Map<string, number>();
    for (const item of items) {
      const id = String(item?.productId || "").trim();
      const quantity = Number(item?.quantity);
      if (!id || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
        return NextResponse.json({ success: false, error: "The cart contains an invalid item or quantity." }, { status: 400 });
      }
      quantities.set(id, (quantities.get(id) || 0) + quantity);
    }

    const { data: products, error } = await supabase
      .from("products")
      .select("id,shipping_weight_grams,weight_grams,package_length_cm,package_width_cm,package_height_cm,selling_price,online_price,online_enabled,visibility")
      .in("id", [...quantities.keys()]);
    if (error) throw error;
    if (!products || products.length !== quantities.size) {
      return NextResponse.json({ success: false, error: "A product in your bag is no longer available." }, { status: 409 });
    }

    let totalWeightGrams = 0;
    let declaredValue = 0;
    let packedLength = 0;
    let packedBreadth = 0;
    let packedHeight = 0;

    for (const product of products) {
      if (product.visibility !== "PUBLISHED" && product.visibility !== "PUBLIC") {
        return NextResponse.json({ success: false, error: "A product in your bag is not available for online purchase." }, { status: 409 });
      }
      const quantity = quantities.get(product.id)!;
      const weight = Number(product.shipping_weight_grams ?? product.weight_grams);
      const length = Number(product.package_length_cm);
      const breadth = Number(product.package_width_cm);
      const height = Number(product.package_height_cm);
      if (![weight, length, breadth, height].every(Number.isFinite) || weight <= 0 || length <= 0 || breadth <= 0 || height <= 0) {
        return NextResponse.json({
          success: false,
          error: "Shipping details are missing for one or more products. Please contact Vaishnavi Collections so we can confirm delivery for this bag.",
          code: "SHIPPING_DATA_MISSING",
        }, { status: 422 });
      }
      totalWeightGrams += weight * quantity;
      packedLength += length * quantity;
      packedBreadth = Math.max(packedBreadth, breadth);
      packedHeight = Math.max(packedHeight, height);
      const unitPrice = product.online_enabled && Number(product.online_price) > 0 ? Number(product.online_price) : Number(product.selling_price);
      declaredValue += unitPrice * quantity;
    }

    // Conservative single-parcel arrangement: pack each item's measured parcel
    // along the length axis; keep the largest cross-section and total weight.
    // This avoids the unsafe practice of summing all three dimensions.
    const parcel: ShippingPackage = {
      weightKg: Math.max(0.1, totalWeightGrams / 1000),
      lengthCm: Math.max(1, Math.ceil(packedLength + 2)),
      breadthCm: Math.max(1, Math.ceil(packedBreadth + 2)),
      heightCm: Math.max(1, Math.ceil(packedHeight + 2)),
    };
    const couriers = await getCourierOptions({ deliveryPostcode: postalCode, declaredValue, parcel });
    if (!couriers.length) return NextResponse.json({ success: false, error: "No prepaid courier services are available for this PIN code and parcel." }, { status: 422 });
    const cartFingerprint = createHash("sha256").update([...quantities.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([id, qty]) => `${id}:${qty}`).join("|")).digest("hex");
    const admin = createAdminClient();
    const { data: quote, error: quoteError } = await admin.from("shiprocket_shipping_quotes").insert({
      user_id: user.id, delivery_postcode: postalCode, cart_fingerprint: cartFingerprint,
      parcel, couriers, declared_value: declaredValue,
      expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    }).select("id,expires_at").single();
    if (quoteError || !quote) throw new Error("Unable to save the delivery quote. Please retry.");
    return NextResponse.json({ success: true, quoteId: quote.id, expiresAt: quote.expires_at, pickupPostcode: process.env.SHIPROCKET_PICKUP_PIN || "110045", parcel, couriers });
  } catch (error) {
    console.error("Shiprocket shipping quote failed:", error);
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Unable to calculate delivery options right now." }, { status: 502 });
  }
}
