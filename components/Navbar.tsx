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
  LogIn,
  ChevronDown,
  ArrowRight,
  Sparkles,
  Pill,
} from "lucide-react";

export function Navbar() {
  const {
    language,
    isLoggedIn,
    currentUser,
  } = useTranslation();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);
  const [specialOffersOpen, setSpecialOffersOpen] = useState(false);
  const offersRef = useRef<HTMLDivElement>(null);

  const menuToggle = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLDivElement>(null);
  const offersToggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSpecialOffersOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen && !specialOffersOpen) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (mobileMenuOpen) menuToggle.current?.focus();
      else offersToggle.current?.focus();
      setMobileMenuOpen(false);
      setSpecialOffersOpen(false);
    }
    function outside(event: Event) {
      const node = event.target;
      if (!(node instanceof Node)) return;
      if (!drawer.current?.contains(node) && !menuToggle.current?.contains(node)) {
        setMobileMenuOpen(false);
      }
      if (!offersRef.current?.contains(node)) setSpecialOffersOpen(false);
    }
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [mobileMenuOpen, specialOffersOpen]);

  const [featuredOffers, setFeaturedOffers] = useState<
    Array<{
      name: string;
      brand: string;
      mrp: number;
      price: number;
      bottleColor: string;
      labelColor: string;
      query: string;
    }>
  >([]);

  useEffect(() => {
    fetch("/api/catalog/featured")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.products)) {
          setFeaturedOffers(
            data.products.slice(0, 4).map((p: any) => ({
              name: p.name,
              brand: p.brandEquivalent || p.brandName,
              mrp: p.mrp,
              price: p.price,
              bottleColor: p.bottleColor || "bg-emerald-900/10 border-emerald-900/20",
              labelColor: p.labelColor || "bg-emerald-50 text-emerald-900",
              query: p.query,
            }))
          );
        }
      })
      .catch((err) => console.warn("Failed to load navbar offers:", err));
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200 transition-all">
        <div className="w-full px-3 sm:px-6 lg:px-8">
          <div className="dawa-nav flex items-center justify-between h-14 sm:h-16 gap-2 sm:gap-4">

            {/* 1. LEFT: BRAND LOGO + SINGLE-LINE NAVIGATION */}
            <div className="flex items-center gap-4 lg:gap-6 xl:gap-8 shrink-0 lg:min-w-0">
              <Link href="/" className="flex items-center gap-1.5 sm:gap-2 group shrink-0">
                <span className="font-black text-lg sm:text-2xl tracking-wider text-slate-950 group-hover:text-health-700 transition-colors font-mono whitespace-nowrap">
                  Dawa-AI
                </span>
                <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider bg-slate-950 text-white shrink-0">
                  UP
                </span>
              </Link>

              <nav className="hidden xl:flex items-center gap-5 xl:gap-7 text-[11px] font-extrabold tracking-wider uppercase text-slate-700">
                <Link
                  href="/"
                  aria-current={pathname === "/" ? "page" : undefined}
                  className={`whitespace-nowrap hover:text-slate-950 transition-colors py-1 ${pathname === "/" ? "text-slate-950 border-b-2 border-slate-950" : ""
                    }`}
                >
                  {language === "hi" ? "होम" : "HOME"}
                </Link>
                <Link
                  href="/search"
                  aria-current={pathname === "/search" ? "page" : undefined}
                  className={`whitespace-nowrap hover:text-slate-950 transition-colors py-1 ${pathname === "/search" ? "text-slate-950 border-b-2 border-slate-950" : ""
                    }`}
                >
                  {language === "hi" ? "दवा खोज" : "MEDICINES"}
                </Link>

                {/* Special Offers Mega Menu Dropdown */}
                <div className="relative" ref={offersRef}>
                  <button
                    type="button"
                    ref={offersToggle}
                  aria-expanded={specialOffersOpen}
                  onClick={() => setSpecialOffersOpen(!specialOffersOpen)}
                    className={`whitespace-nowrap inline-flex items-center gap-1 uppercase hover:text-slate-950 transition-colors font-extrabold py-1 ${specialOffersOpen ? "text-slate-950" : ""
                      }`}
                  >
                    <span>{language === "hi" ? "ऑफर्स" : "OFFERS"}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${specialOffersOpen ? "rotate-180" : ""
                        }`}
                    />
                  </button>

                  {/* MEGA MENU MODAL */}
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

                        <div className="col-span-8 grid grid-cols-3 gap-3">
                          {featuredOffers.slice(0, 3).map((item) => (
                            <div
                              key={item.name}
                              className="bg-slate-50 rounded-2xl p-3 border border-slate-200 flex flex-col justify-between text-center space-y-2 group hover:border-slate-400 transition-all"
                            >
                              <div className="h-20 w-16 mx-auto relative flex flex-col items-center justify-center">
                                <div className="w-8 h-3 bg-white rounded-t-sm border border-slate-300 shadow-2xs z-10" />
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
                  aria-current={pathname === "/prescription" ? "page" : undefined}
                  className={`whitespace-nowrap hover:text-slate-950 transition-colors py-1 ${pathname === "/prescription" ? "text-slate-950 border-b-2 border-slate-950" : ""
                    }`}
                >
                  {language === "hi" ? "पर्चा स्कैन" : "SCAN RX"}
                </Link>
                <Link
                  href="/schemes"
                  aria-current={pathname === "/schemes" ? "page" : undefined}
                  className={`whitespace-nowrap hover:text-slate-950 transition-colors py-1 ${pathname === "/schemes" ? "text-slate-950 border-b-2 border-slate-950" : ""
                    }`}
                >
                  {language === "hi" ? "योजनाएं" : "SCHEMES"}
                </Link>
                <Link
                  href="/impact"
                  aria-current={pathname === "/impact" ? "page" : undefined}
                  className={`whitespace-nowrap hover:text-slate-950 transition-colors py-1 ${pathname === "/impact" ? "text-slate-950 border-b-2 border-slate-950" : ""
                    }`}
                >
                  {language === "hi" ? "प्रभाव" : "IMPACT"}
                </Link>
              </nav>
            </div>

            {/* 2. RIGHT NAVIGATION: Emergency SOS, Alerts, A11y, Language, Profile/Sign In */}
            <div className="hidden xl:flex items-center gap-2.5 xl:gap-3 text-xs font-black tracking-wider uppercase text-slate-800 shrink-0">

              {/* Emergency SOS Button */}
              <button
                type="button"
                onClick={() => setEmergencyModalOpen(true)}
                className="whitespace-nowrap group relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 hover:bg-red-100 border border-red-300 text-red-700 hover:text-red-900 text-[11px] font-black tracking-wider uppercase transition-all active:scale-95"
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

              {/* Language Switcher */}
              <LanguageToggle />

              {/* USER AUTH: Profile Dropdown when logged in, or Sign In Button when guest */}
              {isLoggedIn && currentUser ? (
                <UserProfileMenu />
              ) : (
                <Link
                  href="/login"
                  className="whitespace-nowrap inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-black hover:bg-slate-800 text-white font-black text-xs tracking-wider uppercase shadow-xs transition-all active:scale-95"
                  title="Sign in with your persona or role"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>ACCOUNT</span>
                </Link>
              )}

            </div>

            {/* 3. MOBILE / TABLET CONTROLS */}
            <div className="flex xl:hidden items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEmergencyModalOpen(true)}
                className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-full bg-red-100 border border-red-300 text-red-800 text-[10px] font-black uppercase"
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
                  className="px-2.5 sm:px-3 py-1.5 rounded-full bg-black text-white text-[10px] sm:text-[11px] font-black uppercase tracking-wider whitespace-nowrap"
                >
                  ACCOUNT
                </Link>
              )}

              <button
                type="button"
                ref={menuToggle}
              aria-expanded={mobileMenuOpen}
              aria-controls={mobileMenuOpen ? "mobile-navigation" : undefined}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-slate-900 hover:bg-slate-100 transition-colors"
                aria-label={language === "hi" ? (mobileMenuOpen ? "मेन्यू बंद करें" : "मेन्यू खोलें") : (mobileMenuOpen ? "Close menu" : "Open menu")}
              >
                {mobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
              </button>
            </div>

          </div>
        </div>

        {/* 5. MOBILE / TABLET NAVIGATION DRAWER */}
        {mobileMenuOpen && (
          <div id="mobile-navigation" ref={drawer} className="max-h-[70dvh] overflow-y-auto overscroll-contain xl:hidden border-t border-slate-200 bg-white px-5 pt-4 pb-6 space-y-4 shadow-xl animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="space-y-1">
              <Link
                href="/"
                aria-current={pathname === "/" ? "page" : undefined}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-3 py-3 text-sm font-bold text-slate-900 aria-[current=page]:bg-teal-50 aria-[current=page]:text-teal-900"
              >
                HOME
              </Link>
              <Link
                href="/search"
                aria-current={pathname === "/search" ? "page" : undefined}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-3 py-3 text-sm font-bold text-slate-900 aria-[current=page]:bg-teal-50 aria-[current=page]:text-teal-900"
              >
                FIND MEDICINES
              </Link>
              <Link
                href="/prescription"
                aria-current={pathname === "/prescription" ? "page" : undefined}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-3 py-3 text-sm font-bold text-slate-900 aria-[current=page]:bg-teal-50 aria-[current=page]:text-teal-900"
              >
                SCAN RX
              </Link>
              <Link
                href="/schemes"
                aria-current={pathname === "/schemes" ? "page" : undefined}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-3 py-3 text-sm font-bold text-slate-900 aria-[current=page]:bg-teal-50 aria-[current=page]:text-teal-900"
              >
                UP SCHEMES
              </Link>
              <Link
                href="/impact"
                aria-current={pathname === "/impact" ? "page" : undefined}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-3 py-3 text-sm font-bold text-slate-900 aria-[current=page]:bg-teal-50 aria-[current=page]:text-teal-900"
              >
                COMMUNITY IMPACT
              </Link>
              <Link
                href="/orders"
                aria-current={pathname === "/orders" ? "page" : undefined}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-3 py-3 text-sm font-bold text-slate-900 aria-[current=page]:bg-teal-50 aria-[current=page]:text-teal-900"
              >
                MY 2-HOUR HOLDS &amp; CART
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
