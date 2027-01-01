"use client";

import { useEffect, useRef, useState } from "react";
import Refills from "./Refills";
import Link from "next/link";
import { unlock, type Member } from "./familyVault";

type Order = { id: string; storeName: string; status: string; createdAt: string };
type Vault = Awaited<ReturnType<typeof unlock>>;
const button = "rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50";
const field = "w-full min-w-0 rounded-xl border border-slate-300 bg-white p-3 text-base";

export default function Family({ owner }: { owner: string }) {
  const storage = "dawa.family.v1." + owner;
  const [vault, setVault] = useState<Vault | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderError, setOrderError] = useState(false);
  const epoch = useRef(0);
  function lock() {
    epoch.current++;
    setVault(null);
    setOrders([]);
    setMessage("");
    setBusy(false);
  }
  useEffect(() => {
    const changed = (event: StorageEvent) => {
      if (event.key === storage || event.key === null) lock();
    };
    window.addEventListener("storage", changed);
    window.addEventListener("pagehide", lock);
    return () => {
      epoch.current++;
      window.removeEventListener("storage", changed);
      window.removeEventListener("pagehide", lock);
    };
  }, [storage]);
  const open = Boolean(vault);
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    setOrderError(false);
    fetch("/api/orders", { signal: controller.signal, cache: "no-store" })
      .then(r => r.json()).then(data => {
        if (!data.success || !Array.isArray(data.orders)) throw Error();
        if (!controller.signal.aborted) setOrders(data.orders.filter((o: { userId: string }) => o.userId === owner));
      }).catch(() => { if (!controller.signal.aborted) setOrderError(true); });
    const timer = setTimeout(lock, 300000);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [open, owner]);

  async function change(next: Member[] | null, password = "") {
    if (busy) return false;
    const id = epoch.current;
    setBusy(true);
    setMessage("");
    try {
      const current = vault || await unlock(owner, password, localStorage.getItem(storage));
      const members = next || current.members;
      const raw = await current.seal(members);
      if (epoch.current !== id) return false;
      if (localStorage.getItem(storage) !== current.raw) throw Error();
      localStorage.setItem(storage, raw);
      setVault({ ...current, members, raw });
      return true;
    } catch {
      if (epoch.current === id) setMessage("Could not unlock or save. Check the passphrase and browser storage, then reopen.");
      return false;
    } finally { if (epoch.current === id) setBusy(false); }
  }

  return <details className="rounded-2xl border bg-white p-5 text-sm" onToggle={e => {
    if (!e.currentTarget.open) lock();
  }}>
    <summary className="cursor-pointer text-base font-bold">Family profiles</summary>
    <p className="my-3 text-slate-600">Private to this account and browser. Clearing site data or losing your passphrase loses these notes. Locks after five minutes. No access to other accounts.</p>
    {message && <p role="alert" className="mb-3 text-rose-800">{message}</p>}
    {!vault ? <form className="flex flex-wrap gap-2" onSubmit={e => {
      e.preventDefault();
      const password = String(new FormData(e.currentTarget).get("password"));
      e.currentTarget.reset();
      void change(null, password);
    }}>
      <input className={field} type="password" name="password" autoComplete="off" minLength={12} required placeholder="Private passphrase · 12+ characters" aria-label="Family passphrase" />
      <button disabled={busy} className={button}>{busy ? "Opening…" : "Create or unlock profiles"}</button>
    </form> : <>
      <button className="float-right underline" onClick={lock}>Lock now</button>
      <h3 className="mb-3 font-bold">Add a family member</h3>
      <fieldset disabled={busy} className="space-y-4">
        <form className="space-y-3" onSubmit={async e => {
          e.preventDefault();
          const form = e.currentTarget;
          const name = String(new FormData(form).get("name")).trim();
          if (!name) return;
          if (await change([...vault.members, { id: crypto.randomUUID(), name, prescriptions: [], orders: [] }])) form.reset();
        }}>
          <input name="name" className={field} required maxLength={60} placeholder="Name or nickname" aria-label="Profile name" />
          <label className="block"><input required type="checkbox" /> This is my profile, or I have permission to manage this person&apos;s records.</label>
          <button className={button}>Add profile</button>
        </form>
        {vault.members.map(member => {
          const update = (changes: Partial<Member>) => change(vault.members.map(m => m.id === member.id ? { ...m, ...changes } : m));
          return <article key={member.id} className="space-y-3 rounded-2xl bg-slate-50 p-4">
            <h3 className="break-words text-lg font-bold">{member.name}</h3>
            <form className="space-y-2" onSubmit={async e => {
              e.preventDefault();
              const form = e.currentTarget;
              const note = String(new FormData(form).get("note")).trim();
              if (member.prescriptions.includes(note)) { setMessage("This note is already saved."); return; }
              if (note && await update({ prescriptions: [...member.prescriptions, note] })) form.reset();
            }}>
              <textarea className={field} name="note" aria-label="Prescription note" placeholder="Prescription name, date and reference" required maxLength={500} />
              <button className={button}>Save prescription note</button>
            </form>
            {member.prescriptions.map((note, index) => <div key={index} className="break-words border-b pb-2">
              {note} <button className="ml-2 underline" onClick={() => { if (confirm("Remove this note and its local reminders?")) void update({ prescriptions: member.prescriptions.filter((_, i) => index !== i), reminders: member.reminders?.filter(r => r.note !== note) }); }}>Remove</button>
            </div>)}
            <Refills member={member} update={update} />
            <p className="font-semibold">Link your reservations</p>
            {orderError ? <p>Orders unavailable. Reopen to retry.</p> : orders.length === 0 ? <Link href="/orders" className="underline">View orders</Link> :
              orders.map(o => <label key={o.id} className="block">
                <input type="checkbox" checked={member.orders.includes(o.id)} onChange={e => void update({ orders: e.target.checked ? [...member.orders, o.id] : member.orders.filter(x => x !== o.id) })} />
                {" "}{o.storeName} · {new Date(o.createdAt).toLocaleDateString("en-IN")} · {o.id.slice(-6)} · {o.status.replace(/_/g, " ")}
              </label>)}
            <button className="text-rose-800 underline" onClick={() => {
              if (confirm("Delete this profile and its local records? Existing orders will stay unchanged.")) void change(vault.members.filter(m => m.id !== member.id));
            }}>Revoke permission and delete profile</button>
          </article>;
        })}
      </fieldset>
    </>}
  </details>;
}
