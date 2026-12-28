// ============================================================
// MITRA AI 2.0 — Milestone Repository
// ============================================================

import { db } from '../db/prisma'

export class MilestoneRepository {
  static async findByUserId(userId: string) {
    return db.userMilestone.findMany({
      where: { userId },
      orderBy: { achievedAt: 'desc' },
    })
  }

  static async findUniqueMilestone(userId: string, milestoneKey: string) {
    return db.userMilestone.findUnique({
      where: {
        userId_milestoneKey: {
          userId,
          milestoneKey,
        },
      },
    })
  }

  static async awardMilestone(data: {
    userId: string
    journeyId?: string | null
    milestoneKey: string
    milestoneType: string
    daysRequired: number
    title: string
    description: string
  }) {
    return db.userMilestone
      .create({
        data: {
          userId: data.userId,
          journeyId: data.journeyId || null,
          milestoneKey: data.milestoneKey,
          milestoneType: data.milestoneType,
          daysRequired: data.daysRequired,
          title: data.title,
          description: data.description,
          achievedAt: new Date(),
        },
      })
      .catch(() => null)
  }
}
