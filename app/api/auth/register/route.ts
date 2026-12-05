import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { hashPassword, serializeAuthUser, setSessionCookie } from "@/lib/auth";
import { getAreaCoordinates } from "@/lib/locations";

export const dynamic = "force-dynamic";

const RegisterSchema = z.object({
  role: z.enum(["CITIZEN", "SHOPKEEPER"]).default("CITIZEN"),
  name: z.string().trim().min(2, "Full name is required"),
  phone: z.string().trim().min(8, "Valid phone number is required"),
  email: z.string().trim().email("Valid email address required").optional().or(z.literal("")),
  password: z.string().min(6, "Password must be at least 6 characters"),
  // Citizen fields
  age: z.coerce.number().int().min(1).max(120).optional().default(30),
  category: z.string().trim().optional().default("GENERAL"),
  annualIncome: z.coerce.number().nonnegative().optional(),
  district: z.string().trim().optional().default("Lucknow"),
  condition: z.string().trim().optional(),
  hasChronicCondition: z.boolean().optional().default(false),
  // Chemist store fields
  storeName: z.string().trim().optional(),
  storeType: z.enum(["PRIVATE", "JAN_AUSHADHI", "HOSPITAL"]).optional().default("PRIVATE"),
  area: z.string().trim().optional().default("Hazratganj"),
  address: z.string().trim().optional(),
  licenseNo: z.string().trim().optional(),
  openHours: z.string().trim().optional(),
  open24x7: z.boolean().optional().default(false),
});

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json();
    const parsed = RegisterSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Invalid registration details",
        },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const cleanEmail = input.email ? input.email.toLowerCase() : null;

    if (input.role === "SHOPKEEPER") {
      if (!input.storeName || input.storeName.length < 3) {
        return NextResponse.json(
          { success: false, error: "Medical store name is required (min 3 characters)" },
          { status: 400 }
        );
      }
      if (!input.address || input.address.length < 5) {
        return NextResponse.json(
          { success: false, error: "Store street address is required" },
          { status: 400 }
        );
      }
    }

    // Check duplicate phone or email
    const existingPhone = await db.user.findUnique({ where: { phone: input.phone } });
    if (existingPhone) {
      return NextResponse.json(
        { success: false, error: "An account with this phone number already exists. Please sign in." },
        { status: 409 }
      );
    }

    if (cleanEmail) {
      const existingEmail = await db.user.findUnique({ where: { email: cleanEmail } });
      if (existingEmail) {
        return NextResponse.json(
          { success: false, error: "An account with this email already exists. Please sign in." },
          { status: 409 }
        );
      }
    }

    const passwordHash = hashPassword(input.password);

    const createdUser = await db.$transaction(async (tx) => {
      let createdStoreId: string | null = null;

      if (input.role === "SHOPKEEPER") {
        const areaCoords = getAreaCoordinates(input.area);
        // Small deterministic offset so new stores in the same zone remain distinct on the map
        const jitterLat = Number((areaCoords.lat + (Math.random() - 0.5) * 0.004).toFixed(5));
        const jitterLng = Number((areaCoords.lng + (Math.random() - 0.5) * 0.004).toFixed(5));
        const hours = input.open24x7
          ? "24 Hours Open"
          : input.openHours || "08:30 AM - 10:00 PM";

        const store = await tx.store.create({
          data: {
            name: input.storeName!,
            type: input.storeType,
            area: input.area || "Hazratganj",
            address: input.address!,
            lat: jitterLat,
            lng: jitterLng,
            phone: input.phone,
            ownerName: input.name,
            openHours: hours,
            licenseNo:
              input.licenseNo ||
              `UP/LKO/RET/${new Date().getFullYear()}/${Math.floor(100 + Math.random() * 900)}`,
            open24x7: input.open24x7,
            coldChainVerified: input.storeType !== "PRIVATE" || input.open24x7,
            isVerified: true,
          },
        });
        createdStoreId = store.id;
      }

      const user = await tx.user.create({
        data: {
          name: input.name,
          phone: input.phone,
          email: cleanEmail,
          passwordHash,
          isDemoAccount: false,
          role: input.role,
          storeId: createdStoreId,
          age: input.age,
          category: input.category,
          displayCategory: input.category,
          annualIncome: input.annualIncome ?? null,
          district: input.district || "Lucknow",
          hasChronicCondition: input.hasChronicCondition,
          condition: input.condition || (input.hasChronicCondition ? "Chronic Condition" : "General Care"),
          schemeSummary:
            input.category === "BPL"
              ? "Ayushman Bharat PM-JAY & Jan Aushadhi"
              : input.age >= 70
              ? "Ayushman Vay Vandana (70+)"
              : "PMBJP Jan Aushadhi Generic Savings",
          savedTotal: 0,
        },
        include: {
          store: true,
        },
      });

      return user;
    });

    const serialized = serializeAuthUser(createdUser);
    const res = NextResponse.json({
      success: true,
      user: serialized,
    });

    setSessionCookie(res, {
      userId: createdUser.id,
      role: createdUser.role as "CITIZEN" | "SHOPKEEPER" | "ADMIN",
      storeId: createdUser.storeId,
    });

    return res;
  } catch (error) {
    console.error("Register API error:", error);
    return NextResponse.json(
      { success: false, error: "Could not complete registration. Please try again." },
      { status: 500 }
    );
  }
}
