import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { createPublicClient } from "@/lib/supabase/public-server";
import { ArrowRight, CheckCircle2, Palette, PackageCheck, Scissors, Store, Truck, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "Handmade Hair Accessories Wholesale & Bulk Orders | Vaishnavi Collections",
  description: "Source handmade scrunchies, satin and organza bows, and hair clips from Vaishnavi Collections. Customized colours, designs and bulk orders for retailers, boutiques and resellers across India.",
  keywords: ["handmade hair accessories wholesale", "scrunchies wholesale India", "scrunchies manufacturer", "hair bows wholesale", "customized hair accessories", "bulk hair accessories for retailers"],
  alternates: { canonical: "/wholesale" },
  openGraph: { title: "Handmade Hair Accessories Wholesale | Vaishnavi Collections", description: "Customized handmade scrunchies, bows and hair accessories for retailers, boutiques and resellers across India.", url: "/wholesale", siteName: "Vaishnavi Collections", type: "website" },
};

const email = "mailto:fablookhousehold@gmail.com?subject=Wholesale%20%26%20Bulk%20Order%20Enquiry";
const products = [
  { title: "Handmade Scrunchies", description: "Satin and organza scrunchies in a range of colours, styles and finishes.", icon: Scissors },
  { title: "Fabric Hair Bows", description: "Handmade bows in styles and colour combinations suited to your collection.", icon: Palette },
  { title: "Hair Clips & Accessories", description: "Selected handmade hair accessories for boutiques, gift shops and resellers.", icon: PackageCheck },
];
const benefits = [
  { title: "Made in-house", text: "Handmade hair accessories prepared with care by our team.", icon: Scissors },
  { title: "Customization options", text: "Discuss preferred colours, designs, materials and combinations.", icon: Palette },
  { title: "For businesses", text: "Wholesale enquiries welcome from retailers, boutiques and resellers.", icon: Users },
  { title: "Shipping across India", text: "Shipping options for eligible bulk orders across India.", icon: Truck },
];
const steps = [
  ["01", "Share your requirement", "Tell us the products, quantity, colours and styles you have in mind."],
  ["02", "Discuss customization", "We will discuss feasible designs, materials, availability and order details."],
  ["03", "Confirm pricing", "Once requirements are clear, we will share applicable pricing and next steps."],
  ["04", "Production & dispatch", "After confirmation, we prepare your order and coordinate shipping."],
];
const faqs = [
  ["Which products are available for wholesale?", "Our wholesale focus is handmade hair accessories, including scrunchies, fabric bows and selected hair clips. Share your requirement to confirm current options."],
  ["Can I customize colours and designs?", "Yes. Customization can be discussed for selected products. Share preferred colours, materials, design references and quantity. Final options depend on feasibility and availability."],
  ["Is there a minimum order quantity (MOQ)?", "Minimum quantities can vary by product and customization. Share the product and approximate quantity so we can confirm the applicable MOQ, if any."],
  ["How do I get wholesale pricing?", "Send us your product selection, quantity and customization requirements. We will review the details and get back to you with pricing."],
  ["Do you ship wholesale orders outside Delhi?", "We welcome enquiries from across India. Shipping options, charges and timelines are confirmed based on the order and delivery location."],
];


type CatalogueItem = {
  id: string;
  slug: string;
  name: string | null;
  category: string | null;
  image_urls: string[] | null;
  whatsapp_number: string | null;
  wholesale_catalogue_pricing?: { price: number; price_unit: string; min_quantity: number }[];
};

