// ============================================================
// MITRA AI 2.0 — Wellness Profile Service
// ============================================================

import { ProfileRepository } from '../../repositories/profileRepository'
import { parseJsonRecord, parseStringArray } from '@/lib/db/sqliteJson'

export interface WellnessProfileData {
  userId: string
  preferredName: string | null
  companionName: string
  onboardingCompleted: boolean
  onboardingCompletedAt: Date | null
  ageRange: string | null
  gender: string | null
  currentMood: string | null
  primaryGoal: string | null
  wellnessGoals: string[]
  challenges: string[]
  secondaryGoals: string[]
  checkInFrequency: string | null
  motivation: string | null
  wellnessAreas: string[]
  stressLevel: string | null
  confidenceLevel: string | null
  focusLevel: string | null
  sleepQuality: string | null
  motivationLevel: string | null
  biggestChallenge: string | null
  desiredChange: string | null
  onboardingResponses: Record<string, any> | null
  recommendedJourney: string | null
}

export class WellnessProfileService {
  static async getWellnessProfile(userId: string): Promise<WellnessProfileData | null> {
    const profile = await ProfileRepository.findByUserId(userId)
    if (!profile) return null

    return {
      userId: profile.userId,
      preferredName: profile.displayName,
      companionName: profile.companionName,
      onboardingCompleted: profile.onboardingCompleted,
      onboardingCompletedAt: profile.onboardingCompletedAt,
      ageRange: profile.ageRange,
      gender: profile.gender,
      currentMood: profile.currentMood,
      primaryGoal: profile.primaryGoal,
      wellnessGoals: parseStringArray(profile.wellnessGoals),
      challenges: parseStringArray(profile.challenges),
      secondaryGoals: parseStringArray(profile.secondaryGoals),
      checkInFrequency: profile.checkInFrequency,
      motivation: profile.motivation,
      wellnessAreas: parseStringArray((profile as any).wellnessAreas),
      stressLevel: (profile as any).stressLevel || null,
      confidenceLevel: (profile as any).confidenceLevel || null,
      focusLevel: (profile as any).focusLevel || null,
      sleepQuality: (profile as any).sleepQuality || null,
      motivationLevel: (profile as any).motivationLevel || null,
      biggestChallenge: (profile as any).biggestChallenge || null,
      desiredChange: (profile as any).desiredChange || null,
      onboardingResponses: parseJsonRecord((profile as any).onboardingResponses),
      recommendedJourney: (profile as any).recommendedJourney || null,
    }
  }
}

