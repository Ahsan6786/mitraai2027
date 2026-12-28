// ============================================================
// MITRA AI 2.0 — Web Push Notification Service
// Apple-Style Minimal, Calm & Emotionally Supportive Check-ins
// ============================================================

import webpush from 'web-push'
import { NotificationRepository } from '../../repositories/notificationRepository'

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || ''
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || ''
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || 'mailto:support@mitra-ai.app'

if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  try {
    webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY)
  } catch (err) {
    console.error('[VAPID CONFIG ERROR]', err)
  }
}

export interface PushNotificationPayload {
  title: string
  body: string
  icon?: string
  badge?: string
  url?: string
  tag?: string
  data?: Record<string, unknown>
}

// ── Curated Pool of Apple-Style Minimal 1-Sentence Messages ─
export const MOTIVATIONAL_MESSAGES: string[] = [
  "Take a breath. You've got this. 🌿",
  "Take a moment for yourself.",
  "Be gentle with yourself today.",
  "Pause. Breathe. Check in.",
  "One small step is enough.",
  "You don't have to rush today.",
  "How are you feeling right now?",
  "Give yourself a quiet moment.",
  "Your well-being matters. 💙",
  "Take a breath and reset.",
  "Keep going, one step at a time.",
  "Make space for yourself today.",
  "Slow down. You're doing okay.",
  "Check in with yourself. 🌱",
  "Take a moment to simply be.",
]

// ── In-Memory Anti-Spam & Deduplication Tracking ─────────────
const lastHourlyNotificationMap = new Map<string, number>()
const lastTestNotificationMap = new Map<string, number>()
const lastMessageIndexMap = new Map<string, number>()

const ONE_HOUR_MS = 60 * 60 * 1000
const TEST_RATE_LIMIT_MS = 6 * 1000

