export const WAITLIST_NOTIFY_EMAIL = "shrikalase88@gmail.com";

export type EmailValidation =
  | { ok: true; email: string }
  | { ok: false; email: string; error: string; suggestion?: string };

const TYPO_DOMAINS: Record<string, string> = {
  "gmial.com": "gmail.com", "gamil.com": "gmail.com", "gmai.com": "gmail.com",
  "gmail.co": "gmail.com", "gmail.con": "gmail.com", "googlemail.co": "gmail.com",
  "yahooo.com": "yahoo.com", "yaho.com": "yahoo.com", "yahoo.con": "yahoo.com",
  "hotmial.com": "hotmail.com", "hotmal.com": "hotmail.com", "hotmail.con": "hotmail.com",
  "outlok.com": "outlook.com", "outlook.con": "outlook.com", "icloud.con": "icloud.com",
  "rediffmal.com": "rediffmail.com",
};
const BLOCKED_DOMAINS = new Set([
  "example.com", "example.org", "example.net", "test.com", "localhost",
  "mailinator.com", "tempmail.com", "10minutemail.com", "guerrillamail.com",
]);

/** Shared client + server validation. Normalizes trim/lowercase. */
export function validateEmail(input: unknown): EmailValidation {
  const email = typeof input === "string" ? input.trim().toLowerCase() : "";
  const fail = (error: string, suggestion?: string): EmailValidation =>
    ({ ok: false, email, error, ...(suggestion ? { suggestion } : {}) });
  if (!email) return fail("Enter your email address.");
  if (email.length > 254) return fail("That email address is too long.");
  if (/\s/.test(email)) return fail("Email addresses cannot contain spaces.");
  const parts = email.split("@");
  if (parts.length !== 2) return fail("Enter a valid email address, like you@example.com.");
  const [local, domain] = parts;
  if (!local || local.length > 64) return fail("Enter a valid email address.");
  if (local.startsWith(".") || local.endsWith(".") || local.includes(".."))
    return fail("Check the part before @ — dots cannot start, end, or repeat there.");
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local))
    return fail("Enter a valid email address.");
  if (!domain || domain.length > 253 || !domain.includes("."))
    return fail("Enter a complete domain, like gmail.com.");
  if (domain.startsWith(".") || domain.endsWith(".") || domain.includes(".."))
    return fail("Check the domain after @.");
  const labels = domain.split(".");
  if (labels.some((l) => !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(l)))
    return fail("Check the domain after @.");
  const tld = labels[labels.length - 1];
  if (!/^[a-z]{2,24}$/.test(tld)) return fail("Check the domain ending, like .com or .in.");
  if (BLOCKED_DOMAINS.has(domain))
    return fail("Use a real email address we can reach you at.");
  const corrected = TYPO_DOMAINS[domain];
  if (corrected) {
    const suggestion = `${local}@${corrected}`;
    return fail(`Did you mean ${suggestion}?`, suggestion);
  }
  return { ok: true, email };
}

export function waitlistMailto(email: string, plan = "pro", notify = WAITLIST_NOTIFY_EMAIL): string {
  const subject = encodeURIComponent(`Digital Daily ${plan === "b2b" ? "B2B pilot" : "Pro waitlist"} interest`);
  const body = encodeURIComponent(
    `Hi Shrikant,\n\nI am interested in Digital Daily ${plan === "b2b" ? "B2B pilot" : "Pro"}.\nMy email: ${email}\n\nPlease contact me with details.`,
  );
  return `mailto:${notify}?subject=${subject}&body=${body}`;
}
