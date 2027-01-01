# Digital Daily — commercial launch checklist

Code-ready in this branch: shareable section/story/search URLs, reader summary +
why-it-matters + access labelling + related stories, classification guard,
follow topics/tickers/teams, browser-notification alerts, audio briefing
(speechSynthesis), on-device archive search, saved folders/export + manual
sync code, labelled sponsor slot + ad-free preview, B2B embed sample (`/embed`,
`/widget`), Pulse currency/gold/crude/crypto with sparklines, weather
minimal weather (place, now, today), PWA manifest + service worker + offline page,
sitemap/robots/OG/JSON-LD, waitlist API (`/api/waitlist`).

## Truly external — owner must do
1. **Publisher/image rights**: written licence/permission review for every
   source before ads, paywall or B2B redistribution. Keep takedown process.
   Do not claim licences until signed.
2. **Custom domain + business email**: buy domain, point DNS to Vercel, set
   `NEXT_PUBLIC_SITE_URL`, create hello@/support@ mailbox, update Contact.
3. **Email provider account**: create provider + automation, set
   `RESEND_API_KEY` + `WAITLIST_FROM_EMAIL` (or `WAITLIST_WEBHOOK_URL` + token) in Vercel env; `WAITLIST_NOTIFY_EMAIL` defaults to the author inbox, reply-to is the interested person; test a real signup end to end,
   unsubscribe and sender authentication (SPF/DKIM/DMARC).
4. **Payments**: payment gateway account, GST/tax, refund/cancellation terms,
   checkout + webhooks + entitlement checks before charging Pro.
5. **Accounts/push (true cross-device)**: auth provider + database + Web Push
   VAPID/provider account. Until then: local-first + manual sync code +
   browser notifications only.
6. **Legal**: final Terms/Privacy review by counsel, grievance officer,
   entity/address, cookie/consent if analytics/ads are added.
7. **B2B**: pilot contracts, SLA, domain allowlist/API keys, data licences.

## Verify after deploy
- `/`, `/section/technology`, `/story/<id>`, `/search?q=india`, `/pricing`,
  `/embed`, `/widget`, `/manifest.webmanifest`, `/sitemap.xml`, `/robots.txt`
- Waitlist with provider configured (author receives email, reply-to works) and without (503 + one-tap mailto fallback, never fake success). Invalid/typo emails rejected inline and server-side.
- Mobile 360–390px, keyboard focus, reduced motion, offline reload.

## Meta-grade 8+ gate (code vs external)
Code-complete: embed allowlist + customisation, validated/stale-labelled markets, single source truth, robust audio, B2B docs/status/methodology, entitlements guard (client cannot self-grant Pro).
External before Paid/B2B >8: publisher/image licences, custom domain + business email, auth provider + DB + push, payment gateway + GST/refund, email provider + SPF/DKIM/DMARC, signed SLA/DPA, measured uptime monitoring, paying pilot proof.
Production env: set EMBED_ALLOWED_ORIGINS to customer origins (not *), NEXT_PUBLIC_CHECKOUT_URL only after billing live.
