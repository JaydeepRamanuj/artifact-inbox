// Shared by proxy.ts, route handlers and server actions. Web Crypto only, so it
// runs in any runtime.

export const SESSION_COOKIE = "inbox_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 90; // 90 days

const enc = new TextEncoder();

async function hmac(key: string, msg: string) {
  const k = await crypto.subtle.importKey(
    "raw",
    enc.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", k, enc.encode(msg));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) throw new Error("AUTH_SECRET must be set (16+ chars)");
  return s;
}

/** Cookie value for a logged-in browser. Changing APP_PASSWORD or AUTH_SECRET logs everyone out. */
export async function sessionToken() {
  return hmac(secret(), `session:${process.env.APP_PASSWORD ?? ""}`);
}

export async function isValidSession(value: string | undefined) {
  if (!value || !process.env.APP_PASSWORD) return false;
  return safeEqual(value, await sessionToken());
}

export function checkPassword(input: string) {
  const pw = process.env.APP_PASSWORD;
  return !!pw && safeEqual(input, pw);
}

/** MCP / API token: accepted from the URL path segment or an Authorization: Bearer header. */
export function isValidApiToken(token: string | undefined | null) {
  const t = process.env.MCP_SECRET;
  if (!t || t.length < 24 || !token) return false;
  return safeEqual(token, t);
}

export function bearer(req: Request) {
  const h = req.headers.get("authorization");
  return h?.toLowerCase().startsWith("bearer ") ? h.slice(7).trim() : null;
}
