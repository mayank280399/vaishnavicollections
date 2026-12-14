"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { Star, ChevronLeft, ChevronRight, ExternalLink, Quote, MapPin, MessageCircle, Instagram, ShoppingBag, Store } from "lucide-react";
import { testimonials, type Testimonial, type TestimonialSource } from "@/lib/data";
import Image from "next/image";

type Props = { variant?: "home" | "compact" };

const SOURCE_LABELS: Record<TestimonialSource, string> = {
  google: "Google Review",
  instagram_dm: "Instagram DM",
  instagram_comment: "Instagram Comment",
  instagram_story: "Instagram Story Reply",
  whatsapp: "WhatsApp Feedback",
  amazon: "Amazon Review",
  flipkart: "Flipkart Review",
  meesho: "Meesho Review",
  direct: "Direct Customer Feedback",
  in_store: "In-store Feedback",
  unspecified: "Customer Feedback · Source to be added",
};

const SOURCE_ICONS = {
  google: MapPin,
  instagram_dm: Instagram,
  instagram_comment: Instagram,
  instagram_story: Instagram,
  whatsapp: MessageCircle,
  amazon: ShoppingBag,
  flipkart: ShoppingBag,
  meesho: ShoppingBag,
  direct: MessageCircle,
  in_store: Store,
  unspecified: MessageCircle,
};

const ORDER_LABELS = {
  retail: "Retail order",
  wholesale: "Wholesale order",
  made_to_order: "Made-to-order",
  other: "Customer experience",
} as const;

