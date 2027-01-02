"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/lib/i18n";
import { MedicineEmergencyModal } from "@/components/MedicineEmergencyModal";
import {
  AlertTriangle,
  Sparkles,
  ArrowUpRight,
  QrCode,
} from "lucide-react";

/* ------------------------------------------------------------------
   REALISTIC MEDICINE BOTTLE COMPONENT (Matches the user's inspiration)
   ------------------------------------------------------------------ */
function MedicineBottle({
  name = "MedRelief",
  tagline = "Jan Aushadhi Generic",
  salt = "Telmisartan 40mg",
  rotation = 0,
  size = "normal",
  labelBg = "bg-white",
}: {
  name?: string;
  tagline?: string;
  salt?: string;
  rotation?: number;
  size?: "small" | "normal" | "large";
  labelBg?: string;
}) {
  const scale =
    size === "small"
      ? "w-20 sm:w-24 h-32 sm:h-36"
      : size === "large"
      ? "w-28 sm:w-44 h-44 sm:h-64"
      : "w-22 sm:w-36 h-34 sm:h-52";
  const capWidth =
    size === "small"
      ? "w-11 sm:w-14 h-4 sm:h-5"
      : size === "large"
      ? "w-16 sm:w-24 h-5 sm:h-8"
      : "w-12 sm:w-20 h-4.5 sm:h-7";

  return (
    <div
      className={`relative ${scale} flex flex-col items-center justify-center transition-transform duration-500 hover:scale-105`}
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      {/* 1. White ribbed screw cap */}
      <div
        className={`${capWidth} bg-white rounded-t-lg border-2 border-slate-300 shadow-sm z-20 flex justify-around items-center px-1 overflow-hidden`}
      >
        <div className="w-0.5 h-full bg-slate-200" />
        <div className="w-0.5 h-full bg-slate-200" />
        <div className="w-0.5 h-full bg-slate-200" />
        <div className="w-0.5 h-full bg-slate-200" />
        <div className="w-0.5 h-full bg-slate-200" />
        <div className="w-0.5 h-full bg-slate-200" />
        <div className="w-0.5 h-full bg-slate-200" />
      </div>

      {/* 2. Bottle neck */}
      <div className="w-10 sm:w-16 h-2.5 sm:h-3 bg-amber-900/90 border-x-2 border-amber-950 z-10" />

      {/* 3. Cylindrical Amber Glass Body */}
      <div className="w-full flex-1 rounded-2xl bg-gradient-to-r from-amber-800 via-amber-900 to-amber-950 border-2 border-amber-950 shadow-[0_20px_35px_-8px_rgba(0,0,0,0.35)] relative overflow-hidden flex items-center justify-center p-2">
        {/* Glass gloss highlight reflection */}
        <div className="absolute top-0 bottom-0 left-2 w-3 bg-white/20 blur-xs rounded-full pointer-events-none" />

        {/* Paper Label (Crisp editorial typography) */}
        <div
          className={`w-full h-full ${labelBg} rounded-lg p-2 flex flex-col justify-between items-center text-center shadow-inner relative z-10`}
        >
          {/* Top Brand Name */}
          <div className="space-y-0.5">
            <span className="block font-black text-xs sm:text-sm text-slate-900 tracking-tight leading-tight">
              {name}
            </span>
            <span className="block text-[8px] font-bold text-slate-500 uppercase tracking-widest">
              {tagline}
            </span>
          </div>

          {/* Barcode Graphic */}
          <div className="w-3/4 flex justify-center items-center gap-0.5 py-1">
            <div className="w-0.5 h-4 bg-slate-900" />
            <div className="w-1 h-4 bg-slate-900" />
            <div className="w-0.5 h-4 bg-slate-900" />
            <div className="w-1.5 h-4 bg-slate-900" />
            <div className="w-0.5 h-4 bg-slate-900" />
            <div className="w-1 h-4 bg-slate-900" />
            <div className="w-0.5 h-4 bg-slate-900" />
            <div className="w-1 h-4 bg-slate-900" />
            <div className="w-0.5 h-4 bg-slate-900" />
          </div>

          {/* Bottom active salt & count */}
          <div className="text-[7px] sm:text-[8px] font-bold text-slate-700 leading-tight">
            <span>{salt}</span>
            <span className="block text-[6px] text-slate-400 font-mono mt-0.5">
              60 TABLETS · CERTIFIED
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------
   PILL CAPSULE 3D ICON CHIP COMPONENT
   ------------------------------------------------------------------ */
function PillChip({ color }: { color: string }) {
  return (
    <div className={`w-8 h-8 rounded-xl ${color} flex items-center justify-center shrink-0 shadow-2xs`}>
      <div className="w-4 h-6 rounded-full border border-black/10 flex flex-col overflow-hidden rotate-45 shadow-xs">
        <div className="w-full h-1/2 bg-white" />
        <div className="w-full h-1/2 bg-current opacity-80" />
      </div>
    </div>
  );
}

export default function LandingPage() {
  const { language, setRole } = useTranslation();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);

  const handleSearchSubmit = (query: string) => {
    const q = query.trim() || searchQuery.trim();
    if (q) {
      router.push(`/search?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/search");
    }
  };

  const categories = [
    { name: "Diabetes Care", query: "Metformin", chipColor: "bg-blue-100 text-blue-600" },
    { name: "Vitamins & Supplements", query: "Vitamin", chipColor: "bg-amber-100 text-amber-600" },
    { name: "Pain Relief", query: "Paracetamol", chipColor: "bg-emerald-100 text-emerald-600" },
    { name: "Allergy & Cold", query: "Cetirizine", chipColor: "bg-yellow-100 text-yellow-600" },
    { name: "Skin Care Treatments", query: "Skin", chipColor: "bg-teal-100 text-teal-600" },
    { name: "Mental Wellness", query: "Wellness", chipColor: "bg-indigo-100 text-indigo-600" },
    { name: "Bone & Joint Support", query: "Calcium", chipColor: "bg-rose-100 text-rose-600" },
  ];

  const [products, setProducts] = useState<
    Array<{
      category: string;
      name: string;
      brandEquivalent: string;
      price: number;
      mrp: number;
      savings: string;
      salt: string;
      query: string;
    }>
  >([]);
  const [productsLoading, setProductsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/catalog/featured")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.products)) {
          setProducts(data.products);
        }
      })
      .catch((err) => console.error("Failed to fetch featured products:", err))
      .finally(() => setProductsLoading(false));
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-[#f3f4f6] text-slate-900 font-sans p-2 sm:p-4 lg:p-6 space-y-6">
      
      {/* =========================================================================
          1. SKY HERO SECTION: Floating Realistic Medicine Bottles & Clouds
             (Exact replica of the user's reference image!)
         ========================================================================= */}
      <section className="dawa-sky relative w-full rounded-3xl overflow-hidden bg-cover bg-center min-h-[460px] sm:min-h-[520px] lg:min-h-[580px] p-6 sm:p-10 lg:p-14 flex flex-col justify-between shadow-sm border border-slate-200/80"

      >
        {/* Soft daylight sky gradient overlay for perfect contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-sky-200/25 via-sky-100/10 to-white/70 pointer-events-none" />

        {/* Top Floating Pill Tag */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-white text-slate-900 text-[10px] sm:text-xs font-black uppercase tracking-wider shadow-2xs">
            <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-health-700 shrink-0" />
            <span>{language === "hi" ? "जन औषधि • उत्तर प्रदेश" : "Jan Aushadhi • Uttar Pradesh"}</span>
          </div>

          <button
            type="button"
            onClick={() => setEmergencyModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-600 text-white text-[10px] sm:text-xs font-black uppercase tracking-wider shadow-md hover:bg-red-700 transition-all shrink-0"
          >
            <AlertTriangle className="w-3 h-3 text-white shrink-0" />
            <span>24x7 Emergency</span>
          </button>
        </div>

        {/* Center: Three Realistic 3D Floating Medicine Bottles */}
        <div className="dawa-bottles relative z-10 flex items-center justify-center gap-2 sm:gap-12 lg:gap-20 py-4 sm:py-10 overflow-hidden">
          <MedicineBottle
            name="Telmisartan"
            tagline="Jan Aushadhi"
            salt="BP Control 40mg"
            rotation={-12}
            size="normal"
            labelBg="bg-sky-50"
          />
          <MedicineBottle
            name="MedRelief"
            tagline="Dawa-AI"
            salt="Paracetamol 650mg"
            rotation={0}
            size="large"
            labelBg="bg-white"
          />
          <MedicineBottle
            name="Metformin"
            tagline="Jan Aushadhi"
            salt="Diabetes SR 500mg"
            rotation={12}
            size="normal"
            labelBg="bg-amber-50"
          />
        </div>

        <div className="relative z-10 mt-5 space-y-4">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
            {language === "hi" ? "लखनऊ में दवा खोजें" : "Find medicines in Lucknow"}
          </h1>
          <form role="search" onSubmit={(event) => {
            event.preventDefault();
            handleSearchSubmit(searchQuery);
          }} className="flex flex-col gap-3 md:flex-row">
            <div className="flex min-w-0 flex-1 items-center rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-300 focus-within:ring-2 focus-within:ring-health-600">
              <input type="search" enterKeyHint="search" value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                aria-label={language === "hi" ? "दवा या सॉल्ट का नाम" : "Medicine or salt name"}
                placeholder={language === "hi" ? "दवा या सॉल्ट का नाम" : "Brand or salt name"}
                className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base text-slate-900 outline-none" />
              <button type="submit" className="min-h-11 rounded-xl bg-slate-950 px-5 text-sm font-bold text-white hover:bg-slate-800">
                {language === "hi" ? "खोजें" : "Search"}
              </button>
            </div>
            <Link href="/prescription" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-white px-5 text-sm font-bold text-slate-900 shadow-sm ring-1 ring-slate-300 hover:bg-slate-50">
              <QrCode aria-hidden="true" className="h-5 w-5" />
              {language === "hi" ? "पर्चा स्कैन करें" : "Scan prescription"}
            </Link>
          </form>
          <p className="text-sm font-medium text-slate-700">
            {language === "hi" ? "पास की दुकानों में कीमत और उपलब्धता की तुलना करें।" : "Compare prices and availability at nearby pharmacies."}
          </p>
        </div>
      </section>

      {/* =========================================================================
          2. THE 3 ICONIC COLOR-BLOCK CARDS (Pastel Blue, Mint Green, Butter Yellow)
             (Exact replica of Image 1 & Image 2 from user's inspiration!)
         ========================================================================= */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        
        {/* Card 1: Pastel Blue - Prescription Medicine */}
        <Link
          href="/prescription"
          className="rounded-3xl p-6 sm:p-8 bg-[#c5ddf5] hover:bg-[#b8d6f2] border border-blue-200 shadow-2xs transition-all flex flex-col justify-between h-[340px] sm:h-[400px] group relative overflow-hidden"
        >
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight leading-tight">
              Prescription <br /> medicine
            </h2>
          </div>

          {/* Photo: Hand holding green capsules in palm */}
          <div className="relative my-auto flex items-center justify-center">
            <div className="w-56 h-40 sm:h-44 rounded-2xl overflow-hidden shadow-sm group-hover:scale-105 transition-transform duration-300">
              <img
                src="https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80"
                  decoding="async"
                  sizes="(max-width: 640px) 200px, 300px"
                  srcSet="https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=240&q=65 240w, https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=70 400w, https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80 600w"
                alt="Hand holding prescription medicine capsules"
                className="w-full h-full object-cover object-center"
                loading="lazy"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] font-black tracking-wider uppercase text-slate-800 border-t border-blue-300/60 pt-3">
            <span>OVER 1000+ PRESCRIPTION MEDS AT YOUR FINGERTIPS</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </Link>

        {/* Card 2: Pastel Mint Green - Surgical & Emergency */}
        <div
          onClick={() => setEmergencyModalOpen(true)}
          className="rounded-3xl p-6 sm:p-8 bg-[#d2f4d6] hover:bg-[#c6efcb] border border-emerald-200 shadow-2xs transition-all flex flex-col justify-between h-[340px] sm:h-[400px] group relative overflow-hidden cursor-pointer"
        >
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight leading-tight">
              Surgical <br /> product
            </h2>
          </div>

          {/* Photo: Gloved medical hand holding instruments */}
          <div className="relative my-auto flex items-center justify-center">
            <div className="w-56 h-40 sm:h-44 rounded-2xl overflow-hidden shadow-sm group-hover:scale-105 transition-transform duration-300">
              <img
                src="https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=600&q=80"
                  decoding="async"
                  sizes="(max-width: 640px) 200px, 300px"
                  srcSet="https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=240&q=65 240w, https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=400&q=70 400w, https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=600&q=80 600w"
                alt="Clinical surgical instruments"
                className="w-full h-full object-cover object-center"
                loading="lazy"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] font-black tracking-wider uppercase text-slate-800 border-t border-emerald-300/60 pt-3">
            <span>TRUSTED SURGICAL TOOLS &amp; 24X7 HOSPITAL RADAR</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>

        {/* Card 3: Pastel Butter Yellow - Supplements & Generics */}
        <Link
          href="/search?generic=true"
          className="rounded-3xl p-6 sm:p-8 bg-[#fef4a7] hover:bg-[#faee92] border border-amber-200 shadow-2xs transition-all flex flex-col justify-between h-[340px] sm:h-[400px] group relative overflow-hidden"
        >
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight leading-tight">
              Supplements <br /> &amp; vitamins
            </h2>
          </div>

          {/* Photo: Amber bottle spilling golden translucent capsules */}
          <div className="relative my-auto flex items-center justify-center">
            <div className="w-56 h-40 sm:h-44 rounded-2xl overflow-hidden shadow-sm group-hover:scale-105 transition-transform duration-300">
              <img
                src="https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=600&q=80"
                  decoding="async"
                  sizes="(max-width: 640px) 200px, 300px"
                  srcSet="https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=240&q=65 240w, https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=400&q=70 400w, https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=600&q=80 600w"
                alt="Amber bottle with golden translucent vitamin capsules"
                className="w-full h-full object-cover object-center"
                loading="lazy"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] font-black tracking-wider uppercase text-slate-800 border-t border-amber-300/60 pt-3">
            <span>ESSENTIAL NUTRIENTS &amp; GENERIC MEDICINES</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </Link>

      </section>

      {/* =========================================================================
          3. HORIZONTAL CATEGORY PILL BAR (Exact Replica of Image 1 & 2)
         ========================================================================= */}
      <section className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200/90 shadow-2xs space-y-3">
        <div className="text-xs font-black uppercase tracking-widest text-slate-500 px-2">
          SELECT HEALTH CATEGORY
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
          {categories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => {
                setSearchQuery(cat.query);
                handleSearchSubmit(cat.query);
              }}
              className="bg-slate-50 hover:bg-slate-100 p-3 rounded-2xl border border-slate-200 flex items-center justify-between gap-2 text-left transition-all group hover:border-slate-400"
            >
              <span className="font-extrabold text-xs text-slate-900 group-hover:text-black">
                {cat.name}
              </span>
              <PillChip color={cat.chipColor} />
            </button>
          ))}
        </div>
      </section>

      {/* =========================================================================
          4. PRODUCT SHOWCASE GRID (The E-Commerce Medicine Catalog from Image 2)
         ========================================================================= */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1 sm:px-2">
          <div>
            <h2 className="text-lg sm:text-2xl font-black uppercase tracking-tight text-slate-950 font-mono">
              VERIFIED MEDICINES &bull; REAL LUCKNOW PRICE INDEX
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Compare salt names and strengths. Check with a pharmacist before switching medicines.
            </p>
          </div>

          <Link
            href="/search"
            className="text-xs font-black uppercase tracking-widest text-slate-900 hover:underline shrink-0"
          >
            VIEW ALL (77+) &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
          {productsLoading && products.length === 0
            ? Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-3xl p-3.5 sm:p-5 border border-slate-200 h-[280px] sm:h-[340px] animate-pulse flex flex-col justify-between"
                >
                  <div className="h-3 w-20 bg-slate-100 rounded" />
                  <div className="h-24 sm:h-32 w-16 sm:w-20 mx-auto bg-slate-100 rounded-2xl" />
                  <div className="space-y-2">
                    <div className="h-4 w-3/4 mx-auto bg-slate-100 rounded" />
                    <div className="h-3 w-1/2 mx-auto bg-slate-100 rounded" />
                  </div>
                  <div className="h-9 w-full bg-slate-100 rounded-full" />
                </div>
              ))
            : products.map((item) => (
            <div
              key={item.name}
              className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-5 border border-slate-200 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-3 sm:space-y-4 text-center group"
            >
              <div className="space-y-3">
                <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 text-left">
                  {item.category}
                </div>

                {/* Centered realistic bottle mockup */}
                <div className="py-2 flex justify-center">
                  <MedicineBottle
                    name={item.name.split(" ")[0]}
                    tagline="Jan Aushadhi"
                    salt={item.salt.slice(0, 24)}
                    rotation={0}
                    size="small"
                  />
                </div>

                <div className="space-y-1">
                  <h3 className="font-black text-sm sm:text-base text-slate-950 truncate">
                    {item.name}
                  </h3>
                  <div className="text-[11px] font-semibold text-slate-500">
                    Vs. {item.brandEquivalent}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-2">
                  <span className="text-base sm:text-lg font-black text-slate-950">
                    ₹{item.price.toFixed(2)}
                  </span>
                  <span className="line-through text-xs text-slate-400 font-medium">
                    ₹{item.mrp.toFixed(2)}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-black">
                    -{item.savings}
                  </span>
                </div>
              </div>

              <Link
                href={`/search?q=${item.query}`}
                className="w-full py-2.5 rounded-full bg-black hover:bg-slate-800 text-white font-black text-[11px] tracking-wider uppercase transition-all"
              >
                HOLD FOR 2H
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          5. EDITORIAL BENTO BLOCKS (Sage Green, Powder Blue, Peach - from Image 2)
         ========================================================================= */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6">
        
        {/* Sage Green Banner */}
        <div className="md:col-span-6 rounded-3xl p-6 sm:p-8 bg-[#dff5e3] border border-emerald-200 flex flex-col justify-between min-h-[260px] sm:h-[340px] relative overflow-hidden gap-6">
          <div className="space-y-2 max-w-[230px] sm:max-w-xs z-10">
            <h3 className="text-xl sm:text-3xl font-black text-slate-950 tracking-tight leading-tight">
              Deterministic generic substitution
            </h3>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              Fast-acting exact salt matching. Never substitutes across dosage forms. Narrow therapeutic index guardrails protect critical dosing.
            </p>
          </div>

          <div className="z-10">
            <Link
              href="/search?q=Paracetamol"
              className="px-6 py-3 rounded-full bg-black hover:bg-slate-800 text-white font-black text-xs uppercase tracking-widest inline-block"
            >
              EXPLORE
            </Link>
          </div>

          {/* Floating bottle decoration */}
          <div className="dawa-card-art absolute right-2 sm:right-4 bottom-2 sm:bottom-4 pointer-events-none opacity-45 sm:opacity-100">
            <MedicineBottle
              name="Jan Aushadhi"
              tagline="Pure Salt"
              salt="Safe & Verified"
              rotation={10}
              size="small"
            />
          </div>
        </div>

        {/* Powder Blue Banner */}
        <div className="md:col-span-6 rounded-3xl p-6 sm:p-8 bg-[#daf0ff] border border-sky-200 flex flex-col justify-between min-h-[260px] sm:h-[340px] relative overflow-hidden gap-6">
          <div className="space-y-2 max-w-[230px] sm:max-w-xs z-10">
            <h3 className="text-xl sm:text-3xl font-black text-slate-950 tracking-tight leading-tight">
              Zero-prepayment 2-hour hold
            </h3>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              Reserve critical stock at a nearby Lucknow medical store before leaving home. Real-time synchronized countdown timer guarantees inventory.
            </p>
          </div>

          <div className="z-10">
            <Link
              href="/orders"
              className="px-6 py-3 rounded-full bg-black hover:bg-slate-800 text-white font-black text-xs uppercase tracking-widest inline-block"
            >
              VIEW ORDERS
            </Link>
          </div>

          {/* Hands Photo Element */}
          <div className="dawa-card-art absolute right-0 bottom-0 w-32 h-32 sm:w-56 sm:h-52 rounded-tl-3xl overflow-hidden shadow-sm opacity-45 sm:opacity-100">
            <img
              src="https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80"
                  decoding="async"
                  sizes="(max-width: 640px) 200px, 300px"
                  srcSet="https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=240&q=65 240w, https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=400&q=70 400w, https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80 600w"
              alt="Hands care"
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>
        </div>

      </section>

      {/* =========================================================================
          6. SOCIAL PROOF & LUCKNOW COMMUNITY STRIP (from Image 2)
         ========================================================================= */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-2xs space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider text-slate-950 font-mono">
              LUCKNOW HEALTH COMMUNITY
            </h3>
            <p className="text-xs text-slate-500">
              Real families, doctors, and pharmacists saving over ₹18 Lakhs across Uttar Pradesh.
            </p>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs font-black text-slate-900 uppercase">
            <span>Social Media</span>
            <span className="text-health-700">@dawa-ai.up</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="h-56 rounded-2xl overflow-hidden relative group">
            <img
              src="https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=600&q=80"
                  decoding="async"
                  sizes="(max-width: 640px) 200px, 300px"
                  srcSet="https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=240&q=65 240w, https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=400&q=70 400w, https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=600&q=80 600w"
              alt="Child healthcare"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
            <div className="absolute bottom-3 left-3 bg-black/70 backdrop-blur-md px-3 py-1 rounded-full text-white text-[10px] font-bold">
              Pediatric Care · Lucknow
            </div>
          </div>

          <div className="h-56 rounded-2xl overflow-hidden relative group">
            <img
              src="https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=600&q=80"
                  decoding="async"
                  sizes="(max-width: 640px) 200px, 300px"
                  srcSet="https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=240&q=65 240w, https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=400&q=70 400w, https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=600&q=80 600w"
              alt="Senior citizen receiving medicine"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
            <div className="absolute bottom-3 left-3 bg-black/70 backdrop-blur-md px-3 py-1 rounded-full text-white text-[10px] font-bold">
              Gomti Nagar · Saved ₹3,450
            </div>
          </div>

          {/* QR Code & Join Card */}
          <div className="h-56 rounded-2xl bg-slate-50 border border-slate-200 p-5 flex flex-col justify-between items-center text-center">
            <QrCode className="w-16 h-16 text-slate-900" />
            <div className="space-y-0.5">
              <span className="block text-xs font-black uppercase tracking-wider text-slate-900">
                Scan to Open on Mobile
              </span>
              <span className="block text-[11px] text-slate-500">
                Instant Lucknow pharmacy stock on your smartphone
              </span>
            </div>
            <span className="text-[10px] font-black uppercase text-health-700">
              dawa-ai.up.gov.in
            </span>
          </div>
        </div>
      </section>

      {/* =========================================================================
          7. "HAND US THE SCRIPT" CALLOUT CARD (From Image 2)
         ========================================================================= */}
      <section className="rounded-3xl p-6 sm:p-10 bg-white border border-slate-200/90 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-block px-3 py-1 rounded-full bg-slate-100 text-slate-900 text-[10px] font-black uppercase tracking-wider">
            PILLS FOR PATIENTS &bull; GEMINI VISION OCR
          </div>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight leading-tight">
            Hand us the script, <br className="hidden sm:inline" /> we&apos;ll handle the rest.
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Upload a prescription, review the detected names and check nearby stock.
          </p>
        </div>

        <div className="shrink-0 w-full sm:w-auto">
          <Link
            href="/prescription"
            className="w-full sm:w-auto px-8 py-4 rounded-full bg-black hover:bg-slate-800 text-white font-black text-xs uppercase tracking-widest text-center inline-block transition-all shadow-md active:scale-95"
          >
            UPLOAD PRESCRIPTION &rarr;
          </Link>
        </div>
      </section>

      {/* Emergency Modal */}
      <MedicineEmergencyModal
        isOpen={emergencyModalOpen}
        onClose={() => setEmergencyModalOpen(false)}
      />

    </div>
  );
}
