import { demoEnabled } from "@/lib/demo";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { serializeAuthUser, setSessionCookie, verifyPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { demoRole, identifier, password, roleFilter } = body as {
      demoRole?: "CITIZEN" | "SHOPKEEPER" | "ADMIN";
      identifier?: string;
      password?: string;
      roleFilter?: "CITIZEN" | "SHOPKEEPER" | "ADMIN";
    };

    let user = null;

    if (demoRole) {
      if (!demoEnabled || !["CITIZEN","SHOPKEEPER","ADMIN"].includes(demoRole)) {
        return NextResponse.json({ success: false, error: "Demo disabled" }, { status: 403 });
      }
      // Allow single-click test login ONLY for the single designated demo user per role
      user = await db.user.findFirst({
        where: {
          role: demoRole,
          isDemoAccount: true,
        },
        include: { store: true },
        orderBy: { createdAt: "asc" },
      });



      if (!user) {
        return NextResponse.json(
          { success: false, error: `No demo test account found for role ${demoRole}` },
          { status: 404 }
        );
      }
    } else {
      const cleanIdentifier = identifier?.trim() || "";
      if (!cleanIdentifier || !password) {
        return NextResponse.json(
          { success: false, error: "Phone or email and password are required" },
          { status: 400 }
        );
      }

      user = await db.user.findFirst({
        where: {
          ...(roleFilter ? { role: roleFilter } : {}),
          OR: [
            { phone: cleanIdentifier },
            { email: { equals: cleanIdentifier.toLowerCase(), mode: "insensitive" } },
          ],
        },
        include: { store: true },
      });

      if (!user || (user.isDemoAccount && !demoEnabled) || !verifyPassword(password, user.passwordHash)) {
        return NextResponse.json(
          { success: false, error: "Invalid phone/email or password" },
          { status: 401 }
        );
      }
    }

    // Compute live savings from completed orders for accurate session snapshot
    const completedOrders = await db.order.findMany({
      where: { userId: user.id, status: "COMPLETED" },
      select: { savings: true },
    });
    const computedSavings = completedOrders.reduce((acc, o) => acc + Math.max(0, o.savings), 0);
    const effectiveSavedTotal = Math.max(user.savedTotal || 0, computedSavings);

    const serialized = serializeAuthUser({
      ...user,
      savedTotal: effectiveSavedTotal,
    });

    const res = NextResponse.json({
      success: true,
      user: serialized,
    });

    setSessionCookie(res, {
      userId: user.id,
      role: user.role as "CITIZEN" | "SHOPKEEPER" | "ADMIN",
      storeId: user.storeId,
    });

    return res;
  } catch (error) {
    console.error("Login API error:", error);
    return NextResponse.json(
      { success: false, error: "Login failed. Please try again." },
      { status: 500 }
    );
  }
}
