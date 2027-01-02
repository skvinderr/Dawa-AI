"use client";
import { lowData } from "@/lib/dataSaver";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useTranslation } from "@/lib/i18n";
import {
  Search,
  MapPin,
  CheckCircle2,
  Pill,
  Navigation,
  LocateFixed,
  Tag,
  Clock,
  Phone,
  ShoppingBag,
  ExternalLink,
  Map as MapIcon,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  Store as StoreIcon,
} from "lucide-react";
import { SubstitutePanel } from "@/components/SubstitutePanel";
import { CardSkeleton } from "@/components/Skeleton";
import { EmptyState } from "@/components/EmptyState";
import { ContextualSchemeBanner } from "@/components/ContextualSchemeBanner";
import { getGoogleMapsDirectionsUrl, LUCKNOW_AREA_COORDS } from "@/lib/locations";
import type { MapStorePin } from "@/components/SearchStoresMap";

const SearchStoresMap = dynamic(() => import("@/components/SearchStoresMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[360px] sm:h-[420px] rounded-3xl bg-slate-100 animate-pulse flex items-center justify-center text-slate-400 text-xs font-bold">
      Loading OpenStreetMap Pharmacy Radar...
    </div>
  ),
});

interface StoreOffering {
  storeId: string;
  storeName: string;
  storeType: string;
  area: string;
  address: string;
  phone: string;
  openHours: string;
  isOpenNow: boolean;
  lat: number;
  lng: number;
  sellingPrice: number;
  mrp: number;
  discountPercent: number;
  quantity: number;
  distanceKm: number;
  inSelectedArea: boolean;
  isNearest: boolean;
  isLowestPrice: boolean;
}

interface MedicineSearchResult {
  id: string;
  brandName: string;
  manufacturer: string;
  dosageForm: string;
  packSize: number;
  mrp: number;
  unitPrice: number;
  isJanAushadhi: boolean;
  isGeneric: boolean;
  isScheduledPriceControlled: boolean;
  ceilingPrice?: number | null;
  salts: Array<{
    name: string;
    strength: string;
    category: string;
    isNarrowTherapeuticIndex: boolean;
  }>;
  inStockCount: number;
  areaStockCount: number;
  lowestPrice: number;
  nearestStore: StoreOffering | null;
  lowestPriceStore: StoreOffering | null;
  stores: StoreOffering[];
}

