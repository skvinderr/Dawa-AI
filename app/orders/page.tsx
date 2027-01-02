"use client";
import { lowData } from "@/lib/dataSaver";

import React, { useState, useEffect } from "react";
import WhatsAppOrder from "./WhatsAppOrder";
import Link from "next/link";
import { useTranslation } from "@/lib/i18n";
import {
  ShoppingBag,
  Clock,
  MapPin,
  CheckCircle2,
  Calendar,
  AlertCircle,
  TrendingDown,
  Sparkles,
  ArrowRight,
  RefreshCw,
  Plus,
  Trash2,
  Store as StoreIcon,
  MessageSquare,
  Truck,
  CreditCard,
  Building,
  Phone,
} from "lucide-react";
import { CartSummaryCard, CheaperNudge } from "@/components/CartSummaryCard";
import { CartItemSavingsInput } from "@/lib/savings";
import { HoldCountdownTimer } from "@/components/HoldCountdownTimer";
import { OrderStatusStepper } from "@/components/OrderStatusStepper";
import { ChatDrawer } from "@/components/ChatDrawer";

interface OrderRecord {
  id: string;
  storeId: string;
  storeName: string;
  storeArea: string;
  storeAddress: string;
  storePhone: string;
  status: string;
  mode: string;
  createdAt: string;
  holdExpiresAt: string | null;
  isExpired: boolean;
  totalPaid: number;
  totalMrpBaseline: number;
  savings: number;
  items: {
    id: string;
    medicineId: string;
    brandName: string;
    dosageForm: string;
    quantity: number;
    unitPrice: number;
    baselinePrice: number;
    isJanAushadhi: boolean;
  }[];
  lastMessage?: {
    text: string;
    senderRole: string;
    createdAt: string;
  } | null;
}

