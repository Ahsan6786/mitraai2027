// ============================================================
// MITRA AI 2.0 — Login API Route
// POST /api/auth/login
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { loginSchema } from '@/lib/validations/auth'
import { verifyPassword, createToken } from '@/lib/auth'
import { getSessionCookieOptions } from '@/lib/session'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate input
    const parsed = loginSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password.' },
        { status: 400 }
      )
    }

    const { email, password } = parsed.data

    // Find user
    const user = await db.user.findUnique({
      where: { email },
      include: { profile: true },
    })

    // Generic error — don't reveal if email exists
    if (!user || !user.isActive) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password.' },
        { status: 401 }
      )
    }

    // Verify password
    const passwordValid = await verifyPassword(password, user.passwordHash)
    if (!passwordValid) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password.' },
        { status: 401 }
      )
    }

    // Create JWT session
    const token = await createToken({
      userId: user.id,
      email: user.email,
      role: user.role as 'USER' | 'COUNSELLOR' | 'ADMIN',
    })

    const cookieOptions = getSessionCookieOptions(token)
    const response = NextResponse.json(
      {
        success: true,
        user: {
          id: user.id,
          email: user.email,
          role: user.role as 'USER' | 'COUNSELLOR' | 'ADMIN',
          displayName: user.profile?.displayName ?? null,
        },
      },
      { status: 200 }
    )
    response.cookies.set(cookieOptions)
    return response
  } catch (error) {
    console.error('[LOGIN ERROR]', error)
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    )
  }
}