export function extractFirstName(displayName?: string | null): string | null {
  if (!displayName) return null
  const cleaned = displayName.replace(/[@#_]/g, '').trim()
  if (!cleaned) return null
  const firstWord = cleaned.split(/\s+/)[0]
  return firstWord || null
}

export function formatNotificationTitle(displayName?: string | null, forcePersonal = false): string {
  const firstName = extractFirstName(displayName)
  if (forcePersonal && firstName) {
    return `Hey ${firstName} 👋`
  }
  return 'Mitra 🌿'
}

export class PushNotificationService {
  static getRandomMotivationalMessage(userId?: string): string {
    const lastIndex = userId ? lastMessageIndexMap.get(userId) : undefined
    let chosenIndex = Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length)

    if (lastIndex !== undefined && MOTIVATIONAL_MESSAGES.length > 1 && chosenIndex === lastIndex) {
      chosenIndex = (chosenIndex + 1) % MOTIVATIONAL_MESSAGES.length
    }

    if (userId) {
      lastMessageIndexMap.set(userId, chosenIndex)
    }

    return MOTIVATIONAL_MESSAGES[chosenIndex]
  }

  static checkTestRateLimit(userId: string): { allowed: boolean; remainingSeconds?: number } {
    const now = Date.now()
    const lastTest = lastTestNotificationMap.get(userId)

    if (lastTest && now - lastTest < TEST_RATE_LIMIT_MS) {
      const remainingSeconds = Math.ceil((TEST_RATE_LIMIT_MS - (now - lastTest)) / 1000)
      return { allowed: false, remainingSeconds }
    }

    lastTestNotificationMap.set(userId, now)
    return { allowed: true }
  }

  static async sendNotificationToSubscription(
    subscription: {
      id: string
      endpoint: string
      p256dh: string
      auth: string
    },
    payload: PushNotificationPayload
  ): Promise<{ success: boolean; expired?: boolean; error?: string }> {
    if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
      return { success: false, error: 'VAPID keys not configured on server.' }
    }

    const pushSubscription = {
      endpoint: subscription.endpoint,
      keys: {
        p256dh: subscription.p256dh,
        auth: subscription.auth,
      },
    }

    const payloadString = JSON.stringify({
      title: payload.title,
      body: payload.body,
      icon: payload.icon || '/icons/icon-192.png',
      badge: payload.badge || '/icons/badge-96.png',
      url: payload.url || '/talk-to-mitra',
      tag: payload.tag || 'mitra-reminder',
      data: payload.data || { url: payload.url || '/talk-to-mitra' },
    })

    try {
      await webpush.sendNotification(pushSubscription, payloadString, {
        TTL: 60 * 60 * 24,
        urgency: 'normal',
      })
      return { success: true }
    } catch (err: unknown) {
      const statusCode = (err as { statusCode?: number })?.statusCode
      if (statusCode === 410 || statusCode === 404) {
        console.log(`[PUSH] Subscription ${subscription.id} expired (${statusCode}). Removing from DB.`)
        await NotificationRepository.deleteSubscription(subscription.id)
        return { success: false, expired: true }
      }

      console.error('[PUSH SEND ERROR]', err)
      return { success: false, error: (err as Error).message }
    }
  }

  static async sendNotificationToUser(
    userId: string,
    payload: PushNotificationPayload
  ): Promise<{ sent: number; failed: number; total: number }> {
    const preference = await NotificationRepository.findPreferences(userId)
    if (preference && !preference.enabled) {
      return { sent: 0, failed: 0, total: 0 }
    }

    const subscriptions = await NotificationRepository.findSubscriptions(userId)
    if (subscriptions.length === 0) {
      return { sent: 0, failed: 0, total: 0 }
    }

    let sent = 0
    let failed = 0

    await Promise.all(
      subscriptions.map(async (sub) => {
        const res = await this.sendNotificationToSubscription(sub, payload)
        if (res.success) sent++
        else failed++
      })
    )

    return { sent, failed, total: subscriptions.length }
  }

  static async sendHourlyNotificationsToEligibleUsers(): Promise<{
    eligibleUsers: number
    sentCount: number
    skippedCount: number
    errorCount: number
  }> {
    if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
      console.warn('[HOURLY PUSH] Skipped: VAPID keys not configured.')
      return { eligibleUsers: 0, sentCount: 0, skippedCount: 0, errorCount: 0 }
    }

    const now = Date.now()
    const usersWithSubscriptions = await NotificationRepository.findEligibleUsersForHourly()

    let sentCount = 0
    let skippedCount = 0
    let errorCount = 0

    for (const user of usersWithSubscriptions) {
      const lastSent = lastHourlyNotificationMap.get(user.id)
      const freq = user.profile?.checkInFrequency || 'balanced'
      const requiredCooldownMs =
        freq === 'light'
          ? 4 * 60 * 60 * 1000
          : freq === 'balanced'
          ? 2 * 60 * 60 * 1000
          : 50 * 60 * 1000

      if (lastSent && now - lastSent < requiredCooldownMs) {
        skippedCount++
        continue
      }

      if (!user.pushSubscriptions || user.pushSubscriptions.length === 0) {
        skippedCount++
        continue
      }

      const message = this.getRandomMotivationalMessage(user.id)
      const title = formatNotificationTitle(user.profile?.displayName, false)

      const payload: PushNotificationPayload = {
        title,
        body: message,
        icon: '/icons/icon-192.png',
        badge: '/icons/badge-96.png',
        url: '/talk-to-mitra',
        tag: `mitra-hourly-${Math.floor(now / ONE_HOUR_MS)}`,
        data: {
          url: '/talk-to-mitra',
          type: 'hourly-checkin',
          timestamp: now,
        },
      }

      let userSentSuccess = false

      for (const sub of user.pushSubscriptions) {
        const res = await this.sendNotificationToSubscription(sub, payload)
        if (res.success) {
          userSentSuccess = true
        } else if (!res.expired) {
          errorCount++
        }
      }

      if (userSentSuccess) {
        lastHourlyNotificationMap.set(user.id, now)
        sentCount++
      }
    }

    return {
      eligibleUsers: usersWithSubscriptions.length,
      sentCount,
      skippedCount,
      errorCount,
    }
  }
}
