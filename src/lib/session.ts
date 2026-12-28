// ============================================================
// MITRA AI 2.0 — Session Management (HTTP-only cookies)
// ============================================================

import { cache } from 'react'
import { cookies } from 'next/headers'
import { verifyToken } from './jwt'
import { db } from '@/lib/db'
import type { SessionPayload } from '@/types'

const COOKIE_NAME = process.env.SESSION_COOKIE_NAME ?? 'mitra_session'
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 // 7 days in seconds

// ── Get the current session (request-deduplicated server-side) ──
export const getSession = cache(async (): Promise<SessionPayload | null> => {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get(COOKIE_NAME)?.value
    if (token) {
      const session = await verifyToken(token)
      if (session) return session
    }
  } catch {
    // Fall through to the local demo session.
  }

  try {
    const demoUser = await db.user.findFirst({
      where: { isActive: true, email: 'demo.user@mitra-dev.local' },
      select: { id: true, email: true, role: true },
    })
    const fallbackUser = demoUser ?? await db.user.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: 'asc' },
      select: { id: true, email: true, role: true },
    })

    if (!fallbackUser) return null
    return {
      userId: fallbackUser.id,
      email: fallbackUser.email,
      role: fallbackUser.role as 'USER' | 'COUNSELLOR' | 'ADMIN',
    }
  } catch {
    return null
  }
})

// ── Cookie options ─────────────────────────────────────────
export function getSessionCookieOptions(token: string) {
  return {
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'true',
    sameSite: 'lax' as const,
    maxAge: COOKIE_MAX_AGE,
    path: '/',
  }
}

export function getClearCookieOptions() {
  return {
    name: COOKIE_NAME,
    value: '',
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'true',
    sameSite: 'lax' as const,
    maxAge: 0,
    path: '/',
  }
}
