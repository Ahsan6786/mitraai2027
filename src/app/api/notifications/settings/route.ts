// ============================================================
// MITRA AI 2.0 — Notification Settings & Preferences API
// GET /api/notifications/settings, PATCH /api/notifications/settings
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { db } from '@/lib/db'
import { z } from 'zod'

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

    const [preferences, subscriptions] = await Promise.all([
      db.notificationPreference.findUnique({
        where: { userId: session.userId },
      }),
      db.pushSubscription.findMany({
        where: { userId: session.userId },
        select: {
          id: true,
          userAgent: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
    ])

    const defaultPreferences = {
      enabled: false,
      wellnessReminders: true,
      moodCheckins: true,
      journalReminders: true,
      personalizedReminders: true,
      accountNotifications: true,
      reminderTime: '09:00',
    }

    return NextResponse.json({
      success: true,
      data: {
        preferences: preferences || defaultPreferences,
        subscriptions,
        deviceCount: subscriptions.length,
      },
    })
  } catch (error) {
    console.error('[GET /api/notifications/settings ERROR]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to load notification settings.' },
      { status: 500 }
    )
  }
}

const UpdateSettingsSchema = z.object({
  enabled: z.boolean().optional(),
  wellnessReminders: z.boolean().optional(),
  moodCheckins: z.boolean().optional(),
  journalReminders: z.boolean().optional(),
  personalizedReminders: z.boolean().optional(),
  accountNotifications: z.boolean().optional(),
  reminderTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/).optional(),
})

export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validation = UpdateSettingsSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid settings payload.', details: validation.error.flatten() },
        { status: 400 }
      )
    }

    const data = validation.data

    const updated = await db.notificationPreference.upsert({
      where: { userId: session.userId },
      create: {
        userId: session.userId,
        ...data,
      },
      update: {
        ...data,
        updatedAt: new Date(),
      },
    })

    return NextResponse.json({
      success: true,
      data: updated,
      message: 'Notification preferences updated successfully.',
    })
  } catch (error) {
    console.error('[PATCH /api/notifications/settings ERROR]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update notification settings.' },
      { status: 500 }
    )
  }
}
