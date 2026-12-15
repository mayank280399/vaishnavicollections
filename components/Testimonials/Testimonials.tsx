"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import {
  Star,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Quote,
  MapPin,
  MessageCircle,
  Camera,
  ShoppingBag,
  Store,
} from "lucide-react";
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
  unspecified: "Customer Feedback",
};

const SOURCE_ICONS = {
  google: MapPin,
  instagram_dm: Camera,
  instagram_comment: Camera,
  instagram_story: Camera,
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
  return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "?";
}

function Stars({ rating }: { rating?: number }) {
  if (typeof rating !== "number") return null;
  const value = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <div className="flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star key={index} size={14} className={index < value ? "fill-[#D4AF37] text-[#D4AF37]" : "text-[#D4AF37]/30"} />
      ))}
    </div>
  );
}

function Avatar({ review, featured }: { review: Testimonial; featured: boolean }) {
  if (review.avatar?.trim()) {
    return (
      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-[#D4AF37]/60">
        <Image src={review.avatar} alt={review.name} width={44} height={44} className="h-full w-full object-cover" />
      </div>
    );
  }
  return (
    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/60 text-sm font-bold ${featured ? "bg-white/10 text-[#E8C75A]" : "bg-[#071A35] text-[#D4AF37]"}`}>
      {initials(review.name)}
    </div>
  );
}

function ReviewCard({ review, featured = false }: { review: Testimonial; featured?: boolean }) {
  const Icon = SOURCE_ICONS[review.source] ?? MessageCircle;
  const [expanded, setExpanded] = useState(false);
  const characterLimit = 180;
  const isLongReview = review.text.length > characterLimit;
  const displayedText = expanded || !isLongReview
    ? review.text
    : `${review.text.slice(0, characterLimit).trimEnd()}…`;
  return (
    <article className={`relative flex h-full min-h-[300px] flex-col overflow-hidden rounded-[1.65rem] border p-6 shadow-[0_14px_45px_rgba(7,26,53,0.07)] transition-transform duration-300 hover:-translate-y-1 sm:p-7 ${featured ? "border-[#D4AF37]/60 bg-[#071A35] text-white shadow-[0_20px_55px_rgba(7,26,53,0.18)]" : "border-[#D4AF37]/25 bg-white text-[#071A35]"}`}>
      <Quote aria-hidden="true" className={`pointer-events-none absolute right-5 top-5 ${featured ? "text-[#D4AF37]/15" : "text-[#071A35]/[0.06]"}`} size={76} />
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-bold tracking-wide ${featured ? "border-[#D4AF37]/35 bg-white/5 text-[#F0D77B]" : "border-[#D4AF37]/35 bg-[#FBF8EF] text-[#705500]"}`}>
          <Icon size={13} />
          {SOURCE_LABELS[review.source] ?? "Customer Feedback"}
        </span>
        <Stars rating={review.rating} />
      </div>
      <div className="relative mt-7 flex-1">
        <blockquote className={`text-[15px] font-medium leading-7 sm:text-base ${featured ? "text-white" : "text-[#26364B]"}`}>
          <span className="mr-1 text-xl text-[#D4AF37]">“</span>{displayedText}<span className="ml-1 text-xl text-[#D4AF37]">”</span>
        </blockquote>
        {isLongReview && (
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            className={`mt-2 text-xs font-bold underline underline-offset-4 transition ${featured ? "text-[#F0D77B] hover:text-white" : "text-[#806200] hover:text-[#071A35]"}`}
          >
            {expanded ? "Show less" : "Read more"}
          </button>
        )}
      </div>
      <div className={`relative mt-7 flex items-center gap-3 border-t pt-5 ${featured ? "border-white/15" : "border-[#071A35]/10"}`}>
        <Avatar review={review} featured={featured} />
        <div className="min-w-0 flex-1">
          <p className={`truncate text-sm font-bold ${featured ? "text-white" : "text-[#071A35]"}`}>{review.name}</p>
          <div className={`mt-1 flex flex-wrap gap-x-2 text-[11px] ${featured ? "text-white/60" : "text-gray-500"}`}>
            {review.location && <span>{review.location}</span>}
            {review.location && review.orderType && <span>·</span>}
            {review.orderType && <span>{ORDER_LABELS[review.orderType]}</span>}
            {review.date && <><span>·</span><span>{review.date}</span></>}
          </div>
        </div>
        {review.sourceUrl && (
          <a href={review.sourceUrl} target="_blank" rel="noopener noreferrer" aria-label="Open original customer feedback" className={`rounded-full p-2 transition ${featured ? "text-[#D4AF37] hover:bg-white/10" : "text-[#8A6A00] hover:bg-[#D4AF37]/10"}`}>
            <ExternalLink size={15} />
          </a>
        )}
      </div>
    </article>
  );
}

