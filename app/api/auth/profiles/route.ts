import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [citizens, stores, admins] = await Promise.all([
      db.user.findMany({
        where: { role: "CITIZEN" },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          name: true,
          age: true,
          phone: true,
          category: true,
          displayCategory: true,
          condition: true,
          schemeSummary: true,
          district: true,
          savedTotal: true,
          hasChronicCondition: true,
        },
      }),
      db.store.findMany({
        take: 10,
        orderBy: [{ type: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          name: true,
          type: true,
          area: true,
          phone: true,
          licenseNo: true,
          address: true,
          openHours: true,
        },
      }),
      db.user.findMany({
        where: { role: "ADMIN" },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          name: true,
          phone: true,
          designation: true,
          department: true,
          jurisdiction: true,
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      citizens: citizens.map((c) => ({
        id: c.id,
        name: c.name,
        age: c.age,
        category: c.displayCategory || c.category || "Citizen",
        phone: c.phone,
        condition: c.condition || (c.hasChronicCondition ? "Chronic Care" : "General Care"),
        scheme: c.schemeSummary || "Jan Aushadhi & UP Health Schemes",
        district: c.district,
        savedTotal: c.savedTotal,
      })),
      stores: stores.map((s) => ({
        id: s.id,
        name: s.name,
        type: s.type,
        license: s.licenseNo || "UP/LKO/PHARM/VERIFIED",
        area: `${s.area}, Lucknow`,
        phone: s.phone,
        address: s.address,
      })),
      admins: admins.map((a) => ({
        id: a.id,
        name: a.name,
        phone: a.phone,
        designation: a.designation || "Public Health Officer",
        department: a.department || "Directorate of Medical & Health Services, UP",
        jurisdiction: a.jurisdiction || "Lucknow District",
      })),
    });
  } catch (error) {
    console.error("Auth profiles API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load database user and pharmacy profiles" },
      { status: 500 }
    );
  }
}
