// Shared admin auth, used by src/middleware.ts (edge runtime) and by server
// components such as the article page (node runtime). Web Crypto only, so the
// same code runs in both, on Vercel and later on Lambda.

export const ADMIN_COOKIE = "yai_admin";
export const ADMIN_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

const SESSION_LABEL = "yuvarajai-admin-session-v1";
const encoder = new TextEncoder();

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Constant-time comparison, so response timing doesn't reveal how much of a
// secret matched.
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// The session cookie holds an HMAC of a fixed label keyed by ADMIN_PASSWORD,
// never the password itself. Changing ADMIN_PASSWORD logs out every session.
export async function adminSessionToken(): Promise<string | null> {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(SESSION_LABEL));
  return toHex(sig);
}

export async function isValidAdminCookie(value: string | undefined): Promise<boolean> {
  if (!value) return false;
  const expected = await adminSessionToken();
  return expected !== null && safeEqual(value, expected);
}
