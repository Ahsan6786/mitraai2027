// ============================================================
// MITRA AI 2.0 — Auth Utilities
// ============================================================

import bcrypt from 'bcryptjs'
import { SignJWT, jwtVerify } from 'jose'
import type { SessionPayload } from '@/types'

const SALT_ROUNDS = 12

// ── Password Hashing ──────────────────────────────────────
export async function hashPassword(plainPassword: string): Promise<string> {
  return bcrypt.hash(plainPassword, SALT_ROUNDS)
}

export async function verifyPassword(
  plainPassword: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(plainPassword, hash)
}

export { createToken, verifyToken } from './jwt'