function CatalogueCard({ item }: { item: CatalogueItem }) {
  const name = item.name?.trim() || "Handmade hair accessory";
  const images = Array.isArray(item.image_urls)
    ? item.image_urls.filter((url): url is string => typeof url === "string" && /^https?:\/\//i.test(url))
    : [];
  const priceSlabs = Array.isArray(item.wholesale_catalogue_pricing)
    ? item.wholesale_catalogue_pricing.filter((slab) => Number.isFinite(Number(slab.price)) && Number(slab.price) > 0)
    : [];
  const lowestPrice = priceSlabs.length
    ? [...priceSlabs].sort((a, b) => Number(a.price) - Number(b.price))[0]
    : null;
  const unitLabel = lowestPrice?.price_unit === "DOZEN"
    ? "dozen"
    : lowestPrice?.price_unit === "PACK"
      ? "pack"
      : "pc";
  const minOrder = lowestPrice?.min_quantity ?? null;
  const phone = (item.whatsapp_number ?? "").replace(/\D/g, "");
  const message = [
    "Hello Vaishnavi Collections,",
    "",
    `I’m interested in the wholesale product: ${name}.`,
    "Please share the wholesale pricing, MOQ, available colours/designs and bulk order details.",
  ].join("\n");
  const enquiryUrl = phone
    ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
    : `https://wa.me/?text=${encodeURIComponent(message)}`;

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="relative aspect-square bg-slate-100">
        {images[0] ? (
          <Image src={images[0]} alt={name} fill sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw" className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center px-4 text-center text-xs text-slate-400">Product image coming soon</div>
        )}
      </div>
      <div className="p-3 sm:p-4">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[#A78325]">{item.category?.trim() || "Hair Accessories"}</p>
        <h3 className="mt-1 text-sm font-extrabold text-[#071A35] sm:text-base"><Link href={`/wholesale/${item.slug}`} className="hover:text-[#A78325]">{name}</Link></h3>
        <div className="mt-3 min-h-10">
          {lowestPrice ? <><p className="text-sm font-extrabold text-[#A78325]">Starting from ₹{Number(lowestPrice.price).toLocaleString("en-IN")}/{unitLabel}</p><p className="mt-0.5 text-[11px] text-slate-500">MOQ: {minOrder} pcs</p></> : <p className="text-[11px] text-slate-500">Wholesale pricing on enquiry</p>}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <a href={enquiryUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 min-w-0 items-center justify-center rounded-lg bg-[#071A35] px-1.5 py-2 text-center text-[10px] font-bold leading-tight text-white transition hover:bg-[#102b50] sm:px-2 sm:text-xs">Enquire on WhatsApp</a>
          <Link href={`/wholesale/${item.slug}`} className="inline-flex min-h-10 min-w-0 items-center justify-center rounded-lg border border-[#D4AF37] px-1.5 py-2 text-center text-[10px] font-bold leading-tight text-[#071A35] transition hover:bg-[#D4AF37]/10 sm:px-2 sm:text-xs">View Details</Link>
        </div>
      </div>
    </article>
  );
}

export default async function WholesalePage() {
  let catalogueItems: CatalogueItem[] = [];
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("wholesale_catalogue_items")
      .select("id, slug, name, category, image_urls, whatsapp_number, wholesale_catalogue_pricing(price, price_unit, min_quantity)")
      .eq("status", "PUBLISHED")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Unable to load wholesale catalogue:", error.message);
    } else {
      catalogueItems = (data ?? []).filter((item) => item && typeof item.id === "string") as CatalogueItem[];
    }
  } catch (error) {
    console.error("Wholesale catalogue query failed:", error);
  }

  return (
    <main className="overflow-hidden bg-[#fbfaf7]">
      <section className="relative isolate bg-[#071A35] text-white">
        <div className="absolute inset-0 -z-10 opacity-25"><Image src="/banner-image/banner-scrunchies.png" alt="" fill priority sizes="100vw" className="object-cover" /></div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#071A35] via-[#071A35]/95 to-[#071A35]/65" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-28">
          <div className="max-w-2xl">
            <p className="inline-flex rounded-full border border-[#D4AF37]/50 bg-white/5 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#E6CB75] sm:text-xs">Wholesale · Bulk Orders · Customization</p>
            <h1 className="mt-6 text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">Handmade with care.<span className="block text-[#D4AF37]">Customized for your business.</span></h1>
            <p className="mt-6 max-w-xl text-sm leading-7 text-white/75 sm:text-base">We make handmade scrunchies, bows and selected hair accessories for retailers, boutiques and resellers. Share your preferred colours, designs and quantities and let’s discuss what we can create for your business.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href={email} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-6 py-3 text-sm font-extrabold text-[#071A35] hover:bg-[#E6CB75]">Enquire for Wholesale Pricing <ArrowRight size={17} /></a>
              <Link href="/handmade" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/25 px-6 py-3 text-sm font-bold text-white hover:border-[#D4AF37] hover:bg-white/5">Explore Handmade Collection</Link>
            </div>
            <p className="mt-4 text-xs text-white/55">Wholesale enquiries welcome from across India.</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="rounded-3xl border border-white/10 bg-white/10 p-5"><Scissors className="h-7 w-7 text-[#D4AF37]" /><p className="mt-5 text-lg font-extrabold">Handmade</p><p className="mt-1 text-xs leading-5 text-white/65">Made in-house with attention to detail.</p></div>
            <div className="mt-8 rounded-3xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 p-5"><Palette className="h-7 w-7 text-[#D4AF37]" /><p className="mt-5 text-lg font-extrabold">Customized</p><p className="mt-1 text-xs leading-5 text-white/65">Discuss colours, styles and designs.</p></div>
            <div className="rounded-3xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 p-5"><Store className="h-7 w-7 text-[#D4AF37]" /><p className="mt-5 text-lg font-extrabold">For businesses</p><p className="mt-1 text-xs leading-5 text-white/65">Retailers, boutiques and resellers.</p></div>
            <div className="mt-8 rounded-3xl border border-white/10 bg-white/10 p-5"><Truck className="h-7 w-7 text-[#D4AF37]" /><p className="mt-5 text-lg font-extrabold">Pan-India</p><p className="mt-1 text-xs leading-5 text-white/65">Enquiries from across India.</p></div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-2xl text-center"><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A78325]">Our wholesale range</p><h2 className="mt-3 text-3xl font-black text-[#071A35] sm:text-4xl">Handmade hair accessories for your customers</h2><p className="mt-4 text-sm leading-7 text-slate-600">Build a collection that reflects your store and customers. Start with the styles you need and discuss customization with us.</p></div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {catalogueItems.map(item => <div key={item.id} className="min-w-0"><CatalogueCard item={item}/></div>)}
          {[
            { title: "Tulip Scrunchies", description: "A new handmade scrunchie style is being prepared for the wholesale catalogue." },
            { title: "Long-Tail Scrunchies", description: "Ask us about upcoming styles, colour options and bulk availability." },
            { title: "Handmade Fabric Bows", description: "New bow styles for boutiques, resellers and gifting requirements." },
          ].map((item) => <article key={item.title} className="flex min-h-full flex-col overflow-hidden rounded-2xl border border-dashed border-[#D4AF37]/70 bg-white">
            <div className="flex aspect-square items-center justify-center bg-[#f5f1e8] px-5 text-center">
              <div><Scissors className="mx-auto h-8 w-8 text-[#A78325]"/><p className="mt-3 text-xs font-bold uppercase tracking-[0.16em] text-[#A78325]">Coming soon</p></div>
            </div>
            <div className="flex flex-1 flex-col p-3 sm:p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#A78325]">Upcoming style</p>
              <h3 className="mt-1 text-sm font-extrabold text-[#071A35] sm:text-base">{item.title}</h3>
              <p className="mt-2 flex-1 text-xs leading-5 text-slate-600">{item.description}</p>
              <a href={`mailto:fablookhousehold@gmail.com?subject=${encodeURIComponent("Wholesale interest: " + item.title)}`} className="mt-3 inline-flex min-h-11 items-center justify-center rounded-lg border border-[#D4AF37] px-3 py-2 text-center text-xs font-bold text-[#071A35] hover:bg-[#D4AF37]/10">Ask about availability</a>
            </div>
          </article>)}
        </div>
      </section>
      <section className="border-y border-slate-200 bg-white"><div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"><div className="max-w-2xl"><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A78325]">Made around your requirements</p><h2 className="mt-3 text-3xl font-black text-[#071A35] sm:text-4xl">Your ideas. Our handmade work.</h2><p className="mt-4 text-sm leading-7 text-slate-600">Have a colour palette, design reference or a particular style in mind? Tell us what you are looking for. We’ll discuss available materials and customization possibilities before confirming your order.</p></div><div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{benefits.map(({title,text,icon:Icon})=><div key={title} className="rounded-2xl border border-slate-200 bg-[#fbfaf7] p-5"><Icon className="h-6 w-6 text-[#A78325]"/><h3 className="mt-4 text-sm font-extrabold text-[#071A35]">{title}</h3><p className="mt-2 text-xs leading-5 text-slate-600">{text}</p></div>)}</div></div></section>
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"><div className="mx-auto max-w-2xl text-center"><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A78325]">Simple process</p><h2 className="mt-3 text-3xl font-black text-[#071A35] sm:text-4xl">How wholesale orders work</h2></div><div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{steps.map(([num,title,desc])=><div key={num} className="rounded-2xl border border-slate-200 bg-white p-6"><span className="text-sm font-black text-[#A78325]">{num}</span><h3 className="mt-4 text-base font-extrabold text-[#071A35]">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{desc}</p></div>)}</div></section>
      <section className="border-y border-slate-200 bg-[#f5f1e8]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A78325]">Real order experience</p>
              <h2 className="mt-3 text-3xl font-black text-[#071A35] sm:text-4xl">Bulk requirements we have worked on</h2>
            </div>
            <p className="max-w-2xl text-sm leading-7 text-slate-600 lg:ml-auto">
              These examples reflect real customer requirements we have handled. They are shared to show the type of work we have experience with, not to promise fixed stock or turnaround times.
            </p>
          </div>
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            <article className="rounded-3xl border border-slate-200 bg-white p-6">
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#A78325]">Chennai · Tamil Nadu</p>
              <h3 className="mt-3 text-xl font-extrabold text-[#071A35]">200 scrunchies</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">A bulk scrunchie requirement from a customer in Chennai.</p>
            </article>
            <article className="rounded-3xl border border-slate-200 bg-white p-6">
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#A78325]">Kanpur · Uttar Pradesh</p>
              <h3 className="mt-3 text-xl font-extrabold text-[#071A35]">50 scrunchies</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">A bulk order requirement for handmade scrunchies.</p>
            </article>
            <article className="rounded-3xl border border-slate-200 bg-white p-6">
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#A78325]">Himachal Pradesh</p>
              <h3 className="mt-3 text-xl font-extrabold text-[#071A35]">Reference-based order</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">A customer shared an Amazon design reference and requested different colours and sizes. Parcel pickup was completed the day after packing.</p>
            </article>
          </div>
          <p className="mt-5 text-xs leading-5 text-slate-500">Customer-identifying details are not displayed. Pickup or dispatch is not described as delivery.</p>
        </div>
      </section>
      <section className="border-y border-slate-200 bg-white"><div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"><div className="text-center"><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A78325]">Wholesale FAQs</p><h2 className="mt-3 text-3xl font-black text-[#071A35] sm:text-4xl">A few things you may want to know</h2></div><div className="mt-9 space-y-3">{faqs.map(([q,a])=><details key={q} className="group rounded-2xl border border-slate-200 bg-[#fbfaf7] p-5 open:bg-white"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-bold text-[#071A35]">{q}<span className="text-xl text-[#A78325] transition group-open:rotate-45">+</span></summary><p className="mt-3 pr-6 text-sm leading-7 text-slate-600">{a}</p></details>)}</div></div></section>
      <section className="bg-[#071A35] px-4 py-16 text-center text-white sm:px-6 lg:px-8 lg:py-20"><div className="mx-auto max-w-3xl"><CheckCircle2 className="mx-auto h-9 w-9 text-[#D4AF37]"/><p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-[#D4AF37]">Let’s discuss your requirement</p><h2 className="mt-3 text-3xl font-black sm:text-4xl">Ready to create your wholesale collection?</h2><p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/70">Send us the products, quantities, colours or design ideas you have in mind. We’ll get back to discuss the possibilities and pricing.</p><a href={email} className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-7 py-3 text-sm font-extrabold text-[#071A35] hover:bg-[#E6CB75]">Start a Wholesale Enquiry <ArrowRight size={17}/></a></div></section>
    </main>
  );
}
