"use client";
import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { validateEmail, waitlistMailto } from "@/lib/email";

export default function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const [msg, setMsg] = useState("");
  const [mailto, setMailto] = useState("");
  const [busy, setBusy] = useState(false);
  const [company, setCompany] = useState(""); // honeypot

  const check = (value: string) => {
    const v = validateEmail(value);
    setError(v.ok ? "" : v.error);
    setSuggestion(v.ok ? "" : (v.suggestion ?? ""));
    return v;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(""); setMailto("");
    const v = check(email);
    if (!v.ok) return;
    setEmail(v.email);
    setBusy(true);
    try { localStorage.setItem("digital-daily-pro-waitlist-email", v.email); } catch { /* ignore */ }
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: v.email, plan: "pro", company }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok) {
        setMsg(d.message || "You're on the list. We'll be in touch.");
      } else if (res.status === 400 && d.error) {
        setError(d.error);
        setSuggestion(d.suggestion ?? "");
      } else {
        // Honest fallback: one tap emails the author directly.
        setMsg("We couldn't send that automatically. Tap below to email us your interest instead — it takes a second.");
        setMailto(typeof d.mailto === "string" && d.mailto.startsWith("mailto:") ? d.mailto : waitlistMailto(v.email));
      }
    } catch {
      setMsg("We couldn't send that automatically. Tap below to email us your interest instead — it takes a second.");
      setMailto(waitlistMailto(v.email));
    }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} noValidate className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap">
      <label className="sr-only" htmlFor="waitlist-email">Email address</label>
      <input
        id="waitlist-email"
        type="email"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        inputMode="email"
        maxLength={254}
        value={email}
        onChange={(e) => { setEmail(e.target.value); if (error) check(e.target.value); }}
        onBlur={(e) => { if (e.target.value.trim()) check(e.target.value); }}
        placeholder="you@example.com"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "waitlist-email-error" : "waitlist-email-hint"}
        className="min-h-11 w-full min-w-0 flex-1 rounded-full border border-black/15 bg-white px-4 py-2 text-base sm:text-sm"
      />
      {/* Honeypot: hidden from people, catches bots */}
      <label className="sr-only" aria-hidden="true">
        Company
        <input tabIndex={-1} autoComplete="off" value={company} onChange={(e) => setCompany(e.target.value)} />
      </label>
      <Button label={busy ? "Joining…" : "Join waitlist"} variant="primary" type="submit" isLoading={busy} isDisabled={busy} />
      {error ? (
        <p id="waitlist-email-error" role="alert" className="min-w-0 break-words text-sm leading-relaxed text-red-700 sm:basis-full">
          {error}{" "}
          {suggestion && (
            <button type="button" className="min-h-11 font-semibold underline"
              onClick={() => { setEmail(suggestion); setError(""); setSuggestion(""); }}>
              Use {suggestion}
            </button>
          )}
        </p>
      ) : (
        <p id="waitlist-email-hint" className="text-xs leading-relaxed text-zinc-500 sm:basis-full">
          We will only use this to contact you about Pro. No payment taken.
        </p>
      )}
      {msg && (
        <p role="status" className="min-w-0 break-words text-sm leading-relaxed text-zinc-700 sm:basis-full">
          {msg}{" "}
          {mailto && (
            <a href={mailto} className="inline-flex min-h-11 items-center font-semibold text-[#0066cc] underline">
              Email my interest
            </a>
          )}
        </p>
      )}
    </form>
  );
}
