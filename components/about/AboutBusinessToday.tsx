import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Boxes,
  MapPin,
  PackageCheck,
  Scissors,
  Store,
} from "lucide-react";

const waysToShop = [
  {
    icon: Store,
    title: "Visit Our Shop",
    text: "Come by our shop in Indira Park, Palam, New Delhi and explore the collection in person.",
  },
  {
    icon: PackageCheck,
    title: "Shop From Anywhere",
    text: "Browse our online store and get your selected products delivered across India.",
  },
  {
    icon: Scissors,
    title: "Handmade by Us",
    text: "Discover our handmade satin and organza scrunchies, bows, clips and selected made-to-order pieces.",
  },
  {
    icon: Boxes,
    title: "Retail & Bulk Orders",
    text: "We welcome enquiries from boutiques, retailers, resellers and businesses looking for handmade hair accessories in bulk.",
  },
];

const shopAddress =
  "Gali No. 32, Indira Park, Kailash Puri, Palam, New Delhi";

const mapUrl =
  "https://www.google.com/maps/search/?api=1&query=Gali%20No.%2032%2C%20Indira%20Park%2C%20Kailash%20Puri%2C%20Palam%2C%20New%20Delhi";

export default function AboutBusinessToday() {
  return (
    <section className="bg-white px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C9A227]">
              Vaishnavi Collections Today
            </p>
            <h2 className="mt-4 font-serif text-4xl leading-tight text-[#0B1F3A] sm:text-5xl">
              A local shop, an online store and a little more.
            </h2>
          </div>
          <p className="max-w-2xl text-base leading-8 text-[#0B1F3A]/60 sm:text-lg lg:ml-auto">
            Today, people can discover Vaishnavi Collections in more than one
            way. They can visit us in Palam, shop through our website, explore
            our handmade work or connect with us for retail and bulk enquiries.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {waysToShop.map((item, index) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="group rounded-3xl border border-[#0B1F3A]/10 bg-[#F8F6F1] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#C9A227]/50 hover:shadow-lg hover:shadow-[#0B1F3A]/5 sm:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-[0.2em] text-[#C9A227]">
                    0{index + 1}
                  </span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0B1F3A] text-[#C9A227]">
                    <Icon size={19} strokeWidth={1.7} />
                  </span>
                </div>
                <h3 className="mt-8 font-serif text-xl text-[#0B1F3A] sm:text-2xl">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-[#0B1F3A]/60">
                  {item.text}
                </p>
              </article>
            );
          })}
        </div>

        <div className="mt-8 grid overflow-hidden rounded-[2rem] border border-[#0B1F3A]/10 bg-[#0B1F3A] lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative min-h-[250px] sm:min-h-[320px]">
            <Image
              src="/brands/vc-exterior.png"
              alt="The Vaishnavi Collections shop in Indira Park, Palam"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 40vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/55 via-transparent to-transparent" />
            <span className="absolute bottom-5 left-5 rounded-full border border-white/20 bg-[#0B1F3A]/75 px-4 py-2 text-xs font-medium text-white backdrop-blur">
              Our shop · New Delhi
            </span>
          </div>

          <div className="flex flex-col justify-center p-7 text-white sm:p-10 lg:p-12">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A227]">
              <MapPin size={15} />
              Come Say Hello
            </div>
            <h3 className="mt-4 font-serif text-3xl leading-tight sm:text-4xl">
              From our place to yours.
            </h3>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/65 sm:text-base">
              If you're nearby, we'd be happy to welcome you at our shop. If
              you're shopping from another part of India, you can explore our
              collections online.
            </p>
            <address className="mt-6 not-italic text-sm leading-7 text-white/85">
              {shopAddress}
            </address>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#C9A227] px-5 py-3 text-sm font-semibold text-[#0B1F3A] transition hover:bg-[#D8B63A]"
              >
                Get Directions <ArrowUpRight size={16} />
              </Link>
              <Link
                href="/contact"
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:border-[#C9A227] hover:text-[#C9A227]"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
