// ============================================================
// MITRA AI 2.0 — Test Push Notification API
// Apple-Style Minimal & Calm Test Notification
// POST /api/notifications/test
// ============================================================

import { NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import {
  sendNotificationToUser,
  checkTestRateLimit,
  PushNotificationPayload,
} from '@/lib/notifications/webpush'

export const dynamic = 'force-dynamic'

export async function POST() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    // 1. Check rate limit
    const rateCheck = checkTestRateLimit(session.userId)
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Please wait ${rateCheck.remainingSeconds || 5} seconds before sending another test.`,
        },
        { status: 429 }
      )
    }

    // 2. Apple-Style Minimal Test Notification
    const payload: PushNotificationPayload = {
      title: 'Mitra 🌿',
      body: "You're all set. Take a moment for yourself.",
      icon: '/icons/icon-192.png',
      badge: '/icons/badge-96.png',
      url: '/talk-to-mitra',
      tag: 'mitra-test-checkin',
      data: {
        url: '/talk-to-mitra',
        type: 'test-notification',
        timestamp: Date.now(),
      },
    }

    const result = await sendNotificationToUser(session.userId, payload)

    if (result.total === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'No active device subscriptions found. Please enable push notifications on this device first.',
        },
        { status: 400 }
      )
    }

    if (result.sent === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Couldn't send the notification. Please check your notification permission and try again.",
        },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      sent: result.sent,
      total: result.total,
      message: 'Test notification sent successfully ✓',
    })
  } catch (error) {
    console.error('[POST /api/notifications/test ERROR]', error)
    return NextResponse.json(
      {
        success: false,
        error: "Couldn't send the notification. Please check your notification permission and try again.",
      },
      { status: 500 }
    )
  }
}
