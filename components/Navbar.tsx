"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "@/lib/i18n";
import { LanguageToggle } from "./LanguageToggle";
import { SchemeNotificationBell } from "./SchemeNotificationBell";
import { MedicineEmergencyModal } from "./MedicineEmergencyModal";
import { UserProfileMenu } from "./UserProfileMenu";
import {
  Activity,
  Search,
  FileText,
  ShieldAlert,
  Menu,
  X,
  AlertTriangle,
  SunMoon,
  Type,
  LogIn,
  ChevronDown,
  ArrowRight,
  Sparkles,
  Pill,
  ShoppingBag,
} from "lucide-react";

export function Navbar() {
  const {
    language,
    isLoggedIn,
    currentUser,
    isLargeText,
    toggleLargeText,
    isHighContrast,
    toggleHighContrast,
  } = useTranslation();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);
  const [specialOffersOpen, setSpecialOffersOpen] = useState(false);
  const offersRef = useRef<HTMLDivElement>(null);

  // Close offers dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (offersRef.current && !offersRef.current.contains(event.target as Node)) {
        setSpecialOffersOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const featuredOffers = [
    {
      name: "Telmisartan 40mg",
      brand: "Telma 40 Generic",
      mrp: 145,
      price: 18,
      bottleColor: "bg-amber-900/10 border-amber-900/20",
      labelColor: "bg-amber-50 text-amber-900",
      query: "Telmisartan",
    },
    {
      name: "Pantoprazole 40mg",
      brand: "Pan 40 Generic",
      mrp: 120,
      price: 22,
      bottleColor: "bg-teal-900/10 border-teal-900/20",
      labelColor: "bg-teal-50 text-teal-900",
      query: "Pantoprazole",
    },
    {
      name: "Metformin 500mg SR",
      brand: "Glycomet Generic",
      mrp: 65,
      price: 14,
      bottleColor: "bg-blue-900/10 border-blue-900/20",
      labelColor: "bg-blue-50 text-blue-900",
      query: "Metformin",
    },
    {
      name: "Paracetamol 650mg",
      brand: "Dolo 650 Generic",
      mrp: 34,
      price: 11,
      bottleColor: "bg-emerald-900/10 border-emerald-900/20",
      labelColor: "bg-emerald-50 text-emerald-900",
      query: "Paracetamol",
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200/90 shadow-2xs transition-all">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-3">
            
            {/* 1. LEFT NAVIGATION LINKS (Minimalist Editorial Typography) */}
            <nav className="hidden lg:flex items-center gap-6 xl:gap-8 text-xs font-black tracking-widest uppercase text-slate-800">
              <Link
                href="/"
                className={`hover:text-health-700 transition-colors ${
                  pathname === "/" ? "text-health-700 underline underline-offset-8" : ""
                }`}
              >
                {language === "hi" ? "होम" : "HOME"}
              </Link>
              <Link
                href="/search"
                className={`hover:text-health-700 transition-colors ${
                  pathname === "/search" ? "text-health-700 underline underline-offset-8" : ""
                }`}
              >
                {language === "hi" ? "दवा खोज" : "FIND MEDICINES"}
              </Link>

              {/* Special Offers Mega Menu Dropdown */}
              <div className="relative" ref={offersRef}>
                <button
                  type="button"
                  onClick={() => setSpecialOffersOpen(!specialOffersOpen)}
                  className={`inline-flex items-center gap-1.5 uppercase hover:text-health-700 transition-colors font-black ${
                    specialOffersOpen ? "text-health-700" : ""
                  }`}
                >
                  <span>{language === "hi" ? "जन औषधि ऑफर्स" : "SPECIAL OFFERS"}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      specialOffersOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* MEGA MENU MODAL (Exactly styled from Image 3 reference!) */}
                {specialOffersOpen && (
                  <div className="absolute top-full left-0 mt-3 w-[720px] bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                      <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">
                        SPECIAL OFFERS &bull; UP JAN AUSHADHI SUBSIDY
                      </h4>
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                        Up to 88% Cheaper Than Market MRP
                      </span>
                    </div>

                    <div className="grid grid-cols-12 gap-6 pt-5">
                      {/* Left categories list */}
                      <div className="col-span-4 space-y-3 text-xs font-black text-slate-900 uppercase tracking-wider">
                        <Link
                          href="/search?q=Paracetamol"
                          onClick={() => setSpecialOffersOpen(false)}
                          className="block hover:text-health-700 transition-colors py-1"
                        >
                          FEVER &amp; INFECTION SALE +
                        </Link>
                        <Link
                          href="/search?q=Telmisartan"
                          onClick={() => setSpecialOffersOpen(false)}
                          className="block hover:text-health-700 transition-colors py-1"
                        >
                          BLOOD PRESSURE OFFERS +
                        </Link>
                        <Link
                          href="/search?q=Metformin"
                          onClick={() => setSpecialOffersOpen(false)}
                          className="block hover:text-health-700 transition-colors py-1"
                        >
                          DIABETES DEALS +
                        </Link>
                        <Link
                          href="/schemes"
                          onClick={() => setSpecialOffersOpen(false)}
                          className="block hover:text-health-700 transition-colors py-1 text-emerald-800"
                        >
                          GOVT FREE SCHEMES +
                        </Link>
                      </div>

                      {/* Right: Featured Products Mini Carousel */}
                      <div className="col-span-8 grid grid-cols-3 gap-3">
                        {featuredOffers.slice(0, 3).map((item) => (
                          <div
                            key={item.name}
                            className="bg-slate-50 rounded-2xl p-3 border border-slate-200 flex flex-col justify-between text-center space-y-2 group hover:border-slate-400 transition-all"
                          >
                            {/* Realistic Medicine Bottle Mockup */}
                            <div className="h-20 w-16 mx-auto relative flex flex-col items-center justify-center">
                              {/* White screw cap with ribs */}
                              <div className="w-8 h-3 bg-white rounded-t-sm border border-slate-300 shadow-2xs z-10" />
                              {/* Amber glass bottle body */}
                              <div className="w-12 h-14 bg-amber-900/80 rounded-md border border-amber-950 shadow-md relative overflow-hidden flex items-center justify-center -mt-0.5">
                                <div className="absolute inset-x-1 top-2 bottom-2 bg-white rounded-xs p-0.5 flex flex-col justify-center items-center text-[7px] font-black text-slate-900 leading-none">
                                  <span>{item.name.split(" ")[0]}</span>
                                  <span className="text-[5px] text-slate-500 mt-0.5">Jan Aushadhi</span>
                                </div>
                              </div>
                            </div>

                            <div>
                              <div className="text-[11px] font-black text-slate-900 truncate">
                                {item.name}
                              </div>
                              <div className="text-xs font-black text-emerald-700">
                                ₹{item.price}.00{" "}
                                <span className="line-through text-slate-400 text-[10px] font-normal">
                                  ₹{item.mrp}
                                </span>
                              </div>
                            </div>

                            <Link
                              href={`/search?q=${item.query}`}
                              onClick={() => setSpecialOffersOpen(false)}
                              className="w-full py-1.5 rounded-lg bg-black hover:bg-slate-800 text-white font-black text-[10px] uppercase tracking-wider transition-all"
                            >
                              SHOP NOW
                            </Link>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                      <span>Verified Active Pharmaceutical Ingredients (API)</span>
                      <span>If You Need Help Please Call 108 or +91 522 2257540</span>
                    </div>
                  </div>
                )}
              </div>

              <Link
                href="/prescription"
                className={`hover:text-health-700 transition-colors ${
                  pathname === "/prescription" ? "text-health-700 underline underline-offset-8" : ""
                }`}
              >
                {language === "hi" ? "पर्चा स्कैन" : "SCAN RX"}
              </Link>
              <Link
                href="/schemes"
                className={`hover:text-health-700 transition-colors ${
                  pathname === "/schemes" ? "text-health-700 underline underline-offset-8" : ""
                }`}
              >
                {language === "hi" ? "योजनाएं" : "SCHEMES"}
              </Link>
            </nav>

            {/* 2. CENTER BRAND NAME (Exact PILLS typography aesthetic) */}
            <Link href="/" className="flex items-center gap-2 group shrink-0">
              <span className="font-black text-2xl sm:text-3xl tracking-widest uppercase text-slate-950 group-hover:text-health-800 transition-colors font-mono">
                DAWAASETU
              </span>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider bg-slate-900 text-white">
                UP
              </span>
            </Link>

            {/* 3. RIGHT NAVIGATION: Search, Emergency SOS, Language, Profile/Sign In */}
            <div className="hidden md:flex items-center gap-3 xl:gap-4 text-xs font-black tracking-widest uppercase text-slate-800">
              
              <Link
                href="/search"
                className="hover:text-health-700 transition-colors inline-flex items-center gap-1"
                title="Search Medicines"
              >
                <Search className="w-3.5 h-3.5" />
                <span>SEARCH</span>
              </Link>

              {/* Emergency SOS Button */}
              <button
                type="button"
                onClick={() => setEmergencyModalOpen(true)}
                className="group relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 hover:bg-red-100 border border-red-300 text-red-700 hover:text-red-900 text-[11px] font-black tracking-wider uppercase transition-all active:scale-95"
                title="24x7 Emergency Medicines (Insulin, ASVS, Rabies)"
                aria-label="Open emergency medicine triage modal"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
                </span>
                <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                <span>EMERGENCY</span>
              </button>

              <SchemeNotificationBell />

              {/* Accessibility Controls: Large Text & High Contrast */}
              <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={toggleLargeText}
                  className={`p-1.5 rounded-lg text-xs font-black transition-all ${
                    isLargeText
                      ? "bg-slate-900 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-200"
                  }`}
                  title={isLargeText ? "Normal text size" : "Large text size (A+)"}
                  aria-label="Toggle large text mode"
                >
                  <Type className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={toggleHighContrast}
                  className={`p-1.5 rounded-lg text-xs font-black transition-all ${
                    isHighContrast
                      ? "bg-slate-900 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-200"
                  }`}
                  title={isHighContrast ? "Normal contrast" : "High contrast mode"}
                  aria-label="Toggle high contrast mode"
                >
                  <SunMoon className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Language Switcher */}
              <LanguageToggle />

              {/* Active Holds / Cart (Exact match to CART (04) in Image 1) */}
              <Link
                href="/orders"
                className="hover:text-health-700 transition-colors inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-200 font-mono text-[11px]"
                title="Active 2-Hour Stock Holds"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-health-700" />
                <span>HOLD (02)</span>
              </Link>

              {/* USER AUTH: Profile Dropdown when logged in, or Sign In Button when guest */}
              {isLoggedIn && currentUser ? (
                <UserProfileMenu />
              ) : (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-black hover:bg-slate-800 text-white font-black text-xs tracking-wider uppercase shadow-xs transition-all active:scale-95"
                  title="Sign in with your persona or role"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>ACCOUNT</span>
                </Link>
              )}

            </div>

            {/* 4. MOBILE CONTROLS */}
            <div className="flex md:hidden items-center gap-2">
              <button
                type="button"
                onClick={() => setEmergencyModalOpen(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-100 border border-red-300 text-red-800 text-[10px] font-black uppercase"
                aria-label="Emergency Medicines"
              >
                <AlertTriangle className="w-3 h-3 text-red-600" />
                <span>SOS</span>
              </button>

              <LanguageToggle />

              {isLoggedIn && currentUser ? (
                <UserProfileMenu />
              ) : (
                <Link
                  href="/login"
                  className="px-3 py-1 rounded-full bg-black text-white text-[11px] font-black uppercase tracking-wider"
                >
                  ACCOUNT
                </Link>
              )}

              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl text-slate-900 hover:bg-slate-100 transition-colors"
                aria-label="Toggle Navigation Menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

          </div>
        </div>

        {/* 5. MOBILE NAVIGATION DRAWER */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-5 pt-4 pb-6 space-y-4 shadow-xl animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="space-y-1">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-sm font-black uppercase tracking-wider text-slate-900"
              >
                HOME
              </Link>
              <Link
                href="/search"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-sm font-black uppercase tracking-wider text-slate-900"
              >
                FIND MEDICINES
              </Link>
              <Link
                href="/prescription"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-sm font-black uppercase tracking-wider text-slate-900"
              >
                SCAN RX
              </Link>
              <Link
                href="/schemes"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-sm font-black uppercase tracking-wider text-slate-900"
              >
                UP SCHEMES
              </Link>
              <Link
                href="/impact"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-sm font-black uppercase tracking-wider text-slate-900"
              >
                COMMUNITY IMPACT
              </Link>
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setEmergencyModalOpen(true);
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-red-600 text-white font-black text-xs uppercase tracking-wider shadow-sm"
              >
                <AlertTriangle className="w-4 h-4" />
                <span>24X7 EMERGENCY SOS</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Emergency Modal */}
      <MedicineEmergencyModal
        isOpen={emergencyModalOpen}
        onClose={() => setEmergencyModalOpen(false)}
      />
    </>
  );
}
