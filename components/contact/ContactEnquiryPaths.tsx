import Link from "next/link";
import {
  ArrowUpRight,
  Boxes,
  MessageCircle,
  PackageSearch,
  Scissors,
  ShoppingBag,
} from "lucide-react";

type ContactData = {
  whatsapp: string;
};

const enquiryOptions = [
  {
    key: "product",
    title: "Product Enquiry",
    description: "Checking a product, price, size, colour or availability? Tell us what caught your eye.",
    action: "Ask about a product",
    icon: ShoppingBag,
    message: "Hi Vaishnavi Collections! I'd like to enquire about a product. Please help me with the details.",
  },
  {
    key: "wholesale",
    title: "Wholesale & Bulk Enquiry",
    description: "For boutiques, retailers, resellers and businesses interested in handmade hair accessories in bulk.",
    action: "Discuss wholesale",
    icon: Boxes,
    message: "Hi Vaishnavi Collections! I'm interested in wholesale/bulk handmade hair accessories. Please share the available designs and enquiry details.",
    featured: true,
  },
  {
    key: "made-to-order",
    title: "Made to Order",
    description: "Have a particular size, design or requirement in mind? Tell us what you are looking for.",
    action: "Discuss your requirement",
    icon: Scissors,
    message: "Hi Vaishnavi Collections! I'd like to discuss a made-to-order product. Here are my requirements:",
  },
  {
    key: "order-support",
    title: "Existing Order Support",
    description: "Need help with an order? Share your order number and the issue so we can guide you.",
    action: "Get order assistance",
    icon: PackageSearch,
    message: "Hi Vaishnavi Collections! I need help with an existing order. My order number is:",
  },
];

export default function ContactEnquiryPaths({ data }: { data: ContactData }) {
  const number = data.whatsapp.replace(/\\D/g, "");
  const baseUrl = number ? `https://wa.me/${number}` : "";

  return (
    <section id="enquiries" className="bg-white px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C9A227]">How Can We Help?</p>
          <h2 className="mt-4 font-serif text-3xl leading-tight text-[#0B1F3A] sm:text-4xl lg:text-5xl">
            Whatever brings you here, let&apos;s find the right way forward.
          </h2>
          <p className="mt-5 text-sm leading-7 text-[#0B1F3A]/60 sm:text-base">
            Choose the kind of help you need. Your message will open with a little context, so it&apos;s easier to get the conversation started.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {enquiryOptions.map((item) => {
            const Icon = item.icon;
            const href = baseUrl ? `${baseUrl}?text=${encodeURIComponent(item.message)}` : "";
            const content = (
              <div className={`flex h-full flex-col rounded-3xl border p-6 transition duration-300 sm:p-7 ${item.featured ? "border-[#C9A227]/50 bg-[#0B1F3A] text-white shadow-xl shadow-[#0B1F3A]/10" : "border-[#0B1F3A]/10 bg-[#F8F6F1] text-[#0B1F3A] hover:-translate-y-1 hover:border-[#C9A227]/50 hover:shadow-lg"}`}>
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.featured ? "bg-[#C9A227] text-[#0B1F3A]" : "bg-[#0B1F3A] text-[#C9A227]"}`}>
                  <Icon size={21} strokeWidth={1.7} />
                </span>
                <h3 className={`mt-6 font-serif text-xl ${item.featured ? "text-white" : "text-[#0B1F3A]"}`}>{item.title}</h3>
                <p className={`mt-3 flex-1 text-sm leading-7 ${item.featured ? "text-white/65" : "text-[#0B1F3A]/60"}`}>{item.description}</p>
                <span className={`mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] ${item.featured ? "text-[#D8B63A]" : "text-[#0B1F3A]"}`}>
                  {item.action} <ArrowUpRight size={15} />
                </span>
              </div>
            );

            return href ? (
              <a key={item.key} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${item.action} on WhatsApp`}>
                {content}
              </a>
            ) : (
              <div key={item.key}>{content}</div>
            );
          })}
        </div>

        <p className="mt-6 text-center text-xs leading-6 text-[#0B1F3A]/45">
          Prefer browsing first? <Link href="/products" className="font-semibold text-[#0B1F3A] underline decoration-[#C9A227] underline-offset-4">Explore all products</Link> and message us with the product name or a screenshot.
        </p>
      </div>
    </section>
  );
}
