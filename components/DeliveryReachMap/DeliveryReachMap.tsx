"use client";

import { Check, MapPin, PackageCheck, Truck } from "lucide-react";

export type DeliveryLocation = {
  id: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
};

const INDIA_OUTLINE = "M207.7,24.0 L211.2,24.1 L214.9,37.7 L224.5,42.1 L222.3,55.5 L231.8,59.4 L230.1,63.4 L234.1,67.0 L224.4,73.6 L221.3,69.1 L216.2,70.4 L221.4,79.6 L221.5,90.0 L227.1,87.9 L231.0,94.5 L254.4,107.2 L245.2,114.4 L240.3,128.9 L280.0,150.0 L299.9,149.8 L324.9,164.7 L356.3,167.8 L358.1,143.2 L365.6,140.4 L369.1,144.3 L367.3,155.5 L372.7,160.7 L413.3,161.0 L416.4,153.2 L409.3,149.5 L408.7,144.4 L423.5,144.5 L453.1,121.3 L464.3,125.8 L474.6,120.5 L478.9,122.3 L476.4,127.3 L482.2,130.2 L477.9,135.5 L489.8,136.3 L493.4,142.2 L486.1,148.4 L489.9,156.5 L483.8,152.2 L475.6,153.8 L460.7,164.0 L461.1,172.8 L453.2,183.1 L454.6,188.9 L446.2,207.4 L434.2,204.1 L435.2,218.8 L427.9,237.3 L425.1,234.2 L423.5,237.0 L418.9,209.7 L414.0,209.5 L409.0,221.7 L402.5,211.0 L405.8,203.5 L413.3,202.6 L418.3,191.1 L422.2,190.5 L415.6,186.5 L383.2,184.9 L380.8,170.1 L376.2,173.6 L362.1,164.0 L363.9,168.0 L357.9,176.3 L371.0,184.9 L363.1,186.4 L357.0,194.9 L367.4,200.6 L364.5,210.6 L370.7,217.7 L372.5,242.7 L367.0,243.3 L366.3,233.4 L365.0,243.6 L363.9,237.4 L360.4,243.6 L355.3,229.9 L359.1,235.2 L340.8,247.2 L342.7,257.1 L333.7,268.1 L329.7,265.9 L332.9,268.7 L316.7,271.6 L314.6,276.4 L321.2,273.0 L274.7,313.4 L273.5,322.0 L258.2,325.9 L254.6,334.7 L252.9,330.7 L251.6,335.6 L249.6,332.6 L243.9,335.9 L240.5,359.4 L244.4,371.5 L240.6,368.7 L244.6,375.3 L235.1,405.3 L237.7,421.1 L229.4,421.7 L223.9,434.0 L231.8,438.9 L216.6,439.9 L211.4,451.5 L203.4,456.0 L189.3,442.8 L184.9,421.9 L164.2,381.2 L158.4,355.2 L144.1,330.1 L135.9,292.9 L137.2,281.3 L134.2,284.7 L134.4,278.9 L138.3,280.5 L132.4,270.5 L136.8,256.2 L131.2,246.3 L139.5,240.4 L131.0,241.9 L133.7,236.7 L130.3,237.0 L136.3,232.3 L125.1,232.2 L124.5,249.1 L104.5,256.8 L78.3,232.0 L96.3,227.8 L101.1,219.2 L87.7,224.6 L70.7,213.8 L76.5,207.0 L66.6,211.2 L68.3,206.1 L75.1,205.7 L75.4,199.9 L93.3,202.5 L109.5,198.6 L103.3,178.7 L97.3,178.2 L96.0,165.3 L86.5,162.0 L86.9,155.9 L98.7,141.9 L105.9,146.8 L121.1,142.7 L128.1,130.0 L136.5,125.6 L142.9,111.7 L151.3,107.6 L150.0,104.7 L161.8,93.5 L160.2,81.8 L172.0,74.9 L162.2,71.6 L162.1,66.0 L157.2,67.0 L152.2,60.5 L151.6,51.7 L156.1,48.2 L150.6,46.7 L151.0,37.4 L178.4,39.6 L207.7,24.0 Z";

const ORIGIN = { latitude: 28.6139, longitude: 77.209 };

function project(latitude: number, longitude: number) {
  const minLon = 68.143403;
  const maxLat = 35.495406;
  const scale = 15.755261847163673;
  const offsetX = 66.58516299617474;
  const offsetY = 24;
  const latScale = 0.9271838545667874;

  return {
    x: offsetX + (longitude - minLon) * latScale * scale,
    y: offsetY + (maxLat - latitude) * scale,
  };
}

function pinPath(x: number, y: number) {
  return `M ${x} ${y + 10} C ${x - 2} ${y + 6}, ${x - 10} ${y - 2}, ${x - 10} ${y - 9} A 10 10 0 1 1 ${x + 10} ${y - 9} C ${x + 10} ${y - 2}, ${x + 2} ${y + 6}, ${x} ${y + 10} Z`;
}

