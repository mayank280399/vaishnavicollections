"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Item = {
  id: string;
  linked_product_id: string | null;
  name: string;
  slug: string;
  category: string;
  description: string | null;
  meta_title: string | null;
  meta_description: string | null;
  available_options: string | null;
  customizable: boolean;
  image_urls: string[];
  whatsapp_number: string;
  sort_order: number;
  status: "DRAFT" | "PUBLISHED" | "HIDDEN";
  prices_include_gst?: boolean | null;
  shipping_included?: boolean | null;
  custom_brand_tags_available?: boolean | null;
  created_at: string;
};
type PricingSlab = {
  id?: string;
  size_label: string;
  min_quantity: number;
  max_quantity: number | null;
  price: number;
  price_unit: "PIECE" | "DOZEN" | "PACK";
  sort_order: number;
};
type Draft = Omit<Item, "id" | "created_at"> & {
  pricing_slabs: PricingSlab[];
  prices_include_gst: boolean;
  shipping_included: boolean;
  custom_brand_tags_available: boolean;
};
const emptyDraft: Draft = {
  linked_product_id: null, name: "", slug: "", category: "Scrunchies", description: "", meta_title: "", meta_description: "",
  available_options: "", customizable: false, image_urls: [], whatsapp_number: "",
  sort_order: 0, status: "DRAFT", pricing_slabs: [], prices_include_gst: false,
  shipping_included: false, custom_brand_tags_available: false,
};
const inputClass = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20";

