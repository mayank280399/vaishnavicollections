"use client";

import { useState } from "react";
import { Check, Loader2, MapPin, Pencil, Plus, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Location = {
  id: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  is_delivered: boolean;
  is_public: boolean;
  delivered_at: string | null;
};

type Draft = {
  city: string;
  state: string;
  latitude: string;
  longitude: string;
  is_delivered: boolean;
  is_public: boolean;
  delivered_at: string;
};

const emptyDraft: Draft = {
  city: "",
  state: "",
  latitude: "",
  longitude: "",
  is_delivered: false,
  is_public: true,
  delivered_at: "",
};

export default function DeliveryLocationsManager({ initialLocations }: { initialLocations: Location[] }) {
  const supabase = createClient();
  const [locations, setLocations] = useState(initialLocations);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function startEdit(location: Location) {
    setEditingId(location.id);
    setDraft({
      city: location.city,
      state: location.state,
      latitude: String(location.latitude),
      longitude: String(location.longitude),
      is_delivered: location.is_delivered,
      is_public: location.is_public,
      delivered_at: location.delivered_at ?? "",
    });
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setDraft(emptyDraft);
    setError("");
  }

  async function saveLocation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    const latitude = Number(draft.latitude);
    const longitude = Number(draft.longitude);
    if (!draft.city.trim() || !draft.state.trim() || !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      setError("Enter a city, state and valid map coordinates.");
      setSaving(false);
      return;
    }
    if (latitude < 6 || latitude > 38 || longitude < 67 || longitude > 98) {
      setError("Please enter coordinates within India.");
      setSaving(false);
      return;
    }

    const payload = {
      city: draft.city.trim(),
      state: draft.state.trim(),
      latitude,
      longitude,
      is_delivered: draft.is_delivered,
      is_public: draft.is_public,
      delivered_at: draft.delivered_at || null,
    };

    const result = editingId
      ? await supabase.from("delivery_locations").update(payload).eq("id", editingId).select().single()
      : await supabase.from("delivery_locations").insert(payload).select().single();

    if (result.error) {
      setError(result.error.message || "Could not save this location.");
      setSaving(false);
      return;
    }

    setLocations((current) => editingId
      ? current.map((item) => item.id === editingId ? result.data as Location : item)
      : [...current, result.data as Location].sort((a, b) => a.city.localeCompare(b.city))
    );
    setMessage(editingId ? "Delivery location updated." : "Delivery location added.");
    resetForm();
    setSaving(false);
  }

  async function deleteLocation(id: string) {
    if (!window.confirm("Delete this delivery location? This will also remove its pin and route from the public map.")) return;
    setDeletingId(id);
    setError("");
    const { error: deleteError } = await supabase.from("delivery_locations").delete().eq("id", id);
    if (deleteError) {
      setError(deleteError.message);
    } else {
      setLocations((current) => current.filter((item) => item.id !== id));
      setMessage("Delivery location deleted.");
      if (editingId === id) resetForm();
    }
    setDeletingId(null);
  }

  async function toggleDelivered(location: Location) {
    const nextValue = !location.is_delivered;
    const { data, error: updateError } = await supabase
      .from("delivery_locations")
      .update({ is_delivered: nextValue })
      .eq("id", location.id)
      .select()
      .single();
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setLocations((current) => current.map((item) => item.id === location.id ? data as Location : item));
  }

  const fieldClass = "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20";

  return (
    <div className="space-y-7">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Total locations</p>
          <p className="mt-2 text-3xl font-semibold text-[#071A35]">{locations.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Delivered</p>
          <p className="mt-2 text-3xl font-semibold text-[#071A35]">{locations.filter((item) => item.is_delivered).length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Visible on website</p>
          <p className="mt-2 text-3xl font-semibold text-[#071A35]">{locations.filter((item) => item.is_delivered && item.is_public).length}</p>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#B18A22]">{editingId ? "Edit destination" : "Add destination"}</p>
            <h2 className="mt-1 text-xl font-semibold text-[#071A35]">{editingId ? "Update delivery location" : "Add a delivered location"}</h2>
            <p className="mt-1 text-sm text-slate-500">Use city or locality coordinates only. Never enter a customer’s home address.</p>
          </div>
          {editingId && <button type="button" onClick={resetForm} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Cancel editing"><X className="size-5" /></button>}
        </div>

        <form onSubmit={saveLocation} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">City / locality
              <input required value={draft.city} onChange={(event) => setDraft({ ...draft, city: event.target.value })} placeholder="e.g. Ghughudanga, Kolkata" className={fieldClass} />
            </label>
            <label className="text-sm font-medium text-slate-700">State
              <input required value={draft.state} onChange={(event) => setDraft({ ...draft, state: event.target.value })} placeholder="e.g. West Bengal" className={fieldClass} />
            </label>
            <label className="text-sm font-medium text-slate-700">Latitude
              <input required type="number" step="any" min="6" max="38" value={draft.latitude} onChange={(event) => setDraft({ ...draft, latitude: event.target.value })} placeholder="e.g. 22.5553" className={fieldClass} />
            </label>
            <label className="text-sm font-medium text-slate-700">Longitude
              <input required type="number" step="any" min="67" max="98" value={draft.longitude} onChange={(event) => setDraft({ ...draft, longitude: event.target.value })} placeholder="e.g. 88.3558" className={fieldClass} />
            </label>
            <label className="text-sm font-medium text-slate-700">Delivered date <span className="font-normal text-slate-400">(optional)</span>
              <input type="date" value={draft.delivered_at} onChange={(event) => setDraft({ ...draft, delivered_at: event.target.value })} className={fieldClass} />
            </label>
          </div>

          <div className="flex flex-wrap gap-5">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={draft.is_delivered} onChange={(event) => setDraft({ ...draft, is_delivered: event.target.checked })} className="size-4 accent-[#071A35]" />
              Mark as delivered
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={draft.is_public} onChange={(event) => setDraft({ ...draft, is_public: event.target.checked })} className="size-4 accent-[#071A35]" />
              Show on public map
            </label>
          </div>

          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          {message && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p>}

          <div className="flex flex-wrap gap-3">
            <button disabled={saving} type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#071A35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#102b4e] disabled:opacity-60">
              {saving ? <Loader2 className="size-4 animate-spin" /> : editingId ? <Check className="size-4" /> : <Plus className="size-4" />}
              {saving ? "Saving…" : editingId ? "Save changes" : "Add location"}
            </button>
            {editingId && <button type="button" onClick={resetForm} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>}
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
          <h2 className="text-lg font-semibold text-[#071A35]">Delivery locations</h2>
          <p className="mt-1 text-sm text-slate-500">Only locations marked delivered and public appear on the website.</p>
        </div>
        {locations.length ? (
          <div className="divide-y divide-slate-100">
            {locations.map((location) => (
              <div key={location.id} className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#071A35]/5 text-[#B18A22]"><MapPin className="size-5" /></div>
                  <div className="min-w-0">
                    <p className="font-semibold text-[#071A35]">{location.city}</p>
                    <p className="text-sm text-slate-500">{location.state} · {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <span className={location.is_delivered ? "rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700" : "rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700"}>{location.is_delivered ? "Delivered" : "Not delivered"}</span>
                      <span className={location.is_public ? "rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700" : "rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500"}>{location.is_public ? "Public" : "Hidden"}</span>
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button type="button" onClick={() => toggleDelivered(location)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">{location.is_delivered ? "Mark pending" : "Mark delivered"}</button>
                  <button type="button" onClick={() => startEdit(location)} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50" aria-label={`Edit ${location.city}`}><Pencil className="size-4" /></button>
                  <button type="button" disabled={deletingId === location.id} onClick={() => deleteLocation(location.id)} className="rounded-lg border border-red-100 p-2 text-red-600 hover:bg-red-50 disabled:opacity-50" aria-label={`Delete ${location.city}`}><Trash2 className="size-4" /></button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-6 py-12 text-center text-sm text-slate-500">No delivery locations yet. Add your first confirmed destination above.</div>
        )}
      </section>
    </div>
  );
}
