"use client";
import { useState } from "react";

/** Waitlist capture UI. No backend yet: stores intent locally and is
 *  explicit about that — wire to an email provider before claiming signup. */
export default function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    try { localStorage.setItem("digital-daily-pro-waitlist-email", email.trim()); } catch { /* ignore */ }
    setError(""); setDone(true);
  };
  if (done) return <p className="text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-4">You&apos;re on the list on this device. Email delivery is not live yet — we&apos;ll announce launch here and by email once the provider is connected. No payment taken.</p>;
  return (
    <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2">
      <label className="sr-only" htmlFor="waitlist-email">Email</label>
      <input id="waitlist-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="flex-1 rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm" />
      <button type="submit" className="rounded-lg bg-[#141413] px-4 py-2.5 text-sm font-medium text-white">Join waitlist</button>
      {error && <p className="text-xs text-rose-700 sm:self-center">{error}</p>}
    </form>
  );
}
