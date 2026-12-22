import Link from "next/link";
import { ArrowRight, MapPin, PackageCheck, Scissors } from "lucide-react";

const examples = [
  {
    destination: "Chennai, Tamil Nadu",
    detail: "A bulk requirement for 200 handmade scrunchies.",
    status: "Bulk order example",
  },
  {
    destination: "Kanpur, Uttar Pradesh",
    detail: "A bulk requirement for 50 handmade scrunchies.",
    status: "Bulk order example",
  },
  {
    destination: "Himachal Pradesh",
    detail:
      "A customer shared an Amazon design reference and requested scrunchies in different colours and sizes. The parcel was picked up the day after packing.",
    status: "Pickup completed",
  },
];

export default function AboutWholesaleJourney() {
  return (
    <section className="bg-[#F8F6F1] px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C9A227]">
              Growing Beyond Our Store
            </p>
            <h2 className="mt-4 font-serif text-4xl leading-tight text-[#0B1F3A] sm:text-5xl">
              Handmade work is taking us to new places.
            </h2>
          </div>
          <div className="max-w-2xl lg:ml-auto">
            <p className="text-base leading-8 text-[#0B1F3A]/65 sm:text-lg">
              Alongside individual and customised orders, we have started
              receiving bulk requirements for handmade hair accessories. Some
              customers come with a design reference; others share the colours,
              sizes and quantities they need.
            </p>
            <p className="mt-5 text-base leading-8 text-[#0B1F3A]/65 sm:text-lg">
              We discuss the requirement first, check what is feasible and then
              prepare the order. It is a growing part of our journey, and every
              enquiry helps us learn how to serve business buyers better.
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {examples.map((item) => (
            <article
              key={item.destination}
              className="rounded-3xl border border-[#0B1F3A]/10 bg-white p-6 shadow-sm sm:p-7"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0B1F3A] text-[#C9A227]">
                  <PackageCheck size={20} />
                </span>
                <span className="rounded-full bg-[#F8F6F1] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#0B1F3A]/60">
                  {item.status}
                </span>
              </div>
              <div className="mt-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.13em] text-[#A78325]">
                <MapPin size={14} /> {item.destination}
              </div>
              <p className="mt-3 text-sm leading-7 text-[#0B1F3A]/65">
                {item.detail}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-5 rounded-3xl bg-[#0B1F3A] p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="flex gap-4">
            <Scissors className="mt-1 shrink-0 text-[#C9A227]" size={23} />
            <div>
              <h3 className="font-serif text-2xl">Have a bulk requirement?</h3>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-white/65">
                Tell us the product, quantity, colours or design reference.
                We’ll discuss availability, customization and timelines before
                confirming the order.
              </p>
            </div>
          </div>
          <Link
            href="/wholesale"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#C9A227] px-5 py-3 text-sm font-semibold text-[#0B1F3A] transition hover:bg-[#D8B63A]"
          >
            Explore Wholesale <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
