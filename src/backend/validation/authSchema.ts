// ============================================================
// MITRA AI 2.0 — Auth Validation Schemas
// ============================================================

import { z } from 'zod'

export const LoginSchema = z.object({
  email: z.string().email('Please enter a valid email address.').toLowerCase().trim(),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
})

export type LoginInput = z.infer<typeof LoginSchema>

export const SignupSchema = z.object({
  email: z.string().email('Please enter a valid email address.').toLowerCase().trim(),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  displayName: z.string().min(1, 'Please enter your name.').max(100).optional(),
})

export type SignupInput = z.infer<typeof SignupSchema>
