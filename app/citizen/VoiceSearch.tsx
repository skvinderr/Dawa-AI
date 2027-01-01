"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Mic } from "lucide-react";
import { useTranslation } from "@/lib/i18n";

type Listener = {
  lang: string;
  start(): void;
  abort(): void;
  onresult(event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }): void;
  onerror(): void;
  onend(): void;
};

export function intent(text: string) {
  const words = text.trim().replace(/[.?!।]+$/, "");
  if (/\b(orders?|reservations?|holds?)\b|ऑर्डर|बुकिंग/i.test(words)) return "/orders";
  if (/\b(pharmacy|pharmacies|chemist|medical store)s?\b|फार्मेसी|मेडिकल स्टोर|दवा की दुकान/i.test(words)) return "/search";
  return "";
}

export default function VoiceSearch({ onText }: { onText: (text: string) => void }) {
  const { language } = useTranslation();
  const hi = language === "hi";
  const mic = useRef<Listener | null>(null);
  const [busy, setBusy] = useState(false);
  const [heard, setHeard] = useState("");
  const [error, setError] = useState("");
  useEffect(() => () => {
    const current = mic.current;
    mic.current = null;
    current?.abort();
  }, []);
  function listen(lang: string) {
    const browser = window as unknown as Record<string, new () => Listener>;
    const Speech = browser.SpeechRecognition || browser.webkitSpeechRecognition;
    setHeard("");
    setError("");
    if (!Speech) {
      setError(hi ? "इस ब्राउज़र में आवाज़ से खोज उपलब्ध नहीं है। ऊपर टाइप करें।" : "Voice input is unavailable in this browser. Type above instead.");
      return;
    }
    const session = new Speech();
    mic.current = session;
    session.lang = lang;
    let received = false;
    session.onresult = event => {
      if (mic.current !== session) return;
      const text = event.results[0]?.[0]?.transcript?.trim() || "";
      if (!text) return;
      received = true;
      setHeard(text);
      if (!intent(text)) onText(text.replace(/^(search for |find |search |खोजें )/i, "").replace(/( खोजें| ढूंढो| दिखाओ|[.?!।])+$/g, ""));
    };
    session.onend = session.onerror = () => {
      if (mic.current !== session) return;
      mic.current = null;
      setBusy(false);
      if (!received) setError(hi ? "आवाज़ नहीं मिली। माइक की अनुमति जाँचें या टाइप करें।" : "No speech detected. Check microphone access or type above.");
    };
    try { setBusy(true); session.start(); } catch { session.onerror(); }
  }
  const href = intent(heard);
  return <div className="space-y-2 text-sm text-slate-800">
    <div className="flex flex-wrap items-center gap-2">
      <Mic className="h-4 w-4" aria-hidden />
      {busy ? <button type="button" className="rounded-xl bg-white p-3" onClick={() => {
        const active = mic.current;
        mic.current = null;
        active?.abort();
        setBusy(false);
      }}>{hi ? "सुन रहे हैं · रोकें" : "Listening · Cancel"}</button> :
        ["हिंदी", "English"].map((label, i) => <button key={label} type="button" className="rounded-xl bg-white px-4 py-3 font-semibold shadow-sm"
          onClick={() => listen(i ? "en-IN" : "hi-IN")}>{label}</button>)}
      <span className="text-xs">{hi ? "दवा का नाम, ‘पास की फार्मेसी’ या ‘मेरे ऑर्डर’ बोलें।" : "Say a medicine name, “nearby pharmacies” or “my orders”."}</span>
    </div>
    <p className="text-xs">{hi ? "ब्राउज़र आवाज़ को ऑनलाइन प्रोसेस कर सकता है।" : "Your browser may process speech online."}</p>
    <div role="status">{error || (heard && <>“{heard}” · {href ?
      <Link className="underline font-semibold" href={href}>{href === "/orders" ? (hi ? "ऑर्डर देखें" : "Check orders") : (hi ? "फार्मेसी खोजें" : "Find pharmacies and select your location")}</Link> :
      (hi ? "ऊपर नाम जाँचें और खोजें।" : "Check the name above, then choose Find Stock.")}</>)}</div>
  </div>;
}