export default function DeliveryReachMap({ locations }: { locations: DeliveryLocation[] }) {
  const origin = project(ORIGIN.latitude, ORIGIN.longitude);

  return (
    <section className="relative overflow-hidden bg-[#071A35] py-8 text-white sm:py-10">
      <div className="pointer-events-none absolute inset-0 opacity-[0.08]" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_25%_45%,#D4AF37_0,transparent_58%)]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <header className="mb-5 text-center lg:mb-7 lg:text-left">
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.24em] text-[#D4AF37]">
            From our store to your doorstep
          </p>
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Delivering Happiness <span className="text-[#D4AF37]">Across India</span>
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-white/65 lg:mx-0">
            From New Delhi to homes across India. Every pin celebrates a place where a Vaishnavi Collections order has arrived.
          </p>
        </header>

        <div className="grid items-stretch gap-3 lg:grid-cols-[minmax(0,1.15fr)_minmax(290px,.85fr)] lg:gap-5">
          <div className="min-w-0 rounded-2xl border border-[#D4AF37]/20 bg-gradient-to-br from-[#102B4B] to-[#091D37] p-2.5 shadow-[0_18px_50px_rgba(0,0,0,.18)] sm:p-4">
            <div className="mb-1 flex items-center justify-between px-1">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/55">Our delivery network</span>
              <span className="rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-2.5 py-1 text-[10px] font-semibold text-[#E8C967]">
                {locations.length} {locations.length === 1 ? "destination" : "destinations"}
              </span>
            </div>

            <svg
              viewBox="35 0 475 480"
              role="img"
              aria-label={`Map of India showing ${locations.length} delivery destinations from New Delhi`}
              className="mx-auto block h-auto w-full max-w-[520px]"
              preserveAspectRatio="xMidYMid meet"
            >
              <defs>
                <linearGradient id="vcIndiaFill" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#173B61" />
                  <stop offset="100%" stopColor="#0B2341" />
                </linearGradient>
                <filter id="vcPinGlow" x="-100%" y="-100%" width="300%" height="300%">
                  <feGaussianBlur stdDeviation="2.5" result="blur" />
                  <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>

              <path d={INDIA_OUTLINE} fill="url(#vcIndiaFill)" stroke="#D4AF37" strokeWidth="2.1" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />

              {locations.map((location, index) => {
                const point = project(location.latitude, location.longitude);
                const curveOffset = (index % 2 === 0 ? 1 : -1) * (18 + (index % 3) * 9);
                const curve = `M ${origin.x} ${origin.y} Q ${(origin.x + point.x) / 2 + curveOffset} ${(origin.y + point.y) / 2 - 8} ${point.x} ${point.y - 7}`;

                return (
                  <g key={location.id}>
                    <path d={curve} fill="none" stroke="#F0CB62" strokeWidth="2.1" strokeDasharray="7 7" strokeLinecap="round" opacity=".95" vectorEffect="non-scaling-stroke" />
                    <circle cx={point.x} cy={point.y} r="13" fill="#D4AF37" opacity=".12" />
                    <path d={pinPath(point.x, point.y - 3)} fill="#E5B83E" stroke="#FFF0B8" strokeWidth="1.1" filter="url(#vcPinGlow)" />
                    <circle cx={point.x} cy={point.y - 12} r="4.1" fill="#0B2341" />
                    <Check x={point.x - 3.2} y={point.y - 15.2} width="6.4" height="6.4" color="#FFF0B8" strokeWidth="3" />
                    <title>{location.city}, {location.state}</title>
                  </g>
                );
              })}

              <circle cx={origin.x} cy={origin.y} r="17" fill="#D4AF37" opacity=".18" />
              <path d={pinPath(origin.x, origin.y - 4)} fill="#F1C64F" stroke="#FFF0B8" strokeWidth="1.4" />
              <path d={`M ${origin.x - 4.5} ${origin.y - 14} L ${origin.x} ${origin.y - 18} L ${origin.x + 4.5} ${origin.y - 14} M ${origin.x - 3} ${origin.y - 14} V ${origin.y - 8} H ${origin.x + 3} V ${origin.y - 14}`} fill="none" stroke="#0B2341" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              <text x={origin.x + 15} y={origin.y - 12} fill="#FFF0B8" fontSize="10" fontWeight="800" paintOrder="stroke" stroke="#0B2341" strokeWidth="3">
                NEW DELHI · ORIGIN
              </text>
            </svg>

            <div className="flex flex-wrap justify-center gap-x-4 gap-y-1.5 border-t border-white/10 px-1 pt-2.5 text-[9px] text-white/60 sm:text-[10px]">
              <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-[#E5B83E]" /> Delivered destination</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-0 w-5 border-t-2 border-dashed border-[#F0CB62]" /> Route from Delhi</span>
              <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full border border-[#FFF0B8] bg-[#F1C64F]" /> Store origin</span>
            </div>
          </div>

          <aside className="flex min-w-0 flex-col gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.055] p-3.5 sm:p-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#D4AF37]">
                  <PackageCheck className="size-5" />
                </div>
                <div>
                  <p className="text-2xl font-semibold tabular-nums">{locations.length}</p>
                  <p className="text-xs text-white/55">Confirmed delivery destinations</p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3 text-xs text-white/65">
                <Truck className="size-4 shrink-0 text-[#D4AF37]" />
                Dispatch origin: <strong className="font-semibold text-white">New Delhi, India</strong>
              </div>
            </div>

            <div className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.055] p-3.5 sm:p-4">
              <h3 className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-[#E8C967]">
                <MapPin className="size-4" /> Places we have delivered
              </h3>
              {locations.length ? (
                <ul className="grid grid-cols-1 gap-0 sm:grid-cols-2 lg:grid-cols-1">
                  {locations.map((location, index) => (
                    <li key={location.id} className="flex min-w-0 items-center gap-3 border-b border-white/[0.08] py-2.5 first:pt-1 last:border-0">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 text-[10px] font-semibold text-[#E8C967]">
                        {index + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block break-words text-sm font-medium text-white">{location.city}</span>
                        <span className="text-xs text-white/55">{location.state}</span>
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#D4AF37]/10 px-2 py-1 text-[9px] font-medium text-[#E8C967]">
                        <Check className="size-3" /> Delivered
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm leading-6 text-white/60">Our delivery destinations will appear here as new deliveries are confirmed.</p>
              )}
            </div>
            <p className="px-1 text-[10px] leading-4 text-white/40">
              Map pins show approximate city or locality locations to protect customer privacy.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
