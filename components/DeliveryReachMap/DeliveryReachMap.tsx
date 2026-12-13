"use client";

import { MapPin, PackageCheck, Truck } from "lucide-react";

export type DeliveryLocation = {
  id: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
};

const ORIGIN = { latitude: 28.6139, longitude: 77.209 };

function project(latitude: number, longitude: number) {
  return {
    x: 72 + (longitude - 67.5) * 17.2,
    y: 62 + (37.5 - latitude) * 17.2,
  };
}

const indiaOutline = [
  [97.2, 28.2], [94.8, 27.8], [92.8, 26.9], [91.4, 26.2],
  [89.8, 26.1], [88.2, 26.7], [86.5, 26.4], [84.7, 27.1],
  [82.8, 28.1], [81.1, 30.2], [79.1, 32.1], [77.3, 35.5],
  [75.2, 35.9], [73.5, 34.8], [71.7, 33.1], [70.2, 31.2],
  [68.8, 29.8], [69.4, 27.2], [68.2, 24.6], [69.4, 22.4],
  [70.7, 21.4], [72.5, 20.5], [73.3, 18.5], [73.8, 15.5],
  [75.1, 12.5], [76.8, 8.2], [78.5, 10.1], [79.8, 13.1],
  [81.4, 15.5], [83.2, 18.2], [85.1, 20.2], [87.1, 21.7],
  [88.9, 22.2], [90.3, 22.1], [91.7, 22.9], [93.1, 24.2],
  [95.1, 25.1], [96.8, 26.4],
];

