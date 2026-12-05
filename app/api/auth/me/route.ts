import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionFromCookies, serializeAuthUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = getSessionFromCookies();
    if (!session) {
      return NextResponse.json({ authenticated: false, user: null });
    }

    const user = await db.user.findUnique({
      where: { id: session.userId },
      include: { store: true },
    });

    if (!user) {
      return NextResponse.json({ authenticated: false, user: null });
    }

    const completedOrders = await db.order.findMany({
      where: { userId: user.id, status: "COMPLETED" },
      select: { savings: true },
    });
    const orderSavings = completedOrders.reduce((acc, o) => acc + Math.max(0, o.savings), 0);

    return NextResponse.json({
      authenticated: true,
      user: serializeAuthUser({
        ...user,
        savedTotal: Math.max(user.savedTotal || 0, orderSavings),
      }),
    });
  } catch (error) {
    console.error("Auth me API error:", error);
    return NextResponse.json({ authenticated: false, user: null });
  }
}
