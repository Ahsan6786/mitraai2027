// ============================================================
// MITRA AI 2.0 — Web Push Subscription Registration API
// POST /api/notifications/subscribe
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { db } from '@/lib/db'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const SubscribeSchema = z.object({
  endpoint: z.string().url(),
  keys: z.object({
    p256dh: z.string().min(10),
    auth: z.string().min(6),
  }),
  userAgent: z.string().optional(),
})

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
    const validation = SubscribeSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid push subscription payload.', details: validation.error.flatten() },
        { status: 400 }
      )
    }

    const { endpoint, keys, userAgent } = validation.data

    // Upsert subscription (unique by endpoint)
    await db.pushSubscription.upsert({
      where: { endpoint },
      create: {
        userId: session.userId,
        endpoint,
        p256dh: keys.p256dh,
        auth: keys.auth,
        userAgent: userAgent || request.headers.get('user-agent') || 'Unknown device',
      },
      update: {
        userId: session.userId,
        p256dh: keys.p256dh,
        auth: keys.auth,
        userAgent: userAgent || request.headers.get('user-agent') || 'Unknown device',
        updatedAt: new Date(),
      },
    })

    // Ensure notification preferences exist
    await db.notificationPreference.upsert({
      where: { userId: session.userId },
      create: {
        userId: session.userId,
        enabled: true,
      },
      update: {
        enabled: true,
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Device subscribed to push notifications successfully.',
    })
  } catch (error) {
    console.error('[POST /api/notifications/subscribe ERROR]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to save push subscription.' },
      { status: 500 }
    )
  }
}
