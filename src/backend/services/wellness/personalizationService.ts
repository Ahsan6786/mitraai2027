// ============================================================
// MITRA AI 2.0 — Mitra Personalization Context Engine
// ============================================================

import { db } from '../../db/prisma'
import { extractFirstName } from '../notifications/pushNotificationService'
import { ActiveJourneyProgress } from './journeyService'
import { parseStringArray } from '@/lib/db/sqliteJson'

export interface PersonalizationContext {
  name: string
  companionName: string
  primaryGoal: string | null
  wellnessGoals: string[]
  challenges: string[]
  motivation: string | null
  checkInFrequency: string
  activeJourneys: {
    type: string
    title: string
    currentStreak: number
    longestStreak: number
    successfulDays: number
  }[]
  recentMood: string | null
  recentEnergy: string | null
  recentStress: string | null
}

export class PersonalizationService {
  /**
   * Compiles structured wellness context for an authenticated user.
   */
  static async getPersonalizationContext(userId: string): Promise<PersonalizationContext | null> {
    const profile = await db.userProfile.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            wellnessJourneys: {
              where: { isActive: true },
              select: {
                journeyType: true,
                title: true,
                currentStreak: true,
                longestStreak: true,
                successfulDays: true,
              },
            },
            dailyCheckIns: {
              orderBy: { checkInDate: 'desc' },
              take: 3,
              select: {
                mood: true,
                energy: true,
                stress: true,
              },
            },
          },
        },
      },
    })

    if (!profile) return null

    const latestCheckIn = profile.user.dailyCheckIns[0]
    const cleanName = extractFirstName(profile.displayName) || 'Friend'

    return {
      name: cleanName,
      companionName: profile.companionName || 'Mitra',
      primaryGoal: profile.primaryGoal,
      wellnessGoals: parseStringArray(profile.wellnessGoals),
      challenges: parseStringArray(profile.challenges),
      motivation: profile.motivation,
      checkInFrequency: profile.checkInFrequency || 'balanced',
      activeJourneys: profile.user.wellnessJourneys.map((j) => ({
        type: j.journeyType,
        title: j.title,
        currentStreak: j.currentStreak,
        longestStreak: j.longestStreak,
        successfulDays: j.successfulDays,
      })),
      recentMood: latestCheckIn?.mood || profile.currentMood || null,
      recentEnergy: latestCheckIn?.energy || null,
      recentStress: latestCheckIn?.stress || null,
    }
  }

  /**
   * Generates an Apple-style, warm, grounded motivational check-in message for UI display.
   */
  static buildPersonalizedGreeting(
    context?: PersonalizationContext | null,
    journeyProgress?: ActiveJourneyProgress | null
  ): { title: string; subtitle: string } {
    const firstName = context?.name || 'Friend'

    if (!journeyProgress) {
      return {
        title: `Hey ${firstName} 🌿`,
        subtitle: 'Take a quiet breath and notice how you feel today.',
      }
    }

    const { currentDay, currentStreak, displayName } = journeyProgress

    if (currentDay === 1 && currentStreak === 0) {
      return {
        title: `Hey ${firstName} 🌱`,
        subtitle: `Welcome to Day 1 of your ${displayName}. Every big transformation begins with a single step.`,
      }
    }

    if (currentDay === 7) {
      return {
        title: `Hey ${firstName} 🔥`,
        subtitle: `Today is Day 7. One full week of showing up for yourself. Keep going.`,
      }
    }

    if (currentDay === 14) {
      return {
        title: `Hey ${firstName} 💪`,
        subtitle: `Two weeks of consistency on your ${displayName}. Your neural patterns are rewiring.`,
      }
    }

    if (currentDay === 21) {
      return {
        title: `Hey ${firstName} ✨`,
        subtitle: `Day 21 milestone reached. Your new routine is becoming your natural baseline.`,
      }
    }

    if (currentDay >= 30) {
      return {
        title: `Congratulations ${firstName} 🏆`,
        subtitle: `You reached Day 30 of your ${displayName}! Celebrate how far you have come.`,
      }
    }

    if (context?.motivation && currentStreak > 0) {
      return {
        title: `Hey ${firstName} 🌿`,
        subtitle: `Day ${currentDay} of 30. Remember why you started: "${context.motivation.slice(0, 70).trim()}..."`,
      }
    }

    return {
      title: `Hey ${firstName} 🌿`,
      subtitle: `Day ${currentDay} on your ${displayName}. Stay present and take it one day at a time.`,
    }
  }
}
