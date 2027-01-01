"use client";
import { useState } from "react";
import { readLabel } from "./readLabel";
import Link from "next/link";
import { useTranslation } from "@/lib/i18n";

type Product = { id: string; brandName: string; manufacturer: string; dosageForm: string;
  salts: { strength: string; salt: { name: string } }[] };
type Detector = new () => { detect(image: ImageBitmap): Promise<{rawValue: string}[]> };

export default function StripScanner() {
  const hi = useTranslation().language === "hi";
  const [lines, setLines] = useState<string[]>([]);
  const [brand, setBrand] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [items, setItems] = useState<Product[]>([]);
  async function lookup(form: FormData) {
    setBusy(true);
    setItems([]);
    setNotice("");
    try {
      const photo = form.get("photo");
      if (photo && typeof photo !== "string") {
        setLines([]);
        setBrand("");
        if (!photo.size || photo.size > 4_000_000) throw Error();
        const labels = await readLabel(photo);
        setLines(labels);
        setNotice(hi ? "ब्रांड चुनें और नाम जाँचकर खोजें।" : "Select the brand line, correct any mistakes and look it up.");
        return;
      }
      setLines([]);
      const file = form.get("barcode");
      if (file && typeof file !== "string") {
        setBrand("");
        const Detector = (window as unknown as { BarcodeDetector?: Detector }).BarcodeDetector;
        if (!Detector) throw Error();
        const image = await createImageBitmap(file);
        try {
          const codes = await new Detector().detect(image);
          if (codes.length !== 1) throw Error();
          form.set("code", codes[0].rawValue);
          form.delete("barcode");
        } finally { image.close(); }
      }
      const response = await fetch("/api/citizen/strip", { method: "POST", body: form });
      if (!response.ok) throw Error();
      const data = await response.json();
      setItems(data.items);
      if (data.code && !data.items.length) setNotice(hi ? "बारकोड नहीं मिला। लेबल की फ़ोटो चुनें।" : "Unmapped barcode " + data.code + ". Try a label photo.");
      else if (!data.items.length) setNotice(hi ? "मिलान नहीं मिला। पैक पर लिखा ब्रांड खोजें।" : "No catalogue match. Try the printed brand name.");
      else setNotice(hi ? "पैक पर नाम, मात्रा और निर्माता जाँचें।" : "Possible matches. Check name, strength and manufacturer against your pack.");
    } catch {
      setNotice(hi ? "स्कैन नहीं हुआ। ब्रांड या बारकोड लिखें।" : "Unable to scan. Try a smaller picture or enter the brand or barcode below.");
    } finally { setBusy(false); }
  }
  return <details className="rounded-2xl border border-slate-200 bg-white p-5">
    <summary className="cursor-pointer font-bold">{hi ? "दवा की स्ट्रिप स्कैन करें" : "Scan a medicine strip"}</summary>
    <fieldset disabled={busy} className="mt-4 space-y-4 text-sm">
      <p>{hi ? "केवल पैक की साफ़ तस्वीर चुनें। अंग्रेज़ी लेबल आपके डिवाइस पर पढ़े जाते हैं।" : "Crop to the printed English brand. Your browser downloads the reader and processes the photo on this device. Barcode support varies by browser."}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {["photo", "barcode"].map((name, i) => <label key={name} className="min-w-0 rounded-xl bg-teal-50 p-3 font-semibold">
          {i ? (hi ? "बारकोड फ़ोटो" : "Barcode photo") : (hi ? "लेबल फ़ोटो" : "Label photo · up to 4 MB")}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="mt-2 block w-full text-xs" onChange={e => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            const form = new FormData();
            form.set(name, f);
            void lookup(form);
          }} />
        </label>)}
      </div>
      {lines.length > 0 && <div className="flex flex-wrap gap-2">
        {lines.map((line, i) => <button key={i} type="button" className="max-w-full break-all rounded-lg border bg-white p-2" onClick={() => setBrand(line)}>{line}</button>)}
      </div>}
      <form className="flex gap-2" onSubmit={e => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const value = String(data.get("brand") || "").trim();
        if (/^\d+$/.test(value)) data.set("code", value);
        void lookup(data);
      }}>
        <input value={brand} onChange={e => { setBrand(e.target.value); setItems([]); setNotice(""); }} name="brand" required minLength={2} maxLength={80} aria-label="Brand or barcode" className="min-w-0 flex-1 rounded-xl border p-3" placeholder={hi ? "ब्रांड या बारकोड" : "Brand or barcode number"} />
        <button className="rounded-xl bg-slate-900 px-4 text-white">{hi ? "खोजें" : "Look up"}</button>
      </form>
    </fieldset>
    <p className="mt-3 text-sm" role="status">{busy ? (hi ? "खोज जारी है…" : "Checking…") : notice}</p>
    {items.map(item => <div key={item.id} className="mt-3 border-t py-3 text-sm">
      <strong>{item.brandName} · {item.dosageForm}</strong>
      <p>{item.salts.map(s => s.salt.name + " " + s.strength).join(" + ") || "Strength unavailable"} · {item.manufacturer}</p>
      <Link className="font-semibold text-teal-800 underline" href={"/search?q=" + encodeURIComponent(item.brandName)}>{hi ? "स्टॉक देखें" : "Check stock"}</Link>
    </div>)}
  </details>;
}
