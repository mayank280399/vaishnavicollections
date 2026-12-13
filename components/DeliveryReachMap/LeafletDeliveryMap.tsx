"use client";

import { useMemo } from "react";
import {
  CircleMarker,
  MapContainer,
  Polyline,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { Check, MapPin, PackageCheck, Truck } from "lucide-react";
import type { DeliveryLocation } from "./types";

const ORIGIN: [number, number] = [28.6139, 77.209];
const GOLD = "#D4AF37";

function FitDeliveryBounds({ locations }: { locations: DeliveryLocation[] }) {
  const map = useMap();

  const bounds = useMemo(
    () =>
      L.latLngBounds([
        ORIGIN,
        ...locations.map((item) => [item.latitude, item.longitude] as [number, number]),
      ]),
    [locations],
  );

  useMemo(() => {
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [34, 34], maxZoom: 6, animate: false });
    }
    return bounds;
  }, [bounds, map]);

  return null;
}

function createPinIcon(kind: "origin" | "destination") {
  const isOrigin = kind === "origin";
  return L.divIcon({
    className: "vc-delivery-pin-wrap",
    html: isOrigin
      ? '<span class="vc-delivery-pin vc-delivery-pin-origin"><span>VC</span></span>'
      : '<span class="vc-delivery-pin vc-delivery-pin-destination"><span></span></span>',
    iconSize: isOrigin ? [34, 42] : [24, 32],
    iconAnchor: isOrigin ? [17, 40] : [12, 30],
    popupAnchor: [0, -30],
  });
}

const originIcon = createPinIcon("origin");
const destinationIcon = createPinIcon("destination");

export default function LeafletDeliveryMap({ locations }: { locations: DeliveryLocation[] }) {
  const validLocations = locations.filter(
    (item) =>
      Number.isFinite(item.latitude) &&
      Number.isFinite(item.longitude) &&
      item.latitude >= 6 &&
      item.latitude <= 38 &&
      item.longitude >= 68 &&
      item.longitude <= 98,
  );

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
          <div className="min-w-0 overflow-hidden rounded-2xl border border-[#D4AF37]/20 bg-gradient-to-br from-[#102B4B] to-[#091D37] p-2.5 shadow-[0_18px_50px_rgba(0,0,0,.18)] sm:p-4">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/55">Our delivery network</span>
              <span className="rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-2.5 py-1 text-[10px] font-semibold text-[#E8C967]">
                {validLocations.length} {validLocations.length === 1 ? "destination" : "destinations"}
              </span>
            </div>

            <div className="vc-delivery-map relative z-0 h-[360px] overflow-hidden rounded-xl border border-[#D4AF37]/20 sm:h-[460px]">
              <MapContainer
                center={[22.5, 82.5]}
                zoom={4.5}
                minZoom={3}
                maxZoom={12}
                scrollWheelZoom={false}
                zoomControl={true}
                className="h-full w-full"
                style={{ background: "#e9e4d8" }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors'
                  url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                  maxZoom={19}
                />
                <FitDeliveryBounds locations={validLocations} />

                {validLocations.map((location) => (
                  <Polyline
                    key={`route-${location.id}`}
                    positions={[ORIGIN, [location.latitude, location.longitude]]}
                    pathOptions={{ color: GOLD, weight: 2.5, opacity: 0.9, dashArray: "7 9" }}
                  />
                ))}

                <CircleMarker
                  center={ORIGIN}
                  radius={19}
                  pathOptions={{ color: GOLD, weight: 2, fillColor: GOLD, fillOpacity: 0.14 }}
                />

                <MarkerOrigin />

                {validLocations.map((location) => (
                  <CircleMarker
                    key={location.id}
                    center={[location.latitude, location.longitude]}
                    radius={7}
                    pathOptions={{ color: "#fff2c2", weight: 2, fillColor: GOLD, fillOpacity: 1 }}
                  >
                    <Tooltip direction="top" offset={[0, -8]}>{location.city}, {location.state}</Tooltip>
                    <Popup>
                      <strong>{location.city}</strong>
                      <br />
                      {location.state}
                      <br />
                      <span>Delivered by Vaishnavi Collections</span>
                    </Popup>
                  </CircleMarker>
                ))}
              </MapContainer>
            </div>

            <div className="flex flex-wrap justify-center gap-x-4 gap-y-1.5 px-1 pt-3 text-[9px] text-white/60 sm:text-[10px]">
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
                  <p className="text-2xl font-semibold tabular-nums">{validLocations.length}</p>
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
              {validLocations.length ? (
                <ul className="grid grid-cols-1 gap-0 sm:grid-cols-2 lg:grid-cols-1">
                  {validLocations.map((location, index) => (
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
              Pins show approximate city or locality locations to protect customer privacy.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}

function MarkerOrigin() {
  return (
    <CircleMarker
      center={ORIGIN}
      radius={8}
      pathOptions={{ color: "#fff2c2", weight: 2, fillColor: "#071A35", fillOpacity: 1 }}
    >
      <Tooltip direction="top" offset={[0, -8]} permanent>
        New Delhi · Store
      </Tooltip>
      <Popup>
        <strong>Vaishnavi Collections</strong>
        <br />
        New Delhi, India
        <br />
        Delivery origin
      </Popup>
    </CircleMarker>
  );
}
