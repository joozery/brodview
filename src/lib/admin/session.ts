import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "bv_admin";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export type SessionPayload = { uid: string; exp: number };

function secret() {
  const value = process.env.ADMIN_SESSION_SECRET;
  if (!value || value.length < 32) {
    throw new Error("ADMIN_SESSION_SECRET is not set or shorter than 32 characters (see .env.example)");
  }
  return value;
}

const sign = (data: string) => createHmac("sha256", secret()).update(data).digest("base64url");

/** "<payload>.<signature>": tamper-proof but readable, so it holds only the admin id and expiry. */
export function createSessionToken(uid: string) {
  const payload: SessionPayload = { uid, exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE };
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${data}.${sign(data)}`;
}

export function readSessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;
  const expected = Buffer.from(sign(data));
  const actual = Buffer.from(sig);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  try {
    const payload = JSON.parse(Buffer.from(data, "base64url").toString()) as SessionPayload;
    return typeof payload.uid === "string" && payload.exp * 1000 > Date.now() ? payload : null;
  } catch {
    return null;
  }
}
