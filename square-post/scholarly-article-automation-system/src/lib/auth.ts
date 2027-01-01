import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "si_admin_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function adminPassword(): string {
  return process.env.ADMIN_PASSWORD ?? "";
}

export function adminConfigured(): boolean {
  return adminPassword().length > 0;
}

function sign(value: string): string {
  return createHmac("sha256", adminPassword() || "unset").update(value).digest("hex");
}

export function makeSessionToken(now = Date.now()): string {
  const issued = String(now);
  return `${issued}.${sign(issued)}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token || !adminConfigured()) return false;
  const [issued, signature] = token.split(".");
  if (!issued || !signature) return false;
  const expected = sign(issued);
  if (expected.length !== signature.length) return false;
  if (!timingSafeEqual(Buffer.from(expected), Buffer.from(signature))) return false;
  const age = Date.now() - Number(issued);
  return Number.isFinite(age) && age >= 0 && age < MAX_AGE_SECONDS * 1000;
}

export function passwordMatches(input: string): boolean {
  const expected = adminPassword();
  if (!expected) return false;
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(ADMIN_COOKIE)?.value);
}

export async function signIn(): Promise<void> {
  const store = await cookies();
  store.set(ADMIN_COOKIE, makeSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function signOut(): Promise<void> {
  const store = await cookies();
  store.set(ADMIN_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export function unauthorized(): Response {
  return Response.json({ ok: false, error: "Not signed in." }, { status: 401 });
}
