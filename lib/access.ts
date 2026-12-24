import { NextResponse } from "next/server";
import { db } from "./db";
import { getSessionFromCookies, type SessionPayload } from "./auth";
import { demoEnabled } from "./demo";

export function denied() {
  return NextResponse.json({ success: false, error: "Access denied" }, { status: 403 });
}

export async function actor(role?: SessionPayload["role"]) {
  const session = getSessionFromCookies();
  if (!session || (role && session.role !== role)) return null;
  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: { id: true, role: true, storeId: true, isDemoAccount: true },
  });
  if (!user || user.role !== session.role || (user.isDemoAccount && !demoEnabled)) return null;
  return user;
}

export async function ownedStore() {
  return (await actor("SHOPKEEPER"))?.storeId ?? null;
}
