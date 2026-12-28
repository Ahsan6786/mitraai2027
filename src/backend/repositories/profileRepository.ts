// ============================================================
// MITRA AI 2.0 — Profile Repository
// ============================================================

import { db } from '../db/prisma'

export class ProfileRepository {
  static async findByUserId(userId: string) {
    return db.userProfile.findUnique({
      where: { userId },
    })
  }

  static async updateProfile(userId: string, data: Record<string, unknown>) {
    return db.userProfile.update({
      where: { userId },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    })
  }

  static async upsertProfile(
    userId: string,
    createData: Record<string, unknown>,
    updateData: Record<string, unknown>
  ) {
    return db.userProfile.upsert({
      where: { userId },
      create: {
        userId,
        ...createData,
      },
      update: {
        ...updateData,
        updatedAt: new Date(),
      },
    })
  }
}
