import Link from "next/link";
import { ChevronDown } from "lucide-react";

type FAQItem = { question: string; answer: React.ReactNode };

export default function ContactFAQs({ panIndiaShipping, madeToOrderEnabled }: { panIndiaShipping: boolean; madeToOrderEnabled: boolean }) {
  const faqs: FAQItem[] = [
    {
      question: "Can I order products online?",
      answer: <>Yes. Browse the <Link href="/products" className="font-semibold text-[#0B1F3A] underline decoration-[#C9A227] underline-offset-4">Vaishnavi Collections online store</Link>, choose your products and follow the checkout process. If you need help before ordering, message us on WhatsApp.</>,
    },
    ...(panIndiaShipping ? [{
      question: "Do you deliver across India?",
      answer: <>Pan-India shipping is available. Delivery timelines and any applicable shipping charges are shown during checkout or shared before your order is confirmed. You can also read our <Link href="/shipping-policy" className="font-semibold text-[#0B1F3A] underline decoration-[#C9A227] underline-offset-4">Shipping Policy</Link>.</>,
    }] : []),
    {
      question: "Do you accept wholesale or bulk enquiries?",
      answer: <>Yes, we welcome enquiries from boutiques, retailers, resellers and businesses interested in our handmade hair accessories. Share the products and approximate quantity you are looking for, and contact us to discuss availability and pricing. Terms are confirmed individually.</>,
    },
    ...(madeToOrderEnabled ? [{
      question: "Can I request a made-to-order product?",
      answer: <>Selected products can be prepared on order according to size, design and requirements. Availability depends on the product and the details requested, so please contact us before placing your order.</>,
    }] : []),
    {
      question: "Can I visit the Vaishnavi Collections shop?",
      answer: <>Yes. Our shop is at Gali No. 32, Indira Park, Kailash Puri, Palam, New Delhi. Please contact us to confirm current store timings before visiting.</>,
    },
    {
      question: "How can I get help with an existing order?",
      answer: <>Message us on WhatsApp with your order number and a short description of the issue. For return or refund information, please read our <Link href="/refund-returns" className="font-semibold text-[#0B1F3A] underline decoration-[#C9A227] underline-offset-4">Returns & Refunds Policy</Link>.</>,
    },
  ];

  return (
    <section className="bg-[#F8F6F1] px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C9A227]">A Few Helpful Details</p>
          <h2 className="mt-4 font-serif text-3xl leading-tight text-[#0B1F3A] sm:text-4xl">Good questions deserve clear answers.</h2>
          <p className="mt-5 text-sm leading-7 text-[#0B1F3A]/60">
            Before you order, visit or enquire about bulk supply, here are a few things you may want to know.
          </p>
          <Link href="/shipping-policy" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#0B1F3A] underline decoration-[#C9A227] underline-offset-4">
            Read our store policies
          </Link>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <details key={faq.question} className="group rounded-2xl border border-[#0B1F3A]/10 bg-white p-5 open:border-[#C9A227]/50 sm:p-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-semibold text-[#0B1F3A] marker:content-none sm:text-base">
                <span>{faq.question}</span>
                <ChevronDown size={18} className="shrink-0 text-[#C9A227] transition-transform group-open:rotate-180" />
              </summary>
              <div className="pt-4 text-sm leading-7 text-[#0B1F3A]/65">{faq.answer}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
