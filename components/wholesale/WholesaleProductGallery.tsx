"use client";

import Image from "next/image";
import { useState } from "react";

export default function WholesaleProductGallery({ name, images }: { name: string; images: string[] }) {
  const initialImage = /premium plain satin scrunchies/i.test(name) && images.length >= 3 ? 2 : 0;
  const [selected, setSelected] = useState(initialImage);
  const active = images[selected] ?? images[0];

  return (
    <div className="w-full min-w-0 space-y-3">
      <div className="relative aspect-square w-full min-w-0 overflow-hidden rounded-xl bg-slate-100 sm:rounded-2xl">
        {active ? <Image src={active} alt={name} fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" /> : <div className="flex h-full items-center justify-center text-sm text-slate-400">Product image coming soon</div>}
      </div>
      {images.length > 1 ? <div className="grid min-w-0 grid-cols-5 gap-1.5 sm:gap-2" aria-label="Product images">
        {images.map((url, index) => <button key={url + index} type="button" onClick={() => setSelected(index)} aria-label={`View image ${index + 1} of ${name}`} aria-pressed={selected === index} className={`relative aspect-square overflow-hidden rounded-lg border-2 ${selected === index ? "border-[#D4AF37]" : "border-transparent"}`}>
          <Image src={url} alt={`${name}, image ${index + 1}`} fill sizes="100px" className="object-cover" />
        </button>)}
      </div> : null}
    </div>
  );
}
