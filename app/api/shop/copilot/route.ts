import { ownedStore, denied } from "@/lib/access";
import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const owned = await ownedStore();
    if (!owned) return denied();
    const body = await request.json();
    const { storeId, question = "What should I stock this week?" } = body;

    if (storeId !== owned) return denied();
    const store = await db.store.findUnique({
          where: { id: storeId },
          include: {
            inventory: {
              include: {
                medicine: true,
              },
            },
          },
        });

    if (!store) {
      return NextResponse.json(
        { success: false, error: "Store not found" },
        { status: 404 }
      );
    }

    // Gather local demand signals in this area
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const localSearches = await db.searchEvent.findMany({
      where: {
        area: store.area,
        createdAt: { gte: sevenDaysAgo },
      },
      include: {
        medicine: true,
      },
      take: 50,
    });

    const topQueries = Array.from(
      new Set(localSearches.map((s) => s.medicine?.brandName).filter(Boolean))
    ).slice(0, 5);

    const outOfStockItems = store.inventory
      .filter((i) => i.quantity === 0)
      .map((i) => i.medicine.brandName)
      .slice(0, 5);

    const nearExpiryItems = store.inventory
      .filter((i) => {
        const diff = new Date(i.expiryDate).getTime() - Date.now();
        return diff > 0 && diff <= 60 * 24 * 3600 * 1000;
      })
      .map((i) => i.medicine.brandName);

    const apiKey = process.env.GEMINI_API_KEY;
    let answer = "";
    let source = "rule_based";

    if (apiKey) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        const prompt = `
You are the AI Inventory & Commercial Copilot for a retail chemist in Lucknow, Uttar Pradesh.
STORE CONTEXT:
- Pharmacy: ${store.name} (${store.type})
- Area: ${store.area}, Lucknow
- Recent catalogue searches in ${store.area}: ${topQueries.join(", ") || "Insufficient data"}
- Currently Out of Stock in this Shop: ${outOfStockItems.join(", ") || "None"}
- Batches Expiring in <60 Days: ${nearExpiryItems.join(", ") || "None"}

USER QUESTION: "${question}"

Describe observed inventory facts only. Never infer disease outbreaks, treatment, substitutions, or specific ordering quantities.
`;

        const result = await model.generateContent(prompt);
        answer = result.response.text().trim();
        source = "gemini_copilot";
      } catch (err) {
        console.warn("Gemini copilot error, falling back to rule engine:", err);
      }
    }

    // Rule-based fallback if Gemini API is missing or fails
    if (!answer) {
      answer = `Review inventory: ${outOfStockItems.length} zero-stock batches flagged, ${nearExpiryItems.length} batches approaching expiry. No outbreak inference available.`;
    }

    return NextResponse.json({
      success: true,
      source,
      storeName: store.name,
      area: store.area,
      answer,
    });
  } catch (error) {
    console.error("Copilot error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate copilot response" },
      { status: 500 }
    );
  }
}
