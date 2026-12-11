import { BadgeCheck, HeartHandshake, IndianRupee, PackageCheck, Scissors, Truck } from "lucide-react";

const reasons = [
  {
    icon: BadgeCheck,
    title: "Quality-focused products",
    description: "Thoughtfully selected products and careful finishing.",
  },
  {
    icon: IndianRupee,
    title: "Reasonable prices",
    description: "Everyday shopping with value in mind.",
  },
  {
    icon: Scissors,
    title: "Handmade hair accessories",
    description: "Scrunchies and bows made by Vaishnavi Collections.",
  },
  {
    icon: PackageCheck,
    title: "Retail & bulk orders",
    description: "Options for individual shoppers and business buyers.",
  },
  {
    icon: Truck,
    title: "Pan-India delivery",
    description: "Shop with us from different parts of India.",
  },
  {
    icon: HeartHandshake,
    title: "Personal assistance",
    description: "Reach out when you need help choosing or ordering.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="bg-white px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9a7420]">The VC difference</p>
          <h2 className="mt-2 font-serif text-2xl font-semibold text-[#10233e] sm:text-3xl">
            Why Shop with Vaishnavi Collections?
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            A place for everyday finds, thoughtful gifts and handmade hair accessories for businesses too.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {reasons.map(({ icon: Icon, title, description }) => (
            <article key={title} className="rounded-xl border border-[#e9e4da] bg-[#fbfaf7] p-4 sm:p-5">
              <span className="flex size-10 items-center justify-center rounded-xl bg-[#071A35] text-[#D4AF37]">
                <Icon size={19} />
              </span>
              <h3 className="mt-3 text-sm font-semibold text-[#10233e]">{title}</h3>
              <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
