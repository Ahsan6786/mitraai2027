// ============================================================
// MITRA AI 2.0 — First-Login Onboarding API
// POST /api/onboarding, GET /api/onboarding
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import {
  OnboardingInputSchema,
  saveOnboardingProfile,
  getWellnessProfile,
} from '@/lib/wellness/profile'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    const profile = await getWellnessProfile(session.userId)

    return NextResponse.json({
      success: true,
      onboardingCompleted: profile?.onboardingCompleted || false,
      profile,
    })
  } catch (error) {
    console.error('[GET /api/onboarding ERROR]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve onboarding status.' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validation = OnboardingInputSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Please fill in the required onboarding details.',
          details: validation.error.flatten(),
        },
        { status: 400 }
      )
    }

    const saved = await saveOnboardingProfile(session.userId, validation.data)

    return NextResponse.json({
      success: true,
      message: 'Onboarding completed successfully.',
      profile: saved.profile,
      recommendation: saved.recommendation,
    })
  } catch (error) {
    console.error('[POST /api/onboarding ERROR]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to save onboarding profile.' },
      { status: 500 }
    )
  }
}