const outlinePath = indiaOutline
  .map(([longitude, latitude], index) => {
    const point = project(latitude, longitude);
    return `${index === 0 ? "M" : "L"} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
  })
  .join(" ") + " Z";

export default function DeliveryReachMap({
  locations,
}: {
  locations: DeliveryLocation[];
}) {
  const origin = project(ORIGIN.latitude, ORIGIN.longitude);

  return (
    <section className="relative overflow-hidden bg-[#071A35] py-16 text-white sm:py-20">
      <div className="pointer-events-none absolute inset-0 opacity-[0.08]" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,#D4AF37_0,transparent_48%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.12)_1px,transparent_1px)] bg-[size:44px_44px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.28em] text-[#D4AF37]">
            From our store to your doorstep
          </p>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Delivering Happiness <span className="text-[#D4AF37]">Across India</span>
          </h2>
          <p className="mt-4 text-sm leading-7 text-white/70 sm:text-base">
            Every pin marks a place where a Vaishnavi Collections order has reached.
            Wherever you are in India, we would love to serve you next.
          </p>
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-[1.45fr_.75fr]">
          <div className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0B2345] p-3 shadow-2xl sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-2">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">
                Our delivery network
              </span>
              <span className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3 py-1 text-xs font-semibold text-[#E8C967]">
                {locations.length} {locations.length === 1 ? "destination" : "destinations"}
              </span>
            </div>

            <svg viewBox="0 0 600 650" role="img" aria-label={`Illustrative India delivery map showing ${locations.length} delivered locations connected to New Delhi`} className="mx-auto block h-auto w-full max-w-[620px]">
              <defs>
                <linearGradient id="indiaFill" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#173B65" />
                  <stop offset="100%" stopColor="#102B4E" />
                </linearGradient>
                <filter id="pinGlow" x="-100%" y="-100%" width="300%" height="300%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>

              <path d={outlinePath} fill="url(#indiaFill)" stroke="#D4AF37" strokeOpacity=".65" strokeWidth="2.2" strokeLinejoin="round" />
              <path d="M 405 345 Q 435 315 458 302" fill="none" stroke="#D4AF37" strokeOpacity=".25" strokeWidth="1.2" strokeDasharray="3 7" />
              <path d="M 455 302 l 8 -3 l -3 8" fill="none" stroke="#D4AF37" strokeOpacity=".4" />

              {locations.map((location) => {
                const point = project(location.latitude, location.longitude);
                const curve = `M ${origin.x} ${origin.y} Q ${(origin.x + point.x) / 2 + 28} ${(origin.y + point.y) / 2 - 20} ${point.x} ${point.y}`;
                return (
                  <g key={location.id}>
                    <path d={curve} fill="none" stroke="#D4AF37" strokeWidth="2" strokeDasharray="6 7" strokeLinecap="round" opacity=".9" />
                    <circle cx={point.x} cy={point.y} r="10" fill="#D4AF37" opacity=".18" />
                    <circle cx={point.x} cy={point.y} r="5.5" fill="#D4AF37" stroke="#FFF4CC" strokeWidth="2" filter="url(#pinGlow)" />
                    <title>{location.city}, {location.state}</title>
                  </g>
                );
              })}

              <circle cx={origin.x} cy={origin.y} r="18" fill="#D4AF37" opacity=".16" />
              <circle cx={origin.x} cy={origin.y} r="9" fill="#D4AF37" stroke="#FFF4CC" strokeWidth="2.5" />
              <path d={`M ${origin.x} ${origin.y - 13} L ${origin.x + 13} ${origin.y - 31}`} stroke="#D4AF37" strokeWidth="1.5" />
              <rect x={origin.x + 9} y={origin.y - 54} width="112" height="25" rx="12.5" fill="#D4AF37" />
              <text x={origin.x + 65} y={origin.y - 37} textAnchor="middle" fill="#071A35" fontSize="11" fontWeight="700">NEW DELHI · ORIGIN</text>

              {locations.map((location) => {
                const point = project(location.latitude, location.longitude);
                return (
                  <g key={`label-${location.id}`}>
                    <text x={point.x + 10} y={point.y - 10} fill="#FFF7DB" fontSize="11" fontWeight="600" stroke="#0B2345" strokeWidth="3" paintOrder="stroke">
                      {location.city.length > 18 ? `${location.city.slice(0, 16)}…` : location.city}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-white/10 px-2 pt-4 text-xs text-white/65">
              <span className="inline-flex items-center gap-2"><span className="size-2.5 rounded-full bg-[#D4AF37]" /> Delivered location</span>
              <span className="inline-flex items-center gap-2"><span className="h-0 w-7 border-t-2 border-dashed border-[#D4AF37]" /> Route from New Delhi</span>
              <span className="inline-flex items-center gap-2"><span className="size-2.5 rounded-full border-2 border-[#FFF4CC] bg-[#D4AF37]" /> Dispatch origin</span>
            </div>
          </div>

          <div className="space-y-5">
            <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-6">
              <div className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-2xl bg-[#D4AF37]/15 text-[#D4AF37]">
                  <PackageCheck className="size-5" />
                </div>
                <div>
                  <p className="text-3xl font-semibold tabular-nums">{locations.length}</p>
                  <p className="text-xs text-white/55">Delivery destinations shown</p>
                </div>
              </div>
              <div className="mt-5 flex items-start gap-3 border-t border-white/10 pt-5">
                <Truck className="mt-0.5 size-5 shrink-0 text-[#D4AF37]" />
                <p className="text-sm leading-6 text-white/70">
                  Dispatch origin: <strong className="font-semibold text-white">New Delhi, India</strong>
                </p>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-6">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-[#E8C967]">
                <MapPin className="size-4" /> Places we have delivered
              </h3>
              {locations.length ? (
                <ul className="space-y-3">
                  {locations.map((location) => (
                    <li key={location.id} className="flex items-start gap-3 border-b border-white/[0.08] pb-3 last:border-0 last:pb-0">
                      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[#D4AF37]" />
                      <span>
                        <span className="block text-sm font-medium text-white">{location.city}</span>
                        <span className="text-xs text-white/55">{location.state}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm leading-6 text-white/60">
                  Our delivery destinations will appear here as new deliveries are confirmed.
                </p>
              )}
            </div>
            <p className="text-center text-[11px] leading-5 text-white/40">
              Map locations are approximate and shown at city or locality level to protect customer privacy.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
