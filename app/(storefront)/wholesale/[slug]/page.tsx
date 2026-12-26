import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, MessageCircle, PhoneCall, Palette, PackageCheck, Scissors } from "lucide-react";
import { createPublicClient } from "@/lib/supabase/public-server";
import WholesaleProductGallery from "@/components/wholesale/WholesaleProductGallery";
import WholesaleAvailableOptions from "@/components/wholesale/WholesaleAvailableOptions";

type Item = {
  id: string;
  slug: string;
  name: string | null;
  meta_title: string | null;
  meta_description: string | null;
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
    .select("id, slug, name, category, description, meta_title, meta_description, available_options, customizable, image_urls, whatsapp_number, prices_include_gst, shipping_included, custom_brand_tags_available")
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

  if (!item) {
    return {
      title: "Wholesale Hair Accessories | Vaishnavi Collections",
      description: "Explore handmade hair accessories for wholesale and bulk orders at Vaishnavi Collections.",
      robots: { index: false, follow: true },
    };
  }

  const name = item.name?.trim() || "Handmade Hair Accessory";
  const category = item.category?.trim() || "Hair Accessories";
  const title = item.meta_title?.trim() || `${name} Wholesale | Vaishnavi Collections`;
  const seoFallbackDescription = `Explore ${name} for wholesale and bulk orders in India. View pricing and available options, and enquire with Vaishnavi Collections.`;
  // Keep SEO metadata independent from the short description displayed in page content.
  // The same custom meta description is shared by Google, Open Graph and Twitter.
  const metaDescription = (item.meta_description?.trim() || seoFallbackDescription).slice(0, 160);
  const canonicalPath = `/wholesale/${encodeURIComponent(item.slug)}`;
  const image = validImages(item.image_urls)[0];

  return {
    title,
    description: metaDescription,
    keywords: [
      `${name} wholesale`,
      `${name} bulk order`,
      `${category} wholesale India`,
      "handmade hair accessories wholesale",
    ],
    alternates: { canonical: canonicalPath },
    openGraph: {
      title,
      description: metaDescription,
      url: canonicalPath,
      siteName: "Vaishnavi Collections",
      type: "website",
      ...(image ? { images: [{ url: image, alt: name }] } : {}),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description: metaDescription,
      ...(image ? { images: [image] } : {}),
    },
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
  const callPhone = phone.length === 10 ? `91${phone}` : phone.startsWith("0") && phone.length === 11 ? `91${phone.slice(1)}` : phone;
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
  // Only emit Product rich-result markup when the page has genuine, visible wholesale prices.
  // Enquiry-only catalogue items must not publish a Product node with fabricated prices or ratings.
  const schemaOffers = pricing
    .filter((row) => Number.isFinite(Number(row.price)) && Number(row.price) > 0)
    .map((row) => ({
      "@type": "Offer",
      url: pageUrl,
      priceCurrency: "INR",
      price: Number(row.price),
      description: `${row.size_label} · minimum ${row.min_quantity}${row.max_quantity !== null ? `–${row.max_quantity}` : "+"} quantities · per ${row.price_unit === "DOZEN" ? "dozen" : row.price_unit === "PACK" ? "pack" : "piece"}`,
    }));

  const structuredData = schemaOffers.length > 0
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name,
        description,
        url: pageUrl,
        ...(images.length > 0 ? { image: images } : {}),
        category,
        brand: { "@type": "Brand", name: "Vaishnavi Collections" },
        offers: schemaOffers,
      }
    : {
        // No public price or genuine product review exists for this enquiry-only item.
        // Use WebPage markup so Google does not flag an incomplete Product rich result.
        "@context": "https://schema.org",
        "@type": "WebPage",
        name,
        description,
        url: pageUrl,
        ...(images[0] ? {
          primaryImageOfPage: {
            "@type": "ImageObject",
            url: images[0],
          },
        } : {}),
      };;

  return (
    <main className="min-h-[60vh] w-full min-w-0 overflow-x-clip bg-[#fbfaf7]">
      <div className="mx-auto w-full min-w-0 max-w-7xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-5 flex min-w-0 flex-wrap items-center gap-1.5 text-[11px] leading-5 text-slate-500 sm:mb-6 sm:gap-2 sm:text-xs">
          <Link href="/" className="hover:text-[#A78325]">Home</Link><span>/</span>
          <Link href="/wholesale" className="hover:text-[#A78325]">Wholesale</Link><span>/</span>
          <span className="min-w-0 break-words font-semibold text-[#071A35] [overflow-wrap:anywhere]">{name}</span>
        </nav>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
        <div className="grid min-w-0 grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-2 lg:gap-14">
          <WholesaleProductGallery name={name} images={images} />
          <div className="flex min-w-0 flex-col justify-center">
            <p className="break-words text-[10px] font-bold uppercase tracking-[0.16em] text-[#A78325] sm:text-xs">{category} · Wholesale</p>
            <h1 className="mt-2 break-words text-[clamp(1.75rem,7vw,2.5rem)] font-black leading-tight tracking-tight text-[#071A35] [overflow-wrap:anywhere] sm:mt-3 sm:text-4xl">{name}</h1>
            <p className="mt-4 break-words text-sm leading-7 text-slate-600 [overflow-wrap:anywhere] sm:mt-5">{description}</p>
            {pricing.length ? <section className="mt-6 rounded-2xl border border-[#D4AF37]/50 bg-white p-4 sm:p-5">
              <h2 className="text-base font-extrabold text-[#071A35]">Wholesale price list</h2>
              <p className="mt-1 text-xs text-slate-500">Rates depend on size and order quantity.</p>
              <div className="mt-4 space-y-2.5 sm:hidden">
                {pricing.map(row => <div key={row.id} className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 rounded-xl border border-slate-100 bg-[#fbfaf7] p-3">
                  <p className="min-w-0 break-words text-xs font-bold leading-5 text-[#071A35] [overflow-wrap:anywhere]">{row.size_label}</p>
                  <p className="row-span-2 text-right text-sm font-extrabold text-[#A78325]">₹{Number(row.price).toLocaleString("en-IN")}<span className="block text-[10px] font-semibold text-slate-500">/ {row.price_unit === "DOZEN" ? "dozen" : row.price_unit === "PACK" ? "pack" : "pc"}</span></p>
                  <p className="text-[11px] leading-4 text-slate-500">{row.min_quantity}–{row.max_quantity ?? "Above"} pcs</p>
                </div>)}
              </div>
              <div className="mt-4 hidden overflow-hidden rounded-xl border border-slate-100 sm:block">
                <table className="w-full table-fixed text-left text-xs">
                  <colgroup><col className="w-[40%]"/><col className="w-[32%]"/><col className="w-[28%]"/></colgroup>
                  <thead><tr className="border-b border-slate-200 bg-[#fbfaf7] text-slate-500"><th className="px-3 py-3 font-semibold">Size</th><th className="px-3 py-3 font-semibold">Quantity</th><th className="px-3 py-3 font-semibold">Price</th></tr></thead>
                  <tbody>{pricing.map(row => <tr key={row.id} className="border-b border-slate-100 last:border-0"><td className="break-words px-3 py-3 font-semibold text-[#071A35] [overflow-wrap:anywhere]">{row.size_label}</td><td className="break-words px-3 py-3 text-slate-600">{row.min_quantity}–{row.max_quantity ?? "Above"} pcs</td><td className="break-words px-3 py-3 font-extrabold text-[#A78325]">₹{Number(row.price).toLocaleString("en-IN")} / {row.price_unit === "DOZEN" ? "dozen" : row.price_unit === "PACK" ? "pack" : "pc"}</td></tr>)}</tbody>
                </table>
              </div>
              <p className="mt-3 break-words text-[11px] leading-5 text-slate-500 [overflow-wrap:anywhere]">Prices {item.prices_include_gst ? "include" : "exclude"} GST and {item.shipping_included ? "include" : "exclude"} shipping. Confirm the final quote before placing an order.</p>
              {item.customizable || item.custom_brand_tags_available ? <p className="mt-2 text-[11px] leading-5 text-slate-500">{item.customizable ? "Custom colours and sizes can be discussed. " : ""}{item.custom_brand_tags_available ? "Custom brand tags can also be discussed." : ""}</p> : null}
            </section> : null}
            {item.available_options?.trim() ? <WholesaleAvailableOptions options={item.available_options.trim()} /> : null}
            <div className="mt-4 flex min-w-0 flex-wrap gap-2 text-[11px] font-semibold leading-5 text-slate-600 sm:mt-5 sm:gap-3 sm:text-xs">
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2"><Scissors size={15} className="text-[#A78325]"/> Handmade range</span>
              {item.customizable ? <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2"><Palette size={15} className="text-[#A78325]"/> Customisation can be discussed</span> : null}
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2"><PackageCheck size={15} className="text-[#A78325]"/> Bulk enquiries welcome</span>
            </div>
            <div className="mt-6 grid min-w-0 grid-cols-3 gap-2 sm:mt-8 sm:gap-3">
              <a
                href={enquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Enquire about ${name} on WhatsApp`}
                className="inline-flex min-h-12 w-full min-w-0 items-center justify-center gap-1.5 rounded-xl bg-[#071A35] px-1.5 py-2.5 text-center text-xs font-bold leading-tight text-white shadow-sm transition-colors hover:bg-[#102b50] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78325] sm:gap-2 sm:px-4 sm:text-sm"
              >
                <svg viewBox="0 0 32 32" className="h-[19px] w-[19px] shrink-0 fill-current" aria-hidden="true">
                  <path d="M16.04 2.67A13.2 13.2 0 0 0 4.68 22.6L3 28.73l6.28-1.65a13.27 13.27 0 1 0 6.76-24.41Zm0 24.18a10.9 10.9 0 0 1-5.55-1.52l-.4-.24-3.73.98 1-3.63-.26-.42a10.9 10.9 0 1 1 8.94 4.83Zm5.98-8.17c-.33-.17-1.96-.97-2.27-1.08-.3-.11-.52-.17-.74.17-.22.33-.85 1.08-1.04 1.3-.19.22-.39.25-.72.08-.33-.17-1.4-.52-2.67-1.65-.99-.88-1.66-1.96-1.85-2.29-.19-.33-.02-.51.14-.68.15-.15.33-.39.5-.58.17-.19.22-.33.33-.55.11-.22.06-.41-.03-.58-.08-.17-.74-1.79-1.02-2.45-.27-.64-.54-.55-.74-.56l-.63-.01c-.22 0-.58.08-.88.41-.3.33-1.16 1.13-1.16 2.76s1.19 3.2 1.35 3.42c.17.22 2.34 3.57 5.67 5.01.79.34 1.4.55 1.88.7.79.25 1.51.22 2.08.13.63-.09 1.96-.8 2.24-1.57.28-.77.28-1.43.19-1.57-.08-.14-.3-.22-.63-.39Z"/>
                </svg>
                <span>Enquire</span>
              </a>
              {phone ? (
                <a
                  href={`tel:+${callPhone}`}
                  aria-label={`Call Vaishnavi Collections about ${name}`}
                  className="inline-flex min-h-12 w-full min-w-0 items-center justify-center gap-1.5 rounded-xl border border-[#D4AF37] bg-white px-1.5 py-2.5 text-center text-xs font-bold leading-tight text-[#071A35] transition-colors hover:bg-[#D4AF37]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78325] sm:gap-2 sm:px-4 sm:text-sm"
                >
                  <PhoneCall size={17} aria-hidden="true" />
                  <span>Call</span>
                </a>
              ) : null}
              <Link
                href="/wholesale#wholesale-catalogue"
                className="inline-flex min-h-12 w-full min-w-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-1.5 py-2.5 text-center text-xs font-bold leading-tight text-[#071A35] transition-colors hover:border-[#D4AF37] hover:bg-[#D4AF37]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78325] sm:gap-2 sm:px-4 sm:text-sm"
              >
                <ArrowLeft size={17} aria-hidden="true" />
                <span>Back</span>
              </Link>
            </div>
            <p className="mt-4 text-xs leading-5 text-slate-500">Wholesale pricing, minimum quantities, availability and production timelines are confirmed after we understand your requirement.</p>
          </div>
        </div>
        <section className="mt-8 rounded-2xl border border-[#D4AF37]/40 bg-white p-4 sm:mt-14 sm:p-8">
          <div className="flex min-w-0 items-start gap-3"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#A78325]"/><div><h2 className="text-lg font-extrabold text-[#071A35]">Would you like to check the fabric first?</h2><p className="mt-2 text-sm leading-6 text-slate-600">If you would prefer to assess the fabric and finish before placing a bulk order, ask us about paid sample-pack availability. Sample options and charges can be confirmed based on the selected design.</p></div></div>
        </section>
      </div>
    </main>
  );
}
