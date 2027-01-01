import { NextRequest, NextResponse } from "next/server";
import { getClientIP, checkRateLimit } from "@/lib/middleware";
import { validateEmail, waitlistMailto, WAITLIST_NOTIFY_EMAIL } from "@/lib/email";

export const dynamic = "force-dynamic";

/**
 * Waitlist delivery, in order:
 * 1. Resend (RESEND_API_KEY + WAITLIST_FROM_EMAIL) — emails the author at
 *    WAITLIST_NOTIFY_EMAIL (default shrikalase88@gmail.com), reply-to set
 *    to the interested person so the author can contact them offline.
 * 2. Webhook (WAITLIST_WEBHOOK_URL, or EMAIL_PROVIDER_WEBHOOK_URL) —
 *    POSTs {email, notifyEmail, replyTo, plan, source, subject, text, ts}.
 * 3. Neither configured — honest 503 with a prefilled mailto fallback.
 *    Never claims an email was sent when it was not.
 */
export async function POST(request: NextRequest) {
  const rl = checkRateLimit(getClientIP(request));
  if (!rl.allowed) return NextResponse.json({ error: "Too many requests. Please try again in a minute." }, { status: 429 });

  let body: { email?: unknown; plan?: unknown; company?: unknown };
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  // Honeypot: pretend success for bots, deliver nothing.
  if (typeof body.company === "string" && body.company.trim())
    return NextResponse.json({ ok: true, message: "You're on the list. We'll be in touch." });

  const v = validateEmail(body.email);
  if (!v.ok)
    return NextResponse.json(
      { error: v.error, ...(v.suggestion ? { suggestion: v.suggestion } : {}) },
      { status: 400 },
    );
  const email = v.email;
  const plan = body.plan === "b2b" ? "b2b" : "pro";
  const notifyEmail = (process.env.WAITLIST_NOTIFY_EMAIL || WAITLIST_NOTIFY_EMAIL).trim().toLowerCase();
  const subject = `Digital Daily ${plan === "b2b" ? "B2B pilot" : "Pro waitlist"}: ${email}`;
  const text = `New Digital Daily ${plan === "b2b" ? "B2B pilot enquiry" : "Pro waitlist signup"}.\n\nInterested email: ${email}\nPlan: ${plan}\nSource: digital-daily\nTime: ${new Date().toISOString()}\n\nReply to this email to contact them directly.`;
  const fallback = () => NextResponse.json(
    { error: "Automatic delivery is not configured yet.", configured: false, mailto: waitlistMailto(email, plan, notifyEmail) },
    { status: 503 },
  );

  const resendKey = process.env.RESEND_API_KEY;
  const from = process.env.WAITLIST_FROM_EMAIL;
  if (resendKey && from) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${resendKey}` },
        body: JSON.stringify({ from, to: [notifyEmail], reply_to: email, subject, text }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(String(res.status));
      return NextResponse.json({ ok: true, message: "You're on the list. We'll email you when Pro opens." });
    } catch {
      return NextResponse.json(
        { error: "Email delivery failed.", configured: true, mailto: waitlistMailto(email, plan, notifyEmail) },
        { status: 502 },
      );
    }
  }

  const endpoint = process.env.WAITLIST_WEBHOOK_URL || process.env.EMAIL_PROVIDER_WEBHOOK_URL;
  if (!endpoint) return fallback();
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.WAITLIST_WEBHOOK_TOKEN
          ? { Authorization: `Bearer ${process.env.WAITLIST_WEBHOOK_TOKEN}` }
          : {}),
      },
      body: JSON.stringify({
        email, notifyEmail, replyTo: email, plan,
        source: "digital-daily", subject, text, ts: new Date().toISOString(),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(String(res.status));
    return NextResponse.json({ ok: true, message: "You're on the list. We'll email you when Pro opens." });
  } catch {
    return NextResponse.json(
      { error: "Waitlist provider did not accept the signup.", configured: true, mailto: waitlistMailto(email, plan, notifyEmail) },
      { status: 502 },
    );
  }
}
