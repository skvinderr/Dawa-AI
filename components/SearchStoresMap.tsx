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
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted || !mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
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

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMounted]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // 1. Plot User Location Pin
    const userIcon = L.divIcon({
      className: "user-gps-marker",
      html: `
        <div style="
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #0f172a;
          border: 3px solid #ffffff;
          box-shadow: 0 0 0 6px rgba(15,23,42,0.22);
        "></div>
      `,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });

    L.marker([userLat, userLng], { icon: userIcon, zIndexOffset: 500 })
      .bindPopup(
        `<div style="font-family:inherit;font-size:12px;color:#0f172a;">
          <strong>Your Location</strong><br/>
          <span>${userLabel}</span>
        </div>`
      )
      .addTo(group);

    // 2. Plot Pharmacy Pins
    const bounds: L.LatLngExpression[] = [[userLat, userLng]];

    stores.forEach((s) => {
      bounds.push([s.lat, s.lng]);

      const isJanAushadhi = s.storeType === "JAN_AUSHADHI";
      const isHospital = s.storeType === "HOSPITAL";

      const bg = isJanAushadhi
        ? "#059669"
        : isHospital
        ? "#7c3aed"
        : "#2563eb";

      const priceLabel =
        typeof s.sellingPrice === "number" ? `₹${s.sellingPrice}` : isJanAushadhi ? "जन" : isHospital ? "H" : "Rx";

      const badgeBorder = s.isLowestPrice
        ? "3px solid #f59e0b"
        : s.isNearest
        ? "3px solid #0f172a"
        : "2px solid #ffffff";

      const pinHtml = `
        <div style="
          background: ${bg};
          color: #ffffff;
          padding: 3px 8px;
          border-radius: 9999px;
          border: ${badgeBorder};
          font-size: 11px;
          font-weight: 800;
          white-space: nowrap;
          box-shadow: 0 3px 10px rgba(0,0,0,0.28);
          display: inline-flex;
          align-items: center;
          gap: 4px;
        ">
          <span>${priceLabel}</span>
        </div>
      `;

      const icon = L.divIcon({
        className: "pharmacy-price-pin",
        html: pinHtml,
        iconSize: [54, 26],
        iconAnchor: [27, 13],
        popupAnchor: [0, -14],
      });

      const dirUrl = getGoogleMapsDirectionsUrl(s.lat, s.lng, userLat, userLng);
      const priceHtml =
        typeof s.sellingPrice === "number"
          ? `<div style="margin:4px 0;font-weight:800;color:#047857;font-size:13px;">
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
        <div style="font-family:inherit;min-width:210px;max-width:260px;color:#0f172a;">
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
               style="flex:1;text-align:center;background:#0f172a;color:#fff;padding:5px 8px;border-radius:8px;font-size:11px;font-weight:700;text-decoration:none;">
              Directions ↗
            </a>
            <a href="/store/${s.storeId}"
               style="flex:1;text-align:center;background:#f1f5f9;color:#0f172a;padding:5px 8px;border-radius:8px;font-size:11px;font-weight:700;text-decoration:none;border:1px solid #cbd5e1;">
              Store Stock
            </a>
          </div>
        </div>
      `;

      L.marker([s.lat, s.lng], { icon }).bindPopup(popupContent).addTo(group);
    });

    if (bounds.length > 1) {
      map.fitBounds(L.latLngBounds(bounds).pad(0.18), { maxZoom: 14 });
    } else {
      map.setView([userLat, userLng], 13);
    }
  }, [stores, userLat, userLng, userLabel, medicineName]);

  return (
    <div className="w-full h-[360px] sm:h-[420px] rounded-3xl overflow-hidden border border-slate-200 shadow-2xs relative bg-slate-100">
      <div ref={mapContainerRef} className="w-full h-full z-0" />
      <div className="absolute top-3 right-3 z-[400] bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full border border-slate-200 shadow-sm flex items-center gap-3 text-[10px] font-black uppercase tracking-wider text-slate-800">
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
