"use client";

import { useState } from "react";

export default function WholesaleAvailableOptions({ options }: { options: string }) {
  const [expanded, setExpanded] = useState(false);
  const shouldTruncate = options.length > 180;

  return (
    <section className="mt-5 min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:mt-6 sm:p-5">
      <h2 className="text-sm font-bold text-[#071A35]">Available options</h2>
      <p
        className={`mt-2 break-words whitespace-pre-line text-sm leading-6 text-slate-600 [overflow-wrap:anywhere] ${shouldTruncate && !expanded ? "line-clamp-4" : ""}`}
      >
        {options}
      </p>
      {shouldTruncate ? (
        <button
          type="button"
          onClick={() => setExpanded((current) => !current)}
          aria-expanded={expanded}
          className="mt-2 inline-flex min-h-9 items-center text-sm font-bold text-[#A78325] underline decoration-[#D4AF37]/60 underline-offset-4 transition-colors hover:text-[#071A35] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78325]"
        >
          {expanded ? "Read less" : "Read more"}
        </button>
      ) : null}
    </section>
  );
}
