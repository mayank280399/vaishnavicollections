"use client";

import React from "react";
import { Loader2, Truck } from "lucide-react";
import { ArrowLeft, MapPin } from "lucide-react";

import type { FormState } from "@/lib/checkout/types";

import {
  Field,
  SectionIcon,
  StepError,
} from "./CheckoutUI";

export type ShippingCourierOption = { courierId: number; name: string; rate: number; etd: string | null; estimatedDays: number | null };

type CheckoutDeliveryStepProps = {
  shippingLoading: boolean;
  shippingError: string;
  couriers: ShippingCourierOption[];
  selectedCourierId: number | null;
  onSelectCourier: (courierId: number) => void;
  onRefreshShipping: () => void;
  form: FormState;
  error: string;
  canContinue: boolean;

  onFieldChange: (
    field: keyof FormState,
    value: string,
  ) => void;

  onBack: () => void;
  onContinue: () => void;
};

export default function CheckoutDeliveryStep({
  form,
  error,
  canContinue,
  shippingLoading,
  shippingError,
  couriers,
  selectedCourierId,
  onSelectCourier,
  onRefreshShipping,
  onFieldChange,
  onBack,
  onContinue,
}: CheckoutDeliveryStepProps) {
  return (
    <section className="rounded-[1.75rem] bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start gap-3">
        <SectionIcon>
          <MapPin className="h-5 w-5" />
        </SectionIcon>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#b89445]">
            Step 2 · Delivery
          </p>

          <h2 className="mt-1 text-lg font-bold text-slate-900">
            Where should we deliver it?
          </h2>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <Field
          label="Address"
          required
          value={form.addressLine1}
          placeholder="House / Flat / Street / Area"
          onChange={(value) =>
            onFieldChange(
              "addressLine1",
              value,
            )
          }
        />

        <Field
          label="Landmark"
          value={form.addressLine2}
          placeholder="Nearby landmark (optional)"
          onChange={(value) =>
            onFieldChange(
              "addressLine2",
              value,
            )
          }
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="City"
            required
            value={form.city}
            placeholder="Enter city"
            onChange={(value) =>
              onFieldChange(
                "city",
                value,
              )
            }
          />

          <Field
            label="State"
            required
            value={form.state}
            placeholder="Enter state"
            onChange={(value) =>
              onFieldChange(
                "state",
                value,
              )
            }
          />
        </div>

        <Field
          label="PIN code"
          required
          value={form.postalCode}
          placeholder="6-digit PIN code"
          inputMode="numeric"
          maxLength={6}
          onChange={(value) =>
            onFieldChange(
              "postalCode",
              value.replace(/\D/g, ""),
            )
          }
        />

        <div className="rounded-2xl border border-slate-200 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#071A35]"><Truck className="h-4 w-4 text-[#b89445]" /> Available delivery services</div>
          <p className="mt-1 text-xs text-slate-500">Courier options and charges are calculated for your PIN code. Choose your preferred service.</p>
          {shippingLoading ? <div className="mt-4 flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Checking courier availability…</div> : shippingError ? <div className="mt-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">{shippingError}<button type="button" onClick={onRefreshShipping} className="ml-2 font-bold underline">Try again</button></div> : couriers.length ? <div className="mt-3 space-y-2">{couriers.map((courier) => <label key={courier.courierId} className={["flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition", selectedCourierId === courier.courierId ? "border-[#D4AF37] bg-[#fffaf0]" : "border-slate-200"].join(" ")}><input type="radio" name="shiprocket-courier" checked={selectedCourierId === courier.courierId} onChange={() => onSelectCourier(courier.courierId)} /><span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-slate-800">{courier.name}</span><span className="block text-xs text-slate-500">{courier.etd ? "Estimated delivery: " + courier.etd : courier.estimatedDays ? "About " + courier.estimatedDays + " days" : "Delivery estimate provided by courier"}</span></span><span className="text-sm font-bold text-[#071A35]">₹{courier.rate.toLocaleString("en-IN")}</span></label>)}</div> : <p className="mt-3 text-xs text-slate-500">Enter your delivery address and PIN code to check courier options.</p>}
        </div>

        <StepError message={error} />

        {/* Navigation */}
        <div className="grid gap-3 sm:grid-cols-2">
          {/* Back */}
          <button
            type="button"
            onClick={onBack}
            className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />

            Back to Details
          </button>

          {/* Continue */}
          <button
            type="button"
            onClick={onContinue}
            disabled={!canContinue || shippingLoading || !couriers.length || selectedCourierId === null}
            className="flex items-center justify-center gap-2 rounded-2xl bg-[#0f1f3d] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#172b52] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          >
            Continue to Place Order

            <ArrowLeft className="h-4 w-4 rotate-180" />
          </button>
        </div>

        {!canContinue && (
          <p className="text-center text-xs text-slate-400">
            Complete your address, city, state, PIN code and select a courier to continue.
          </p>
        )}
      </div>
    </section>
  );
}
