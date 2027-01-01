import { NextResponse } from "next/server";
import { actor } from "@/lib/access";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  if (!(await actor("CITIZEN"))) return NextResponse.json({}, { status: 401 });
  try {
    const form = await req.formData();
    const code = String(form.get("code") || "").trim();
    let id = "";
    const brand = String(form.get("brand") || "").trim().slice(0, 80);
    if (code) {
      if (!/^(?:\d{8}|\d{12,14})$/.test(code)) return NextResponse.json({}, { status: 400 });
      const map = JSON.parse(process.env.MEDICINE_GTIN_MAP || "{}");
      id = map[code];
      if (typeof id !== "string" || !id) return NextResponse.json({ items: [], code });
    }
    if (!id && (brand.length < 2 || /[%_\\]/.test(brand))) return NextResponse.json({ items: [] });
    const items = await db.medicine.findMany({
      where: id ? { id } : { brandName: { contains: brand, mode: "insensitive" } },
      select: { id: true, brandName: true, manufacturer: true, dosageForm: true,
        salts: { select: { strength: true, salt: { select: { name: true } } } } },
      orderBy: { brandName: "asc" }, take: 10
    });
    return NextResponse.json({ items, brand, code });
  } catch {
    return NextResponse.json({}, { status: 502 });
  }
}
