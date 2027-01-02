"use client";

import React, { useState, useEffect } from "react";
import StripScanner from "./StripScanner";
import Family from "./Family";
import VoiceSearch from "./VoiceSearch";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/lib/i18n";
import {
  Search,
  UploadCloud,
  ShoppingBag,
  ShieldAlert,
  BarChart3,
  Sparkles,
  ArrowRight,
  TrendingDown,
  Clock,
  CheckCircle2,
  User,
  HeartPulse,
  Phone,
  Store,
  ChevronRight,
  AlertCircle,
  Award,
} from "lucide-react";

interface CitizenUser {
  id: string;
  name: string;
  age: number;
  category: string;
  phone: string;
  condition: string;
  scheme: string;
  savedTotal: number;
}

export default function CitizenDashboardPage() {
  const router = useRouter();
  const { currentUser, isLoggedIn } = useTranslation();

  const [user, setUser] = useState<CitizenUser>({
    id: "",
    name: "Citizen",
    age: 0,
    category: "UP Resident",
    phone: "",
    condition: "General Care",
    scheme: "PMBJP Jan Aushadhi & UP Health Schemes",
    savedTotal: 0,
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [activeHoldCount, setActiveHoldCount] = useState(0);
  const [quickPopularMedicines, setQuickPopularMedicines] = useState<
    Array<{ name: string; generic: string; save: string }>
  >([]);

  useEffect(() => {
    if (currentUser) {
      setUser({
        id: currentUser.id,
        name: currentUser.name,
        age: currentUser.age || 30,
        category: currentUser.category || "Citizen",
        phone: currentUser.phone || "",
        condition: currentUser.condition || "General Care",
        scheme: currentUser.scheme || "Jan Aushadhi & UP Health Schemes",
        savedTotal: currentUser.savedTotal ?? 0,
      });

      fetch(`/api/user/savings?userId=${encodeURIComponent(currentUser.id)}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.user) {
            setUser((prev) => ({
              ...prev,
              savedTotal: data.lifetimeSavings ?? data.user.savedTotal ?? prev.savedTotal,
            }));
          }
        })
        .catch(() => {});

      fetch(`/api/orders?userId=${encodeURIComponent(currentUser.id)}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success && Array.isArray(data.orders)) {
            const pending = data.orders.filter(
              (o: any) =>
                o.status === "HOLD_REQUESTED" ||
                o.status === "CONFIRMED" ||
                o.status === "READY"
            );
            setActiveHoldCount(pending.length);
          }
        })
        .catch(() => {});
    }

    fetch("/api/catalog/featured")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.products)) {
          setQuickPopularMedicines(
            data.products.slice(0, 5).map((p: any) => ({
              name: p.brandedName || p.name,
              generic: p.brandName,
              save: p.savings,
            }))
          );
        }
      })
      .catch((e) => console.warn("Popular medicines fetch error:", e));
  }, [currentUser]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push("/search");
    }
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-16">
      {!isLoggedIn && (
        <div className="bg-white border border-slate-200 rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
          <div className="space-y-0.5">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-950">
              Sign In to Track Your Personal Holds &amp; Savings
            </h2>
            <p className="text-xs text-slate-600">
              Create your Dawa-AI Citizen account or sign in to save schemes, active holds, and lifetime savings in your profile.
            </p>
          </div>
          <Link
            href="/login?role=citizen"
            className="shrink-0 px-5 py-2.5 rounded-full bg-black hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider text-center"
          >
            Sign In / Create Account &rarr;
          </Link>
        </div>
      )}

      {/* Unified Welcome + Quick Search Hero Band (Full-Width Clean Editorial Aesthetic) */}
      <div className="bg-[#c5ddf5] rounded-3xl p-6 sm:p-8 text-slate-950 border border-blue-200/90 shadow-2xs space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/85 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider text-slate-900">
              <User className="w-3.5 h-3.5 text-slate-900" />
              <span>Citizen Health Hub &bull; Dawa-AI UP</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight font-mono uppercase text-slate-950 leading-none">
              Welcome, {user.name}
            </h1>

            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-800 pt-1">
              <span className="bg-white/85 px-3 py-1 rounded-full">
                {user.age} Years &bull; {user.category}
              </span>
              <span className="bg-white/85 px-3 py-1 rounded-full">
                {user.condition}
              </span>
            </div>
          </div>

          {/* Lifetime Savings Card */}
          <div className="bg-white rounded-2xl px-6 py-4 border border-blue-200 shrink-0 text-left lg:text-right space-y-0.5 shadow-2xs">
            <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
              YOUR LIFETIME SAVINGS
            </div>
            <div className="text-3xl sm:text-4xl font-black text-emerald-700 font-mono">
              ₹{user.savedTotal.toLocaleString("en-IN")}
            </div>
            <p className="text-[11px] text-slate-600 font-semibold">By choosing Jan Aushadhi &amp; Generics</p>
          </div>
        </div>

        {/* Integrated Search Bar & Quick Savings Chips */}
        <div className="pt-4 border-t border-blue-300/60 space-y-3">
          <form onSubmit={handleSearch} className="dawa-query relative flex items-center">
            <Search className="w-4 sm:w-5 h-4 sm:h-5 absolute left-3.5 sm:left-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search prescribed medicine (e.g. Augmentin, Dolo)..."
              className="w-full pl-10 sm:pl-12 pr-24 sm:pr-32 py-3 sm:py-3.5 rounded-full bg-white border border-blue-200 text-slate-900 text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-black shadow-2xs"
            />
            <button
              type="submit"
              className="absolute right-1.5 sm:right-2 px-4 sm:px-6 py-2 bg-black hover:bg-slate-800 text-white font-black uppercase tracking-wider rounded-full text-[11px] sm:text-xs transition-all"
            >
              Find Stock
            </button>
          </form>

          <VoiceSearch onText={setSearchQuery} />
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">
              Quick Savings:
            </span>
            {quickPopularMedicines.map((med) => (
              <Link
                key={med.name}
                href={`/search?q=${encodeURIComponent(med.name)}`}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 hover:bg-white text-slate-900 font-bold text-xs border border-blue-200 transition-colors"
              >
                <span>{med.name}</span>
                <span className="text-[10px] bg-[#d2f4d6] text-emerald-900 px-1.5 py-0.2 rounded-full font-black">
                  -{med.save}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {currentUser?.role === "citizen" && <StripScanner />}

      {currentUser?.role === "citizen" && <Family key={currentUser.id} owner={currentUser.id} />}

      {/* 5 Core Citizen Actions Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Action 1: Search Medicines */}
        <Link
          href="/search"
          className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:border-health-400 hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
        >
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-health-100 text-health-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-slate-900">
              Discover In-Stock Medicines
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Find which nearby pharmacy currently has your prescribed medicine, check prices, and view certified Jan Aushadhi generic substitutes.
            </p>
          </div>
          <div className="text-xs font-bold text-health-700 flex items-center justify-between pt-2 border-t border-slate-100">
            <span>Search Nearby Stock</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        {/* Action 2: Prescription AI Scanner */}
        <Link
          href="/prescription"
          className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:border-emerald-400 hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
        >
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <UploadCloud className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-slate-900">
              Scan Doctor&apos;s Prescription (AI)
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Upload or snap a photo of doctor handwriting. Gemini extracts medicine names, dosages, and calculates single-store optimized basket savings.
            </p>
          </div>
          <div className="text-xs font-bold text-emerald-700 flex items-center justify-between pt-2 border-t border-slate-100">
            <span>Scan Prescription</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        {/* Action 3: My 2-Hour Holds & Orders */}
        <Link
          href="/orders"
          className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:border-teal-400 hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
        >
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center group-hover:scale-105 transition-transform relative">
              <ShoppingBag className="w-6 h-6" />
              {activeHoldCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-pulse">
                  {activeHoldCount}
                </span>
              )}
            </div>
            <h3 className="font-bold text-base text-slate-900">
              My 2-Hour Holds &amp; Cart
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Track live countdown timers for your medicine reservations, view stepper status updates, and chat directly with your dispensing chemist.
            </p>
          </div>
          <div className="text-xs font-bold text-teal-700 flex items-center justify-between pt-2 border-t border-slate-100">
            <span>
              {activeHoldCount > 0 ? `${activeHoldCount} Active Hold(s)` : "View My Orders"}
            </span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        {/* Action 4: Healthcare Schemes & Subsidies */}
        <Link
          href="/schemes"
          className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:border-health-400 hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
        >
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-slate-900">
              Government Schemes Evaluator
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Check your eligibility in 30 seconds for Ayushman Bharat (₹5 Lakh cover), UP Mukhyamantri Jan Arogya, PMSMA maternal subsidies, and free chronic medicines.
            </p>
          </div>
          <div className="text-xs font-bold text-amber-700 flex items-center justify-between pt-2 border-t border-slate-100">
            <span>Check My Subsidies</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        {/* Action 5: Community Impact */}
        <Link
          href="/impact"
          className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:border-health-400 hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
        >
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-slate-900">
              Statewide Generic Impact
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              View live community savings analytics across Uttar Pradesh, district adoption charts, and generate your personal downloadable savings achievement card.
            </p>
          </div>
          <div className="text-xs font-bold text-blue-700 flex items-center justify-between pt-2 border-t border-slate-100">
            <span>View UP Impact</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        {/* Switch Persona Card */}
        <Link
          href="/login?role=citizen"
          className="bg-slate-100/70 p-6 rounded-3xl border border-dashed border-slate-300 hover:border-slate-400 transition-all flex flex-col justify-between space-y-4"
        >
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs">
              Persona
            </div>
            <h3 className="font-bold text-sm text-slate-800">
              Switch Citizen Profile
            </h3>
            <p className="text-xs text-slate-500 leading-snug">
              Currently signed in as <strong>{user.name}</strong> ({user.category}). Test with Sunita (Maternal) or Aslam (BPL).
            </p>
          </div>
          <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
            Change Citizen Account &rarr;
          </span>
        </Link>
      </div>

      {/* Personalized Entitlement Recommendation Banner */}
      <div className="bg-emerald-50 border border-emerald-300 rounded-3xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
              Personalized Entitlement Alert
            </span>
            <h3 className="font-bold text-base text-emerald-950 mt-0.5">
              {user.scheme}
            </h3>
            <p className="text-xs text-emerald-800 mt-1">
              Based on your age ({user.age} yrs) and category ({user.category}), you qualify for 100% free secondary &amp; tertiary hospital care and monthly essential medicines.
            </p>
          </div>
        </div>

        <Link
          href="/schemes"
          className="shrink-0 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition-colors shadow-xs"
        >
          View Scheme Guidelines &rarr;
        </Link>
      </div>
    </div>
  );
}
