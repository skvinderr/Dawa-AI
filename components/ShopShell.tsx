"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  Receipt,
  ExternalLink,
  Store,
  Sparkles,
} from "lucide-react";

interface StoreOption {
  id: string;
  name: string;
  type: string;
  area: string;
}

interface ShopShellProps {
  children: React.ReactNode;
  stores?: StoreOption[];
  selectedStoreId?: string;
  onSelectStore?: (storeId: string) => void;
  pendingOrdersCount?: number;
}

export function ShopShell({
  children,
  stores = [],
  selectedStoreId = "",
  onSelectStore,
  pendingOrdersCount = 0,
}: ShopShellProps) {
  const pathname = usePathname();
  const activeStore = stores.find((s) => s.id === selectedStoreId);

  const navItems = [
    {
      href: "/shop/dashboard",
      label: "Overview & Demand",
      icon: LayoutDashboard,
    },
    {
      href: "/shop/orders",
      label: "Orders & 2h Holds",
      icon: ClipboardList,
      badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
    },
    {
      href: "/shop/upload-bill",
      label: "Invoice OCR & Stock",
      icon: Receipt,
    },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] w-full flex flex-col lg:flex-row bg-[#f8fafc]">
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden lg:flex w-64 xl:w-72 shrink-0 bg-white border-r border-slate-200 flex-col justify-between p-5 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
        <div className="space-y-6">
          {/* Chemist Portal Header */}
          <div className="rounded-2xl bg-[#fef4a7] border border-amber-200 p-4 space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white text-[10px] font-black uppercase tracking-wider text-slate-900">
              <Store className="w-3 h-3" />
              <span>Chemist SaaS</span>
            </div>
            <div className="font-black text-sm text-slate-950 leading-snug line-clamp-2">
              {activeStore?.name || "Pharmacy Operations"}
            </div>
            {activeStore && (
              <div className="text-[11px] font-semibold text-slate-700">
                {activeStore.area} &bull;{" "}
                {activeStore.type === "JAN_AUSHADHI" ? "Jan Aushadhi" : "Retail Chemist"}
              </div>
            )}
          </div>

          {/* Store Switcher (if stores loaded) */}
          {stores.length > 0 && onSelectStore && (
            <div className="space-y-1.5">
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">
                Active Pharmacy
              </label>
              <select
                value={selectedStoreId}
                onChange={(e) => onSelectStore(e.target.value)}
                className="w-full text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-black"
              >
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.area})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Vertical Nav Links */}
          <nav className="space-y-1">
            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-2 pb-1">
              Workspace
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
                    isActive
                      ? "bg-black text-white shadow-xs"
                      : "text-slate-700 hover:bg-slate-100 hover:text-slate-950"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-500"}`} />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                        isActive ? "bg-white text-black" : "bg-blue-600 text-white"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Storefront Link */}
        <div className="pt-4 border-t border-slate-100 space-y-2">
          <Link
            href={selectedStoreId || stores[0]?.id ? `/store/${selectedStoreId || stores[0]?.id}` : "/search"}
            className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Public Storefront</span>
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </Link>
        </div>
      </aside>

      {/* Mobile / Tablet Top Subnav */}
      <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 space-y-3">
        {stores.length > 0 && onSelectStore && (
          <select
            value={selectedStoreId}
            onChange={(e) => onSelectStore(e.target.value)}
            className="w-full text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
          >
            {stores.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.area})
              </option>
            ))}
          </select>
        )}
        <div className="flex items-center gap-2 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-extrabold transition-all ${
                  isActive
                    ? "bg-black text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Main Full-Width Workspace */}
      <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">{children}</div>
    </div>
  );
}
