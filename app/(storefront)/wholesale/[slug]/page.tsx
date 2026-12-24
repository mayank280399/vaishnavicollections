import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Palette, PackageCheck, Scissors } from "lucide-react";
import { createPublicClient } from "@/lib/supabase/public-server";
import WholesaleProductGallery from "@/components/wholesale/WholesaleProductGallery";

type Item = {
  id: string;
  slug: string;
  name: string | null;
  category: string | null;
  description: string | null;
  available_options: string | null;
  customizable: boolean | null;
  image_urls: string[] | null;
  whatsapp_number: string | null;
  prices_include_gst: boolean | null;
  shipping_included: boolean | null;
  custom_brand_tags_available: boolean | null;
};
type PricingSlab = {
  id: string;
  size_label: string;
  min_quantity: number;
  max_quantity: number | null;
  price: number;
  price_unit: "PIECE" | "DOZEN" | "PACK";
  sort_order: number;
};

async function getItem(slug: string): Promise<Item | null> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("wholesale_catalogue_items")
    .select("id, slug, name, category, description, available_options, customizable, image_urls, whatsapp_number, prices_include_gst, shipping_included, custom_brand_tags_available")
    .eq("slug", slug)
    .eq("status", "PUBLISHED")
    .maybeSingle();
  if (error) {
    console.error("Unable to load wholesale product:", error.message);
    return null;
  }
  return data as Item | null;
}

