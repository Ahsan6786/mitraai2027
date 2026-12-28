// ============================================================
// MITRA AI 2.0 — Check-In Validation Schemas
// ============================================================

import { z } from 'zod'

export const CheckInInputSchema = z.object({
  journeyId: z.string().uuid().optional().nullable(),
  checkInDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  mood: z.string().max(50).optional().nullable(),
  energy: z.string().max(50).optional().nullable(),
  stress: z.string().max(50).optional().nullable(),
  status: z.enum(['COMPLETED', 'STRUGGLED', 'RELAPSED', 'MISSED']).default('COMPLETED'),
  notes: z.string().max(2000).optional().nullable(),
})

export type CheckInInput = z.infer<typeof CheckInInputSchema>
