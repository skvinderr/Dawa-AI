import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
export { hashPassword, verifyPassword } from "./password";

export const SESSION_COOKIE_NAME = "dawa_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  userId: string;
  role: "CITIZEN" | "SHOPKEEPER" | "ADMIN";
  storeId?: string | null;
  exp: number;
}

function getSessionSecret(): string {
  const key = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;
  if (!key || key.length < 32) throw new Error("Set AUTH_SECRET to a random secret of at least 32 characters");
  return key;
}

export function signSessionToken(payload: Omit<SessionPayload, "exp">): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), "utf8").toString("base64url");
  const signature = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;

  try {
    const expectedSig = crypto
      .createHmac("sha256", getSessionSecret())
      .update(encoded)
      .digest("base64url");

    const sigBuf = Buffer.from(signature, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }

    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionPayload;

    if (!parsed.userId || !parsed.role || !Number.isFinite(parsed.exp) || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getSessionFromCookies(): SessionPayload | null {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    return verifySessionToken(token);
  } catch {
    return null;
  }
}

export function setSessionCookie(
  res: NextResponse,
  payload: Omit<SessionPayload, "exp">
): void {
  const token = signSessionToken(payload);
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export function serializeAuthUser(user: {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  role: string;
  age: number;
  annualIncome?: number | null;
  category?: string | null;
  displayCategory?: string | null;
  condition?: string | null;
  schemeSummary?: string | null;
  district: string;
  designation?: string | null;
  department?: string | null;
  jurisdiction?: string | null;
  hasChronicCondition?: boolean;
  savedTotal: number;
  isDemoAccount?: boolean;
  storeId?: string | null;
  store?: {
    id: string;
    name: string;
    type: string;
    area: string;
    address: string;
    phone: string;
    licenseNo?: string | null;
  } | null;
}) {
  const normalizedRole =
    user.role === "SHOPKEEPER"
      ? "shopkeeper"
      : user.role === "ADMIN"
      ? "admin"
      : "citizen";

  return {
    id: user.id,
    name: normalizedRole === "shopkeeper" && user.store ? user.store.name : user.name,
    ownerName: user.name,
    role: normalizedRole as "citizen" | "shopkeeper" | "admin",
    phone: user.phone,
    email: user.email || undefined,
    age: user.age,
    annualIncome: user.annualIncome ?? undefined,
    category: user.displayCategory || user.category || "Citizen",
    rawCategory: user.category || "GENERAL",
    condition: user.condition || (user.hasChronicCondition ? "Chronic Care" : "General Care"),
    scheme: user.schemeSummary || "Jan Aushadhi & UP Health Schemes",
    district: user.district,
    hasChronicCondition: Boolean(user.hasChronicCondition),
    savedTotal: Number((user.savedTotal || 0).toFixed(2)),
    isDemoAccount: Boolean(user.isDemoAccount),
    storeId: user.store?.id || user.storeId || undefined,
    storeName: user.store?.name || undefined,
    storeType: user.store?.type || undefined,
    license: user.store?.licenseNo || undefined,
    area: user.store ? `${user.store.area}, Lucknow` : undefined,
    designation: user.designation || undefined,
    department: user.department || undefined,
    jurisdiction: user.jurisdiction || undefined,
  };
}
