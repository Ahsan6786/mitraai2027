// ============================================================
// MITRA AI 2.0 — User Repository
// ============================================================

import { db } from '../db/prisma'
import type { Role } from '@/types'

export class UserRepository {
  static async findById(id: string) {
    return db.user.findUnique({
      where: { id },
      include: { profile: true },
    })
  }

  static async findByEmail(email: string) {
    return db.user.findUnique({
      where: { email: email.toLowerCase().trim() },
      include: { profile: true },
    })
  }

  static async createUser(data: {
    email: string
    passwordHash: string
    role?: Role
    displayName?: string
  }) {
    return db.user.create({
      data: {
        email: data.email.toLowerCase().trim(),
        passwordHash: data.passwordHash,
        role: data.role || 'USER',
        profile: {
          create: {
            displayName: data.displayName || data.email.split('@')[0],
            companionName: 'Mitra',
            onboardingCompleted: false,
          },
        },
      },
      include: { profile: true },
    })
  }

  static async updateLastActive(userId: string) {
    return db.user.update({
      where: { id: userId },
      data: { updatedAt: new Date() },
    })
  }
}
