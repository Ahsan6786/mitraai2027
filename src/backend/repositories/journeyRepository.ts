// ============================================================
// MITRA AI 2.0 — Journey Repository
// ============================================================

import { db } from '../db/prisma'

export class JourneyRepository {
  static async findActiveByUserId(userId: string) {
    return db.quitJourney.findFirst({
      where: { userId, isActive: true },
      include: {
        checkIns: {
          orderBy: { checkInDate: 'desc' },
          take: 30,
        },
        milestones: {
          orderBy: { achievedAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    })
  }

  static async findAllByUserId(userId: string) {
    return db.quitJourney.findMany({
      where: { userId },
      include: {
        checkIns: {
          orderBy: { checkInDate: 'desc' },
          take: 7,
        },
        milestones: {
          orderBy: { achievedAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    })
  }

  static async findById(journeyId: string, userId?: string) {
    return db.quitJourney.findFirst({
      where: {
        id: journeyId,
        ...(userId ? { userId } : {}),
      },
      include: {
        checkIns: {
          orderBy: { checkInDate: 'desc' },
        },
      },
    })
  }

  static async deactivateAllUserJourneys(userId: string) {
    return db.quitJourney.updateMany({
      where: { userId, isActive: true },
      data: { isActive: false },
    })
  }

  static async createJourney(data: {
    userId: string
    journeyType: string
    title: string
    reason?: string | null
    targetDays?: number
  }) {
    return db.quitJourney.create({
      data: {
        userId: data.userId,
        journeyType: data.journeyType,
        title: data.title,
        reason: data.reason || null,
        targetDays: data.targetDays || 30,
        startedAt: new Date(),
        currentStreak: 0,
        longestStreak: 0,
        successfulDays: 0,
        resetCount: 0,
        isActive: true,
      },
    })
  }

  static async updateStreakStats(
    journeyId: string,
    stats: { currentStreak: number; longestStreak: number; successfulDays: number }
  ) {
    return db.quitJourney.update({
      where: { id: journeyId },
      data: {
        currentStreak: stats.currentStreak,
        longestStreak: stats.longestStreak,
        successfulDays: stats.successfulDays,
        updatedAt: new Date(),
      },
    })
  }

  static async resetJourney(journeyId: string, reason?: string) {
    const journey = await db.quitJourney.findUnique({
      where: { id: journeyId },
    })
    if (!journey) return null

    const now = new Date()
    return db.quitJourney.update({
      where: { id: journeyId },
      data: {
        currentStreak: 0,
        resetCount: journey.resetCount + 1,
        lastResetAt: now,
        updatedAt: now,
        ...(reason ? { reason } : {}),
      },
    })
  }
}
