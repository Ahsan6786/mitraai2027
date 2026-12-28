// ============================================================
// MITRA AI 2.0 — Notification Repository
// ============================================================

import { db } from '../db/prisma'

export class NotificationRepository {
  static async findPreferences(userId: string) {
    return db.notificationPreference.findUnique({
      where: { userId },
    })
  }

  static async upsertPreferences(userId: string, data: Record<string, unknown>) {
    return db.notificationPreference.upsert({
      where: { userId },
      create: {
        userId,
        ...data,
      },
      update: {
        ...data,
        updatedAt: new Date(),
      },
    })
  }

  static async findSubscriptions(userId: string) {
    return db.pushSubscription.findMany({
      where: { userId },
    })
  }

  static async addSubscription(userId: string, data: { endpoint: string; p256dh: string; auth: string; userAgent?: string }) {
    return db.pushSubscription.upsert({
      where: {
        endpoint: data.endpoint,
      },
      create: {
        userId,
        endpoint: data.endpoint,
        p256dh: data.p256dh,
        auth: data.auth,
        userAgent: data.userAgent || null,
      },
      update: {
        userId,
        p256dh: data.p256dh,
        auth: data.auth,
        userAgent: data.userAgent || null,
        updatedAt: new Date(),
      },
    })
  }

  static async deleteSubscription(id: string) {
    return db.pushSubscription.delete({ where: { id } }).catch(() => null)
  }

  static async findEligibleUsersForHourly() {
    return db.user.findMany({
      where: {
        isActive: true,
        pushSubscriptions: { some: {} },
        OR: [
          { notificationPreference: null },
          { notificationPreference: { enabled: true } },
        ],
      },
      select: {
        id: true,
        profile: {
          select: {
            displayName: true,
            checkInFrequency: true,
            primaryGoal: true,
          },
        },
        pushSubscriptions: {
          select: {
            id: true,
            endpoint: true,
            p256dh: true,
            auth: true,
          },
        },
        wellnessJourneys: {
          where: { isActive: true },
          select: {
            journeyType: true,
            currentStreak: true,
          },
        },
      },
    })
  }
}