export default function Testimonials({ variant = "home" }: Props) {
  const compact = variant === "compact";
  const [start, setStart] = useState(0);
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.08 });
  const reviews = useMemo(() => testimonials.filter((item) => item.name?.trim() && item.text?.trim()), []);
  if (!reviews.length) return null;

  const visibleReviews = compact
    ? reviews.slice(0, 3)
    : Array.from({ length: Math.min(3, reviews.length) }, (_, offset) => reviews[(start + offset) % reviews.length]);
  const googleUrl = reviews.find((item) => item.source === "google" && item.sourceUrl)?.sourceUrl;
  const canNavigate = !compact && reviews.length > 3;

  return (
    <section ref={ref} aria-labelledby="customer-reviews-heading" className={`relative w-full overflow-hidden px-4 sm:px-6 lg:px-8 ${compact ? "bg-white py-12 sm:py-15" : "bg-[#F7F5EF] py-16 sm:py-20 lg:py-24"}`}>
      <div className="pointer-events-none absolute -left-28 top-10 h-64 w-64 rounded-full bg-[#D4AF37]/[0.08] blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 right-0 h-72 w-72 rounded-full bg-[#071A35]/[0.04] blur-3xl" />
      <div className="relative mx-auto w-full max-w-7xl">
        <motion.header initial={{ opacity: 0, y: 18 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.5 }} className="mx-auto mb-9 max-w-3xl text-center sm:mb-12">
          <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#806200]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />
            Real customer experiences
          </span>
          <h2 id="customer-reviews-heading" className={`font-bold tracking-tight text-[#071A35] ${compact ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl lg:text-5xl"}`}>Kind Words from Our Customers</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-gray-600 sm:text-base">Every review is shared by a customer of Vaishnavi Collections, with its feedback source clearly mentioned.</p>
          <div className="mx-auto mt-5 h-px w-16 bg-[#D4AF37]" />
        </motion.header>

        <div className={`grid gap-4 md:grid-cols-2 lg:gap-5 ${visibleReviews.length === 3 ? "xl:grid-cols-3" : ""}`}>
          {visibleReviews.map((review, index) => (
            <motion.div key={review.id} initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.45, delay: index * 0.08 }}>
              <ReviewCard review={review} featured={visibleReviews.length === 3 && index === 1} />
            </motion.div>
          ))}
        </div>

        {canNavigate && (
          <div className="mt-6 flex items-center justify-center gap-3">
            <button type="button" onClick={() => setStart((value) => (value - 1 + reviews.length) % reviews.length)} aria-label="Previous customer reviews" className="flex h-10 w-10 items-center justify-center rounded-full border border-[#071A35]/15 bg-white text-[#071A35] transition hover:border-[#D4AF37] hover:bg-[#071A35] hover:text-[#D4AF37]">
              <ChevronLeft size={18} />
            </button>
            <span className="min-w-16 text-center text-xs font-semibold tabular-nums text-[#071A35]/60">{start + 1}–{Math.min(start + 3, reviews.length)} of {reviews.length}</span>
            <button type="button" onClick={() => setStart((value) => (value + 1) % reviews.length)} aria-label="Next customer reviews" className="flex h-10 w-10 items-center justify-center rounded-full border border-[#071A35]/15 bg-white text-[#071A35] transition hover:border-[#D4AF37] hover:bg-[#071A35] hover:text-[#D4AF37]">
              <ChevronRight size={18} />
            </button>
          </div>
        )}

        <div className={`mt-9 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#D4AF37]/25 bg-white/75 px-5 py-5 text-center sm:flex-row sm:px-7 sm:text-left ${compact ? "sm:mt-7" : "sm:mt-11"}`}>
          <div>
            <p className="text-sm font-bold text-[#071A35]">From everyday purchases to bulk orders</p>
            <p className="mt-1 text-xs leading-5 text-gray-600">We appreciate every customer who chooses Vaishnavi Collections.</p>
          </div>
          {googleUrl ? (
            <a href={googleUrl} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#071A35] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#102B50]">
              Read our Google reviews <ExternalLink size={14} className="text-[#D4AF37]" />
            </a>
          ) : (
            <span className="shrink-0 rounded-xl border border-[#D4AF37]/40 px-5 py-3 text-xs font-semibold text-[#071A35]">Thank you for your trust</span>
          )}
        </div>
      </div>
    </section>
  );
}
