const API_BASE = "https://apiv2.shiprocket.in/v1/external";

type ShiprocketTokenResponse = { token?: string; message?: string };
type ShiprocketCourier = {
  courier_company_id?: number;
  courier_name?: string;
  rate?: number | string;
  freight_charge?: number | string;
  etd?: string;
  estimated_delivery_days?: number | string;
  [key: string]: unknown;
};

let cachedToken: { value: string; expiresAt: number } | null = null;

function credentials() {
  const email = process.env.SHIPROCKET_EMAIL;
  const password = process.env.SHIPROCKET_PASSWORD;
  if (!email || !password) throw new Error("Shiprocket is not configured. Add SHIPROCKET_EMAIL and SHIPROCKET_PASSWORD to the server environment.");
  return { email, password };
}

async function getToken() {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.value;
  const { email, password } = credentials();
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
    cache: "no-store",
  });
  const payload = await response.json() as ShiprocketTokenResponse;
  if (!response.ok || !payload.token) throw new Error(payload.message || "Shiprocket authentication failed.");
  // Shiprocket tokens are valid for 10 days. Keep a small safety margin.
  cachedToken = { value: payload.token, expiresAt: Date.now() + 9 * 24 * 60 * 60 * 1000 };
  return payload.token;
}

export async function shiprocketRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getToken();
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(init.headers || {}),
    },
    cache: "no-store",
  });
  const payload = await response.json().catch(() => ({})) as T & { message?: string; errors?: unknown };
  if (!response.ok) {
    const message = payload?.message || `Shiprocket request failed (${response.status}).`;
    throw new Error(typeof message === "string" ? message : "Shiprocket request failed.");
  }
  return payload;
}

export type ShippingPackage = {
  weightKg: number;
  lengthCm: number;
  breadthCm: number;
  heightCm: number;
};

export type CourierOption = {
  courierId: number;
  name: string;
  rate: number;
  etd: string | null;
  estimatedDays: number | null;
};

export async function getCourierOptions(args: {
  deliveryPostcode: string;
  declaredValue: number;
  parcel: ShippingPackage;
}): Promise<CourierOption[]> {
  const params = new URLSearchParams({
    pickup_postcode: process.env.SHIPROCKET_PICKUP_PIN || "110045",
    delivery_postcode: args.deliveryPostcode,
    cod: "0",
    weight: args.parcel.weightKg.toFixed(3),
    length: String(args.parcel.lengthCm),
    breadth: String(args.parcel.breadthCm),
    height: String(args.parcel.heightCm),
    declared_value: String(Math.max(1, Math.ceil(args.declaredValue))),
  });
  const payload = await shiprocketRequest<{ data?: { available_courier_companies?: ShiprocketCourier[] } }>(
    `/courier/serviceability/?${params.toString()}`,
    { method: "GET" },
  );
  const couriers = payload.data?.available_courier_companies ?? [];
  return couriers.flatMap((courier) => {
    const courierId = Number(courier.courier_company_id);
    const rate = Number(courier.rate ?? courier.freight_charge);
    if (!Number.isInteger(courierId) || !Number.isFinite(rate) || rate < 0) return [];
    const days = Number(courier.estimated_delivery_days);
    return [{
      courierId,
      name: String(courier.courier_name || "Courier"),
      rate: Math.round(rate * 100) / 100,
      etd: courier.etd ? String(courier.etd) : null,
      estimatedDays: Number.isFinite(days) && days > 0 ? days : null,
    }];
  }).sort((a, b) => a.rate - b.rate);
}
