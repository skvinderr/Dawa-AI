"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { getGoogleMapsDirectionsUrl } from "@/lib/locations";

export interface MapStorePin {
  storeId: string;
  storeName: string;
  storeType: string;
  area: string;
  address: string;
  phone: string;
  lat: number;
  lng: number;
  distanceKm: number;
  sellingPrice?: number;
  mrp?: number;
  discountPercent?: number;
  isNearest?: boolean;
  isLowestPrice?: boolean;
  isOpenNow?: boolean;
}

interface SearchStoresMapProps {
  stores: MapStorePin[];
  userLat: number;
  userLng: number;
  userLabel: string;
  medicineName?: string;
}

export default function SearchStoresMap({
  stores,
  userLat,
  userLng,
  userLabel,
  medicineName,
}: SearchStoresMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const [mapReady, setMapReady] = useState(false);

  // 1. Initialize Leaflet Map once container mounts
  useEffect(() => {
  const container = mapContainerRef.current;
  if (!container || mapInstanceRef.current) return;

      const map = L.map(container, {
        center: [userLat, userLng],
        zoom: 13,
        scrollWheelZoom: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      const group = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
      layerGroupRef.current = group;
      setMapReady(true);

    // Ensure Leaflet measures container properly after layout paint
    const timer = setTimeout(() => {
        map.invalidateSize();
      }, 100);

      return() => {
      clearTimeout(timer);
      setMapReady(false);
      map.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
}, []);

// 2. Render user pin & all pharmacy markers whenever mapReady or data updates
useEffect(() => {
  const map = mapInstanceRef.current;
  const group = layerGroupRef.current;
  if (!mapReady || !map || !group) return;

  group.clearLayers();

  // User location pin
  const userIcon = L.divIcon({
    className: "dawa-user-pin",
    html: `
        <div style="
          width: 22px;
          height: 22px;
          border-radius: 9999px;
          background: #0f172a;
          border: 3px solid #ffffff;
          box-shadow: 0 0 0 6px rgba(15,23,42,0.28);
        "></div>
      `,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -12],
  });

  L.marker([userLat, userLng], { icon: userIcon, zIndexOffset: 1000 })
    .bindTooltip(`Your Location: ${userLabel}`, { direction: "top", offset: [0, -10] })
    .bindPopup(
      `<div style="font-family:inherit;font-size:12px;color:#0f172a;">
          <strong>Your Location</strong><br/>
          <span>${userLabel}</span>
        </div>`
    )
    .addTo(group);

  // Pharmacy pins
  const bounds: L.LatLngExpression[] = [[userLat, userLng]];

  stores.forEach((s) => {
    if (typeof s.lat !== "number" || typeof s.lng !== "number" || Number.isNaN(s.lat) || Number.isNaN(s.lng)) {
      return;
    }

    bounds.push([s.lat, s.lng]);

    const isJanAushadhi = s.storeType === "JAN_AUSHADHI";
    const isHospital = s.storeType === "HOSPITAL";

    const bg = isJanAushadhi
      ? "#059669"
      : isHospital
        ? "#7c3aed"
        : "#2563eb";

    const priceLabel =
    typeof s.sellingPrice === "number"
      ? `₹${s.sellingPrice}`
      : isJanAushadhi
        ? "Jan Aushadhi"
        : isHospital
          ? "24x7 Hosp"
          : "Chemist";

    const badgeBorder = s.isLowestPrice
        ? "2.5px solid #f59e0b"
        : s.isNearest
            ? "2.5px solid #0f172a"
            : "2px solid #ffffff";

    const pinHtml = `
        <div style="
          background: ${bg};
          color: #ffffff;
          padding: 4px 9px;
          border-radius: 9999px;
          border: ${badgeBorder};
          font-size: 11px;
          font-weight: 800;
          line-height: 1;
          white-space: nowrap;
          box-shadow: 0 3px 10px rgba(0,0,0,0.32);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transform: translate(-50%, -50%);
        ">
          ${priceLabel}
        </div>
      `;

    const icon = L.divIcon({
      className: "dawa-pharmacy-pin",
      html: pinHtml,
      iconSize: [0, 0],
      iconAnchor: [0, 0],
      popupAnchor: [0, -14],
    });

    const dirUrl = getGoogleMapsDirectionsUrl(s.lat, s.lng, userLat, userLng);
    const priceHtml =
      typeof s.sellingPrice === "number"
          ? `<div style="margin:5px 0;font-weight:800;color:#047857;font-size:13px;">
               ₹${s.sellingPrice.toFixed(2)} ${
      s.discountPercent && s.discountPercent > 0
        ? `<span style="background:#dcfce7;color:#166534;padding:1px 6px;border-radius:999px;font-size:10px;margin-left:4px;">${s.discountPercent}% OFF</span>`
        : ""
    }
             </div>`
          : "";

      const tagsHtml = [
        s.isNearest
          ? `<span style="background:#0f172a;color:#fff;padding:1px 6px;border-radius:999px;font-size:9px;font-weight:800;margin-right:4px;">NEAREST</span>`
          : "",
        s.isLowestPrice
          ? `<span style="background:#059669;color:#fff;padding:1px 6px;border-radius:999px;font-size:9px;font-weight:800;">LOWEST PRICE</span>`
          : "",
      ].join("");

      const popupContent = `
        <div style="font-family:inherit;min-width:220px;max-width:270px;color:#0f172a;">
          ${tagsHtml ? `<div style="margin-bottom:4px;">${tagsHtml}</div>` : ""}
          <div style="font-weight:800;font-size:13px;line-height:1.3;">${s.storeName}</div>
          <div style="font-size:11px;color:#475569;margin-top:2px;">${s.address}</div>
          <div style="font-size:11px;font-weight:700;color:#0f172a;margin-top:4px;">
            📍 ${s.distanceKm} km away &bull; ${s.area}
          </div>
          ${medicineName ? `<div style="font-size:10px;color:#64748b;margin-top:2px;">Stock for: <strong>${medicineName}</strong></div>` : ""}
          ${priceHtml}
          <div style="display:flex;gap:6px;margin-top:8px;">
            <a href="${dirUrl}" target="_blank" rel="noopener noreferrer"
               style="flex:1;text-align:center;background:#0f172a;color:#fff;padding:6px 8px;border-radius:8px;font-size:11px;font-weight:700;text-decoration:none;">
              Directions ↗
            </a>
            <a href="/store/${s.storeId}"
               style="flex:1;text-align:center;background:#f1f5f9;color:#0f172a;padding:6px 8px;border-radius:8px;font-size:11px;font-weight:700;text-decoration:none;border:1px solid #cbd5e1;">
              Store Stock
            </a>
          </div>
        </div>
    `;

      L.marker([s.lat, s.lng], {
        icon,
        zIndexOffset: s.isLowestPrice || s.isNearest ? 500 : 100,
      })
        .bindTooltip(`${ s.storeName } (${ s.distanceKm } km)${ typeof s.sellingPrice === "number" ? ` · ₹${s.sellingPrice}` : "" } `, {
          direction: "top",
          offset: [0, -12],
        })
        .bindPopup(popupContent)
        .addTo(group);
    });

    map.invalidateSize();
    if (bounds.length > 1) {
      map.fitBounds(L.latLngBounds(bounds).pad(0.18), { maxZoom: 14 });
    } else {
      map.setView([userLat, userLng], 13);
    }
  }, [mapReady, stores, userLat, userLng, userLabel, medicineName]);

  return (
    <div className="w-full h-[300px] sm:h-[420px] rounded-3xl overflow-hidden border border-slate-200 shadow-2xs relative bg-slate-100">
      <div ref={mapContainerRef} className="w-full h-full z-0" />
      <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:top-3 sm:right-3 sm:bottom-auto sm:left-auto z-[400] bg-white/95 backdrop-blur-sm px-2.5 sm:px-3 py-1.5 rounded-2xl sm:rounded-full border border-slate-200 shadow-sm flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-3 text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-slate-800">
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-[#0f172a]" /> You
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-[#059669]" /> Jan Aushadhi
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-[#2563eb]" /> Chemist
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-[#7c3aed]" /> 24x7 Hospital
        </span>
      </div>
    </div>
  );
}
