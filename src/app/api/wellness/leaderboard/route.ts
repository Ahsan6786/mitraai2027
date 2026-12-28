// ============================================================
// MITRA AI 2.0 — Wellness Leaderboard API
// GET /api/wellness/leaderboard
// ============================================================

import { NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { getLeaderboard } from '@/lib/wellness/leaderboard'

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

    const data = await getLeaderboard(session.userId)

    return NextResponse.json({
      success: true,
      data,
    })
  } catch (error) {
    console.error('[GET /api/wellness/leaderboard ERROR]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve leaderboard data.' },
      { status: 500 }
    )
  }
}
