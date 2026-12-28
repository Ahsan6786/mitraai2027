// ============================================================
// MITRA AI 2.0 — Logout API Route
// POST /api/auth/logout
// ============================================================

import { NextResponse } from 'next/server'
import { getClearCookieOptions } from '@/lib/session'

export async function POST() {
  const response = NextResponse.json(
    { success: true, message: 'Logged out successfully.' },
    { status: 200 }
  )
  response.cookies.set(getClearCookieOptions())
  return response
}
