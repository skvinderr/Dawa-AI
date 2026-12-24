import { z } from "zod";

export const ExtractedMedicineSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  probable_brand: z.string().optional().default(""),
  salt: z.string().optional().default(""),
  strength: z.string().optional().default(""),
  dosageForm: z.string().optional().default(""),
  frequency: z.string().optional().default(""),
  durationDays: z.number().int().positive().nullish().transform(v => v ?? null),
  instructions: z.string().optional().default(""),
  confidence: z.enum(["high", "medium", "low"]).default("low"),
  explanationEn: z.string().optional().default(""),
  explanationHi: z.string().optional().default(""),
});

export const PrescriptionExtractResponseSchema = z.object({
  doctorNotes: z.string().optional().default(""),
  patientInfo: z.string().optional().default(""),
  medicines: z.array(ExtractedMedicineSchema).min(1).max(50),
});

export type ExtractedMedicine = z.infer<typeof ExtractedMedicineSchema>;
