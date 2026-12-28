// ============================================================
// MITRA AI 2.0 — Leaderboard Service
// Real-time Community Streak Rankings from Persisted Check-Ins
// ============================================================

import { db } from '../../db/prisma'
import { StreakService } from './streakService'
import { calculateJourneyDay } from './journeyService'

export interface LeaderboardUserEntry {
  rank: number
  userId: string
  displayName: string
  avatarUrl: string | null
  initials: string
  currentStreak: number
  longestStreak: number
  successfulDays: number
  journeyTitle: string
  journeyType: string
  journeyDay: number
  targetDays: number
  isCurrentUser: boolean
}

export interface LeaderboardData {
  leaderboard: LeaderboardUserEntry[]
  top3: LeaderboardUserEntry[]
  rest: LeaderboardUserEntry[]
  currentUserEntry: LeaderboardUserEntry | null
  totalParticipants: number
}

export class LeaderboardService {
  /**
   * Fetches all active users and ranks them by their real persisted streak.
   */
  static async getLeaderboard(currentUserId: string): Promise<LeaderboardData> {
    const users = await db.user.findMany({
      where: {
        isActive: true,
        role: 'USER',
      },
      select: {
        id: true,
        email: true,
        createdAt: true,
        profile: {
          select: {
            displayName: true,
            avatarUrl: true,
            recommendedJourney: true,
          },
        },
        wellnessJourneys: {
          where: { isActive: true },
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: {
            id: true,
            journeyType: true,
            title: true,
            targetDays: true,
            currentStreak: true,
            longestStreak: true,
            successfulDays: true,
            startedAt: true,
            checkIns: {
              orderBy: { checkInDate: 'desc' },
              take: 30,
              select: {
                checkInDate: true,
                status: true,
              },
            },
          },
        },
      },
    })

    const rawEntries: Omit<LeaderboardUserEntry, 'rank'>[] = users.map((u) => {
      const journey = u.wellnessJourneys[0] || null
      const streakStats = journey
        ? StreakService.computeStreakFromCheckIns(journey.checkIns)
        : { currentStreak: 0, longestStreak: 0, successfulDays: 0 }

      const rawName = u.profile?.displayName?.trim() || u.email.split('@')[0] || 'Member'
      const initials = rawName
        .split(' ')
        .filter(Boolean)
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'M'

      const journeyDay = journey
        ? calculateJourneyDay(journey.startedAt, journey.targetDays || 30)
        : 0

      return {
        userId: u.id,
        displayName: rawName,
        avatarUrl: u.profile?.avatarUrl || null,
        initials,
        currentStreak: streakStats.currentStreak,
        longestStreak: streakStats.longestStreak,
        successfulDays: streakStats.successfulDays,
        journeyTitle: journey?.title || 'Mindful Growth',
        journeyType: journey?.journeyType || 'discipline',
        journeyDay,
        targetDays: journey?.targetDays || 30,
        isCurrentUser: u.id === currentUserId,
      }
    })

    // Sort: 1) Highest currentStreak first, 2) Highest longestStreak, 3) Highest successfulDays, 4) Earlier start/account
    rawEntries.sort((a, b) => {
      if (b.currentStreak !== a.currentStreak) {
        return b.currentStreak - a.currentStreak
      }
      if (b.longestStreak !== a.longestStreak) {
        return b.longestStreak - a.longestStreak
      }
      if (b.successfulDays !== a.successfulDays) {
        return b.successfulDays - a.successfulDays
      }
      return a.displayName.localeCompare(b.displayName)
    })

    // Assign rank (1-indexed)
    const leaderboard: LeaderboardUserEntry[] = rawEntries.map((entry, index) => ({
      ...entry,
      rank: index + 1,
    }))

    const top3 = leaderboard.slice(0, 3)
    const rest = leaderboard.slice(3)
    const currentUserEntry = leaderboard.find((e) => e.isCurrentUser) || null

    return {
      leaderboard,
      top3,
      rest,
      currentUserEntry,
      totalParticipants: leaderboard.length,
    }
  }
}