function SearchContent() {
  const { language } = useTranslation();
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQuery);
  const [selectedArea, setSelectedArea] = useState("Hazratganj");
  const [sortBy, setSortBy] = useState<"nearest" | "lowest_price" | "discount">("nearest");
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number; label: string } | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const [medicines, setMedicines] = useState<MedicineSearchResult[]>([]);
  const [areaStores, setAreaStores] = useState<MapStorePin[]>([]);
  const [refLocation, setRefLocation] = useState<{ lat: number; lng: number; label: string; isGps: boolean }>({
    lat: LUCKNOW_AREA_COORDS.Hazratganj.lat,
    lng: LUCKNOW_AREA_COORDS.Hazratganj.lng,
    label: "Hazratganj, Lucknow",
    isGps: false,
  });

  const [loading, setLoading] = useState(true);
  const [showMap, setShowMap] = useState(false);
  useEffect(() => setShowMap(!lowData()), []);
  const [onlySelectedArea, setOnlySelectedArea] = useState(false);
  const [expandedStoresMed, setExpandedStoresMed] = useState<Record<string, boolean>>({});
  const [reservedToast, setReservedToast] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const areas = Object.keys(LUCKNOW_AREA_COORDS);

  const [refresh, setRefresh] = useState(0);
  const gpsRequest = React.useRef(0);

  useEffect(() => setQuery(initialQuery), [initialQuery]);

  useEffect(() => {
    const request = new AbortController();
    const searchQuery = initialQuery.trim();
    const coords = gpsCoords;
    const area = coords ? "" : selectedArea;
    const sort = sortBy;
    setMedicines([]);
    setAreaStores([]);
    setExpandedStoresMed({});
    setLoading(true);
    setApiError(null);
    const params = new URLSearchParams();
    if (searchQuery) params.set("q", searchQuery);
    if (area) params.set("area", area);
    params.set("sort", sort);
    if (coords) {
      params.set("lat", String(coords.lat));
      params.set("lng", String(coords.lng));
    }

    fetch(`/api/search?${params.toString()}`, { signal: request.signal })
      .then(async (res) => {
        const data = await res.json();
        if (request.signal.aborted) return;
        if (!res.ok || data.success === false) {
          throw new Error(data.error || `Search request failed (${res.status})`);
        }
        if (data.medicines) {
          setMedicines(data.medicines);
        }
        if (data.areaStores) {
          setAreaStores(data.areaStores);
        }
        if (data.referenceLocation) {
          setRefLocation(data.referenceLocation);
        }
      })
      .catch((err) => {
        if (request.signal.aborted) return;
        setApiError(err instanceof Error ? err.message : "Failed to load pharmacy inventory.");
      })
      .finally(() => {
        if (!request.signal.aborted) setLoading(false);
      });
    return () => request.abort();
  }, [initialQuery, selectedArea, sortBy, gpsCoords, refresh]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim() === initialQuery) setRefresh((v) => v + 1);
    else router.push(`/search?q=${encodeURIComponent(query.trim())}`, { scroll: false });
  };

  const handleAreaChange = (newArea: string) => {
    gpsRequest.current++;
    setGpsLoading(false);
    setSelectedArea(newArea);
    setGpsCoords(null);
    setGpsError(null);
  };

  const handleSortChange = (newSort: "nearest" | "lowest_price" | "discount") => {
    setSortBy(newSort);
  };

  const handleUseLiveLocation = () => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setGpsError("Geolocation is not supported by this browser.");
      return;
    }

    const requestId = ++gpsRequest.current;
    setGpsLoading(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        let label = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;

        try {
          const revRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
          );
          if (revRes.ok) {
            const revData = await revRes.json();
            const suburb =
              revData?.address?.suburb ||
              revData?.address?.neighbourhood ||
              revData?.address?.city_district ||
              revData?.address?.city;
            if (suburb) {
              label = `${suburb} (${lat.toFixed(3)}, ${lng.toFixed(3)})`;
            }
          }
        } catch {
          // Keep coordinate label if reverse geocode fails
        }

        if (requestId !== gpsRequest.current) return;
        setOnlySelectedArea(false);
        const nextGps = { lat, lng, label };
        setGpsCoords(nextGps);
        setGpsLoading(false);

      },
      (err) => {
        if (requestId !== gpsRequest.current) return;
        setGpsLoading(false);
        setGpsError(
          err.code === 1
            ? "Location permission denied. Showing distances from selected Lucknow zone."
            : "Could not read GPS coordinates. Using selected Lucknow zone."
        );
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleReserveAtStore = (med: MedicineSearchResult, store: StoreOffering) => {
    try {
      const existingCart = JSON.parse(sessionStorage.getItem("dawaasetu_cart") || "[]");
      const filteredCart = existingCart.filter(
        (it: any) => !it.storeId || it.storeId === store.storeId
      );
      const existingIndex = filteredCart.findIndex(
        (it: any) => it.medicineId === med.id && it.storeId === store.storeId
      );

      if (existingIndex > -1) {
        filteredCart[existingIndex].quantity += 1;
      } else {
        filteredCart.push({
          medicineId: med.id,
          brandName: med.brandName,
          storeId: store.storeId,
          storeName: store.storeName,
          sellingPrice: store.sellingPrice,
          mrp: med.mrp,
          quantity: 1,
          dosageForm: med.dosageForm,
          packSize: med.packSize,
          isJanAushadhi: med.isJanAushadhi,
        });
      }

      sessionStorage.setItem("dawaasetu_cart", JSON.stringify(filteredCart));
      setReservedToast(`Added ${med.brandName} at ${store.storeName} (₹${store.sellingPrice}) to 2h Hold Cart.`);
      setTimeout(() => setReservedToast(null), 4500);
    } catch (e) {
      console.error("Failed to save hold item", e);
    }
  };

  // Map pins: plot stores for first medicine (if results exist) so map displays prices, otherwise plot area stores
  const rawMapPins: MapStorePin[] =
    medicines.length > 0
      ? medicines[0].stores
      : initialQuery ? [] : areaStores;

  const selectedAreaPins = onlySelectedArea
    ? rawMapPins.filter(
      (pin) => pin.area.toLowerCase() === selectedArea.toLowerCase()
    )
    : rawMapPins;

  const mapPins: MapStorePin[] =
    selectedAreaPins;

  const mapTitleMedicine =
    medicines.length > 0 ? medicines[0].brandName : undefined;

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-20">
      {/* Toast Notification for 2h Hold */}
      {reservedToast && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 z-50 bg-slate-950 text-white px-4 sm:px-5 py-3.5 rounded-2xl shadow-2xl flex flex-wrap items-center justify-between gap-2 text-xs font-bold border border-slate-700 animate-in fade-in sm:max-w-md">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{reservedToast}</span>
          <Link
            href="/orders"
            className="ml-2 px-3 py-1 rounded-full bg-emerald-500 text-slate-950 font-black uppercase text-[10px] hover:bg-emerald-400"
          >
            Checkout Hold &rarr;
          </Link>
        </div>
      )}

      {/* Search Header Banner (Full-Width Clean Editorial Aesthetic) */}
      <div className="bg-[#c5ddf5] text-slate-950 py-7 sm:py-9 border-b border-blue-200 shadow-2xs">
        <div className="w-full px-4 sm:px-6 lg:px-8 flex flex-col xl:flex-row xl:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/85 text-slate-900 text-[11px] font-black uppercase tracking-wider">
              <Pill className="w-3.5 h-3.5 text-slate-900" />
              <span>Real Lucknow Pharmacies &bull; Live Prices &amp; Distance</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight font-mono uppercase text-slate-950">
              {language === "hi"
                ? "दवा खोजें एवं नजदीकी मेडिकल स्टोर"
                : "FIND MEDICINES & NEARBY STORES"}
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-slate-700">
              {language === "hi"
                ? "हर मेडिकल स्टोर की लाइव कीमत, छूट, दूरी और गूगल मैप्स डायरेक्शन की तुरंत तुलना करें।"
                : "Choose your area or use GPS to compare prices and distances."}
            </p>
          </div>

          {/* Search Input + Live GPS Button */}
          <div className="w-full xl:max-w-2xl space-y-2">
            <form onSubmit={handleSearchSubmit} className="dawa-query relative flex items-center">
              <Search className="absolute left-3.5 sm:left-4 w-4 sm:w-5 h-4 sm:h-5 text-slate-400" />
              <input
                type="search" aria-label={language === "hi" ? "दवा का नाम" : "Search medicines"}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={language === "hi" ? "दवा या सॉल्ट" : "Brand or salt name"}
                className="w-full pl-10 sm:pl-12 pr-24 sm:pr-28 py-3 sm:py-3.5 rounded-full bg-white text-slate-900 placeholder:text-slate-400 shadow-sm text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-black border border-blue-200"
              />
              <button
                type="submit"
                className="absolute right-1.5 sm:right-2 px-4 sm:px-6 py-2 rounded-full bg-black hover:bg-slate-800 text-white font-black text-[11px] sm:text-xs uppercase tracking-wider shadow-sm transition-all active:scale-95"
              >
                {language === "hi" ? "खोजें" : "Search"}
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-1">
              <div className="flex items-center gap-2 font-bold text-slate-800">
                <MapPin className="w-3.5 h-3.5 text-slate-900" />
                <span>
                  Distance calculated from:{" "}
                  <strong className="underline decoration-slate-900/40">
                    {gpsCoords ? gpsCoords.label : refLocation.label}
                  </strong>
                </span>
              </div>

              <button
                type="button"
                onClick={handleUseLiveLocation}
                disabled={gpsLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white hover:bg-slate-50 border border-blue-300 text-slate-950 font-black text-[11px] uppercase tracking-wider shadow-2xs transition-all"
              >
                <LocateFixed className={`w-3.5 h-3.5 text-blue-700 ${gpsLoading ? "animate-spin" : ""}`} />
                <span>{gpsLoading ? "Locating GPS..." : gpsCoords ? "Refresh Live GPS" : "Use My Live GPS"}</span>
              </button>
            </div>
            {gpsError && (
              <p className="text-[11px] font-semibold text-rose-700 px-1">{gpsError}</p>
            )}
          </div>
        </div>
      </div>

      {/* FULL-WIDTH SPLIT WORKSPACE */}
      <div className="w-full px-4 sm:px-6 lg:px-8 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Sticky Filter Panel */}
          <aside className="lg:col-span-3 lg:sticky lg:top-20 space-y-4">
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 text-[11px] font-black text-slate-900 uppercase tracking-widest">
                  <MapPin className="w-4 h-4 text-slate-900" />
                  <span>LUCKNOW ZONES</span>
                </div>
                {gpsCoords && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[9px] font-black uppercase">
                    GPS Active
                  </span>
                )}
              </div>

              <div className="flex lg:grid lg:grid-cols-1 gap-1.5 overflow-x-auto pb-1 lg:pb-0">
                {areas.map((area) => (
                  <button
                    key={area}
                    type="button"
                    onClick={() => handleAreaChange(area)}
                    className={`shrink-0 lg:shrink px-3.5 py-2 sm:py-2.5 rounded-full lg:rounded-xl text-xs font-extrabold text-left transition-all flex items-center justify-between gap-2 ${!gpsCoords && selectedArea === area
                        ? "bg-black text-white shadow-xs"
                        : "bg-slate-50 text-slate-700 hover:bg-slate-100"
                      }`}
                  >
                    <span>{area}</span>
                    {!gpsCoords && selectedArea === area && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Sort & Filter Controls */}
            <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-2xs space-y-3 sm:space-y-4">
              <div className="flex items-center gap-2 text-[11px] font-black text-slate-900 uppercase tracking-widest border-b border-slate-100 pb-3">
                <ArrowUpDown className="w-4 h-4 text-slate-900" />
                <span>SORT STORES BY</span>
              </div>

              <div className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
                {[
                  { id: "nearest" as const, label: "Nearest Distance First" },
                  { id: "lowest_price" as const, label: "Lowest Medicine Price" },
                  { id: "discount" as const, label: "Highest Discount (% Off)" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSortChange(opt.id)}
                    className={`shrink-0 lg:shrink lg:w-full px-3.5 py-2 rounded-full lg:rounded-xl text-xs font-extrabold text-left transition-all ${sortBy === opt.id
                        ? "bg-[#d2f4d6] text-slate-950 border border-emerald-300"
                        : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                      }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <label className="flex items-center gap-2.5 pt-2 border-t border-slate-100 cursor-pointer text-xs font-bold text-slate-800">
                <input
                  type="checkbox"
                  disabled={Boolean(gpsCoords)}
                  checked={onlySelectedArea}
                  onChange={(e) => setOnlySelectedArea(e.target.checked)}
                  className="w-4 h-4 rounded text-black focus:ring-black"
                />
                <span>{gpsCoords ? "Choose an area to limit results" : `Show only ${selectedArea} stores`}</span>
              </label>
            </div>
          </aside>

          {/* Right Full-Width Results + Interactive Map Column */}
          <div className="lg:col-span-9 space-y-5">
            <p role="status" className="text-sm font-medium text-slate-700 break-words">
              {loading ? (language === "hi" ? "खोज जारी है…" : "Searching pharmacies…") :
                apiError ? "" : language === "hi" ? `${initialQuery ? "“" + initialQuery + "” के लिए " : ""}${medicines.length} दवाएँ मिलीं` :
                `${medicines.length} medicine${medicines.length === 1 ? "" : "s"} found${initialQuery ? " for “" + initialQuery + "”" : ""}`}
            </p>
            {medicines.length > 0 && (
              <ContextualSchemeBanner
                medicineName={medicines[0]?.brandName || initialQuery}
                salts={medicines.flatMap((m) => m.salts.map((s) => s.name))}
                isChronic={medicines.some((m) =>
                  m.salts.some(
                    (s) =>
                      s.category.toLowerCase().includes("diabetic") ||
                      s.category.toLowerCase().includes("cardiac") ||
                      s.category.toLowerCase().includes("hypertensive")
                  )
                )}
              />
            )}

            {/* Interactive Real OpenStreetMap Pharmacy Radar */}
            {!loading && mapPins.length > 0 && (
              <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-2xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#d2f4d6] flex items-center justify-center">
                      <MapIcon className="w-4 h-4 text-slate-900" />
                    </div>
                    <div>
                      <h2 className="text-sm font-black uppercase tracking-wider text-slate-950">
                        Live Pharmacy Map {mapTitleMedicine ? `— ${mapTitleMedicine}` : ""}
                      </h2>
                      <p className="text-[11px] font-medium text-slate-500">
                        Showing {mapPins.length} verified pharmacies around {refLocation.label}. Click any price pin for directions.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowMap(!showMap)}
                    className="px-4 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-900 font-black text-[11px] uppercase tracking-wider transition-colors"
                  >
                    {showMap ? "Hide Map" : "Show Map"}
                  </button>
                </div>

                {showMap && (
                  <SearchStoresMap
                    stores={mapPins}
                    userLat={refLocation.lat}
                    userLng={refLocation.lng}
                    userLabel={refLocation.label}
                    medicineName={mapTitleMedicine}
                  />
                )}
              </div>
            )}

            {/* Results List */}
            {loading ? (
              <div className="space-y-4">
                <CardSkeleton />
                <CardSkeleton />
                <CardSkeleton />
              </div>
            ) : apiError ? (
              <div className="bg-red-50 border border-red-200 rounded-3xl p-6 text-center space-y-3">
                <p role="alert" className="text-sm font-black text-red-900">Unable to load pharmacy data</p>
                <p className="text-xs font-medium text-red-700 break-words max-w-xl mx-auto">{apiError}</p>
                <button
                  type="button"
                  onClick={() => setRefresh((v) => v + 1)}
                  className="px-5 py-2 rounded-full bg-black text-white text-xs font-black uppercase tracking-wider"
                >
                  Retry Search
                </button>
              </div>
            ) : medicines.length === 0 ? (
              <EmptyState
                title="No medicines found"
                description={`We couldn't find any medicine matching "${initialQuery}". Try searching by salt name like Paracetamol, Metformin, or Amoxicillin.`}
                actionHref="/prescription"
                actionText="Scan a prescription"
              />
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-semibold text-slate-600 px-1">
                  <span>
                    Showing <strong>{medicines.length}</strong> medicines with live store prices near{" "}
                    <strong>{refLocation.label}</strong>
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Sorted by {sortBy === "nearest" ? "Nearest Distance" : sortBy === "lowest_price" ? "Lowest Price" : "Best Discount"}
                  </span>
                </div>

                <div className="space-y-6">
                  {medicines.map((med) => {
                    const saltsText = med.salts
                      .map((s) => `${s.name} ${s.strength}`)
                      .join(" + ");

                    const filteredStores = onlySelectedArea
                      ? med.stores.filter((s) => s.inSelectedArea)
                      : med.stores;

                    const isExpanded = Boolean(expandedStoresMed[med.id]);
                    const visibleStores = isExpanded
                      ? filteredStores
                      : filteredStores.slice(0, 5);

                    return (
                      <div
                        key={med.id}
                        className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-2xs hover:shadow-md transition-all space-y-5"
                      >
                        {/* Top Row: Brand, Category, Best Price */}
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-100">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-lg sm:text-2xl font-black text-slate-950">
                                {med.brandName}
                              </h3>
                              {med.isJanAushadhi && (
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-800 border border-emerald-300">
                                  Jan Aushadhi
                                </span>
                              )}
                              {med.isScheduledPriceControlled && (
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                                  DPCO Price Controlled
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                              {med.manufacturer} &bull; Pack of {med.packSize} {med.dosageForm}s
                            </p>
                            <p className="text-xs font-bold text-health-800 mt-1">
                              Active Salts: {saltsText}
                            </p>
                          </div>

                          <div className="text-left sm:text-right shrink-0">
                            <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-black">
                              Starting Store Price
                            </span>
                            <div className="flex items-baseline sm:justify-end gap-1.5">
                              <span className="text-2xl sm:text-3xl font-black text-slate-950 font-mono">
                                ₹{med.lowestPrice.toFixed(1)}
                              </span>
                              {med.lowestPrice < med.mrp && (
                                <span className="text-xs text-slate-400 line-through font-semibold">
                                  MRP ₹{med.mrp.toFixed(1)}
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] font-semibold text-slate-500">
                              ₹{med.unitPrice.toFixed(2)} / {med.dosageForm}
                            </span>
                          </div>
                        </div>

                        {/* Highlight Cards: NEAREST STORE & LOWEST PRICE STORE */}
                        {filteredStores.length > 0 && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {med.nearestStore && (
                              <div className="rounded-2xl p-3.5 bg-[#c5ddf5]/45 border border-blue-200 flex items-center justify-between gap-3">
                                <div className="min-w-0 space-y-0.5">
                                  <div className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-blue-900">
                                    <MapPin className="w-3 h-3" />
                                    <span>Nearest Pharmacy ({med.nearestStore.distanceKm} km)</span>
                                  </div>
                                  <div className="font-extrabold text-xs text-slate-950 truncate">
                                    {med.nearestStore.storeName}
                                  </div>
                                  <div className="text-[11px] font-semibold text-slate-600 truncate">
                                    {med.nearestStore.address}
                                  </div>
                                </div>
                                <div className="text-right shrink-0">
                                  <div className="font-black text-sm text-slate-950 font-mono">
                                    ₹{med.nearestStore.sellingPrice}
                                  </div>
                                  <a
                                    href={getGoogleMapsDirectionsUrl(
                                      med.nearestStore.lat,
                                      med.nearestStore.lng,
                                      refLocation.lat,
                                      refLocation.lng
                                    )}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-blue-800 hover:underline mt-0.5"
                                  >
                                    <Navigation className="w-2.5 h-2.5" />
                                    <span>Directions</span>
                                  </a>
                                </div>
                              </div>
                            )}

                            {med.lowestPriceStore && (
                              <div className="rounded-2xl p-3.5 bg-[#d2f4d6]/55 border border-emerald-200 flex items-center justify-between gap-3">
                                <div className="min-w-0 space-y-0.5">
                                  <div className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-emerald-900">
                                    <Tag className="w-3 h-3" />
                                    <span>
                                      Lowest Price{" "}
                                      {med.lowestPriceStore.discountPercent > 0
                                        ? `(${med.lowestPriceStore.discountPercent}% OFF)`
                                        : ""}
                                    </span>
                                  </div>
                                  <div className="font-extrabold text-xs text-slate-950 truncate">
                                    {med.lowestPriceStore.storeName}
                                  </div>
                                  <div className="text-[11px] font-semibold text-slate-600 truncate">
                                    {med.lowestPriceStore.distanceKm} km &bull; {med.lowestPriceStore.area}
                                  </div>
                                </div>
                                <div className="text-right shrink-0">
                                  <div className="font-black text-sm text-emerald-900 font-mono">
                                    ₹{med.lowestPriceStore.sellingPrice}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleReserveAtStore(med, med.lowestPriceStore!)}
                                    className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-emerald-800 hover:underline mt-0.5"
                                  >
                                    <ShoppingBag className="w-2.5 h-2.5" />
                                    <span>Reserve 2h</span>
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* ALL STORES LIST WITH PRICES, DISCOUNTS, DISTANCE & DIRECTIONS */}
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="text-xs font-black uppercase tracking-widest text-slate-700 flex items-center gap-1.5">
                              <StoreIcon className="w-3.5 h-3.5 text-slate-900" />
                              <span>
                                Available at {filteredStores.length}{" "}
                                {onlySelectedArea ? `${selectedArea} Stores` : "Lucknow Pharmacies"}
                              </span>
                            </h4>

                            {filteredStores.length > 5 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedStoresMed((prev) => ({
                                    ...prev,
                                    [med.id]: !prev[med.id],
                                  }))
                                }
                                className="inline-flex items-center gap-1 text-xs font-black text-slate-900 hover:underline"
                              >
                                {isExpanded ? (
                                  <>
                                    <span>Show Top 5</span>
                                    <ChevronUp className="w-3.5 h-3.5" />
                                  </>
                                ) : (
                                  <>
                                    <span>Show All {filteredStores.length} Pharmacies</span>
                                    <ChevronDown className="w-3.5 h-3.5" />
                                  </>
                                )}
                              </button>
                            )}
                          </div>

                          {visibleStores.length === 0 ? (
                            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500 font-medium">
                              No pharmacies in <strong>{selectedArea}</strong> currently stock this exact brand. Uncheck &ldquo;Show only {selectedArea} stores&rdquo; to view {med.stores.length} stores nearby across Lucknow.
                            </div>
                          ) : (
                            <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/40">
                              {visibleStores.map((store) => {
                                const directionsUrl = getGoogleMapsDirectionsUrl(
                                  store.lat,
                                  store.lng,
                                  refLocation.lat,
                                  refLocation.lng
                                );

                                return (
                                  <div
                                    key={store.storeId}
                                    className="p-3.5 sm:p-4 bg-white hover:bg-slate-50/90 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                                  >
                                    {/* Store Identity, Badges & Real Address */}
                                    <div className="space-y-1 min-w-0 flex-1">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <Link
                                          href={`/store/${store.storeId}`}
                                          className="font-extrabold text-sm text-slate-950 hover:underline"
                                        >
                                          {store.storeName}
                                        </Link>

                                        {store.storeType === "JAN_AUSHADHI" && (
                                          <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-emerald-100 text-emerald-800">
                                            Jan Aushadhi
                                          </span>
                                        )}
                                        {store.storeType === "HOSPITAL" && (
                                          <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-purple-100 text-purple-800">
                                            24x7 Hospital
                                          </span>
                                        )}
                                        {store.isNearest && (
                                          <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-black text-white">
                                            Nearest
                                          </span>
                                        )}
                                        {store.isLowestPrice && (
                                          <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-emerald-600 text-white">
                                            Lowest Price
                                          </span>
                                        )}
                                        {store.inSelectedArea && (
                                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                                            In {store.area}
                                          </span>
                                        )}
                                      </div>

                                      <p className="text-xs text-slate-600">
                                        📍 {store.address}
                                      </p>

                                      <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-500 pt-0.5">
                                        <span className="text-slate-900 font-black">
                                          {store.distanceKm} km away
                                        </span>
                                        <span>&bull;</span>
                                        <span
                                          className={`inline-flex items-center gap-1 font-bold ${store.isOpenNow ? "text-emerald-700" : "text-rose-600"
                                            }`}
                                        >
                                          <Clock className="w-3 h-3" />
                                          {store.isOpenNow ? "Open Now" : "Closed"} ({store.openHours})
                                        </span>
                                        <span>&bull;</span>
                                        <span className="inline-flex items-center gap-1">
                                          <Phone className="w-3 h-3" />
                                          {store.phone}
                                        </span>
                                      </div>
                                    </div>

                                    {/* Store Price, Discount & Action Buttons */}
                                    <div className="flex flex-wrap lg:flex-nowrap items-center justify-between md:justify-end gap-4 lg:shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                                      <div className="text-left md:text-right">
                                        <div className="flex items-baseline gap-1.5 md:justify-end">
                                          <span className="text-lg font-black text-slate-950 font-mono">
                                            ₹{store.sellingPrice.toFixed(1)}
                                          </span>
                                          {store.sellingPrice < store.mrp && (
                                            <span className="text-xs text-slate-400 line-through">
                                              ₹{store.mrp.toFixed(1)}
                                            </span>
                                          )}
                                        </div>
                                        {store.discountPercent > 0 ? (
                                          <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-black">
                                            {store.discountPercent}% OFF MRP
                                          </span>
                                        ) : (
                                          <span className="text-[10px] font-semibold text-slate-400">
                                            Fixed MRP
                                          </span>
                                        )}
                                      </div>

                                      <div className="flex items-center gap-2">
                                        <a
                                          href={directionsUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-900 font-black text-[11px] uppercase tracking-wider transition-colors"
                                          title="Open turn-by-turn directions in Google Maps"
                                        >
                                          <Navigation className="w-3 h-3 text-blue-700" />
                                          <span>Directions</span>
                                        </a>

                                        <button
                                          type="button"
                                          onClick={() => handleReserveAtStore(med, store)}
                                          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-black hover:bg-slate-800 text-white font-black text-[11px] uppercase tracking-wider transition-all active:scale-95"
                                        >
                                          <ShoppingBag className="w-3 h-3" />
                                          <span>Hold 2h</span>
                                        </button>

                                        <Link
                                          href={`/store/${store.storeId}`}
                                          className="p-2 rounded-full bg-slate-50 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors"
                                          title="View full pharmacy stock"
                                        >
                                          <ExternalLink className="w-3.5 h-3.5" />
                                        </Link>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* Generic Substitution Engine Panel */}
                        <SubstitutePanel
                          medicineId={med.id}
                          medicineName={med.brandName}
                          defaultExpanded={false}
                          userLat={refLocation.lat}
                          userLng={refLocation.lng}
                          onAddToOrder={(sub) => {
                            if (!sub.nearestStore) return;
                            try {
                              const existingCart = JSON.parse(sessionStorage.getItem("dawaasetu_cart") || "[]");
                              const filteredCart = existingCart.filter(
                                (it: any) => !it.storeId || it.storeId === sub.nearestStore!.storeId
                              );
                              const existingIndex = filteredCart.findIndex(
                                (it: any) => it.medicineId === sub.id && it.storeId === sub.nearestStore!.storeId
                              );
                              if (existingIndex > -1) {
                                filteredCart[existingIndex].quantity += 1;
                              } else {
                                filteredCart.push({
                                  medicineId: sub.id,
                                  brandName: sub.brandName,
                                  storeId: sub.nearestStore!.storeId,
                                  storeName: sub.nearestStore!.storeName,
                                  sellingPrice: sub.nearestStore!.sellingPrice,
                                  mrp: sub.mrp,
                                  quantity: 1,
                                  dosageForm: sub.dosageForm,
                                  packSize: sub.packSize,
                                  isJanAushadhi: sub.tier === "Jan Aushadhi",
                                });
                              }
                              sessionStorage.setItem("dawaasetu_cart", JSON.stringify(filteredCart));
                              setReservedToast(`Added ${sub.brandName} at ${sub.nearestStore.storeName} (₹${sub.nearestStore.sellingPrice}) to 2h Hold Cart.`);
                              setTimeout(() => setReservedToast(null), 4500);
                            } catch (e) {
                              console.error(e);
                            }
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full px-4 sm:px-6 lg:px-8 py-12 space-y-4">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
