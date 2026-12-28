// ============================================================
// MITRA AI 2.0 — Check-In Service
// ============================================================

import { CheckInRepository } from '../../repositories/checkInRepository'
import { JourneyRepository } from '../../repositories/journeyRepository'
import { StreakService, formatDateKey } from './streakService'
import { MilestoneService } from './milestoneService'
import { CheckInInput } from '../../validation/checkInSchema'

export class CheckInService {
  static async recordDailyCheckIn(userId: string, input: CheckInInput) {
    const dateKey = input.checkInDate || formatDateKey(new Date())

    const checkIn = await CheckInRepository.saveCheckIn({
      userId,
      journeyId: input.journeyId || null,
      checkInDate: dateKey,
      mood: input.mood || null,
      energy: input.energy || null,
      stress: input.stress || null,
      status: input.status,
      notes: input.notes || null,
    })

    let newlyAwardedMilestones: string[] = []
    let updatedStreak = 0
    let feedbackMessage = 'Great work showing up for yourself today! ✨'

    if (input.journeyId) {
      const journey = await JourneyRepository.findById(input.journeyId, userId)

      if (journey) {
        if (input.status === 'RELAPSED') {
          await JourneyRepository.resetJourney(input.journeyId, input.notes || undefined)
          updatedStreak = 0
          feedbackMessage = 'Your streak changed. Your progress didn’t. 🌱 Keep going.'
        } else {
          const stats = await StreakService.updateJourneyStreak(input.journeyId)
          updatedStreak = stats.currentStreak

          newlyAwardedMilestones = await MilestoneService.checkAndAwardMilestones(
            userId,
            input.journeyId,
            journey.journeyType,
            stats.currentStreak
          )

          if (newlyAwardedMilestones.length > 0) {
            feedbackMessage = `🎉 Milestone Reached: ${newlyAwardedMilestones[0]}!`
          }
        }
      }
    }

    return {
      checkIn,
      currentStreak: updatedStreak,
      newlyAwardedMilestones,
      feedbackMessage,
    }
  }

  static async getUserCheckIns(userId: string, limit = 30) {
    return CheckInRepository.findRecentByUserId(userId, limit)
  }
}
