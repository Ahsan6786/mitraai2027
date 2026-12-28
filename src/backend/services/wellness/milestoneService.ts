// ============================================================
// MITRA AI 2.0 — Milestone Achievements System
// Idempotent, deduplicated milestone tracking
// ============================================================

import { MilestoneRepository } from '../../repositories/milestoneRepository'

export interface MilestoneDefinition {
  days: number
  title: string
  description: string
  type: string
}

export const STANDARD_STREAK_MILESTONES: MilestoneDefinition[] = [
  { days: 1, title: 'Day 1 — First Step 🌱', description: 'You took the first courageous step on your journey.', type: 'STREAK' },
  { days: 3, title: 'Day 3 — Finding Rhythm ✨', description: '3 continuous days of conscious consistency.', type: 'STREAK' },
  { days: 7, title: 'Day 7 — Building Control 🔥', description: 'One full week of self-mastery and focus.', type: 'STREAK' },
  { days: 14, title: 'Two Weeks Strong 💪', description: '14 days of dedicated habit formation.', type: 'STREAK' },
  { days: 21, title: '21 Days — Routine Taking Shape 🌱', description: '3 weeks of steady progress. Neural pathways are rewiring.', type: 'STREAK' },
  { days: 30, title: '30 Days Complete 🏆', description: 'A full month of profound transformation and mastery.', type: 'STREAK' },
]

export class MilestoneService {
  /**
   * Check and award any earned milestones based on current streak.
   */
  static async checkAndAwardMilestones(
    userId: string,
    journeyId: string,
    journeyType: string,
    currentStreak: number
  ): Promise<string[]> {
    const newlyAwarded: string[] = []

    for (const m of STANDARD_STREAK_MILESTONES) {
      if (currentStreak >= m.days) {
        const milestoneKey = `${journeyType.toLowerCase().trim()}_streak_${m.days}d`

        const existing = await MilestoneRepository.findUniqueMilestone(userId, milestoneKey)

        if (!existing) {
          await MilestoneRepository.awardMilestone({
            userId,
            journeyId,
            milestoneKey,
            milestoneType: m.type,
            daysRequired: m.days,
            title: m.title,
            description: m.description,
          })
          newlyAwarded.push(m.title)
        }
      }
    }

    return newlyAwarded
  }

  static async getUserMilestones(userId: string) {
    return MilestoneRepository.findByUserId(userId)
  }
}
