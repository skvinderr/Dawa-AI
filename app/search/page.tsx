"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useTranslation } from "@/lib/i18n";
import {
  Search,
  Filter,
  MapPin,
  Sparkles,
  Building2,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  HelpCircle,
  Pill
} from "lucide-react";
import { SubstitutePanel } from "@/components/SubstitutePanel";
import { CardSkeleton } from "@/components/Skeleton";
import { EmptyState } from "@/components/EmptyState";
import { ContextualSchemeBanner } from "@/components/ContextualSchemeBanner";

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
  lowestPrice: number;
}

function SearchContent() {
  const { t, language } = useTranslation();
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQuery);
  const [selectedArea, setSelectedArea] = useState("Hazratganj");
  const [medicines, setMedicines] = useState<MedicineSearchResult[]>([]);
  const [loading, setLoading] = useState(true);

  const areas = [
    "Hazratganj",
    "Gomti Nagar",
    "Chowk",
    "Aliganj",
    "Indira Nagar",
    "Alambagh",
    "Rajajipuram",
    "Mahanagar",
  ];

  const fetchResults = (searchQuery: string, area: string) => {
    setLoading(true);
    fetch(`/api/search?q=${encodeURIComponent(searchQuery)}&area=${encodeURIComponent(area)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.medicines) {
          setMedicines(data.medicines);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchResults(initialQuery, selectedArea);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    fetchResults(query.trim(), selectedArea);
  };

  const handleAreaChange = (newArea: string) => {
    setSelectedArea(newArea);
    fetchResults(query.trim(), newArea);
  };

  return (
    <div className="min-h-screen bg-slate-50/70 pb-20">
      {/* Search Header Banner (Clean Editorial PILLS Aesthetic) */}
      <div className="bg-[#c5ddf5] text-slate-950 py-8 sm:py-12 border-b border-blue-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 border border-white text-slate-900 text-xs font-black uppercase tracking-wider">
              <Pill className="w-3.5 h-3.5 text-slate-900" />
              <span>Real-Time Lucknow Pharmacy Stock &bull; Dawa-AI Engine</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight font-mono uppercase text-slate-950">
              {language === "hi"
                ? "दवा खोजें एवं जन औषधि विकल्प"
                : "FIND MEDICINES & GENERICS"}
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-slate-700 max-w-xl">
              {language === "hi"
                ? "ब्रांडेड दवाओं की लाइव उपलब्धता जांचें और 85% तक सस्ते सरकारी जन औषधि विकल्पों की तुलना करें।"
                : "Check real-time pharmacy stock, DPCO ceiling prices, and exact salt-matched 85% cheaper Jan Aushadhi generic substitutes across Lucknow."}
            </p>
          </div>

          {/* Big Search Bar */}
          <div className="mt-6 max-w-2xl">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <Search className="absolute left-4 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search brand, salt, or disease (e.g. Paracetamol, Augmentin, Metformin)..."
                className="w-full pl-12 pr-28 py-3.5 rounded-full bg-white text-slate-900 placeholder:text-slate-400 shadow-md text-sm font-bold focus:outline-none focus:ring-2 focus:ring-black border border-slate-200"
              />
              <button
                type="submit"
                className="absolute right-2 px-6 py-2 rounded-full bg-black hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider shadow-sm transition-all active:scale-95"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Area Filter Chips */}
        <div className="bg-white rounded-3xl p-3 sm:p-4 border border-slate-200 shadow-2xs mb-6 flex items-center gap-2 overflow-x-auto">
          <div className="flex items-center gap-1.5 text-[11px] font-black text-slate-400 uppercase tracking-widest shrink-0 pl-2">
            <MapPin className="w-4 h-4 text-slate-900" />
            <span>LUCKNOW AREA:</span>
          </div>
          <div className="flex items-center gap-1.5">
            {areas.map((area) => (
              <button
                key={area}
                type="button"
                onClick={() => handleAreaChange(area)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider whitespace-nowrap transition-all ${
                  selectedArea === area
                    ? "bg-black text-white shadow-xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {area}
              </button>
            ))}
          </div>
        </div>

        {/* Contextual Health Scheme Banner */}
        {medicines.length > 0 && (
          <div className="mb-6">
            <ContextualSchemeBanner
              medicineName={medicines[0]?.brandName || query}
              salts={medicines.flatMap((m) => m.salts.map((s) => s.name))}
              isChronic={medicines.some((m) =>
                m.salts.some((s) =>
                  s.category.toLowerCase().includes("diabetic") ||
                  s.category.toLowerCase().includes("cardiac") ||
                  s.category.toLowerCase().includes("hypertensive")
                )
              )}
            />
          </div>
        )}

        {/* Results List */}
        {loading ? (
          <div className="space-y-4">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : medicines.length === 0 ? (
          <EmptyState
            title="No medicines found"
            description={`We couldn't find any medicine matching "${query}". Try searching by salt name like Paracetamol, Metformin, or Amoxicillin.`}
            actionHref="/prescription"
            actionText="Scan Doctor's Rx Instead"
          />
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-500">
              <span>
                Showing {medicines.length} medicine results in <strong>{selectedArea}</strong>
              </span>
              <span>Sorted by Relevance &amp; Stock</span>
            </div>

            <div className="space-y-5">
              {medicines.map((med) => {
                const saltsText = med.salts
                  .map((s) => `${s.name} ${s.strength}`)
                  .join(" + ");

                return (
                  <div
                    key={med.id}
                    className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-soft hover:shadow-soft-lg transition-all space-y-4"
                  >
                    {/* Top Row: Brand, Category, Pack MRP */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                            {med.brandName}
                          </h3>
                          {med.isJanAushadhi && (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                              Jan Aushadhi Kendra
                            </span>
                          )}
                          {med.isScheduledPriceControlled && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100 text-blue-800">
                              DPCO Price Controlled
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {med.manufacturer} • Pack of {med.packSize} {med.dosageForm}s
                        </p>
                        <p className="text-xs font-semibold text-health-800 mt-1">
                          Active Salts: {saltsText}
                        </p>
                      </div>

                      {/* Price Section */}
                      <div className="text-left sm:text-right shrink-0">
                        <span className="text-xs text-slate-400 block font-semibold">Maximum Retail Price</span>
                        <div className="flex items-baseline sm:justify-end gap-1.5">
                          <span className="text-2xl font-black text-slate-900">
                            ₹{med.lowestPrice.toFixed(1)}
                          </span>
                          {med.lowestPrice < med.mrp && (
                            <span className="text-xs text-slate-400 line-through">
                              ₹{med.mrp.toFixed(1)}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-semibold text-slate-500">
                          ₹{med.unitPrice.toFixed(2)} / {med.dosageForm}
                        </span>
                      </div>
                    </div>

                    {/* Store Availability Badge */}
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span className="flex items-center gap-1.5 font-medium">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        In stock at <strong>{med.inStockCount}</strong> pharmacies near {selectedArea}
                      </span>
                      <span className="text-xs font-mono text-slate-400">
                        Pack Size: {med.packSize} units
                      </span>
                    </div>

                    {/* Generic Substitution Engine Panel */}
                    <SubstitutePanel
                      medicineId={med.id}
                      medicineName={med.brandName}
                      defaultExpanded={false}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-4">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
