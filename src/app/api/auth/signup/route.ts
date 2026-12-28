// ============================================================
// MITRA AI 2.0 — Signup API Route
// POST /api/auth/signup
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { signupSchema } from '@/lib/validations/auth'
import { hashPassword, createToken } from '@/lib/auth'
import { getSessionCookieOptions } from '@/lib/session'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate input
    const parsed = signupSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      )
    }

    const { fullName, email, password } = parsed.data

    // Check for duplicate email
    const existing = await db.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'An account with this email already exists.' },
        { status: 409 }
      )
    }

    // Hash password
    const passwordHash = await hashPassword(password)

    // Create user + profile in a transaction
    const user = await db.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email,
          passwordHash,
          role: 'USER', // Always USER for normal signup
        },
      })
      await tx.userProfile.create({
        data: {
          userId: newUser.id,
          displayName: fullName,
        },
      })
      return newUser
    })

    // Create JWT session
    const token = await createToken({
      userId: user.id,
      email: user.email,
      role: user.role as 'USER' | 'COUNSELLOR' | 'ADMIN',
    })

    // Set HTTP-only cookie
    const cookieOptions = getSessionCookieOptions(token)
    const response = NextResponse.json(
      { success: true, message: 'Account created successfully.' },
      { status: 201 }
    )
    response.cookies.set(cookieOptions)
    return response
  } catch (error) {
    console.error('[SIGNUP ERROR]', error)
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    )
  }
}