function validImages(urls: string[] | null): string[] {
  return Array.isArray(urls) ? urls.filter((url): url is string => typeof url === "string" && /^https?:\/\//i.test(url)) : [];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const item = await getItem(slug);
  if (!item) return { title: "Wholesale Product | Vaishnavi Collections", robots: { index: false, follow: true } };
  const name = item.name?.trim() || "Handmade Hair Accessory";
  const category = item.category?.trim() || "Hair Accessories";
  const description = item.description?.trim() || `Explore ${name} for wholesale and bulk requirements from Vaishnavi Collections. Ask us about available options, MOQ and pricing.`;
  const title = `${name} Wholesale | Vaishnavi Collections`;
  return {
    title,
    description: description.slice(0, 160),
    keywords: [`${name} wholesale`, `${name} bulk order`, `${category} wholesale India`, "handmade hair accessories wholesale"],
    alternates: { canonical: `/wholesale/${encodeURIComponent(item.slug)}` },
    openGraph: { title, description: description.slice(0, 200), url: `/wholesale/${encodeURIComponent(item.slug)}`, siteName: "Vaishnavi Collections", type: "website", ...(validImages(item.image_urls)[0] ? { images: [{ url: validImages(item.image_urls)[0], alt: name }] } : {}) },
  };
}

export default async function WholesaleProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await getItem(slug);
  if (!item) notFound();

  const name = item.name?.trim() || "Handmade Hair Accessory";
  const category = item.category?.trim() || "Hair Accessories";
  const images = validImages(item.image_urls);
  const supabase = createPublicClient();
  const { data: pricingRows } = await supabase.from("wholesale_catalogue_pricing").select("*").eq("catalogue_item_id", item.id).order("sort_order", { ascending: true });
  const pricing = (pricingRows ?? []) as PricingSlab[];
  const phone = (item.whatsapp_number ?? "").replace(/\D/g, "");
  const message = [
    "Hello Vaishnavi Collections,",
    "",
    `I’m interested in the wholesale product: ${name}.`,
    "Please share the wholesale pricing, MOQ, available colours/designs and bulk order details.",
  ].join("\n");
  const enquiryUrl = phone ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}` : `https://wa.me/?text=${encodeURIComponent(message)}`;
  const description = item.description?.trim() || `Explore ${name} from the Vaishnavi Collections handmade hair accessories wholesale range. Contact us to discuss bulk quantities, available options and pricing.`;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://vaishnavicollections.co.in";
  const pageUrl = `${siteUrl}/wholesale/${encodeURIComponent(item.slug)}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description,
    url: pageUrl,
    image: images,
    category,
    brand: { "@type": "Brand", name: "Vaishnavi Collections" },
    ...(pricing.length > 0 ? {
      offers: pricing.map((row) => ({
        "@type": "Offer",
        url: pageUrl,
        priceCurrency: "INR",
        price: Number(row.price),
        description: `${row.size_label} · minimum ${row.min_quantity}${row.max_quantity !== null ? `–${row.max_quantity}` : "+"} quantities · per ${row.price_unit === "DOZEN" ? "dozen" : row.price_unit === "PACK" ? "pack" : "piece"}`,
      })),
    } : {}),
  };

  return (
    <main className="min-h-[60vh] bg-[#fbfaf7]">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <Link href="/" className="hover:text-[#A78325]">Home</Link><span>/</span>
          <Link href="/wholesale" className="hover:text-[#A78325]">Wholesale</Link><span>/</span>
          <span className="font-semibold text-[#071A35]">{name}</span>
        </nav>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
          <WholesaleProductGallery name={name} images={images} />
          <div className="flex flex-col justify-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A78325]">{category} · Wholesale</p>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-[#071A35] sm:text-4xl">{name}</h1>
            <p className="mt-5 text-sm leading-7 text-slate-600">{description}</p>
            {pricing.length ? <section className="mt-6 rounded-2xl border border-[#D4AF37]/50 bg-white p-4 sm:p-5">
              <h2 className="text-base font-extrabold text-[#071A35]">Wholesale price list</h2>
              <p className="mt-1 text-xs text-slate-500">Rates depend on size and order quantity.</p>
              <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[420px] text-left text-xs">
                <thead><tr className="border-b border-slate-200 text-slate-500"><th className="pb-3 pr-3 font-semibold">Size</th><th className="pb-3 pr-3 font-semibold">Quantity</th><th className="pb-3 font-semibold">Price</th></tr></thead>
                <tbody>{pricing.map(row => <tr key={row.id} className="border-b border-slate-100 last:border-0"><td className="py-3 pr-3 font-semibold text-[#071A35]">{row.size_label}</td><td className="py-3 pr-3 text-slate-600">{row.min_quantity}–{row.max_quantity ?? "Above"} pcs</td><td className="py-3 font-extrabold text-[#A78325]">₹{Number(row.price).toLocaleString("en-IN")} / {row.price_unit === "DOZEN" ? "dozen" : row.price_unit === "PACK" ? "pack" : "pc"}</td></tr>)}</tbody>
              </table></div>
              <p className="mt-3 text-[11px] leading-5 text-slate-500">Prices {item.prices_include_gst ? "include" : "exclude"} GST and {item.shipping_included ? "include" : "exclude"} shipping. Confirm the final quote before placing an order.</p>
              {item.customizable || item.custom_brand_tags_available ? <p className="mt-2 text-[11px] leading-5 text-slate-500">{item.customizable ? "Custom colours and sizes can be discussed. " : ""}{item.custom_brand_tags_available ? "Custom brand tags can also be discussed." : ""}</p> : null}
            </section> : null}
            {item.available_options?.trim() ? <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4"><h2 className="text-sm font-bold text-[#071A35]">Available options</h2><p className="mt-2 text-sm leading-6 text-slate-600">{item.available_options.trim()}</p></div> : null}
            <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold text-slate-600">
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2"><Scissors size={15} className="text-[#A78325]"/> Handmade range</span>
              {item.customizable ? <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2"><Palette size={15} className="text-[#A78325]"/> Customisation can be discussed</span> : null}
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2"><PackageCheck size={15} className="text-[#A78325]"/> Bulk enquiries welcome</span>
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href={enquiryUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#071A35] px-6 py-3 text-sm font-bold text-white hover:bg-[#102b50]">Enquire on WhatsApp <ArrowRight size={17}/></a>
              <Link href="/wholesale#wholesale-catalogue" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#D4AF37] px-6 py-3 text-sm font-bold text-[#071A35] hover:bg-[#D4AF37]/10"><ArrowLeft size={16}/> Back to catalogue</Link>
            </div>
            <p className="mt-4 text-xs leading-5 text-slate-500">Wholesale pricing, minimum quantities, availability and production timelines are confirmed after we understand your requirement.</p>
          </div>
        </div>
        <section className="mt-14 rounded-2xl border border-[#D4AF37]/40 bg-white p-6 sm:p-8">
          <div className="flex items-start gap-3"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#A78325]"/><div><h2 className="text-lg font-extrabold text-[#071A35]">Would you like to check the fabric first?</h2><p className="mt-2 text-sm leading-6 text-slate-600">If you would prefer to assess the fabric and finish before placing a bulk order, ask us about paid sample-pack availability. Sample options and charges can be confirmed based on the selected design.</p></div></div>
        </section>
      </div>
    </main>
  );
}
