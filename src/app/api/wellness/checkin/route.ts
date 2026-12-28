// ============================================================
// MITRA AI 2.0 — Daily Wellness Check-In API
// POST /api/wellness/checkin
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { CheckInInputSchema, recordDailyCheckIn } from '@/lib/wellness/checkins'

export const dynamic = 'force-dynamic'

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
    const validation = CheckInInputSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid check-in payload.', details: validation.error.flatten() },
        { status: 400 }
      )
    }

    const result = await recordDailyCheckIn(session.userId, validation.data)

    return NextResponse.json({
      success: true,
      message: 'Check-in recorded successfully.',
      data: result,
    })
  } catch (error) {
    console.error('[POST /api/wellness/checkin ERROR]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to record check-in.' },
      { status: 500 }
    )
  }
}
