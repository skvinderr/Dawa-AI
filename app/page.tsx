"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/lib/i18n";
import { SearchAutocomplete } from "@/components/SearchAutocomplete";
import { MedicineEmergencyModal } from "@/components/MedicineEmergencyModal";
import {
  Search,
  UploadCloud,
  FileText,
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  TrendingDown,
  Building2,
  CheckCircle2,
  User,
  Store,
  Activity,
  Layers,
  Clock,
  AlertTriangle,
  Zap,
  PhoneCall,
  ChevronRight,
  Pill,
  Award,
  Sparkles,
  ArrowUpRight,
  QrCode,
  Heart,
  ShoppingBag,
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
  const scale = size === "small" ? "w-24 h-36" : size === "large" ? "w-44 h-64" : "w-32 sm:w-36 h-48 sm:h-52";
  const capWidth = size === "small" ? "w-14 h-5" : size === "large" ? "w-24 h-8" : "w-18 sm:w-20 h-7";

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
      <div className="w-14 sm:w-16 h-3 bg-amber-900/90 border-x-2 border-amber-950 z-10" />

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

  const products = [
    {
      category: "HYPERTENSION",
      name: "Telmisartan 40mg",
      brandEquivalent: "Telma 40 Generic",
      price: 18.0,
      mrp: 145.0,
      savings: "88%",
      salt: "Telmisartan IP 40mg",
      query: "Telmisartan",
    },
    {
      category: "FEVER & PAIN",
      name: "Paracetamol 650mg",
      brandEquivalent: "Dolo 650 Generic",
      price: 11.0,
      mrp: 34.0,
      savings: "68%",
      salt: "Paracetamol IP 650mg",
      query: "Paracetamol",
    },
    {
      category: "DIABETES CARE",
      name: "Metformin 500mg SR",
      brandEquivalent: "Glycomet Generic",
      price: 14.0,
      mrp: 65.0,
      savings: "78%",
      salt: "Metformin Hydrochloride 500mg",
      query: "Metformin",
    },
    {
      category: "GASTRO & ACIDITY",
      name: "Pantoprazole 40mg",
      brandEquivalent: "Pan 40 Generic",
      price: 22.0,
      mrp: 120.0,
      savings: "82%",
      salt: "Pantoprazole Sodium 40mg",
      query: "Pantoprazole",
    },
    {
      category: "ANTIBACTERIAL",
      name: "Azithromycin 500mg",
      brandEquivalent: "Azithral Generic",
      price: 48.0,
      mrp: 135.0,
      savings: "64%",
      salt: "Azithromycin IP 500mg",
      query: "Azithromycin",
    },
    {
      category: "ANTIBIOTIC",
      name: "Amoxyclav 625 Duo",
      brandEquivalent: "Augmentin Generic",
      price: 58.0,
      mrp: 210.0,
      savings: "72%",
      salt: "Amoxicillin + Clavulanate",
      query: "Amoxyclav",
    },
    {
      category: "ALLERGY RELIEF",
      name: "Cetirizine 10mg",
      brandEquivalent: "Cetzine Generic",
      price: 8.5,
      mrp: 38.0,
      savings: "77%",
      salt: "Cetirizine Dihydrochloride",
      query: "Cetirizine",
    },
    {
      category: "DEHYDRATION",
      name: "Oral Rehydration Salts (ORS)",
      brandEquivalent: "Electral Generic",
      price: 12.0,
      mrp: 24.5,
      savings: "51%",
      salt: "WHO Formulation ORS",
      query: "ORS",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#f3f4f6] text-slate-900 font-sans p-2 sm:p-4 lg:p-6 space-y-6">
      
      {/* =========================================================================
          1. SKY HERO SECTION: Floating Realistic Medicine Bottles & Clouds
             (Exact replica of the user's reference image!)
         ========================================================================= */}
      <section className="relative w-full rounded-3xl overflow-hidden bg-cover bg-center min-h-[460px] sm:min-h-[520px] lg:min-h-[580px] p-6 sm:p-10 lg:p-14 flex flex-col justify-between shadow-sm border border-slate-200/80"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1513002749550-c59d786b8e6c?auto=format&fit=crop&w=1600&q=80')`,
        }}
      >
        {/* Soft daylight sky gradient overlay for perfect contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-sky-200/25 via-sky-100/10 to-white/70 pointer-events-none" />

        {/* Top Floating Pill Tag */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 backdrop-blur-md border border-white text-slate-900 text-xs font-black uppercase tracking-wider shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-health-700" />
            <span>Uttar Pradesh Jan Aushadhi &bull; 85% Lower Cost</span>
          </div>

          <button
            type="button"
            onClick={() => setEmergencyModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-600 text-white text-xs font-black uppercase tracking-wider shadow-md hover:bg-red-700 transition-all"
          >
            <AlertTriangle className="w-3 h-3 text-white" />
            <span>24x7 Emergency</span>
          </button>
        </div>

        {/* Center: Three Realistic 3D Floating Medicine Bottles */}
        <div className="relative z-10 flex items-center justify-center gap-4 sm:gap-12 lg:gap-20 py-6 sm:py-10">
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
            tagline="DawaaSetu"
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

        {/* Bottom Hero Bar: Typography & Black Pill Explore Button */}
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6 pt-4">
          <div className="max-w-2xl space-y-2">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-slate-950 font-mono leading-none">
              BRINGING HEALTH TO <br />
              YOUR DOORSTEP
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-slate-700 max-w-lg">
              Exact salt-matched Jan Aushadhi generic substitutes across 30+ verified Lucknow chemists. Lock stock for 2 hours with zero advance payment.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/search"
              className="px-8 py-4 rounded-full bg-black hover:bg-slate-800 text-white font-black text-xs sm:text-sm tracking-widest uppercase shadow-lg transition-all active:scale-95"
            >
              EXPLORE
            </Link>
            <Link
              href="/prescription"
              className="px-6 py-4 rounded-full bg-white hover:bg-slate-50 text-slate-950 font-black text-xs sm:text-sm tracking-widest uppercase border-2 border-slate-300 shadow-sm transition-all"
            >
              SCAN RX
            </Link>
          </div>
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
                src="https://images.unsplash.com/photo-1583912267670-6575ad4736f8?auto=format&fit=crop&w=600&q=80"
                alt="Gloved medical hand with clinical surgical instruments"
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
                src="https://images.unsplash.com/photo-1550572017-ed240d04c0ec?auto=format&fit=crop&w=600&q=80"
                alt="Amber bottle with golden translucent vitamin capsules"
                className="w-full h-full object-cover object-center"
                loading="lazy"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] font-black tracking-wider uppercase text-slate-800 border-t border-amber-300/60 pt-3">
            <span>ESSENTIAL NUTRIENTS &amp; 85% CHEAPER GENERICS</span>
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
        <div className="flex items-center justify-between px-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-slate-950 font-mono">
              VERIFIED MEDICINES &bull; REAL LUCKNOW PRICE INDEX
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              100% CDSCO certified bioequivalent chemical salts compared directly with commercial brands.
            </p>
          </div>

          <Link
            href="/search"
            className="text-xs font-black uppercase tracking-widest text-slate-900 hover:underline"
          >
            VIEW ALL (77+) &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {products.map((item) => (
            <div
              key={item.name}
              className="bg-white rounded-3xl p-5 border border-slate-200 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 text-center group"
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
        <div className="md:col-span-6 rounded-3xl p-6 sm:p-8 bg-[#dff5e3] border border-emerald-200 flex flex-col justify-between h-[300px] sm:h-[340px] relative overflow-hidden">
          <div className="space-y-2 max-w-xs z-10">
            <h3 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight leading-tight">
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
          <div className="absolute right-4 bottom-4 pointer-events-none">
            <MedicineBottle
              name="Jan Aushadhi"
              tagline="Pure Salt"
              salt="Safe & Verified"
              rotation={10}
              size="normal"
            />
          </div>
        </div>

        {/* Powder Blue Banner */}
        <div className="md:col-span-6 rounded-3xl p-6 sm:p-8 bg-[#daf0ff] border border-sky-200 flex flex-col justify-between h-[300px] sm:h-[340px] relative overflow-hidden">
          <div className="space-y-2 max-w-xs z-10">
            <h3 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight leading-tight">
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
          <div className="absolute right-0 bottom-0 w-48 sm:w-56 h-48 sm:h-52 rounded-tl-3xl overflow-hidden shadow-sm">
            <img
              src="https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80"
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
            <span className="text-health-700">@dawaasetu.up</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="h-56 rounded-2xl overflow-hidden relative group">
            <img
              src="https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=600&q=80"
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
              dawaasetu.up.gov.in
            </span>
          </div>
        </div>
      </section>

      {/* =========================================================================
          7. EDITORIAL FOOTER CALLOUT (Exact Replica of Lime Footer in Image 2)
         ========================================================================= */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-4">
        
        {/* Left: Huge Architectural DAWAASETU Wordmark */}
        <div className="md:col-span-7 rounded-3xl p-8 sm:p-12 bg-[#f4f7d9] border border-lime-200 flex flex-col justify-between min-h-[220px]">
          <div className="flex items-center justify-between">
            <span className="text-xl sm:text-2xl font-black tracking-widest uppercase font-mono text-slate-950">
              DAWAASETU
            </span>
            <span className="text-xs font-bold text-slate-600 uppercase">
              QUALITY MEDICATIONS DELIVERED TO YOUR DOORSTEP
            </span>
          </div>

          <div className="text-5xl sm:text-7xl lg:text-8xl font-black text-slate-950/15 tracking-tighter uppercase font-mono select-none overflow-hidden leading-none pt-6">
            DAWAASETU
          </div>
        </div>

        {/* Right: "Hand us the script" prescription CTA card */}
        <div className="md:col-span-5 rounded-3xl p-6 sm:p-8 bg-white border border-slate-200 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="inline-block px-3 py-1 rounded-full bg-slate-100 text-slate-900 text-[10px] font-black uppercase tracking-wider">
              PILLS FOR PATIENTS
            </div>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight leading-tight">
              Hand us the script, <br /> we&apos;ll handle the rest.
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Upload any handwritten doctor prescription. Our Gemini Vision AI extracts active ingredients and lists 85% cheaper Jan Aushadhi alternatives in 15 seconds.
            </p>
          </div>

          <Link
            href="/prescription"
            className="w-full py-3.5 rounded-full bg-black hover:bg-slate-800 text-white font-black text-xs uppercase tracking-widest text-center transition-all"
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
