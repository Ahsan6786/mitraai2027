// ============================================================
// MITRA AI 2.0 — Web Push Notification Service Re-exports
// ============================================================

export {
  PushNotificationService,
  MOTIVATIONAL_MESSAGES,
  extractFirstName,
  formatNotificationTitle,
  type PushNotificationPayload,
} from '@/backend/services/notifications/pushNotificationService'

import {
  PushNotificationService,
  formatNotificationTitle as _fmtTitle,
  type PushNotificationPayload,
} from '@/backend/services/notifications/pushNotificationService'

export function getRandomMotivationalMessage(userId?: string): string {
  return PushNotificationService.getRandomMotivationalMessage(userId)
}

export function checkTestRateLimit(userId: string) {
  return PushNotificationService.checkTestRateLimit(userId)
}

export async function sendNotificationToSubscription(
  subscription: {
    id: string
    endpoint: string
    p256dh: string
    auth: string
  },
  payload: PushNotificationPayload
) {
  return PushNotificationService.sendNotificationToSubscription(subscription, payload)
}

export async function sendNotificationToUser(
  userId: string,
  payload: PushNotificationPayload
) {
  return PushNotificationService.sendNotificationToUser(userId, payload)
}

export async function sendHourlyNotificationsToEligibleUsers() {
  return PushNotificationService.sendHourlyNotificationsToEligibleUsers()
}
