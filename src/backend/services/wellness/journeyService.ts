// ============================================================
// MITRA AI 2.0 — Journey Service
// ============================================================

import { JourneyRepository } from '../../repositories/journeyRepository'
import { CurriculumService, DailyCurriculumItem, JOURNEYS_REGISTRY } from './curriculumService'
import { StreakService, formatDateKey } from './streakService'
import { CreateJourneyInput } from '../../validation/journeySchema'

export interface ActiveJourneyProgress {
  journeyId: string
  journeyType: string
  title: string
  displayName: string
  icon: string
  tagline: string
  reason: string | null
  startedAt: Date
  currentStreak: number
  longestStreak: number
  successfulDays: number
  resetCount: number
  currentDay: number
  targetDays: number
  progressPercent: number
  isTodayCheckedIn: boolean
  todayCheckInStatus: string | null
  todayMission: DailyCurriculumItem
  nextMilestoneDays: number
  isDay30Complete: boolean
}

export function calculateJourneyDay(startedAt: Date | string, targetDays = 30): number {
  const start = new Date(startedAt)
  const startKey = formatDateKey(start)
  const todayKey = formatDateKey(new Date())

  const startDate = new Date(`${startKey}T00:00:00Z`)
  const todayDate = new Date(`${todayKey}T00:00:00Z`)

  const diffMs = todayDate.getTime() - startDate.getTime()
  const daysDiff = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1
  return Math.min(targetDays, Math.max(1, daysDiff))
}

export function getNextMilestoneDays(currentStreak: number): number {
  const milestones = [1, 3, 7, 14, 21, 30]
  for (const m of milestones) {
    if (currentStreak < m) return m
  }
  return 30
}

export class JourneyService {
  static calculateJourneyDay(startedAt: Date | string, targetDays = 30): number {
    return calculateJourneyDay(startedAt, targetDays)
  }

  static getNextMilestoneDays(currentStreak: number): number {
    return getNextMilestoneDays(currentStreak)
  }

  static async getActiveJourneyProgress(userId: string): Promise<ActiveJourneyProgress | null> {
    const journey = await JourneyRepository.findActiveByUserId(userId)
    if (!journey) return null

    const normType = journey.journeyType.toLowerCase().trim()
    const registryDef = JOURNEYS_REGISTRY[normType] || JOURNEYS_REGISTRY.discipline

    // Real-time calculation of streak stats from check-in records
    const streakStats = StreakService.computeStreakFromCheckIns(journey.checkIns)

    // Sync DB stats if they diverged
    if (
      journey.currentStreak !== streakStats.currentStreak ||
      journey.longestStreak !== streakStats.longestStreak ||
      journey.successfulDays !== streakStats.successfulDays
    ) {
      JourneyRepository.updateStreakStats(journey.id, streakStats).catch(() => null)
    }

    const currentDay = calculateJourneyDay(journey.startedAt, journey.targetDays || 30)
    const todayKey = formatDateKey(new Date())

    const todayCheckIn = journey.checkIns.find((c) => c.checkInDate === todayKey)
    const isTodayCheckedIn = Boolean(
      todayCheckIn && (todayCheckIn.status === 'COMPLETED' || todayCheckIn.status === 'STRUGGLED')
    )

    const todayMission = CurriculumService.getDailyCurriculum(journey.journeyType, currentDay)
    const progressPercent = Math.min(100, Math.round((currentDay / (journey.targetDays || 30)) * 100))
    const nextMilestoneDays = getNextMilestoneDays(streakStats.currentStreak)

    const isDay30Complete = currentDay >= 30 && isTodayCheckedIn && streakStats.currentStreak >= 1

    return {
      journeyId: journey.id,
      journeyType: journey.journeyType,
      title: journey.title,
      displayName: registryDef.displayName,
      icon: registryDef.icon,
      tagline: registryDef.tagline,
      reason: journey.reason,
      startedAt: journey.startedAt,
      currentStreak: streakStats.currentStreak,
      longestStreak: streakStats.longestStreak,
      successfulDays: streakStats.successfulDays,
      resetCount: journey.resetCount,
      currentDay,
      targetDays: journey.targetDays || 30,
      progressPercent,
      isTodayCheckedIn,
      todayCheckInStatus: todayCheckIn?.status || null,
      todayMission,
      nextMilestoneDays,
      isDay30Complete,
    }
  }

  static async getUserJourneys(userId: string) {
    return JourneyRepository.findAllByUserId(userId)
  }

  static async createJourney(userId: string, input: CreateJourneyInput) {
    const normType = input.journeyType.toLowerCase().trim()
    const registryDef = JOURNEYS_REGISTRY[normType] || JOURNEYS_REGISTRY.discipline

    await JourneyRepository.deactivateAllUserJourneys(userId)

    return JourneyRepository.createJourney({
      userId,
      journeyType: normType,
      title: input.title?.trim() || registryDef.displayName,
      reason: input.reason?.trim() || null,
      targetDays: input.targetDays || 30,
    })
  }

  static async resetJourney(userId: string, journeyId: string, reason?: string) {
    const journey = await JourneyRepository.findById(journeyId, userId)
    if (!journey) {
      throw new Error('Journey not found.')
    }
    return JourneyRepository.resetJourney(journeyId, reason)
  }
}
