import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const featuredMeds = await db.medicine.findMany({
      where: { isFeatured: true },
      include: {
        salts: {
          include: { salt: true },
        },
        inventory: {
          where: { quantity: { gt: 0 }, expiryDate: { gt: new Date() }, store: { isVerified: true } },
          orderBy: { sellingPrice: "asc" },
          take: 1,
        },
      },
      orderBy: { featuredOrder: "asc" },
    });

    // Fetch branded counterparts sharing salts to compute real MRP savings
    const saltIds = Array.from(
      new Set(featuredMeds.flatMap((m) => m.salts.map((s) => s.saltId)))
    );

    const brandedCounterparts = saltIds.length
      ? await db.medicine.findMany({
          where: {
            isGeneric: false,
            isJanAushadhi: false,
            salts: {
              some: {
                saltId: { in: saltIds },
              },
            },
          },
          include: {
            salts: true,
          },
          orderBy: { mrp: "desc" },
        })
      : [];

    const colorThemes = [
      { bottleColor: "bg-amber-900/10 border-amber-900/20", labelColor: "bg-amber-50 text-amber-900" },
      { bottleColor: "bg-teal-900/10 border-teal-900/20", labelColor: "bg-teal-50 text-teal-900" },
      { bottleColor: "bg-blue-900/10 border-blue-900/20", labelColor: "bg-blue-50 text-blue-900" },
      { bottleColor: "bg-emerald-900/10 border-emerald-900/20", labelColor: "bg-emerald-50 text-emerald-900" },
    ];

    const products = featuredMeds.map((med, idx) => {
      const firstSalt = med.salts[0];
      const counterpart = firstSalt
        ? brandedCounterparts.find((b) =>
            b.dosageForm === med.dosageForm && b.packSize === med.packSize &&
            b.salts.length === med.salts.length && med.salts.every(s =>
              b.salts.some(bs => bs.saltId === s.saltId && bs.strength === s.strength))
          )
        : undefined;

      const bestInventoryPrice =
        med.inventory.length > 0 ? med.inventory[0].sellingPrice : med.mrp;
      const refMrp = counterpart && counterpart.mrp > bestInventoryPrice ? counterpart.mrp : med.mrp;
      const savingsPct =
        refMrp > bestInventoryPrice
          ? `${Math.round(((refMrp - bestInventoryPrice) / refMrp) * 100)}%`
          : "0%";

      const saltLabel = med.salts
        .map((s) => `${s.salt.name} ${s.strength}`)
        .join(" + ");

      const theme = colorThemes[idx % colorThemes.length];

      return {
        id: med.id,
        category: med.featuredCategory || "ESSENTIAL MEDICINE",
        name: firstSalt ? `${firstSalt.salt.name} ${firstSalt.strength}` : med.brandName,
        brandName: med.brandName,
        brandEquivalent:
          med.brandEquivalent ||
          (counterpart ? `${counterpart.brandName} Generic` : med.brandName),
        brandedName: counterpart?.brandName || med.brandName,
        price: Number(bestInventoryPrice.toFixed(1)),
        mrp: Number(refMrp.toFixed(1)),
        savings: savingsPct,
        salt: saltLabel,
        query: firstSalt?.salt.name || med.brandName,
        bottleColor: theme.bottleColor,
        labelColor: theme.labelColor,
      };
    });

    const totalStores = await db.store.count();

    return NextResponse.json({
      success: true,
      totalStores,
      products,
    });
  } catch (error) {
    console.error("Featured catalog API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load featured catalog" },
      { status: 500 }
    );
  }
}
