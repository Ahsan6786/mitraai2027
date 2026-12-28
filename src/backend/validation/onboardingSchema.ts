// ============================================================
// MITRA AI 2.0 — Onboarding Validation Schemas
// ============================================================

import { z } from 'zod'

export const OnboardingInputSchema = z.object({
  preferredName: z.string().min(1, 'Please enter your preferred name.').max(100),
  ageRange: z.string().max(50).optional().nullable(),
  gender: z.string().max(50).optional().nullable(),
  currentMood: z.string().max(100).optional().nullable(),
  wellnessAreas: z.array(z.string()).default([]),
  wellnessGoals: z.array(z.string()).default([]),
  challenges: z.array(z.string()).default([]),
  primaryGoal: z.string().max(200).optional().nullable(),
  biggestChallenge: z.string().max(200).optional().nullable(),
  confidenceLevel: z.string().max(100).optional().nullable(),
  focusLevel: z.string().max(100).optional().nullable(),
  sleepQuality: z.string().max(100).optional().nullable(),
  stressLevel: z.string().max(100).optional().nullable(),
  motivationLevel: z.string().max(100).optional().nullable(),
  secondaryGoals: z.array(z.string()).default([]),
  checkInFrequency: z.enum(['light', 'balanced', 'focused', '']).default('balanced').transform(v => v || 'balanced'),
  desiredChange: z.string().max(2000).optional().nullable(),
  motivation: z.string().max(2000).optional().nullable(),
  onboardingResponses: z.record(z.any()).optional().nullable(),
})

export type OnboardingInput = z.infer<typeof OnboardingInputSchema>

