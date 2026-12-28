// ============================================================
// MITRA AI 2.0 — Wellness Journeys API
// GET /api/wellness/journeys, POST /api/wellness/journeys
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import {
  getUserJourneys,
  createJourney,
  CreateJourneySchema,
} from '@/lib/wellness/journeys'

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

    const journeys = await getUserJourneys(session.userId)

    return NextResponse.json({
      success: true,
      journeys,
    })
  } catch (error) {
    console.error('[GET /api/wellness/journeys ERROR]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve journeys.' },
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
    const validation = CreateJourneySchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid journey payload.', details: validation.error.flatten() },
        { status: 400 }
      )
    }

    const journey = await createJourney(session.userId, validation.data)

    return NextResponse.json({
      success: true,
      journey,
      message: 'Journey created successfully.',
    })
  } catch (error) {
    console.error('[POST /api/wellness/journeys ERROR]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create journey.' },
      { status: 500 }
    )
  }
}
