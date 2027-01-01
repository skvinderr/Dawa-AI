"use client";

import { useState } from "react";
import type { Member, Reminder } from "./familyVault";
import { calendar } from "./calendar";

export default function Refills({ member, update }: {
  member: Member;
  update: (changes: Partial<Member>) => Promise<boolean>;
}) {
  const [error, setError] = useState("");
  const list = member.reminders || [];
  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  function download(item: Reminder) {
    const url = URL.createObjectURL(new Blob([calendar(item)], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "refill-" + item.id + ".ics";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  return <section className="rounded-xl border bg-white p-3">
    <h4 className="font-bold">Refill reminders</h4>
    <p className="my-2 text-slate-600">Use only dates authorised on a repeat prescription. Add each date separately. Dawa-AI cannot verify the prescription or change treatment.</p>
    {list.slice().sort((a,b) => a.date.localeCompare(b.date)).map(item =>
      <div key={item.id} className="space-y-2 border-t py-3">
        <p className="break-words">{item.note}</p>
        <strong>{item.date < today ? "Past date" : item.date === today ? "Due today" : "Upcoming"} · {item.date}</strong>
        <div className="flex flex-wrap gap-4">
          <button type="button" className="font-semibold text-teal-800 underline" onClick={() => download(item)}>Add calendar alert</button>
          <button type="button" className="underline" onClick={() => void update({ reminders: list.filter(r => r.id !== item.id) })}>Dismiss</button>
        </div>
      </div>)}
    {member.prescriptions.length > 0 ? <form className="space-y-3" onSubmit={async e => {
      e.preventDefault();
      const form = e.currentTarget;
      const fields = new FormData(form);
      const note = member.prescriptions[Number(fields.get("note"))];
      const date = String(fields.get("date"));
      if (!note || date < today || list.some(r => r.note === note && r.date === date)) {
        setError("Choose a new reminder date for this prescription.");
        return;
      }
      setError("");
      if (await update({ reminders: [...list, { id: crypto.randomUUID(), note, date }] })) form.reset();
    }}>
      <label className="block">Prescription
        <select required name="note" className="block w-full rounded-lg border p-2">
          {member.prescriptions.map((note,i) => <option key={i} value={i}>{note}</option>)}
        </select>
      </label>
      <label className="block">Refill date
        <input required name="date" type="date" min={today} className="block w-full rounded-lg border p-2" />
      </label>
      <label className="block"><input type="checkbox" required /> I checked this date against an authorised repeat prescription.</label>
      <button className="rounded-xl bg-teal-800 p-3 text-white">Save reminder</button>
      {error && <p role="alert">{error}</p>}
    </form> : <p>Save a prescription note first.</p>}
    <p className="mt-2 text-xs text-slate-600">For alerts while the app is closed, import the calendar file and enable notifications. It contains a generic 9 am local alert with no names. Remove imported alerts separately in your calendar.</p>
  </section>;
}
