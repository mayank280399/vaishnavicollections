import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Boxes, Scissors, Store, Truck } from "lucide-react";

const benefits = [
  { icon: Scissors, label: "Made by us", detail: "Scrunchies and handmade hair bows" },
  { icon: Boxes, label: "Bulk enquiries", detail: "Ask about quantities and pricing" },
  { icon: Store, label: "For businesses", detail: "Retailers, boutiques and resellers" },
  { icon: Truck, label: "Pan-India supply", detail: "Enquiries welcome from across India" },
];

export default function WholesaleManufacturingBanner() {
  return (
    <section className="bg-[#fbfaf7] px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-2xl border border-[#e8dfcf] bg-[#f5f0e8] shadow-sm md:grid-cols-[0.92fr_1.08fr]">
        <div className="relative min-h-56 sm:min-h-72">
          <Image
            src="/banner-image/banner-scrunchies.png"
            alt="Handmade satin scrunchies and hair accessories by Vaishnavi Collections"
            fill
            sizes="(max-width: 768px) 100vw, 42vw"
            className="object-cover"
          />
        </div>

        <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9a7420]">
            For retailers, boutiques & resellers
          </p>
          <h2 className="mt-2 max-w-xl font-serif text-2xl font-semibold leading-tight text-[#10233e] sm:text-3xl">
            Looking for a Hair Accessories Manufacturer?
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">
            We make satin scrunchies, organza scrunchies and handmade hair bows for businesses.
            Get in touch with Vaishnavi Collections to discuss bulk orders and wholesale pricing.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {benefits.map(({ icon: Icon, label, detail }) => (
              <div key={label} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#071A35] text-[#D4AF37]">
                  <Icon size={16} />
                </span>
                <span>
                  <span className="block text-xs font-bold text-[#10233e]">{label}</span>
                  <span className="mt-0.5 block text-[11px] leading-4 text-slate-500">{detail}</span>
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/handmade#custom-orders"
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#071A35] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#102b50]"
            >
              Enquire for wholesale pricing <ArrowRight size={15} />
            </Link>
            <Link
              href="/handmade#handmade-products"
              className="inline-flex min-h-10 items-center justify-center rounded-lg border border-[#071A35]/20 px-4 py-2.5 text-xs font-semibold text-[#071A35] transition hover:border-[#D4AF37] hover:bg-white"
            >
              Explore handmade products
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