export default function WholesaleCatalogueAdminPage() {
  const supabase = useMemo(() => createClient(), []);
  const [items, setItems] = useState<Item[]>([]);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingLoading, setEditingLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error: resultError } = await supabase
      .from("wholesale_catalogue_items")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (resultError) setError(resultError.message);
    else setItems((data ?? []) as Item[]);
    setLoading(false);
  }, [supabase]);

  useEffect(() => { void load(); }, [load]);

  function makeSlug(value: string) {
    return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 180);
  }

  function startNew() {
    setEditorOpen(true);
    setDraft({ ...emptyDraft, sort_order: items.length });
    setEditingId(null);
    setError("");
    setNotice("");
  }
  async function startEdit(item: Item) {
    setEditingLoading(true);
    setError("");
    setNotice("");
    const { id, created_at, ...rest } = item;
    const { data: slabs, error: slabError } = await supabase
      .from("wholesale_catalogue_pricing")
      .select("*")
      .eq("catalogue_item_id", id)
      .order("sort_order", { ascending: true });

    if (slabError) {
      setEditingLoading(false);
      setError(`Could not load pricing slabs. Editing was stopped to avoid accidentally deleting existing prices: ${slabError.message}`);
      return;
    }

    // Populate the complete draft before opening the editor so typing cannot
    // be overwritten by a late pricing response.
    setDraft({
      ...rest,
      image_urls: [...(item.image_urls ?? [])],
      pricing_slabs: (slabs ?? []).map((row: { id: string; size_label: string; min_quantity: number; max_quantity: number | null; price: number | string; price_unit: PricingSlab["price_unit"]; sort_order: number }) => ({
        id: row.id,
        size_label: row.size_label,
        min_quantity: row.min_quantity,
        max_quantity: row.max_quantity,
        price: Number(row.price),
        price_unit: row.price_unit,
        sort_order: row.sort_order,
      })),
      prices_include_gst: item.prices_include_gst ?? false,
      shipping_included: item.shipping_included ?? false,
      custom_brand_tags_available: item.custom_brand_tags_available ?? false,
    });
    setEditingId(id);
    setEditingLoading(false);
    setEditorOpen(true);
  }
  function closeEditor() {
    setEditorOpen(false);
    setEditingId(null);
    setEditingLoading(false);
    setDraft(emptyDraft);
  }

  async function uploadImage(file: File) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Use JPG, PNG or WEBP images.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Each image must be 5 MB or less.");
      return;
    }
    setUploading(true);
    setError("");
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `wholesale-catalogue/${crypto.randomUUID()}.${ext}`;
    const { error: uploadError } = await supabase.storage.from("product-images").upload(path, file, {
      cacheControl: "3600", upsert: false, contentType: file.type,
    });
    if (uploadError) setError(uploadError.message);
    else {
      const { data } = supabase.storage.from("product-images").getPublicUrl(path);
      setDraft(current => ({ ...current, image_urls: [...current.image_urls, data.publicUrl] }));
    }
    setUploading(false);
  }

  async function save() {
    setError("");
    setNotice("");
    const phone = draft.whatsapp_number.replace(/\D/g, "");
    if (!draft.name.trim()) return setError("Enter a product name.");
    const slug = makeSlug(draft.slug || draft.name);
    if (!slug) return setError("Enter a valid URL slug.");
    if (!phone || phone.length < 10 || phone.length > 15) return setError("Enter a valid WhatsApp number with country code, e.g. 919876543210.");
    if (draft.status === "PUBLISHED" && draft.image_urls.length === 0) return setError("Add at least one product image before publishing.");
    setSaving(true);
    if (draft.pricing_slabs.some(row => !row.size_label.trim() || row.min_quantity < 1 || row.price <= 0 || (row.max_quantity !== null && row.max_quantity < row.min_quantity))) {
      setSaving(false);
      return setError("Check each pricing slab: size, quantities and price must be valid.");
    }
    const { pricing_slabs, ...itemFields } = draft;
    const payload = {
      ...itemFields, name: draft.name.trim(), slug, whatsapp_number: phone,
      prices_include_gst: draft.prices_include_gst, shipping_included: draft.shipping_included,
      custom_brand_tags_available: draft.custom_brand_tags_available,
    };
    let itemId = editingId;
    const result = editingId
      ? await supabase.from("wholesale_catalogue_items").update(payload).eq("id", editingId).select("*").single()
      : await supabase.from("wholesale_catalogue_items").insert(payload).select("*").single();
    if (result.error) {
      setError(`Could not save catalogue product: ${result.error.message}. Check that your account has OWNER or ADMIN access and that the catalogue migrations have been applied.`);
    } else if (!result.data?.id) {
      setError("Supabase did not return the saved catalogue item. The update was not confirmed, so pricing was left unchanged.");
    } else if (result.data.slug !== slug) {
      setError(`The database returned the old URL slug ("${result.data.slug}") instead of the new slug ("${slug}"). The item was not treated as saved. Please check the database update trigger or the deployed admin version.`);
    } else {
      itemId = result.data.id;
      // Reflect the database response in the list rather than relying on a
      // later list refresh to make the edit appear saved.
      setItems(current => editingId
        ? current.map(existing => existing.id === itemId ? result.data as Item : existing)
        : [result.data as Item, ...current]);
      let pricingSaveError: string | null = null;
      if (itemId) {
        const { error: clearError } = await supabase.from("wholesale_catalogue_pricing").delete().eq("catalogue_item_id", itemId);
        if (clearError) pricingSaveError = clearError.message;
        else if (pricing_slabs.length) {
          const { error: pricingError } = await supabase.from("wholesale_catalogue_pricing").insert(pricing_slabs.map((row, index) => ({
            catalogue_item_id: itemId, size_label: row.size_label.trim(), min_quantity: row.min_quantity,
            max_quantity: row.max_quantity, price: row.price, price_unit: row.price_unit, sort_order: index,
          })));
          if (pricingError) pricingSaveError = pricingError.message;
        }
      }
      if (pricingSaveError) setError(pricingSaveError);
      else {
        setNotice("Catalogue item and pricing saved.");
        closeEditor();
        await load();
      }
    }
    setSaving(false);
  }

  async function remove(item: Item) {
    if (!window.confirm(`Delete "${item.name}" from the wholesale catalogue?`)) return;
    const { error: deleteError } = await supabase.from("wholesale_catalogue_items").delete().eq("id", item.id);
    if (deleteError) setError(deleteError.message);
    else setItems(current => current.filter(row => row.id !== item.id));
  }

  async function changeStatus(item: Item, status: Item["status"]) {
    const { error: updateError } = await supabase.from("wholesale_catalogue_items").update({ status }).eq("id", item.id);
    if (updateError) setError(updateError.message);
    else setItems(current => current.map(row => row.id === item.id ? { ...row, status } : row));
  }

  return <main className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#A78325]">Storefront management</p><h1 className="mt-1 text-2xl font-bold text-[#071A35]">Wholesale Catalogue</h1><p className="mt-1 text-sm text-slate-500">Manage the individual designs shown on your wholesale page.</p></div>
      <button onClick={startNew} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#071A35] px-4 text-sm font-semibold text-white"><Plus size={16}/> Add catalogue product</button>
    </div>
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {notice && <p className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</p>}
    {editorOpen ? <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between"><div><h2 className="text-lg font-bold text-[#071A35]">{editingId ? "Edit catalogue product" : "New catalogue product"}</h2>{editingLoading ? <p className="mt-1 text-xs text-slate-500">Loading saved pricing details…</p> : null}</div><button onClick={closeEditor} aria-label="Close editor" className="rounded-lg p-2 hover:bg-slate-100"><X size={18}/></button></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold text-slate-700">Product / design name *<input className={inputClass} value={draft.name} onChange={e=>setDraft(d=>({...d,name:e.target.value,slug:d.slug || makeSlug(e.target.value)}))} placeholder="e.g. Tulip Scrunchie"/></label>
        <label className="text-sm font-semibold text-slate-700">URL slug *<input className={inputClass} value={draft.slug} onChange={e=>setDraft(d=>({...d,slug:e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,"-").replace(/-+/g,"-").replace(/^-|-$/g,"")}))} placeholder="premium-satin-scrunchie"/><span className="mt-1 block text-xs font-normal text-slate-500">Page URL: /wholesale/{draft.slug || "your-product-slug"}</span></label>
        <label className="text-sm font-semibold text-slate-700">Category<select className={inputClass} value={draft.category} onChange={e=>setDraft(d=>({...d,category:e.target.value}))}>{["Scrunchies","Bows","Hair Clips","Other Hair Accessories"].map(v=><option key={v}>{v}</option>)}</select></label>
        <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Short description<textarea className={inputClass} rows={2} value={draft.description ?? ""} onChange={e=>setDraft(d=>({...d,description:e.target.value}))} placeholder="Briefly describe this design."/></label>
        <div className="sm:col-span-2 rounded-xl border border-[#D4AF37]/40 bg-[#fbfaf7] p-4">
          <h3 className="text-sm font-extrabold text-[#071A35]">Search engine metadata</h3>
          <p className="mt-1 text-xs leading-5 text-slate-500">Optional custom metadata for this product page and social previews. Leave blank to generate it automatically.</p>
          <label className="mt-3 block text-sm font-semibold text-slate-700">Meta title<input className={inputClass} maxLength={70} value={draft.meta_title ?? ""} onChange={e=>setDraft(d=>({...d,meta_title:e.target.value}))} placeholder="Product name + Wholesale | Vaishnavi Collections"/><span className="mt-1 block text-right text-xs font-normal text-slate-500">{(draft.meta_title ?? "").length}/70 characters</span></label>
          <label className="mt-3 block text-sm font-semibold text-slate-700">Meta description<textarea className={inputClass} rows={3} maxLength={160} value={draft.meta_description ?? ""} onChange={e=>setDraft(d=>({...d,meta_description:e.target.value}))} placeholder="Describe this product for people searching for wholesale hair accessories."/><span className="mt-1 block text-right text-xs font-normal text-slate-500">{(draft.meta_description ?? "").length}/160 characters</span></label>
        </div>
        <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Available options<textarea className={inputClass} rows={2} value={draft.available_options ?? ""} onChange={e=>setDraft(d=>({...d,available_options:e.target.value}))} placeholder="e.g. Satin / organza; multiple colours; size options."/></label>
        <label className="text-sm font-semibold text-slate-700">WhatsApp number (with country code) *<input className={inputClass} value={draft.whatsapp_number} onChange={e=>setDraft(d=>({...d,whatsapp_number:e.target.value}))} placeholder="919876543210" inputMode="numeric"/></label>
        <label className="text-sm font-semibold text-slate-700">Display order<input className={inputClass} type="number" min="0" value={draft.sort_order} onChange={e=>setDraft(d=>({...d,sort_order:Number(e.target.value)}))}/></label>
        <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={draft.customizable} onChange={e=>setDraft(d=>({...d,customizable:e.target.checked}))}/> Customisation can be discussed</label>
        <label className="text-sm font-semibold text-slate-700">Visibility<select className={inputClass} value={draft.status} onChange={e=>setDraft(d=>({...d,status:e.target.value as Draft["status"]}))}><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="HIDDEN">Hidden</option></select></label>

        <div className="sm:col-span-2 rounded-xl border border-[#D4AF37]/40 bg-[#fbfaf7] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><h3 className="text-sm font-extrabold text-[#071A35]">Wholesale pricing & MOQ</h3><p className="mt-1 text-xs text-slate-500">Add size-wise rates and quantity slabs. The lowest rate will appear as the card starting price.</p></div>
            <button type="button" onClick={() => setDraft(d => ({ ...d, pricing_slabs: [...d.pricing_slabs, { size_label: "", min_quantity: 25, max_quantity: null, price: 0, price_unit: "PIECE", sort_order: d.pricing_slabs.length }] }))} className="rounded-lg border border-[#D4AF37] px-3 py-2 text-xs font-bold text-[#071A35]">+ Add pricing slab</button>
          </div>
          {draft.pricing_slabs.length === 0 ? <p className="mt-3 rounded-lg bg-white p-3 text-xs text-slate-500">No public pricing added. The product page will continue to invite customers to enquire for a quote.</p> : <div className="mt-3 space-y-3">{draft.pricing_slabs.map((slab, index) => <div key={index} className="grid gap-2 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-6">
            <label className="text-xs font-semibold text-slate-600 sm:col-span-2">Size / variant<input className={inputClass} value={slab.size_label} onChange={e=>setDraft(d=>({...d,pricing_slabs:d.pricing_slabs.map((r,i)=>i===index?{...r,size_label:e.target.value}:r)}))} placeholder="Small / Mini"/></label>
            <label className="text-xs font-semibold text-slate-600">Min qty<input type="number" min="1" className={inputClass} value={slab.min_quantity} onChange={e=>setDraft(d=>({...d,pricing_slabs:d.pricing_slabs.map((r,i)=>i===index?{...r,min_quantity:Number(e.target.value)}:r)}))}/></label>
            <label className="text-xs font-semibold text-slate-600">Max qty<input type="number" min="1" className={inputClass} placeholder="No limit" value={slab.max_quantity ?? ""} onChange={e=>setDraft(d=>({...d,pricing_slabs:d.pricing_slabs.map((r,i)=>i===index?{...r,max_quantity:e.target.value?Number(e.target.value):null}:r)}))}/></label>
            <label className="text-xs font-semibold text-slate-600">Price (₹)<input type="number" min="0.01" step="0.01" className={inputClass} value={slab.price || ""} onChange={e=>setDraft(d=>({...d,pricing_slabs:d.pricing_slabs.map((r,i)=>i===index?{...r,price:Number(e.target.value)}:r)}))}/></label>
            <div className="flex items-end gap-2"><select aria-label="Price unit" className={inputClass} value={slab.price_unit} onChange={e=>setDraft(d=>({...d,pricing_slabs:d.pricing_slabs.map((r,i)=>i===index?{...r,price_unit:e.target.value as PricingSlab["price_unit"]}:r)}))}><option value="PIECE">/ pc</option><option value="DOZEN">/ dozen</option><option value="PACK">/ pack</option></select><button type="button" aria-label="Remove pricing slab" onClick={()=>setDraft(d=>({...d,pricing_slabs:d.pricing_slabs.filter((_,i)=>i!==index)}))} className="mb-0.5 rounded-lg border border-red-100 p-2 text-red-600"><Trash2 size={15}/></button></div>
          </div>)}</div>}
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <label className="flex items-center gap-2 text-xs text-slate-700"><input type="checkbox" checked={draft.prices_include_gst} onChange={e=>setDraft(d=>({...d,prices_include_gst:e.target.checked}))}/> Prices include GST</label>
            <label className="flex items-center gap-2 text-xs text-slate-700"><input type="checkbox" checked={draft.shipping_included} onChange={e=>setDraft(d=>({...d,shipping_included:e.target.checked}))}/> Shipping included</label>
            <label className="flex items-center gap-2 text-xs text-slate-700"><input type="checkbox" checked={draft.custom_brand_tags_available} onChange={e=>setDraft(d=>({...d,custom_brand_tags_available:e.target.checked}))}/> Custom brand tags can be discussed</label>
          </div>
        </div>
        <div className="sm:col-span-2"><div className="flex items-center justify-between"><p className="text-sm font-semibold text-slate-700">Product images</p><label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold"><ImagePlus size={15}/> Add image<input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={uploading || draft.image_urls.length >= 6} onChange={e=>{const file=e.target.files?.[0];if(file)void uploadImage(file);e.target.value="";}}/></label></div><p className="mt-1 text-xs text-slate-500">JPG, PNG or WEBP; max 5 MB each, up to 6 images.</p><div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6">{draft.image_urls.map((url,index)=><div key={url} className="relative aspect-square overflow-hidden rounded-lg bg-slate-100"><Image src={url} alt={draft.name || "Wholesale product"} fill sizes="120px" className="object-cover"/><button type="button" onClick={()=>setDraft(d=>({...d,image_urls:d.image_urls.filter((_,i)=>i!==index)}))} className="absolute right-1 top-1 rounded-full bg-white p-1 text-red-600"><X size={14}/></button></div>)}</div>{uploading&&<p className="mt-2 flex items-center gap-2 text-xs text-slate-500"><Loader2 size={14} className="animate-spin"/> Uploading image…</p>}</div>
      </div>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"><button onClick={closeEditor} className="rounded-lg border px-4 py-2.5 text-sm font-semibold">Cancel</button><button onClick={()=>void save()} disabled={saving || uploading || editingLoading} className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#071A35] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{saving?<Loader2 size={16} className="animate-spin"/>:<Save size={16}/>} Save product</button></div>
    </section> : null}
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {loading ? <div className="flex items-center justify-center gap-2 p-12 text-sm text-slate-500"><Loader2 size={18} className="animate-spin"/> Loading catalogue…</div> : items.length === 0 ? <div className="p-10 text-center"><p className="font-semibold text-[#071A35]">No catalogue products yet</p><p className="mt-1 text-sm text-slate-500">Add your first design to start building the wholesale catalogue.</p></div> : <div className="divide-y divide-slate-100">{items.map(item=><article key={item.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center"><div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">{item.image_urls?.[0]?<Image src={item.image_urls[0]} alt={item.name} fill sizes="80px" className="object-cover"/>:null}</div><div className="min-w-0 flex-1"><p className="font-bold text-[#071A35]">{item.name}</p><p className="text-xs text-slate-500">{item.category} · /wholesale/{item.slug} · Order {item.sort_order}</p><p className="mt-1 line-clamp-1 text-xs text-slate-500">{item.description}</p></div><select aria-label={`Visibility for ${item.name}`} value={item.status} onChange={e=>void changeStatus(item,e.target.value as Item["status"])} className="rounded-lg border px-3 py-2 text-xs font-semibold"><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="HIDDEN">Hidden</option></select><button onClick={()=>startEdit(item)} className="inline-flex items-center justify-center gap-1 rounded-lg border px-3 py-2 text-xs font-semibold"><Pencil size={14}/> Edit</button><button onClick={()=>void remove(item)} aria-label={`Delete ${item.name}`} className="inline-flex items-center justify-center rounded-lg border border-red-100 px-3 py-2 text-red-600"><Trash2 size={14}/></button></article>)}</div>}
    </section>
  </main>;
}
