// Cloudflare Turnstile on the two forms that reach a person or send mail
// (contact and guestbook). It is one more layer on top of the honeypot,
// the minimum time, the link cap, the rate limits and the guestbook's AI
// moderation, not a replacement for any of them. Off unless both keys are
// set, so a deploy without them behaves exactly as before.
//
// The widget only issues tokens for hostnames listed on it in the
// Cloudflare dashboard. Add danoh.com there BEFORE setting the keys here,
// or every real visitor's form will be refused.

export function turnstileSiteKey(): string | null {
  return process.env.TURNSTILE_SITE_KEY && process.env.TURNSTILE_SECRET_KEY
    ? process.env.TURNSTILE_SITE_KEY
    : null;
}

/**
 * True when the check passes or is switched off. A missing or rejected
 * token fails. If Cloudflare cannot be reached the form is let through:
 * the other layers still apply, and losing a real message to someone
 * else's outage is the worse failure.
 */
export async function verifyTurnstile(
  token: unknown,
  ip: string | null,
): Promise<boolean> {
  if (!turnstileSiteKey()) return true;
  if (typeof token !== "string" || token.length < 10 || token.length > 4096) {
    return false;
  }
  try {
    const body = new URLSearchParams({
      secret: process.env.TURNSTILE_SECRET_KEY as string,
      response: token,
    });
    if (ip) body.set("remoteip", ip);
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      { method: "POST", body, signal: AbortSignal.timeout(6000) },
    );
    if (!res.ok) {
      console.warn(`[turnstile] verify answered ${res.status}, letting it through`);
      return true;
    }
    return ((await res.json()) as { success?: boolean }).success === true;
  } catch (err) {
    console.warn("[turnstile] verify unreachable, letting it through", err);
    return true;
  }
}
