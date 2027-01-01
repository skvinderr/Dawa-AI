"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "@/lib/i18n";

type Order = {
  id: string;
  status: string;
  storePhone: string;
  storeName: string;
  holdExpiresAt: string | null;
  isExpired: boolean;
};

export function indiaMobile(value: string) {
  const digits = value.replace(/[\s()-]/g, "");
  const match = /^(?:(?:\+?91)|0)?([6-9]\d{9})$/.exec(digits);
  return match ? "91" + match[1] : "";
}

export default function WhatsAppOrder({ order }: { order: Order }) {
  const hi = useTranslation().language === "hi";
  const [now, setNow] = useState(() => Date.now());
  const [choice, setChoice] = useState("status");
  const expires = Date.parse(order.holdExpiresAt || "");
  useEffect(() => {
    setNow(Date.now());
    if (!Number.isFinite(expires) || expires <= Date.now()) return;
    const timer = setTimeout(() => setNow(Date.now()), Math.min(expires - Date.now() + 100, 2147483647));
    return () => clearTimeout(timer);
  }, [expires]);
  const phone = indiaMobile(order.storePhone || "");
  const active = ["HOLD_REQUESTED", "CONFIRMED", "READY"].includes(order.status) && !order.isExpired && expires > now;
  const ref = "#" + order.id.slice(-6);
  const deadline = active ? new Date(expires).toLocaleString(hi ? "hi-IN" : "en-IN", {
    day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata"
  }) + " IST" : "";
  const status = order.isExpired || (["HOLD_REQUESTED", "CONFIRMED", "READY"].includes(order.status) && expires <= now)
    ? (hi ? "समय समाप्त" : "expired") : order.status.replace(/_/g, " ").toLowerCase();
  const messages = [
    { key: "status", label: hi ? "स्थिति साझा करें" : "Share order update", number: "",
      body: hi ? "Dawa-AI ऑर्डर " + ref + " की स्थिति: " + status : "Dawa-AI order " + ref + " · Last known status: " + status + "." },
    ...(active && phone ? [{ key: "stock", label: hi ? "स्टॉक पूछें" : "Ask pharmacy to confirm stock", number: phone,
      body: hi ? "नमस्ते, क्या मेरे Dawa-AI ऑर्डर " + ref + " का स्टॉक उपलब्ध है?" : "Hello, could you confirm availability for my Dawa-AI reservation " + ref + "?" }] : []),
    ...(active ? [{ key: "reminder", label: hi ? "रिमाइंडर भेजें" : "Share hold reminder", number: "",
      body: hi ? "Dawa-AI बुकिंग " + ref + " की समय सीमा " + deadline + " है।" : "Reminder: Dawa-AI hold " + ref + " expires on " + deadline + ". Please check the latest status in Orders." }] : [])
  ];
  const draft = messages.find(m => m.key === choice) || messages[0];
  return <details className="rounded-xl border border-teal-100 bg-teal-50 p-3 text-sm">
    <summary className="cursor-pointer font-semibold text-teal-900">WhatsApp</summary>
    <div className="mt-3 flex flex-wrap gap-2">
      {messages.map(m => <button key={m.key} type="button" aria-pressed={m.key === draft.key} onClick={() => setChoice(m.key)}
        className="rounded-xl bg-white p-3 text-xs font-bold aria-pressed:bg-teal-900 aria-pressed:text-white">{m.label}</button>)}
    </div>
    {active && !phone && <p className="mt-2">No supported pharmacy mobile number. Use in-app chat for stock confirmation.</p>}
    <p className="my-3 break-words rounded-xl bg-white p-3">{draft.body}</p>
    <p className="mb-3 text-xs">{draft.number ? order.storeName + " · +" + draft.number : (hi ? "WhatsApp में प्राप्तकर्ता चुनें।" : "Choose the recipient in WhatsApp.")} {hi ? "भेजने से पहले जाँचें।" : "Opening WhatsApp shares this draft with WhatsApp. Review before sending."}</p>
    <a target="_blank" rel="noopener noreferrer" className="inline-block rounded-xl bg-teal-800 px-4 py-3 font-semibold text-white"
      href={"https://wa.me/" + draft.number + "?text=" + encodeURIComponent(draft.body)}
      onClick={event => {
        if (active && Date.now() >= expires) { event.preventDefault(); setNow(Date.now()); }
      }}>{hi ? "WhatsApp खोलें" : "Open WhatsApp"}</a>
  </details>;
}
