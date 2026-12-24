import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { PrescriptionExtractResponseSchema } from "@/lib/prescription";

export const dynamic = "force-dynamic";

const SYSTEM_PROMPT = `
Transcribe only explicitly written information. Never guess, infer or recommend.
For unclear medicines use "Unreadable" and low confidence. Use empty strings
for absent fields and null for missing durationDays. Leave explanations empty.
Return strictly a valid JSON object matching:
{
  "doctorNotes": "brief summary of doctor/hospital and clinical advice",
  "patientInfo": "patient name, age, diagnosis if readable",
  "medicines": [
    {
      "name": "string",
      "probable_brand": "string",
      "salt": "string",
      "strength": "string",
      "dosageForm": "string",
      "frequency": "string",
      "durationDays": null,
      "instructions": "string",
      "confidence": "high" | "medium" | "low",
      "explanationEn": "string",
      "explanationHi": "string"
    }
  ]
}
`;

export async function POST(req: NextRequest) {
  try {
    let base64Data = "";
    let mimeType = "image/jpeg";
    let isSample = false;

    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      isSample = formData.get("isSample") === "true";

      if (file && !isSample) {
        const buffer = await file.arrayBuffer();
        base64Data = Buffer.from(buffer).toString("base64");
        mimeType = file.type || "image/jpeg";
      }
    } else {
      const body = await req.json();
      base64Data = body.base64 || "";
      mimeType = body.mimeType || "image/jpeg";
      isSample = Boolean(body.isSample);
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim() || "";

    if (!apiKey || isSample || !base64Data) {
      return NextResponse.json({ success: false, error: "A readable prescription and OCR service are required." }, { status: apiKey ? 400 : 503 });
    }

    // Call Gemini API
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash",
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const promptPayload = [
      SYSTEM_PROMPT,
      {
        inlineData: {
          data: base64Data,
          mimeType: mimeType === "application/pdf" ? "application/pdf" : mimeType,
        },
      },
    ];

    let resultText = "";
    try {
      const result = await model.generateContent(promptPayload);
      resultText = result.response.text();
    } catch (genError: any) {
      console.warn("Gemini vision primary call failed, retrying once...", genError?.message);
      const fallbackModel = genAI.getGenerativeModel({
        model: "gemini-1.5-flash",
        generationConfig: { responseMimeType: "application/json", temperature: 0.1 },
      });
      const retryResult = await fallbackModel.generateContent(promptPayload);
      resultText = retryResult.response.text();
    }

    // Parse and validate with Zod
    const cleanJson = resultText.replace(/```json/g, "").replace(/```/g, "").trim();
    const rawParsed = JSON.parse(cleanJson);
    const validated = PrescriptionExtractResponseSchema.safeParse(rawParsed);

    if (validated.success) {
      const medicinesWithIds = validated.data.medicines.map((m, idx) => ({
        ...m,
        id: m.id || `rx-gemini-${idx + 1}-${Date.now()}`,
      }));

      return NextResponse.json({
        success: true,
        doctorNotes: validated.data.doctorNotes,
        patientInfo: validated.data.patientInfo,
        medicines: medicinesWithIds,
        isMocked: false,
        modelUsed: "gemini-2.0-flash",
      });
    } else {
      return NextResponse.json({ success: false, error: "Please upload a clearer image." }, { status: 422 });
    }
  } catch {
    return NextResponse.json({ success: false, error: "Prescription scan failed. Please retry." }, { status: 502 });
  }
}
