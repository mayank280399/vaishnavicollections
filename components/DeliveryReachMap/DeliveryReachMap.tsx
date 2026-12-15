"use client";

import dynamic from "next/dynamic";
import type { DeliveryLocation } from "./types";

const LeafletDeliveryMap = dynamic(() => import("./LeafletDeliveryMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[360px] items-center justify-center rounded-xl bg-[#102B4B] text-sm text-white/65 sm:h-[460px]">
      Loading delivery map…
    </div>
  ),
});

export type { DeliveryLocation } from "./types";

export default function DeliveryReachMap({ locations }: { locations: DeliveryLocation[] }) {
  return <LeafletDeliveryMap locations={locations} />;
}
