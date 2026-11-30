"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/lib/i18n";
import { SavingsModal } from "./SavingsModal";
import {
  User,
  Store,
  ShieldCheck,
  ChevronDown,
  LogOut,
  RefreshCw,
  ClipboardList,
  FileText,
  ShieldAlert,
  BarChart3,
  MapPin,
  TrendingDown,
  Sparkles,
  ExternalLink,
  Wallet,
} from "lucide-react";

export function UserProfileMenu() {
  const { currentUser, role, logout, language } = useTranslation();
  const [open, setOpen] = useState(false);
  const [savingsModalOpen, setSavingsModalOpen] = useState(false);
  const [lifetimeSavings, setLifetimeSavings] = useState<number>(3450);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Fetch live lifetime savings
  useEffect(() => {
    fetch("/api/user/savings")
      .then((res) => res.json())
      .then((data) => {
        if (data.lifetimeSavings) {
          setLifetimeSavings(data.lifetimeSavings);
        }
      })
      .catch((err) => console.warn("Failed to load profile savings:", err));
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!currentUser) return null;

  const handleLogout = () => {
    logout();
    setOpen(false);
    router.push("/");
  };

  const getRoleBadge = () => {
    if (role === "shopkeeper") {
      return {
        label: language === "hi" ? "केमिस्ट (फार्मासिस्ट)" : "Chemist / Pharmacist",
        bgColor: "bg-blue-100 text-blue-800 border-blue-200",
        icon: Store,
        avatarBg: "bg-blue-600 text-white",
      };
    }
    if (role === "admin") {
      return {
        label: language === "hi" ? "स्वास्थ्य अधिकारी" : "Health Officer / Admin",
        bgColor: "bg-purple-100 text-purple-800 border-purple-200",
        icon: ShieldCheck,
        avatarBg: "bg-purple-600 text-white",
      };
    }
    return {
      label: language === "hi" ? "नागरिक (मरीज)" : "Citizen / Patient",
      bgColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
      icon: User,
      avatarBg: "bg-emerald-600 text-white",
    };
  };

  const badge = getRoleBadge();
  const RoleIcon = badge.icon;
  const initial = currentUser.name ? currentUser.name.charAt(0).toUpperCase() : "U";
  const userSavings = currentUser.savedTotal ?? lifetimeSavings ?? 3450;

  return (
    <>
          <div className="relative" ref={dropdownRef}>
            {/* Profile Trigger Button */}
            <button
              type="button"
              onClick={() => setOpen(!open)}
              className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200/90 shadow-2xs hover:border-health-400 transition-all text-left group"
              aria-label="User Profile and Menu"
            >
        <div
          className={`w-8 h-8 rounded-xl ${badge.avatarBg} flex items-center justify-center font-black text-sm shrink-0 shadow-2xs`}
        >
          {initial}
        </div>
        <div className="hidden sm:flex flex-col text-left">
          <span className="text-xs font-bold text-slate-900 group-hover:text-health-700 transition-colors line-clamp-1 max-w-[130px]">
            {currentUser.name}
          </span>
          <span className="text-[10px] font-semibold text-slate-500 line-clamp-1">
            {role === "shopkeeper" ? "Chemist" : role === "admin" ? "Health Dept" : "Citizen"}
          </span>
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 transition-transform ${open ? "rotate-180" : ""
            }`}
        />
      </button>

                {/* Profile Dropdown Menu */}
                {open && (
                  <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-3xl shadow-xl border border-slate-200 p-2.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">

                    {/* 1. Header Identity Card */}
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-2xl ${badge.avatarBg} flex items-center justify-center font-black text-base shadow-xs shrink-0`}
                        >
                          {initial}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-black text-slate-900 truncate">
                            {currentUser.name}
                          </h4>
                          <p className="text-[11px] text-slate-500 truncate">
                            {currentUser.phone || currentUser.license || currentUser.designation || "Lucknow, UP"}
                          </p>
                        </div>
                      </div>

                        <div className="flex items-center justify-between pt-1 text-[11px]">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold border text-[10px] ${badge.bgColor}`}
                          >
                            <RoleIcon className="w-3 h-3" />
                            <span>{badge.label}</span>
                          </span>
                          <span className="text-emerald-700 font-semibold flex items-center gap-1 text-[10px]">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Active Session
                          </span>
                        </div>
                      </div>

                      {/* 2. CITIZEN LIFETIME SAVINGS CARD (Featured in profile only) */}
                      {role === "citizen" && (
                      <div className="mt-2 p-3 rounded-2xl bg-gradient-to-br from-emerald-50 via-teal-50 to-emerald-100/70 border border-emerald-300 flex items-center justify-between shadow-2xs">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black text-sm shadow-xs shrink-0">
                            <TrendingDown className="w-4 h-4 stroke-[2.5]" />
                          </div>
                          <div>
                            <div className="text-[10px] font-extrabold text-emerald-800 uppercase tracking-wider">
                              {language === "hi" ? "कुल दवा बचत" : "Lifetime Savings"}
                            </div>
                            <div className="text-base font-black text-emerald-950">
                              ₹{userSavings.toLocaleString("en-IN")}
                            </div>
                          </div>
                        </div>

                <button
                              type="button"
                              onClick={() => {
                                setSavingsModalOpen(true);
                                setOpen(false);
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-emerald-50 text-emerald-900 font-black text-xs border border-emerald-300 shadow-2xs transition-all active:scale-95"
                            >
                  {language === "hi" ? "विवरण देखें" : "View Breakdown"}
                      </button>
                    </div>
            )}

            {/* 3. Role-specific Navigation Links */}
                <div className="py-2 px-1 space-y-0.5">
                  {role === "citizen" && (
                    <>
                      <Link
                        href="/orders"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-health-50 hover:text-health-800 transition-colors"
                      >
                        <ClipboardList className="w-4 h-4 text-health-600" />
                        <span>My Active Orders &amp; 2h Holds</span>
                      </Link>
                      <Link
                        href="/prescription"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-health-50 hover:text-health-800 transition-colors"
                      >
                        <FileText className="w-4 h-4 text-health-600" />
                        <span>Upload &amp; Scan Prescription</span>
                      </Link>
                      <Link
                        href="/schemes"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-health-50 hover:text-health-800 transition-colors"
                      >
                        <ShieldAlert className="w-4 h-4 text-health-600" />
                        <span>UP Govt Scheme Eligibility</span>
                      </Link>
                      <Link
                        href="/impact"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-health-50 hover:text-health-800 transition-colors"
                      >
                        <BarChart3 className="w-4 h-4 text-health-600" />
                        <span>Statewide Community Impact</span>
                      </Link>
                    </>
                  )}

                    {role === "shopkeeper" && (
                      <>
                        <Link
                          href="/shop/dashboard"
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-blue-50 hover:text-blue-800 transition-colors"
                        >
                          <Store className="w-4 h-4 text-blue-600" />
                          <span>Chemist Stock Dashboard</span>
                        </Link>
                        <Link
                          href="/shop/orders"
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-blue-50 hover:text-blue-800 transition-colors"
                        >
                          <ClipboardList className="w-4 h-4 text-blue-600" />
                          <span>Citizen Hold Requests</span>
                        </Link>
                        <Link
                          href="/shop/upload-bill"
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-blue-50 hover:text-blue-800 transition-colors"
                        >
                          <FileText className="w-4 h-4 text-blue-600" />
                          <span>Upload Stock Invoice (OCR)</span>
                        </Link>
                        <Link
                          href="/search"
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-blue-50 hover:text-blue-800 transition-colors"
                        >
                          <BarChart3 className="w-4 h-4 text-blue-600" />
                          <span>UP Medicine Price Index</span>
                        </Link>
                      </>
                    )}

                    {role === "admin" && (
                      <>
                        <Link
                          href="/admin/heatmap"
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-purple-50 hover:text-purple-800 transition-colors"
                        >
                          <MapPin className="w-4 h-4 text-purple-600" />
                          <span>Syndromic Outbreak Heatmap</span>
                        </Link>
                        <Link
                          href="/impact"
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-purple-50 hover:text-purple-800 transition-colors"
                        >
                          <BarChart3 className="w-4 h-4 text-purple-600" />
                          <span>Statewide Savings Report</span>
                        </Link>
                        <Link
                          href="/schemes"
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-purple-50 hover:text-purple-800 transition-colors"
                        >
                          <ShieldAlert className="w-4 h-4 text-purple-600" />
                          <span>Government Schemes Audit</span>
                        </Link>
                        <Link
                          href="/admin/reset"
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-purple-50 hover:text-purple-800 transition-colors"
                        >
                          <Sparkles className="w-4 h-4 text-purple-600" />
                          <span>Reset Demo State</span>
                        </Link>
                      </>
                    )}
                  </div>

                  {/* 4. Footer Actions: Switch Role & Logout */}
                  <div className="border-t border-slate-100 pt-2 px-1 space-y-1">
                    <Link
                      href="/login"
                      onClick={() => setOpen(false)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                        <span>Switch Role / Account</span>
                      </div>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors text-left"
                    >
                      <LogOut className="w-3.5 h-3.5 text-red-500" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
        )}
          </div>

          {/* Savings Breakdown Modal (Accessible from Profile) */}
          <SavingsModal
            isOpen={savingsModalOpen}
            onClose={() => setSavingsModalOpen(false)}
          />
        </>
      );
}
