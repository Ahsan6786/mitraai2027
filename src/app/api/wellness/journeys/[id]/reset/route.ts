// ============================================================
// MITRA AI 2.0 — Journey Reset API
// POST /api/wellness/journeys/[id]/reset
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { resetJourney } from '@/lib/wellness/journeys'

export const dynamic = 'force-dynamic'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    const { id } = await params
    const body = await request.json().catch(() => ({}))

    const updated = await resetJourney(session.userId, id, body.reason)

    return NextResponse.json({
      success: true,
      journey: updated,
      message: 'Journey reset recorded supportively.',
    })
  } catch (error) {
    console.error('[POST /api/wellness/journeys/[id]/reset ERROR]', error)
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Failed to reset journey.' },
      { status: 500 }
    )
  }
}