function initials(name: string) {
  return name.trim().split(/\\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "?";
}

function Stars({ rating }: { rating?: number }) {
  if (typeof rating !== "number") return null;
  const value = Math.max(0, Math.min(5, Math.round(rating)));
  return <div className="flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
    {Array.from({ length: 5 }, (_, index) => <Star key={index} size={14} className={index < value ? "fill-[#D4AF37] text-[#D4AF37]" : "text-[#D4AF37]/30"} />)}
  </div>;
}

function Avatar({ review }: { review: Testimonial }) {
  if (review.avatar?.trim()) return <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-[#D4AF37]/60">
    <Image src={review.avatar} alt={review.name} width={48} height={48} className="h-full w-full object-cover" />
  </div>;
  return <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/50 bg-[#102B50] text-sm font-bold text-[#D4AF37]">{initials(review.name)}</div>;
}

function ReviewCard({ review, compact = false }: { review: Testimonial; compact?: boolean }) {
  const Icon = SOURCE_ICONS[review.source] ?? MessageCircle;
  return <article className={`relative flex h-full flex-col overflow-hidden rounded-3xl border border-[#D4AF37]/20 bg-[#071A35] shadow-lg shadow-[#071A35]/10 ${compact ? "min-h-[245px] p-5 sm:p-6" : "min-h-[350px] p-6 sm:p-9 lg:p-11"}`}>
    <Quote aria-hidden="true" className="pointer-events-none absolute right-5 top-5 text-[#D4AF37]/10" size={86} />
    <div className="relative flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2 text-xs text-white/85">
        <Icon size={15} className="shrink-0 text-[#D4AF37]" />
        <span className="font-semibold">{SOURCE_LABELS[review.source] ?? "Customer Feedback"}</span>
        {review.sourceUrl && <a href={review.sourceUrl} target="_blank" rel="noopener noreferrer" aria-label="Open original review" className="text-[#D4AF37] hover:text-white"><ExternalLink size={13} /></a>}
      </div>
      <Stars rating={review.rating} />
    </div>
    <blockquote className={`relative mt-6 flex-1 font-medium leading-relaxed text-white ${compact ? "text-base" : "text-xl sm:text-2xl"}`}>
      <span className="text-[#D4AF37]">“</span>{review.text}<span className="text-[#D4AF37]">”</span>
    </blockquote>
    <div className="relative mt-7 flex items-center gap-3 border-t border-white/10 pt-5">
      <Avatar review={review} />
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-white">{review.name}</p>
        <div className="mt-1 flex flex-wrap gap-x-2 text-[11px] text-white/55">
          {review.location && <span>{review.location}</span>}
          {review.location && review.orderType && <span>·</span>}
          {review.orderType && <span>{ORDER_LABELS[review.orderType]}</span>}
          {review.date && <><span>·</span><span>{review.date}</span></>}
        </div>
      </div>
    </div>
  </article>;
}

export default function Testimonials({ variant = "home" }: Props) {
  const compact = variant === "compact";
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.08 });
  const reviews = useMemo(() => testimonials.filter((item) => item.name?.trim() && item.text?.trim()), []);
  if (!reviews.length) return null;

  const index = current % reviews.length;
  const active = reviews[index];
  const googleUrl = reviews.find((item) => item.source === "google" && item.sourceUrl)?.sourceUrl;
  const select = (next: number) => {
    setDirection(next > index ? 1 : -1);
    setCurrent(next);
  };
  const move = (step: number) => {
    setDirection(step);
    setCurrent((value) => (value + step + reviews.length) % reviews.length);
  };
  const variants = {
    enter: (d: number) => ({ x: d > 0 ? 36 : -36, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d > 0 ? -36 : 36, opacity: 0 }),
  };

  return <section ref={ref} aria-labelledby="customer-reviews-heading" className={`relative w-full overflow-hidden px-4 sm:px-6 lg:px-8 ${compact ? "bg-white py-11 sm:py-14" : "bg-[#F7F5EF] py-14 sm:py-18 lg:py-24"}`}>
    <div className="pointer-events-none absolute -left-28 top-12 h-64 w-64 rounded-full bg-[#D4AF37]/[0.07] blur-3xl" />
    <div className="relative mx-auto w-full max-w-7xl">
      <motion.header initial={{ opacity: 0, y: 18 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.5 }} className="mx-auto mb-8 max-w-3xl text-center sm:mb-10">
        <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8A6A00]">Customer experiences</span>
        <h2 id="customer-reviews-heading" className={`font-bold tracking-tight text-[#071A35] ${compact ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl lg:text-5xl"}`}>What Our Customers Say</h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-gray-600 sm:text-base">Feedback shared by customers of Vaishnavi Collections. The original source is identified on every review.</p>
        <div className="mx-auto mt-5 h-px w-16 bg-[#D4AF37]" />
      </motion.header>

      {compact ? <motion.div initial={{ opacity: 0, y: 18 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.5 }} className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {reviews.slice(0, 3).map((review) => <ReviewCard key={review.id} review={review} compact />)}
      </motion.div> : <div className="grid gap-5 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-7">
        <div className="min-w-0">
          <div className="mb-3 flex items-center justify-between"><p className="text-xs font-bold uppercase tracking-[0.12em] text-[#071A35]/60">Customer reviews</p><span className="text-xs text-gray-400">{index + 1} / {reviews.length}</span></div>
          <div className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none] lg:flex-col lg:overflow-visible [&::-webkit-scrollbar]:hidden">
            {reviews.map((review, i) => <button key={review.id} type="button" onClick={() => select(i)} aria-current={i === index ? "true" : undefined} className={`flex min-w-[210px] items-center gap-3 rounded-2xl border p-3 text-left transition lg:min-w-0 ${i === index ? "border-[#D4AF37]/50 bg-[#071A35] text-white" : "border-gray-200 bg-white/80 hover:border-[#D4AF37]/50"}`}>
              <Avatar review={review} />
              <span className="min-w-0 flex-1"><strong className={`block truncate text-sm ${i === index ? "text-white" : "text-[#071A35]"}`}>{review.name}</strong><span className="mt-1 block"><Stars rating={review.rating} /></span><span className={`mt-1 block truncate text-[10px] ${i === index ? "text-white/60" : "text-gray-500"}`}>{SOURCE_LABELS[review.source] ?? "Customer Feedback"}</span></span>
              {i === index && <ChevronRight size={16} className="text-[#D4AF37]" />}
            </button>)}
          </div>
        </div>
        <div className="min-w-0">
          <AnimatePresence mode="wait" custom={direction}><motion.div key={active.id} custom={direction} variants={variants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3, ease: "easeInOut" }}><ReviewCard review={active} /></motion.div></AnimatePresence>
          <div className="mt-4 flex items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">{reviews.map((review, i) => <button key={review.id} type="button" onClick={() => select(i)} aria-label={`View review from ${review.name}`} aria-current={i === index ? "true" : undefined} className={`h-2 rounded-full transition-all ${i === index ? "w-7 bg-[#D4AF37]" : "w-2 bg-[#071A35]/20"}`} />)}</div>
            <div className="flex gap-2"><button type="button" onClick={() => move(-1)} aria-label="Previous review" className="flex h-10 w-10 items-center justify-center rounded-full border border-[#071A35]/15 bg-white text-[#071A35] hover:border-[#D4AF37] hover:bg-[#071A35] hover:text-[#D4AF37]"><ChevronLeft size={18} /></button><button type="button" onClick={() => move(1)} aria-label="Next review" className="flex h-10 w-10 items-center justify-center rounded-full border border-[#071A35]/15 bg-white text-[#071A35] hover:border-[#D4AF37] hover:bg-[#071A35] hover:text-[#D4AF37]"><ChevronRight size={18} /></button></div>
          </div>
        </div>
      </div>}

      {googleUrl && <div className="mt-8 flex justify-center"><a href={googleUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#071A35] px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#102B50]">Read our Google reviews <ExternalLink size={15} className="text-[#D4AF37]" /></a></div>}
    </div>
  </section>;
}
