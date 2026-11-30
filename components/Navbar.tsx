"use client";

import React, { useState } from "react";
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
  BarChart3,
  AlertTriangle,
  SunMoon,
  Type,
  LogIn,
  Pill,
} from "lucide-react";

export function Navbar() {
  const {
    t,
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

  // Standard Citizen & Public Navigation
  const publicNav = [
    {
      href: "/search",
      label: language === "hi" ? "दवा खोजें" : "Find Medicines",
      icon: Search,
    },
    {
      href: "/search?generic=true",
      label: language === "hi" ? "जन औषधि विकल्प" : "Jan Aushadhi",
      icon: Pill,
    },
    {
      href: "/prescription",
      label: language === "hi" ? "पर्चा स्कैन (AI)" : "Scan Rx",
      icon: FileText,
    },
    {
      href: "/schemes",
      label: language === "hi" ? "सरकारी योजनाएं" : "UP Schemes",
      icon: ShieldAlert,
    },
    {
      href: "/impact",
      label: language === "hi" ? "बचत रिपोर्ट" : "Impact",
      icon: BarChart3,
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs transition-all">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-3">

            {/* 1. BRAND LOGO */}
            <Link href="/" className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-health-600 via-health-700 to-teal-800 flex items-center justify-center text-white shadow-sm group-hover:scale-105 group-hover:shadow-md transition-all">
                <Activity className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.4]" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-xl sm:text-2xl tracking-tight text-slate-900 group-hover:text-health-700 transition-colors">
                    {language === "hi" ? "दवा सेतु" : "DawaaSetu"}
                  </span>
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-300">
                    UP
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-slate-500 hidden xl:block leading-none">
                  {language === "hi"
                    ? "उत्तर प्रदेश सरकार · AI दवा खोज एवं जन औषधि सेतु"
                    : "Govt of Uttar Pradesh · AI Medicine Discovery"}
                </p>
              </div>
            </Link>

            {/* 2. DESKTOP NAV LINKS */}
            <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
              {publicNav.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href.split("?")[0];
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs xl:text-sm font-bold transition-all ${isActive
                        ? "bg-health-50 text-health-800 font-extrabold border border-health-200"
                        : "text-slate-600 hover:text-health-700 hover:bg-slate-50"
                      }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? "text-health-700" : "text-slate-500"}`} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* 3. RIGHT ACTIONS: Emergency, Accessibility, Language & Profile/Login */}
            <div className="hidden md:flex items-center gap-2 xl:gap-3">

              {/* Emergency SOS Button */}
              <button
                type="button"
                onClick={() => setEmergencyModalOpen(true)}
                className="group relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-300 text-red-700 hover:text-red-900 text-xs font-black shadow-xs transition-all active:scale-95"
                title={language === "hi" ? "आपातकालीन दवाएं (इंसुलिन, एंटी-वेनम, रेबीज)" : "Emergency Medicines (Insulin, ASVS, Rabies)"}
                aria-label="Open emergency medicine triage modal"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
                </span>
                <AlertTriangle className="w-3.5 h-3.5 text-red-600 group-hover:scale-110 transition-transform" />
                <span>{language === "hi" ? "आपातकाल SOS" : "Emergency"}</span>
              </button>

              {/* Scheme Notification Bell */}
              <SchemeNotificationBell />

              {/* Accessibility Controls: Large Text & High Contrast */}
              <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={toggleLargeText}
                  className={`p-1.5 rounded-lg text-xs font-black transition-all ${isLargeText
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
                  className={`p-1.5 rounded-lg text-xs font-black transition-all ${isHighContrast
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

              {/* USER AUTH: Profile Dropdown when logged in, or Sign In Button when guest */}
              {isLoggedIn && currentUser ? (
                <UserProfileMenu />
              ) : (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-health-700 hover:bg-health-800 text-white font-extrabold text-xs sm:text-sm shadow-xs transition-all active:scale-95"
                  title="Sign in with your persona or role"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{language === "hi" ? "लॉगिन करें" : "Sign In"}</span>
                </Link>
              )}

            </div>

            {/* 4. MOBILE CONTROLS */}
            <div className="flex md:hidden items-center gap-1.5">
              <button
                type="button"
                onClick={() => setEmergencyModalOpen(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-100 border border-red-300 text-red-800 text-xs font-black"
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
                  className="px-2.5 py-1 rounded-lg bg-health-700 text-white text-xs font-bold"
                >
                  Login
                </Link>
              )}

              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl text-slate-800 hover:bg-slate-100 transition-colors"
                aria-label="Toggle Navigation Menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

          </div>
        </div>

        {/* 5. MOBILE NAVIGATION DRAWER */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-4 shadow-xl animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Accessibility
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleLargeText}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${isLargeText
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  aria-label="Toggle Large Text"
                >
                  Large Text (A+)
                </button>
                <button
                  type="button"
                  onClick={toggleHighContrast}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${isHighContrast
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  aria-label="Toggle High Contrast"
                >
                  High Contrast
                </button>
              </div>
            </div>

            <div className="space-y-1 pt-1">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Navigation
              </p>
              {publicNav.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href.split("?")[0];
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold ${isActive
                        ? "bg-health-50 text-health-800 font-bold"
                        : "text-slate-800 hover:bg-slate-50"
                      }`}
                  >
                    <Icon className="w-4 h-4 text-health-600" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setEmergencyModalOpen(true);
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-red-600 text-white font-extrabold text-sm shadow-sm"
              >
                <AlertTriangle className="w-4 h-4" />
                <span>{language === "hi" ? "आपातकालीन दवाएं (SOS)" : "Open Emergency Medicine Finder"}</span>
              </button>

              {!isLoggedIn && (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-health-700 text-white font-extrabold text-sm shadow-sm"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{language === "hi" ? "लॉगिन / साइन इन करें" : "Sign In / Select Role"}</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Emergency Modal */}
      <MedicineEmergencyModal isOpen={emergencyModalOpen} onClose={() => setEmergencyModalOpen(false)} />
    </>
  );
}
