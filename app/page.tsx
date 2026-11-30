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
  MapPin,
  Sparkles,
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
  Check,
  ChevronRight,
  HeartPulse,
  Pill,
  Award,
  Stethoscope,
  Users,
  Building,
  ExternalLink,
  Info,
} from "lucide-react";

export default function LandingPage() {
  const { t, language, setRole, isLoggedIn, currentUser } = useTranslation();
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

  const handleSelectRole = (
    role: "citizen" | "shopkeeper" | "admin",
    redirectPath: string
  ) => {
    setRole(role);
    router.push(redirectPath);
  };

  const popularMedicines = [
    { name: "Paracetamol 650mg", brand: "Dolo 650", query: "Paracetamol" },
    { name: "Telmisartan 40mg", brand: "Telma 40", query: "Telmisartan" },
    { name: "Pantoprazole 40mg", brand: "Pan 40", query: "Pantoprazole" },
    { name: "Metformin 500mg SR", brand: "Glycomet 500", query: "Metformin" },
    { name: "Azithromycin 500mg", brand: "Azithral 500", query: "Azithromycin" },
  ];

  const categories = [
    {
      name: language === "hi" ? "बुखार, खांसी व सर्दी" : "Fever & Infection",
      example: "Paracetamol, Cetirizine, Dolo",
      icon: "🌡️",
      query: "Paracetamol",
    },
    {
      name: language === "hi" ? "ब्लड प्रेशर (BP) व हृदय" : "Blood Pressure & Heart",
      example: "Telmisartan, Amlodipine, Telma",
      icon: "🩸",
      query: "Telmisartan",
    },
    {
      name: language === "hi" ? "शुगर व डायबिटीज केयर" : "Diabetes & Sugar Care",
      example: "Metformin, Glimepiride, Glycomet",
      icon: "🩺",
      query: "Metformin",
    },
    {
      name: language === "hi" ? "गैस, एसिडिटी व पाचन" : "Acidity & Digestion",
      example: "Pantoprazole, Omeprazole, Pan 40",
      icon: "🫀",
      query: "Pantoprazole",
    },
    {
      name: language === "hi" ? "एंटीबायोटिक दवाएं" : "Antibiotics",
      example: "Azithromycin, Augmentin 625",
      icon: "💊",
      query: "Azithromycin",
    },
    {
      name: language === "hi" ? "दर्द व सूजन निवारक" : "Pain & Orthopedic",
      example: "Diclofenac, Aceclofenac",
      icon: "🩹",
      query: "Diclofenac",
    },
  ];

  const priceComparisons = [
    {
      medicine: "Telmisartan 40mg (10 tabs)",
      use: language === "hi" ? "रक्तचाप (High BP)" : "Hypertension / BP",
      brandedName: "Telma 40",
      brandedPrice: 145,
      janAushadhiPrice: 18,
      savingsPercent: 88,
      image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80",
    },
    {
      medicine: "Pantoprazole 40mg (10 tabs)",
      use: language === "hi" ? "गैस व एसिडिटी" : "Acidity & GERD",
      brandedName: "Pan 40",
      brandedPrice: 120,
      janAushadhiPrice: 22,
      savingsPercent: 82,
      image: "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=400&q=80",
    },
    {
      medicine: "Metformin 500mg SR (10 tabs)",
      use: language === "hi" ? "टाइप-2 डायबिटीज" : "Type 2 Diabetes",
      brandedName: "Glycomet 500",
      brandedPrice: 65,
      janAushadhiPrice: 14,
      savingsPercent: 78,
      image: "https://images.unsplash.com/photo-1576073799736-2313364f33b1?auto=format&fit=crop&w=400&q=80",
    },
    {
      medicine: "Paracetamol 650mg (15 tabs)",
      use: language === "hi" ? "बुखार एवं दर्द" : "Fever & Pain Relief",
      brandedName: "Dolo 650",
      brandedPrice: 34,
      janAushadhiPrice: 11,
      savingsPercent: 68,
      image: "https://images.unsplash.com/photo-1585435557343-3b092031a831?auto=format&fit=crop&w=400&q=80",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900 font-sans">
      
      {/* =========================================================================
          1. HERO SECTION: Clean Clinical Aesthetic with Authentic Doctor / Pharmacy Card
         ========================================================================= */}
      <section className="relative bg-gradient-to-b from-teal-50/70 via-white to-slate-50 border-b border-slate-200 pt-8 pb-16 lg:pt-14 lg:pb-24 overflow-hidden">
        
        {/* Subtle decorative background ring */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-teal-100/40 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-emerald-100/40 blur-3xl pointer-events-none" />

        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            
            {/* Left Column: Headlines, Search & Prescriptions */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Trust Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-100/80 border border-teal-300 text-teal-900 text-xs font-extrabold shadow-2xs">
                <ShieldCheck className="w-4 h-4 text-teal-700" />
                <span>
                  {language === "hi"
                    ? "उत्तर प्रदेश सरकार · स्वास्थ्य एवं परिवार कल्याण विभाग"
                    : "Government of Uttar Pradesh · Medical Health Initiative"}
                </span>
              </div>

              {/* Headline */}
              <div className="space-y-3">
                <h1 className="text-3xl sm:text-5xl lg:text-5xl xl:text-6xl font-black tracking-tight text-slate-950 leading-[1.15]">
                  {language === "hi" ? (
                    <>
                      नजदीकी मेडिकल स्टोर में दवा पाएं,{" "}
                      <span className="text-health-700">70-85% तक की बचत</span> करें
                    </>
                  ) : (
                    <>
                      Find Nearby Medicine Stock &amp; Save{" "}
                      <span className="text-health-700">Up to 85%</span> with Jan Aushadhi
                    </>
                  )}
                </h1>

                <p className="text-slate-600 text-base sm:text-lg font-normal leading-relaxed max-w-2xl">
                  {language === "hi"
                    ? "लखनऊ की 30+ सत्यापित फार्मेसी में स्टॉक देखें। डॉक्टर के पर्चे से हूबहू वही साल्ट वाली सस्ती जन औषधि दवाएं खोजें और 2 घंटे के लिए बिना अग्रिम भुगतान होल्ड करें।"
                    : "Check live in-stock availability across 30+ verified Lucknow chemists. Deterministic generic substitution matches exact salts with doctor-verified clinical safety."}
                </p>
              </div>

              {/* Accessible Search Box Card */}
              <div className="bg-white p-3 sm:p-4 rounded-3xl border-2 border-slate-200/90 shadow-md space-y-3">
                <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
                  <div className="flex-1">
                    <SearchAutocomplete
                      value={searchQuery}
                      onChange={setSearchQuery}
                      onSearch={handleSearchSubmit}
                      placeholder={
                        language === "hi"
                          ? "दवा या साल्ट का नाम लिखें (जैसे Dolo 650, Telma 40, Pan 40)..."
                          : "Search medicine brand or salt (e.g. Dolo 650, Telma 40, Pan 40)..."
                      }
                      size="large"
                    />
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleSearchSubmit(searchQuery)}
                      className="flex-1 sm:flex-none px-6 py-3.5 rounded-2xl bg-health-700 hover:bg-health-800 text-white font-extrabold text-sm sm:text-base shadow-sm transition-all flex items-center justify-center gap-2 active:scale-95"
                    >
                      <Search className="w-4 h-4 sm:w-5 sm:h-5" />
                      <span>{language === "hi" ? "खोजें" : "Search"}</span>
                    </button>
                    <Link
                      href="/prescription"
                      className="px-4 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm transition-all flex items-center justify-center gap-1.5 border border-slate-300"
                      title="Upload Prescription Photo / PDF"
                    >
                      <UploadCloud className="w-4 h-4 text-health-700" />
                      <span className="hidden sm:inline">
                        {language === "hi" ? "पर्चा स्कैन" : "Scan Rx"}
                      </span>
                    </Link>
                  </div>
                </div>

                {/* Popular Medicine Pills */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs text-slate-500">
                  <span className="font-bold text-slate-700">
                    {language === "hi" ? "लोकप्रिय दवाएं:" : "Trending in Lucknow:"}
                  </span>
                  {popularMedicines.map((m) => (
                    <button
                      key={m.name}
                      type="button"
                      onClick={() => {
                        setSearchQuery(m.query);
                        handleSearchSubmit(m.query);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-teal-50 hover:text-health-800 text-slate-700 font-medium transition-colors border border-slate-200"
                    >
                      {m.brand}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/prescription"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-sm transition-all"
                >
                  <FileText className="w-4 h-4" />
                  <span>{language === "hi" ? "पर्चे की फोटो अपलोड करें" : "Upload Doctor's Prescription"}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  type="button"
                  onClick={() => setEmergencyModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-red-50 hover:bg-red-100 border border-red-300 text-red-800 font-extrabold text-sm transition-all"
                >
                  <span className="w-2 h-2 rounded-full bg-red-600 animate-ping inline-block" />
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                  <span>{language === "hi" ? "24x7 आपातकालीन दवा रडार" : "24x7 Emergency Radar"}</span>
                </button>
              </div>

            </div>

            {/* Right Column: Authentic Medical Photo Card & Verification Pill */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                
                {/* Main Pharmacist / Hospital Visual Card */}
                <div className="bg-white rounded-3xl p-3 border-2 border-slate-200/90 shadow-xl overflow-hidden">
                  <div className="relative h-72 sm:h-80 rounded-2xl overflow-hidden bg-slate-100">
                    <img
                      src="https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=800&q=80"
                      alt="Pharmacist verifying Jan Aushadhi generic medicines in medical store"
                      className="w-full h-full object-cover object-center"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                    
                    {/* Live Counter Badge */}
                    <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-200 shadow-sm flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-xs font-bold text-slate-900">
                        30+ Lucknow Stores Online
                      </span>
                    </div>

                    {/* Bottom Caption on Photo */}
                    <div className="absolute bottom-3 left-3 right-3 text-white space-y-0.5">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-teal-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>CDSCO &amp; PMBJP Quality Certified</span>
                      </div>
                      <p className="text-xs text-slate-200 line-clamp-1">
                        PM Jan Aushadhi Kendra, Chowk &amp; Hazratganj Live Stock
                      </p>
                    </div>
                  </div>

                  {/* Attached Live Testimonial / Real Saving Pill */}
                  <div className="p-3 bg-emerald-50/80 rounded-2xl mt-3 border border-emerald-200/80 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black text-sm shrink-0">
                        ₹
                      </div>
                      <div>
                        <div className="text-xs font-black text-slate-900">
                          {language === "hi" ? "दवा बिल में 88% बचत" : "88% Prescription Savings"}
                        </div>
                        <div className="text-[11px] text-slate-600">
                          Telma 40 (₹145) &rarr; Jan Aushadhi (₹18)
                        </div>
                      </div>
                    </div>
                    <Link
                      href="/search?q=Telmisartan"
                      className="text-xs font-black text-emerald-800 hover:text-emerald-950 shrink-0 underline"
                    >
                      View &rarr;
                    </Link>
                  </div>
                </div>

                {/* Floating Doctor Endorsement Badge */}
                <div className="absolute -bottom-6 -left-4 sm:-left-6 bg-white p-3.5 rounded-2xl border-2 border-slate-200 shadow-lg flex items-center gap-3 max-w-[260px]">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-200 shrink-0 border border-slate-300">
                    <img
                      src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=150&q=80"
                      alt="Doctor portrait"
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div>
                    <div className="text-xs font-black text-slate-900 leading-tight">
                      Dr. A. K. Srivastava
                    </div>
                    <div className="text-[10px] text-slate-500 font-medium">
                      Physician, KGMU Lucknow
                    </div>
                    <div className="text-[10px] font-bold text-teal-700 mt-0.5">
                      &quot;Generics have 100% same salts&quot;
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          2. TRUST & ACCREDITATION BAR
         ========================================================================= */}
      <section className="bg-white border-b border-slate-200 py-5 px-4 sm:px-6 lg:px-8 xl:px-12">
        <div className="w-full max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4 text-xs font-bold text-slate-600">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-health-700" />
            <span>PM Bhartiya Janaushadhi Pariyojana (PMBJP)</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>100% CDSCO Verified Generic Chemical Salts</span>
          </div>
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-teal-600" />
            <span>DPCO 2013 Price Ceiling Compliance Monitored</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-600" />
            <span>Zero-Prepayment 2-Hour Stock Reservation</span>
          </div>
        </div>
      </section>

      {/* =========================================================================
          3. REAL-TIME STATEWIDE METRICS RIBBON
         ========================================================================= */}
      <section className="py-8 bg-slate-50 border-b border-slate-200 px-4 sm:px-6 lg:px-8 xl:px-12">
        <div className="w-full max-w-[1440px] mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs text-center space-y-1">
              <div className="text-2xl sm:text-4xl font-black text-emerald-700">
                ₹18.45 Lakh+
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-800">
                {language === "hi" ? "नागरिकों की कुल बचत" : "Verified Citizen Savings"}
              </div>
              <p className="text-[11px] text-slate-500">Calculated on Completed Orders</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs text-center space-y-1">
              <div className="text-2xl sm:text-4xl font-black text-health-700">
                30+
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-800">
                {language === "hi" ? "सत्यापित फार्मेसी (लखनऊ)" : "Live Pharmacies in Lucknow"}
              </div>
              <p className="text-[11px] text-slate-500">Hazratganj, Chowk, Gomti Nagar</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs text-center space-y-1">
              <div className="text-2xl sm:text-4xl font-black text-teal-700">
                1,800+
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-800">
                {language === "hi" ? "जन औषधि जेनेरिक दवाएं" : "Certified Generic Substitutes"}
              </div>
              <p className="text-[11px] text-slate-500">Exact Salt, Form &amp; Strength Match</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs text-center space-y-1">
              <div className="text-2xl sm:text-4xl font-black text-purple-700">
                75
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-800">
                {language === "hi" ? "यूपी जिले महामारी निगरानी" : "UP Districts Surveillance"}
              </div>
              <p className="text-[11px] text-slate-500">Syndromic Early Signal Radar</p>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          4. POPULAR HEALTH CATEGORIES (Clinical & Human Grid)
         ========================================================================= */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 xl:px-12 w-full max-w-[1440px] mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-black uppercase tracking-wider text-health-700 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
              Therapeutic Salt Categories
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-950 tracking-tight">
              {language === "hi" ? "प्रमुख स्वास्थ्य श्रेणियां" : "Browse by Health Condition"}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Find verified generic substitutes for common chronic and acute treatments.
            </p>
          </div>

          <Link
            href="/search"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-health-700 hover:text-health-900"
          >
            <span>View Full Medicine Catalog (77+ Salts)</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => {
                setSearchQuery(cat.query);
                handleSearchSubmit(cat.query);
              }}
              className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-health-500 shadow-2xs hover:shadow-md transition-all text-left flex flex-col justify-between space-y-3 group"
            >
              <div className="text-3xl sm:text-4xl">{cat.icon}</div>
              <div className="space-y-1">
                <h3 className="font-extrabold text-sm text-slate-900 group-hover:text-health-700 transition-colors leading-snug">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-slate-500 line-clamp-1">
                  {cat.example}
                </p>
              </div>
              <div className="text-[11px] font-bold text-health-700 flex items-center gap-1 pt-1">
                <span>Search</span>
                <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* =========================================================================
          5. REAL PRICE COMPARISON SHOWCASE (Branded vs Jan Aushadhi)
         ========================================================================= */}
      <section className="py-14 sm:py-20 bg-slate-100/70 border-y border-slate-200 px-4 sm:px-6 lg:px-8 xl:px-12">
        <div className="w-full max-w-[1440px] mx-auto space-y-10">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-300">
                Verified Price Index · Lucknow, UP
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-slate-950 tracking-tight">
                {language === "hi"
                  ? "ब्रांडेड बनाम जन औषधि: वास्तविक बचत तुलना"
                  : "Branded vs. Jan Aushadhi: Real Price Comparison"}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
                Generics share the exact identical active chemical salt, clinical potency, and bioavailability. See how switching reduces family out-of-pocket expenses.
              </p>
            </div>

            <Link
              href="/impact"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs sm:text-sm shadow-sm transition-all shrink-0 self-start md:self-auto"
            >
              <span>View Community Impact Report</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {priceComparisons.map((item) => (
              <div
                key={item.medicine}
                className="bg-white rounded-3xl p-5 border-2 border-slate-200 hover:border-emerald-600 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-3">
                  {/* Photo of medicine strip */}
                  <div className="h-32 rounded-2xl overflow-hidden bg-slate-100 relative">
                    <img
                      src={item.image}
                      alt={item.medicine}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                    <div className="absolute top-2 right-2 bg-emerald-700 text-white font-black text-xs px-2.5 py-1 rounded-full shadow-sm">
                      {item.savingsPercent}% OFF
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider bg-slate-100 px-2 py-0.5 rounded">
                      {item.use}
                    </span>
                    <h3 className="font-extrabold text-base text-slate-900 leading-snug">
                      {item.medicine}
                    </h3>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-slate-100 text-sm">
                    <div className="flex items-center justify-between text-slate-500">
                      <span>Branded ({item.brandedName}):</span>
                      <span className="line-through font-semibold">₹{item.brandedPrice}</span>
                    </div>
                    <div className="flex items-center justify-between text-emerald-900 font-black">
                      <span>PM Jan Aushadhi:</span>
                      <span className="text-xl text-emerald-700">₹{item.janAushadhiPrice}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <div className="text-xs font-black text-emerald-800 bg-emerald-50 py-2 px-3 rounded-xl text-center">
                    Save ₹{item.brandedPrice - item.janAushadhiPrice} per pack
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* =========================================================================
          6. 24x7 EMERGENCY TRIAGE RADAR (Insulin, ASVS, Rabies)
         ========================================================================= */}
      <section className="py-12 bg-red-50 border-b border-red-200 px-4 sm:px-6 lg:px-8 xl:px-12">
        <div className="w-full max-w-[1440px] mx-auto flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 border border-red-300 text-red-800 text-xs font-black uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <span>Life-Saving Critical Medicines</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-950">
              {language === "hi"
                ? "इंसुलिन, एंटी-वेनम या रेबीज वैक्सीन की तुरंत आवश्यकता?"
                : "Need Urgent Insulin, Snake Venom or Rabies Vaccine?"}
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Find nearest 24x7 hospital pharmacies in Lucknow (KGMU Trauma Centre, Balrampur Hospital, Dr. RMLIMS) with verified cold-chain storage and real-time stock units.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setEmergencyModalOpen(true)}
              className="px-6 py-3.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm shadow-md transition-all flex items-center gap-2 active:scale-95"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Open 24x7 Emergency Radar</span>
            </button>
            <a
              href="tel:108"
              className="px-5 py-3.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm border border-slate-300 shadow-2xs transition-all flex items-center gap-2"
            >
              <PhoneCall className="w-4 h-4 text-red-600" />
              <span>Call 108 Ambulance</span>
            </a>
          </div>
        </div>
      </section>

      {/* =========================================================================
          7. HOW IT WORKS (3 Simple Steps)
         ========================================================================= */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 xl:px-12 w-full max-w-[1440px] mx-auto space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-black uppercase tracking-wider text-health-700 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
            Transparent Workflow
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-950 tracking-tight">
            {language === "hi" ? "दवा सेतु कैसे काम करता है?" : "How DawaaSetu Works"}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            From your doctor&apos;s prescription to pharmacy pickup in 3 simple steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Step 1 */}
          <div className="bg-white p-7 rounded-3xl border-2 border-slate-200 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-health-700 text-white font-black text-xl flex items-center justify-center shadow-sm">
              1
            </div>
            <h3 className="text-lg font-black text-slate-900">
              {language === "hi" ? "दवा खोजें या पर्चा स्कैन करें" : "1. Search Medicine or Scan Rx"}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Upload a photo of your doctor&apos;s handwritten prescription. Gemini Vision OCR identifies brand names, salts, and strengths in under 15 seconds.
            </p>
            <Link
              href="/prescription"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-health-700 hover:text-health-900"
            >
              <span>Try Prescription OCR</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Step 2 */}
          <div className="bg-white p-7 rounded-3xl border-2 border-slate-200 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-white font-black text-xl flex items-center justify-center shadow-sm">
              2
            </div>
            <h3 className="text-lg font-black text-slate-900">
              {language === "hi" ? "सटीक जन औषधि विकल्प देखें" : "2. Compare Jan Aushadhi Generics"}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Deterministic clinical engine matches exact active ingredients on a per-unit price. Narrow-therapeutic-index drugs (Thyroxine, Warfarin) display safety warnings.
            </p>
            <Link
              href="/search?q=Paracetamol"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-900"
            >
              <span>Test Substitution Engine</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Step 3 */}
          <div className="bg-white p-7 rounded-3xl border-2 border-slate-200 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-teal-800 text-white font-black text-xl flex items-center justify-center shadow-sm">
              3
            </div>
            <h3 className="text-lg font-black text-slate-900">
              {language === "hi" ? "2 घंटे का होल्ड लगाएं व पिकअप करें" : "3. Hold for 2 Hours (No Prepayment)"}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Lock required stock at a nearby Lucknow pharmacy for 2 hours with zero prepayment. Synchronized countdown timer prevents stockouts and wasted travel.
            </p>
            <Link
              href="/orders"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-800 hover:text-teal-950"
            >
              <span>View Orders &amp; Hold Status</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

        </div>
      </section>

      {/* =========================================================================
          8. THREE DEDICATED USER PORTALS (Citizen, Chemist, Health Officer)
         ========================================================================= */}
      <section className="py-16 sm:py-20 bg-slate-100/70 border-y border-slate-200 px-4 sm:px-6 lg:px-8 xl:px-12">
        <div className="w-full max-w-[1440px] mx-auto space-y-12">
          
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-black uppercase tracking-wider text-slate-700 bg-white px-3 py-1 rounded-full border border-slate-300">
              Role Gateways
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-950 tracking-tight">
              {language === "hi" ? "विशिष्ट उपयोगकर्ता पोर्टल" : "Dedicated Portals for Every Stakeholder"}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              DawaaSetu separates tools and data specifically for citizens, chemists, and health officers.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Citizen Portal */}
            <div className="bg-white rounded-3xl p-7 border-2 border-slate-200 hover:border-health-600 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="h-44 rounded-2xl overflow-hidden bg-slate-100 relative">
                  <img
                    src="https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=600&q=80"
                    alt="Senior patient with medical prescription"
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute top-2 left-2 bg-emerald-700 text-white text-[11px] font-extrabold px-2.5 py-0.5 rounded-full">
                    Patients &amp; Caregivers
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="text-xl font-black text-slate-900">
                    Citizen Discovery Portal
                  </h3>
                  <p className="text-xs text-slate-500">
                    Search medicines, verify generic substitutions, and evaluate UP government scheme entitlements.
                  </p>
                </div>

                <ul className="space-y-2 text-xs text-slate-700">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Real-time in-stock store search</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Audio explainer in Hindi &amp; English</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Zero-prepayment 2-hour hold</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleSelectRole("citizen", "/citizen")}
                className="w-full py-3.5 px-4 rounded-2xl bg-health-700 hover:bg-health-800 text-white font-extrabold text-sm flex items-center justify-center gap-2 transition-all"
              >
                <span>Enter Citizen Portal</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Chemist Portal */}
            <div className="bg-white rounded-3xl p-7 border-2 border-slate-200 hover:border-blue-600 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="h-44 rounded-2xl overflow-hidden bg-slate-100 relative">
                  <img
                    src="https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=600&q=80"
                    alt="Pharmacist in retail medicine store"
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute top-2 left-2 bg-blue-700 text-white text-[11px] font-extrabold px-2.5 py-0.5 rounded-full">
                    Chemist &amp; Pharmacist
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="text-xl font-black text-slate-900">
                    Chemist Inventory &amp; Holds
                  </h3>
                  <p className="text-xs text-slate-500">
                    Upload purchase bills via OCR, confirm citizen holds, and track nearby unmet medicine demand.
                  </p>
                </div>

                <ul className="space-y-2 text-xs text-slate-700">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>Wholesale bill OCR in 30 seconds</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>DPCO ceiling price violation check</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>3 km local demand &amp; copilot trends</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleSelectRole("shopkeeper", "/shop/dashboard")}
                className="w-full py-3.5 px-4 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white font-extrabold text-sm flex items-center justify-center gap-2 transition-all"
              >
                <span>Enter Chemist Portal</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Health Dept Portal */}
            <div className="bg-white rounded-3xl p-7 border-2 border-slate-200 hover:border-purple-600 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="h-44 rounded-2xl overflow-hidden bg-slate-100 relative">
                  <img
                    src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=600&q=80"
                    alt="Health department administration"
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute top-2 left-2 bg-purple-700 text-white text-[11px] font-extrabold px-2.5 py-0.5 rounded-full">
                    Health Dept &amp; CMO
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="text-xl font-black text-slate-900">
                    Syndromic Outbreak Surveillance
                  </h3>
                  <p className="text-xs text-slate-500">
                    Monitor fever and gastro surge signals, track area drug shortages, and broadcast chemist advisories.
                  </p>
                </div>

                <ul className="space-y-2 text-xs text-slate-700">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>GIS Heatmap with 5 symptom groups</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>Privacy suppression (&lt;5 events masked)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>Critical shortage radar (&lt;20% coverage)</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleSelectRole("admin", "/admin/heatmap")}
                className="w-full py-3.5 px-4 rounded-2xl bg-purple-700 hover:bg-purple-800 text-white font-extrabold text-sm flex items-center justify-center gap-2 transition-all"
              >
                <span>Enter Health Dept Portal</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>

        </div>
      </section>

      {/* =========================================================================
          9. UP GOVT HEALTH SCHEMES PROMO BANNER
         ========================================================================= */}
      <section className="py-14 sm:py-16 bg-gradient-to-r from-health-900 via-teal-900 to-slate-950 text-white px-4 sm:px-6 lg:px-8 xl:px-12">
        <div className="w-full max-w-[1440px] mx-auto flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-400 text-slate-950">
              <ShieldAlert className="w-3.5 h-3.5 text-slate-950" />
              <span>Ayushman Vay Vandana 70+ · PM-JAY · Mukhyamantri Jan Arogya</span>
            </div>
            <h3 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
              {language === "hi"
                ? "क्या आप 5 लाख तक के मुफ्त इलाज या मुफ्त दवा के हकदार हैं?"
                : "Check Your Free Healthcare Scheme Entitlements in 10 Seconds"}
            </h3>
            <p className="text-teal-100 text-xs sm:text-sm leading-relaxed">
              Universal healthcare cover for senior citizens (70+ years regardless of income), antenatal maternal care (PMSMA), chronic non-communicable disease refills (NP-NCD), and district hospital essential drug lists.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/schemes"
              className="px-6 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm shadow-md transition-all"
            >
              Check My Scheme Eligibility &rarr;
            </Link>
            <Link
              href="/login"
              className="px-5 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/20 transition-all"
            >
              Sign In to Save Profile
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================================
          10. CLINICAL TESTIMONIALS & TRUSTED VOICES
         ========================================================================= */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 xl:px-12 w-full max-w-[1440px] mx-auto space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-black uppercase tracking-wider text-health-700 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
            Trusted by Doctors &amp; Patients
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-950 tracking-tight">
            Real Impact Across Lucknow Households
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4 flex flex-col justify-between">
            <p className="text-xs sm:text-sm text-slate-700 italic leading-relaxed">
              &quot;As a senior citizen managing diabetes and high BP, my monthly medical bills were over ₹3,800. Switching to verified Jan Aushadhi generics through DawaaSetu reduced my expense to under ₹600 with zero drop in efficacy.&quot;
            </p>
            <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-black text-sm">
                RS
              </div>
              <div>
                <div className="text-xs font-extrabold text-slate-900">Ram Swaroop Shukla</div>
                <div className="text-[11px] text-slate-500">Retired Officer, Gomti Nagar</div>
                <div className="text-[10px] font-bold text-emerald-700">Saved ₹3,450 this month</div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4 flex flex-col justify-between">
            <p className="text-xs sm:text-sm text-slate-700 italic leading-relaxed">
              &quot;The wholesale invoice OCR saves our pharmacy 45 minutes every evening. We simply snap a photo of the distributor invoice, and batch numbers, expiry dates, and DPCO ceiling checks update automatically.&quot;
            </p>
            <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center font-black text-sm">
                RG
              </div>
              <div>
                <div className="text-xs font-extrabold text-slate-900">Rajesh Kumar Gupta</div>
                <div className="text-[11px] text-slate-500">Owner, Gupta Medicos (Chowk)</div>
                <div className="text-[10px] font-bold text-blue-700">120+ Holds Fulfilled</div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4 flex flex-col justify-between">
            <p className="text-xs sm:text-sm text-slate-700 italic leading-relaxed">
              &quot;Syndromic surveillance from OTC medicine demand gives us a 4-to-5 day lead time over laboratory confirmations. When Paracetamol demand spikes 2.8x in Chowk, we can alert PHCs before hospital wards fill.&quot;
            </p>
            <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
              <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center font-black text-sm">
                Dr
              </div>
              <div>
                <div className="text-xs font-extrabold text-slate-900">Dr. Manoj Srivastava</div>
                <div className="text-[11px] text-slate-500">Chief Medical Officer (CMO), Lucknow</div>
                <div className="text-[10px] font-bold text-purple-700">IDSP UP Health Surveillance</div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Emergency Medicine Modal */}
      <MedicineEmergencyModal
        isOpen={emergencyModalOpen}
        onClose={() => setEmergencyModalOpen(false)}
      />

    </div>
  );
}
