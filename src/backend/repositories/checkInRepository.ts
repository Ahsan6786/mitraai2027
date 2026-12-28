// ============================================================
// MITRA AI 2.0 — Check-In Repository
// ============================================================

import { db } from '../db/prisma'

export class CheckInRepository {
  static async findByUserAndDate(userId: string, dateKey: string, journeyId?: string | null) {
    return db.dailyCheckIn.findFirst({
      where: {
        userId,
        checkInDate: dateKey,
        ...(journeyId !== undefined ? { journeyId: journeyId || null } : {}),
      },
    })
  }

  static async findRecentByUserId(userId: string, limit = 14) {
    return db.dailyCheckIn.findMany({
      where: { userId },
      orderBy: { checkInDate: 'desc' },
      take: limit,
      include: {
        journey: {
          select: {
            id: true,
            journeyType: true,
            title: true,
          },
        },
      },
    })
  }

  static async findAllByJourneyId(journeyId: string) {
    return db.dailyCheckIn.findMany({
      where: { journeyId },
      orderBy: { checkInDate: 'asc' },
    })
  }

  static async saveCheckIn(data: {
    userId: string
    journeyId?: string | null
    checkInDate: string
    mood?: string | null
    energy?: string | null
    stress?: string | null
    status: 'COMPLETED' | 'STRUGGLED' | 'RELAPSED' | 'MISSED'
    notes?: string | null
  }) {
    const existing = await db.dailyCheckIn.findFirst({
      where: {
        userId: data.userId,
        journeyId: data.journeyId || null,
        checkInDate: data.checkInDate,
      },
    })

    if (existing) {
      return db.dailyCheckIn.update({
        where: { id: existing.id },
        data: {
          mood: data.mood || null,
          energy: data.energy || null,
          stress: data.stress || null,
          status: data.status,
          notes: data.notes || null,
        },
      })
    }

    return db.dailyCheckIn.create({
      data: {
        userId: data.userId,
        journeyId: data.journeyId || null,
        checkInDate: data.checkInDate,
        mood: data.mood || null,
        energy: data.energy || null,
        stress: data.stress || null,
        status: data.status,
        notes: data.notes || null,
      },
    })
  }
}
