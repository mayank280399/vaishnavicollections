import DeliveryLocationsManager from "@/components/admin/delivery-map/delivery-locations-manager";
import { createClient } from "@/lib/supabase/server";
import { MapPinned } from "lucide-react";

export const metadata = {
  title: "Delivery Map | Vaishnavi Collections Admin",
};

export default async function DeliveryMapAdminPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("delivery_locations")
    .select("id, city, state, latitude, longitude, is_delivered, is_public, delivered_at")
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7 px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#D4AF37]/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-[#9A7418]">
            <MapPinned className="size-3.5" /> Store operations
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#071A35] sm:text-3xl">Delivery reach map</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Manage the cities and localities where orders have been delivered. Approved locations automatically appear on the public homepage map.</p>
        </div>
      </div>

      {error ? (
        <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
          Could not load delivery locations. Apply the delivery locations migration in your Supabase project, then refresh this page.
          <p className="mt-2 text-xs text-amber-800">{error.message}</p>
        </div>
      ) : (
        <DeliveryLocationsManager initialLocations={data ?? []} />
      )}
    </div>
  );
}
