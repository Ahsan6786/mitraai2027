// ============================================================
// MITRA AI 2.0 — Journey Validation Schemas
// ============================================================

import { z } from 'zod'

export const CreateJourneySchema = z.object({
  journeyType: z.string().min(1).max(50),
  title: z.string().min(1).max(100).optional(),
  reason: z.string().max(1000).optional().nullable(),
  targetDays: z.number().int().positive().default(30),
})

export type CreateJourneyInput = z.infer<typeof CreateJourneySchema>
