// ============================================================
// MITRA AI 2.0 — Hourly Notifications Cron / Trigger API
// GET /api/notifications/hourly, POST /api/notifications/hourly
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { runHourlyCheck } from '@/lib/notifications/scheduler'
import { getSession } from '@/lib/session'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  return handleTrigger(request)
}

export async function POST(request: NextRequest) {
  return handleTrigger(request)
}

async function handleTrigger(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const key = searchParams.get('key') || request.headers.get('x-cron-key')
    const cronSecret = process.env.CRON_SECRET

    // If CRON_SECRET is configured, check authorization
    if (cronSecret && key !== cronSecret) {
      // Also allow authenticated ADMIN users to trigger
      const session = await getSession()
      if (!session || session.role !== 'ADMIN') {
        return NextResponse.json(
          { success: false, error: 'Unauthorized. Invalid cron secret key.' },
          { status: 401 }
        )
      }
    }

    const result = await runHourlyCheck()

    return NextResponse.json({
      success: result.executed,
      message: result.executed
        ? 'Hourly notifications dispatched successfully.'
        : `Hourly notification check skipped: ${result.reason}`,
      stats: result.stats,
    })
  } catch (error) {
    console.error('[API /api/notifications/hourly ERROR]', error)
    return NextResponse.json(
      { success: false, error: (error as Error).message || 'Internal server error' },
      { status: 500 }
    )
  }
}
