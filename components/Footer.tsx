"use client";

import React from "react";
import Link from "next/link";
import { useTranslation } from "@/lib/i18n";
import { Activity, PhoneCall, ShieldCheck, Heart, AlertTriangle, ArrowUpRight, MapPin } from "lucide-react";

export function Footer() {
  const { dict, language } = useTranslation();
  const hi = language === "hi";

  return (
    <footer className="mt-12 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 pb-10">
      
      {/* 1. Large Architectural Lime Card (Exact Match to PILLS Reference) */}
      <div className="rounded-3xl p-8 sm:p-12 bg-[#f4f7d9] border border-lime-200 flex flex-col justify-between shadow-2xs space-y-8">
        
        {/* Top Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-lime-300/60 pb-6">
          <div className="flex items-center gap-3">
            <span className="text-2xl sm:text-3xl font-black tracking-widest uppercase font-mono text-slate-950">
              DAWA-AI
            </span>
            <span className="text-[10px] font-black uppercase tracking-wider bg-black text-white px-2 py-0.5 rounded-full">
              UP JAN AUSHADHI
            </span>
          </div>

          <div className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <span>QUALITY MEDICATIONS DELIVERED TO YOUR DOORSTEP</span>
          </div>
        </div>

        {/* Giant Monospace Architectural Wordmark */}
        <div className="text-6xl sm:text-8xl lg:text-9xl font-black text-slate-950/15 tracking-tighter uppercase font-mono select-none overflow-hidden leading-none py-2">
          DAWA-AI
        </div>

        {/* 3 Column Navigation Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-4 border-t border-lime-300/60 text-xs">
          
          {/* Col 1: Citizen Services */}
          <div className="space-y-2.5">
            <h4 className="font-black text-slate-950 uppercase tracking-widest text-[11px]">
              {hi ? "नागरिक सेवाएं" : "CITIZEN SERVICES"}
            </h4>
            <ul className="space-y-1.5 font-bold text-slate-700">
              <li>
                <Link href="/" className="hover:text-black hover:underline transition-colors">
                  {hi ? "होम" : "HOME"}
                </Link>
              </li>
              <li>
                <Link href="/search" className="hover:text-black hover:underline transition-colors">
                  {hi ? "दवा खोज" : "FIND MEDICINES"}
                </Link>
              </li>
              <li>
                <Link href="/prescription" className="hover:text-black hover:underline transition-colors">
                  {hi ? "पर्चा स्कैन (RX)" : "SCAN RX"}
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-black hover:underline transition-colors">
                  {hi ? "मेरे ऑर्डर एवं रिजर्वेशन" : "2-HOUR HOLDS"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 2: Government Schemes */}
          <div className="space-y-2.5">
            <h4 className="font-black text-slate-950 uppercase tracking-widest text-[11px]">
              {hi ? "सरकारी योजनाएं" : "GOVT SCHEMES"}
            </h4>
            <ul className="space-y-1.5 font-bold text-slate-700">
              <li>
                <Link href="/schemes" className="hover:text-black hover:underline transition-colors">
                  {hi ? "पात्रता कैलकुलेटर" : "SCHEME ELIGIBILITY"}
                </Link>
              </li>
              <li>
                <Link href="/schemes?cat=senior" className="hover:text-black hover:underline transition-colors">
                  {hi ? "वय वंदना (70+)" : "PM-JAY VAY VANDANA"}
                </Link>
              </li>
              <li>
                <Link href="/schemes?cat=jan_aushadhi" className="hover:text-black hover:underline transition-colors">
                  {hi ? "जन औषधि 85% छूट" : "JAN AUSHADHI 85% OFF"}
                </Link>
              </li>
              <li>
                <Link href="/impact" className="hover:text-black hover:underline transition-colors">
                  {hi ? "जन स्वास्थ्य प्रभाव" : "COMMUNITY SAVINGS"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Pharmacy & Admin */}
          <div className="space-y-2.5">
            <h4 className="font-black text-slate-950 uppercase tracking-widest text-[11px]">
              {hi ? "फार्मेसी एवं प्रशासन" : "PHARMACY & HEALTH"}
            </h4>
            <ul className="space-y-1.5 font-bold text-slate-700">
              <li>
                <Link href="/login?role=shopkeeper" className="hover:text-black hover:underline transition-colors">
                  {hi ? "केमिस्ट पोर्टल" : "CHEMIST DASHBOARD"}
                </Link>
              </li>
              <li>
                <Link href="/shop/upload-bill" className="hover:text-black hover:underline transition-colors">
                  {hi ? "बिल / स्टॉक अपलोड" : "PURCHASE INVOICE OCR"}
                </Link>
              </li>
              <li>
                <Link href="/login?role=admin" className="hover:text-black hover:underline transition-colors">
                  {hi ? "स्वास्थ्य निगरानी हीटमैप" : "SURVEILLANCE HEATMAP"}
                </Link>
              </li>
              <li>
                <Link href="/admin/heatmap" className="hover:text-black hover:underline transition-colors">
                  {hi ? "अभाव एवं संकट रिपोर्ट" : "SHORTAGE ANALYTICS"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: 24x7 Emergency Radar */}
          <div className="space-y-2.5">
            <h4 className="font-black text-slate-950 uppercase tracking-widest text-[11px]">
              {hi ? "आपातकालीन सेवा" : "24X7 EMERGENCY"}
            </h4>
            <div className="p-3 bg-white/70 rounded-2xl border border-lime-300 text-xs space-y-1">
              <span className="block font-black text-red-600">UP Ambulance: 108</span>
              <span className="block text-[11px] text-slate-600 font-semibold">Women Helpline: 1090</span>
              <span className="block text-[11px] text-slate-600 font-semibold">Health Dept: +91 522 2257540</span>
            </div>
          </div>

        </div>

        {/* Bottom Disclaimer & Copyright */}
        <div className="pt-6 border-t border-lime-300/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-600 font-medium">
          <p>
            &copy; 2026 Dawa-AI &bull; Department of Health &amp; Family Welfare, Uttar Pradesh. Sourced from certified CDSCO &amp; PMBJP stores.
          </p>
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900">Lucknow Pilot Deployment</span>
            <span>&bull;</span>
            <span className="text-emerald-800 font-bold">100% Bioequivalent Generic Match</span>
          </div>
        </div>

      </div>

    </footer>
  );
}
