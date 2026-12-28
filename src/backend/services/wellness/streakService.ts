// ============================================================
// MITRA AI 2.0 — Streak Calculation Engine
// Single Source of Truth based on Daily Check-In History
// ============================================================

import { CheckInRepository } from '../../repositories/checkInRepository'
import { JourneyRepository } from '../../repositories/journeyRepository'

export interface StreakStats {
  currentStreak: number
  longestStreak: number
  successfulDays: number
  lastCheckInDate: string | null
}

export function formatDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export class StreakService {
  /**
   * Reusable Pure Streak Calculation Engine.
   */
  static computeStreakFromCheckIns(
    checkIns: { checkInDate: string; status: string }[],
    today: Date = new Date()
  ): StreakStats {
    if (!checkIns || checkIns.length === 0) {
      return {
        currentStreak: 0,
        longestStreak: 0,
        successfulDays: 0,
        lastCheckInDate: null,
      }
    }

    const completedDates = Array.from(
      new Set(
        checkIns
          .filter((c) => c.status === 'COMPLETED' || c.status === 'STRUGGLED')
          .map((c) => c.checkInDate)
      )
    ).sort()

    if (completedDates.length === 0) {
      return {
        currentStreak: 0,
        longestStreak: 0,
        successfulDays: 0,
        lastCheckInDate: null,
      }
    }

    const successfulDays = completedDates.length

    // Calculate longest consecutive streak
    let longestStreak = 0
    let tempStreak = 0
    let prevDate: Date | null = null

    for (const dateStr of completedDates) {
      const currentDate = new Date(`${dateStr}T00:00:00Z`)

      if (!prevDate) {
        tempStreak = 1
      } else {
        const diffMs = currentDate.getTime() - prevDate.getTime()
        const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24))

        if (diffDays === 1) {
          tempStreak += 1
        } else if (diffDays > 1) {
          tempStreak = 1
        }
      }

      if (tempStreak > longestStreak) {
        longestStreak = tempStreak
      }
      prevDate = currentDate
    }

    // Calculate current streak
    const todayKey = formatDateKey(today)
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    const yesterdayKey = formatDateKey(yesterday)

    const latestDate = completedDates[completedDates.length - 1]

    let currentStreak = 0
    if (latestDate === todayKey || latestDate === yesterdayKey) {
      currentStreak = 1
      let targetDate = new Date(`${latestDate}T00:00:00Z`)

      for (let i = completedDates.length - 2; i >= 0; i--) {
        const checkDate = new Date(`${completedDates[i]}T00:00:00Z`)
        const diffMs = targetDate.getTime() - checkDate.getTime()
        const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24))

        if (diffDays === 1) {
          currentStreak += 1
          targetDate = checkDate
        } else {
          break
        }
      }
    }

    return {
      currentStreak,
      longestStreak: Math.max(longestStreak, currentStreak),
      successfulDays,
      lastCheckInDate: latestDate,
    }
  }

  /**
   * Recalculates and updates the stored streak counts for a specific journey.
   */
  static async updateJourneyStreak(journeyId: string): Promise<StreakStats> {
    const checkIns = await CheckInRepository.findAllByJourneyId(journeyId)
    const stats = this.computeStreakFromCheckIns(checkIns)

    await JourneyRepository.updateStreakStats(journeyId, stats)
    return stats
  }
}
