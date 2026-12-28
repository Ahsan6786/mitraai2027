// ============================================================
// MITRA AI 2.0 — Web Push Unsubscribe API
// POST /api/notifications/unsubscribe
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { db } from '@/lib/db'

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

    const body = await request.json().catch(() => ({}))
    const { endpoint, subscriptionId, all } = body

    if (all) {
      await db.pushSubscription.deleteMany({
        where: { userId: session.userId },
      })
      return NextResponse.json({
        success: true,
        message: 'All device subscriptions removed.',
      })
    }

    if (endpoint) {
      await db.pushSubscription.deleteMany({
        where: { userId: session.userId, endpoint },
      })
      return NextResponse.json({
        success: true,
        message: 'Device subscription removed.',
      })
    }

    if (subscriptionId) {
      await db.pushSubscription.deleteMany({
        where: { id: subscriptionId, userId: session.userId },
      })
      return NextResponse.json({
        success: true,
        message: 'Device subscription removed.',
      })
    }

    return NextResponse.json(
      { success: false, error: 'Endpoint or subscriptionId is required.' },
      { status: 400 }
    )
  } catch (error) {
    console.error('[POST /api/notifications/unsubscribe ERROR]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to unsubscribe.' },
      { status: 500 }
    )
  }
}