export default function OrdersPage() {
  const { language, currentUser, isLoggedIn } = useTranslation();

  // Active Cart State (synced from sessionStorage)
  const [cartItems, setCartItems] = useState<CartItemSavingsInput[]>([]);
  const [storeInfo, setStoreInfo] = useState<{ id: string; name: string; area: string }>({
    id: "",
    name: "Loading pharmacy...",
    area: "Lucknow",
  });

  // Delivery vs Pickup selection
  const [fulfillmentMode, setFulfillmentMode] = useState<"PICKUP" | "DELIVERY">("PICKUP");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"PAY_AT_STORE" | "PAY_ONLINE_DEMO">("PAY_AT_STORE");

  // Non-blocking Nudge for generic savings
  const [nudge, setNudge] = useState<CheaperNudge | null>(null);

  const [checkoutSuccess, setCheckoutSuccess] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Chat Drawer state
  const [activeChatOrder, setActiveChatOrder] = useState<OrderRecord | null>(null);

  // Sync cart from sessionStorage on mount
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("dawaasetu_cart");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCartItems(
            parsed.map((p: any) => ({
              medicineId: p.medicineId,
              medicineName: p.brandName,
              quantity: p.quantity || 1,
              actualPrice: p.sellingPrice,
              baselinePrice: p.mrp || p.sellingPrice,
              highestNearbyPrice: p.mrp || p.sellingPrice,
            }))
          );
          if (parsed[0].storeId && parsed[0].storeName) {
            setStoreInfo({
              id: parsed[0].storeId,
              name: parsed[0].storeName,
              area: "Lucknow",
            });
          }
          return;
        }
      }

    } catch (e) {
      console.warn("Cart parse error:", e);
    }
  }, []);

  const [historyError, setHistoryError] = useState(false);
  const historyRequest = React.useRef<AbortController | null>(null);

  // Fetch orders scoped to the authenticated user
  const loadOrders = async () => {
    historyRequest.current?.abort();
    const request = new AbortController();
    historyRequest.current = request;
    setLoadingOrders(true);
    try {
      const qs = currentUser?.id ? `?userId=${encodeURIComponent(currentUser.id)}` : "";
      const res = await fetch(`/api/orders${qs}`, { signal: request.signal });
      const data = await res.json();
      if (request.signal.aborted) return;
      if (res.ok && data.success && Array.isArray(data.orders)) {
        setHistoryError(false);
        setOrders(data.orders);
      } else {
        setHistoryError(true);
      }
    } catch (err) {
      if (!request.signal.aborted) setHistoryError(true);
    } finally {
      if (!request.signal.aborted) {
        setLoadingOrders(false);
        historyRequest.current = null;
      }
    }
  };

  useEffect(() => {
    setOrders([]);
    setHistoryError(false);
    if (!isLoggedIn) {
      setLoadingOrders(false);
      return;
    }
    loadOrders();
    // Poll orders every 10 seconds to detect status updates
    const interval = setInterval(() => {
      if (!historyRequest.current && !document.hidden && navigator.onLine) loadOrders();
    }, lowData() ? 30000 : 10000);
    return () => {
      clearInterval(interval);
      historyRequest.current?.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.id, isLoggedIn]);

  const handleApplyNudge = (appliedNudge: CheaperNudge) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.medicineName.includes(appliedNudge.medicineName)
          ? {
              ...item,
              medicineName: appliedNudge.substituteName,
              actualPrice: appliedNudge.substitutePrice,
            }
          : item
      )
    );
    setNudge(null);
  };

  const handleRemoveCartItem = (id: string) => {
    setCartItems((prev) => {
      const updated = prev.filter((i) => i.medicineId !== id);
      try {
        sessionStorage.setItem("dawaasetu_cart", JSON.stringify(updated));
      } catch (e) {
        console.warn(e);
      }
      return updated;
    });
  };

  // 2-Hour Hold Checkout Action
  const handleHoldCheckout = async () => {
    if (isSubmitting || cartItems.length === 0) return;
    if (!isLoggedIn) {
      document.getElementById("order-sign-in")?.focus();
      return;
    }
    if (fulfillmentMode === "DELIVERY" && !deliveryAddress.trim()) {
      setErrorMessage(language === "hi" ? "डिलीवरी का पता लिखें।" : "Please enter your delivery address.");
      document.getElementById("delivery-address")?.focus();
      return;
    }
    setIsSubmitting(true);
    setErrorMessage(null);

    const deliveryFee = fulfillmentMode === "DELIVERY" ? (cartItems.reduce((acc, i) => acc + i.actualPrice * i.quantity, 0) > 300 ? 0 : 30) : 0;

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser?.id,
          storeId: storeInfo.id,
          mode: fulfillmentMode,
          paymentMethod,
          deliveryAddress: fulfillmentMode === "DELIVERY" ? deliveryAddress : undefined,
          deliveryFee,
          deliveryEta: "30-45 mins",
          items: cartItems.map((it) => ({
            medicineId: it.medicineId,
            quantity: it.quantity,
            unitPrice: it.actualPrice,
            baselinePrice: it.baselinePrice,
          })),
        }),
      });

      const data = await res.json();

      if (data.success) {
        setCheckoutSuccess(
          language === "hi" ? "आपका अनुरोध भेज दिया गया है। जाने से पहले ऑर्डर की स्थिति देखें।" : "Hold requested. Wait for the pharmacy to mark your order ready before visiting."
        );
        // Clear cart
        setCartItems([]);
        try {
          sessionStorage.removeItem("dawaasetu_cart");
        } catch (e) {
          console.warn(e);
        }
        // Refresh orders list
        await loadOrders();
        setTimeout(() => setCheckoutSuccess(null), 6000);
      } else {
        setErrorMessage(data.error || "Failed to create medicine hold order.");
      }
    } catch (err) {
      console.error("Hold checkout error:", err);
      setErrorMessage("Network error: Could not reach pharmacy database.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 pb-28">
      {/* Active Chat Drawer */}
      {activeChatOrder && (
        <ChatDrawer
          isOpen={true}
          onClose={() => setActiveChatOrder(null)}
          storeId={activeChatOrder.storeId}
          storeName={activeChatOrder.storeName}
          orderId={activeChatOrder.id}
          orderNumber={activeChatOrder.id.slice(-6).toUpperCase()}
          currentRole="CITIZEN"
        />
      )}

      {/* Header Banner (Full-Width Clean Editorial Aesthetic) */}
      <div className="bg-[#d2f4d6] text-slate-950 py-7 sm:py-9 border-b border-emerald-200 shadow-2xs">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/85 text-slate-900 text-[11px] font-black uppercase tracking-wider">
              <ShoppingBag className="w-3.5 h-3.5 text-slate-900" />
              <span>Direct Pharmacy Hold &bull; 2-Hour Zero Prepayment Lock</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight font-mono uppercase text-slate-950">
              {language === "hi" ? "दवा रिजर्वेशन एवं बचत गणना" : "MY 2-HOUR HOLDS & CART"}
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-slate-700 max-w-2xl">
              Lock in your prescribed medicines with zero prepayment. Guaranteed 2-hour hold timer protects stock while you travel to the counter or await express delivery.
            </p>
          </div>
        </div>
      </div>

      <div className="w-full px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {!isLoggedIn && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-950">
            <p className="text-xs font-bold">
              Sign in or create a Citizen account to reserve medicines for 2 hours and track your personal orders.
            </p>
            <Link
              id="order-sign-in" href="/login?role=citizen"
              className="shrink-0 px-4 py-2 rounded-full bg-black text-white text-xs font-black uppercase tracking-wider text-center"
            >
              Sign In / Register &rarr;
            </Link>
          </div>
        )}

        {/* Checkout Confirmation Notification */}
        {checkoutSuccess && (
          <div role="status" className="bg-emerald-50 border-2 border-emerald-500 rounded-2xl p-5 flex items-center justify-between gap-4 text-emerald-950 animate-in fade-in duration-200 shadow-sm">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              <div>
                <p className="font-bold text-sm sm:text-base text-emerald-900">
                  {checkoutSuccess}
                </p>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Your stock is temporarily reserved. You can chat with the shopkeeper below or track the status timeline.
                </p>
              </div>
            </div>
            <button
              onClick={() => setCheckoutSuccess(null)}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-900 shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Error Notification */}
        {errorMessage && (
          <div role="alert" className="bg-rose-50 border-2 border-rose-400 rounded-2xl p-5 flex items-center justify-between gap-4 text-rose-950 animate-in fade-in duration-200">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-rose-600 shrink-0" />
              <p className="font-bold text-xs sm:text-sm text-rose-900">{errorMessage}</p>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-xs font-bold text-rose-700 hover:text-rose-900"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Active Cart & Orders */}
          <div className="lg:col-span-7 space-y-6">
            {/* Active Cart Box */}
            <div className="bg-white rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-soft space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-health-100 text-health-700 flex items-center justify-center">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">Active Medicine Cart</h3>
                    <p className="text-xs text-slate-500">
                      Single Store: <strong>{storeInfo.name}</strong> ({storeInfo.area})
                    </p>
                  </div>
                </div>

                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-health-50 text-health-800 border border-health-200">
                  {cartItems.length} Medicines
                </span>
              </div>

              {/* Items List */}
              {cartItems.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-xs space-y-2">
                  <p>Your medicine cart is empty.</p>
                  <Link
                    href="/search"
                    className="text-health-700 font-bold underline inline-block"
                  >
                    Search Lucknow pharmacies to add medicines &rarr;
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {cartItems.map((item) => (
                    <div
                      key={item.medicineId}
                      className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 text-xs sm:text-sm hover:border-health-300 transition-colors"
                    >
                      <div className="space-y-1">
                        <p className="font-bold text-slate-900">{item.medicineName}</p>
                        <p className="text-xs text-slate-500">
                          Qty: {item.quantity} × ₹{item.actualPrice.toFixed(1)}
                          {item.actualPrice < item.baselinePrice && (
                            <span className="text-emerald-700 font-semibold ml-2">
                              (Saved ₹{((item.baselinePrice - item.actualPrice) * item.quantity).toFixed(1)})
                            </span>
                          )}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span className="font-black text-slate-900 block text-base">
                            ₹{(item.actualPrice * item.quantity).toFixed(1)}
                          </span>
                          {item.actualPrice < item.baselinePrice && (
                            <span className="text-xs text-slate-400 line-through">
                              ₹{(item.baselinePrice * item.quantity).toFixed(1)}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveCartItem(item.medicineId)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Fulfillment Mode: Pickup vs Delivery */}
              {cartItems.length > 0 && (
                <div className="pt-4 border-t border-slate-100 space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      Order Fulfillment Method:
                    </label>
                    <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setFulfillmentMode("PICKUP")}
                        className={`p-3 rounded-2xl border text-left flex items-start gap-2.5 transition-colors ${
                          fulfillmentMode === "PICKUP"
                            ? "bg-health-50/70 border-health-600 text-health-900 ring-2 ring-health-500/20"
                            : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        <StoreIcon className="w-4 h-4 mt-0.5 text-health-700 shrink-0" />
                        <div>
                          <p className="font-bold text-xs">Counter Pickup</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            Free &bull; 2-Hour Guaranteed Hold
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setFulfillmentMode("DELIVERY")}
                        className={`p-3 rounded-2xl border text-left flex items-start gap-2.5 transition-colors ${
                          fulfillmentMode === "DELIVERY"
                            ? "bg-health-50/70 border-health-600 text-health-900 ring-2 ring-health-500/20"
                            : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        <Truck className="w-4 h-4 mt-0.5 text-health-700 shrink-0" />
                        <div>
                          <p className="font-bold text-xs">Simulated Delivery</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            ETA: 35-45 mins &bull; ₹30 (Free &gt; ₹300)
                          </p>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Delivery Address Field (if Delivery chosen) */}
                  {fulfillmentMode === "DELIVERY" && (
                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 animate-in fade-in">
                      <label htmlFor="delivery-address" className="block text-xs font-bold text-slate-700">Delivery address in Lucknow
                      </label>
                      <input
                        type="text"
                        id="delivery-address"
                      autoComplete="street-address"
                      value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="House / Flat no, Colony, Lucknow"
                        className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-health-500"
                      />
                      <p className="text-[10px] text-slate-400">
                        *Simulated delivery express dispatch across Lucknow districts.
                      </p>
                    </div>
                  )}

                  {/* Payment Method (Mock) */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      Payment Mode (Demo):
                    </label>
                    <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-3 text-xs">
                      <label className="flex items-center gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-200 cursor-pointer hover:border-health-300">
                        <input
                          type="radio"
                          name="payment"
                          checked={paymentMethod === "PAY_AT_STORE"}
                          onChange={() => setPaymentMethod("PAY_AT_STORE")}
                          className="text-health-600 focus:ring-health-500"
                        />
                        <span className="font-medium text-slate-800">Pay at Store (Cash/UPI)</span>
                      </label>

                      <label className="flex items-center gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-200 cursor-pointer hover:border-health-300">
                        <input
                          type="radio"
                          name="payment"
                          checked={paymentMethod === "PAY_ONLINE_DEMO"}
                          onChange={() => setPaymentMethod("PAY_ONLINE_DEMO")}
                          className="text-health-600 focus:ring-health-500"
                        />
                        <span className="font-medium text-slate-800">Pay Online (Mock Instant)</span>
                      </label>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Active & Recent Orders Section */}
            <div className="bg-white rounded-3xl p-4 sm:p-7 border border-slate-200 shadow-soft space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-slate-500" />
                  <h3 className="text-lg font-bold text-slate-900">Your Active &amp; Recent Orders</h3>
                </div>
                <button
                  disabled={loadingOrders || !isLoggedIn}
                aria-label="Refresh orders"
                onClick={loadOrders}
                  title="Refresh"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingOrders ? "animate-spin text-health-600" : ""}`} />
                </button>
              </div>

              {!isLoggedIn ? (
              <Link href="/login?role=citizen" className="block py-4 text-sm font-semibold text-health-800 underline">
                {language === "hi" ? "अपने ऑर्डर देखने के लिए साइन इन करें" : "Sign in to see your orders"}
              </Link>
            ) : historyError ? (
              <div role="alert" className="space-y-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-950">
                <p>{language === "hi" ? "ऑर्डर लोड नहीं हो सके। दोबारा बुक करने से पहले स्थिति जाँचें।" : "We couldn't load your orders. Check their status before reserving again."}</p>
                <button type="button" disabled={loadingOrders} onClick={loadOrders} className="min-h-11 rounded-xl bg-slate-900 px-4 font-semibold text-white disabled:opacity-60">
                  {language === "hi" ? "फिर कोशिश करें" : "Retry"}
                </button>
              </div>
            ) : loadingOrders && orders.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400 animate-pulse">
                  Loading active orders and 2-hour holds...
                </div>
              ) : orders.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">
                  {language === "hi" ? "अभी कोई ऑर्डर नहीं है।" : "Your reservations will appear here."}
                </p>
              ) : (
                <div className="space-y-4">
                  {orders.map((ord) => {
                    const isHold = ord.status === "HOLD_REQUESTED";
                    const isReady = ord.status === "READY";
                    const isCompleted = ord.status === "COMPLETED";

                    return (
                      <div
                        key={ord.id}
                        className="p-5 rounded-3xl bg-white border border-slate-200/90 shadow-xs space-y-4 hover:border-health-300 transition-colors"
                      >
                        {/* Order Header */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-black text-slate-900 text-sm">
                                Order #{ord.id.slice(-6).toUpperCase()}
                              </span>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  isHold
                                    ? "bg-amber-100 text-amber-800 animate-pulse"
                                    : isReady
                                    ? "bg-blue-100 text-blue-800"
                                    : isCompleted
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {ord.status === "HOLD_REQUESTED" ? "Hold requested" : ord.status.replace(/_/g, " ").toLowerCase()}
                              </span>
                              <span className="text-[11px] text-slate-400">
                                {new Date(ord.createdAt).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 mt-1 flex items-center gap-1.5">
                              <StoreIcon className="w-3.5 h-3.5 text-health-600" />
                              <span>{ord.storeName} ({ord.storeArea})</span>
                            </p>
                          </div>

                          {/* Countdown Timer or Status */}
                          <div className="flex flex-wrap items-center gap-2">
                            <HoldCountdownTimer
                              expiresAt={ord.holdExpiresAt}
                              status={ord.status}
                            />

                            <button
                              type="button"
                              onClick={() => setActiveChatOrder(ord)}
                              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 transition-colors inline-flex items-center gap-1.5 shadow-xs"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>Chat with Chemist</span>
                            </button>
                          </div>
                        </div>

                        {/* Status Stepper Timeline */}
                        <OrderStatusStepper status={ord.status} mode={ord.mode} />

                        <WhatsAppOrder order={ord} />

                        {/* Order Items List */}
                        <div className="text-xs text-slate-600 space-y-1.5 pt-1">
                          <div className="font-semibold text-slate-700">Reserved Medicines:</div>
                          <div className="flex flex-wrap gap-2">
                            {ord.items.map((it) => (
                              <span
                                key={it.id}
                                className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-[11px] font-medium"
                              >
                                {it.brandName} &times; {it.quantity} (@ ₹{it.unitPrice.toFixed(1)})
                                {it.isJanAushadhi && (
                                  <span className="ml-1 text-[10px] text-emerald-700 font-bold">
                                    [Jan Aushadhi]
                                  </span>
                                )}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Order Financials Footer */}
                        <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                          <span className="text-slate-500">
                            Mode: <strong>{ord.mode}</strong> &bull; Total MRP: ₹{ord.totalMrpBaseline.toFixed(1)}
                          </span>
                          <div className="text-right">
                            <span className="font-black text-slate-900 text-sm">
                              Paid/Due: ₹{ord.totalPaid.toFixed(1)}
                            </span>
                            {ord.savings > 0 && (
                              <span className="ml-2 px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                                Saved ₹{ord.savings.toFixed(1)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Prominent Cart Savings Card with Animated Count-up and Nudge */}
          <div className="lg:col-span-5 sticky top-24 space-y-4">
            <CartSummaryCard
              items={cartItems}
              nudge={nudge}
              onApplyNudge={handleApplyNudge}
              onCheckout={handleHoldCheckout}
              checkoutButtonText={
                isSubmitting
                  ? "Reserving 2-Hour Hold..."
                  : !isLoggedIn ? (language === "hi" ? "बुक करने के लिए साइन इन करें" : "Sign in to reserve")
                  : (language === "hi" ? "2 घंटे के लिए बुक करें" : "Request a 2-hour hold")
              }
            />

            {/* Hold Guarantee Badge */}
            <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl flex items-start gap-3 text-xs text-emerald-900">
              <Sparkles className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-bold">How the 2-hour hold works</p>
                <p className="text-[11px] text-emerald-800 mt-0.5 leading-snug">
                  Check your order status before travelling. A hold can expire if you do not collect it in time.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
