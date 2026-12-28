// ============================================================
// MITRA AI 2.0 — Onboarding Service
// Handles profile saving, journey initialization & initial memory
// ============================================================

import { ProfileRepository } from '../../repositories/profileRepository'
import { JourneyRepository } from '../../repositories/journeyRepository'
import { db } from '../../db/prisma'
import { OnboardingInput } from '../../validation/onboardingSchema'
import { RecommendationService } from './recommendationService'
import { stringifyJsonRecord, stringifyStringArray } from '@/lib/db/sqliteJson'

export class OnboardingService {
  static async saveOnboardingProfile(userId: string, input: OnboardingInput) {
    const now = new Date()

    // 1. Calculate recommended journey & focus areas
    const rec = RecommendationService.getRecommendedJourney({
      userId,
      preferredName: input.preferredName,
      companionName: 'Mitra',
      onboardingCompleted: true,
      onboardingCompletedAt: now,
      ageRange: input.ageRange || null,
      gender: input.gender || null,
      currentMood: input.currentMood || null,
      primaryGoal: input.primaryGoal || null,
      wellnessAreas: input.wellnessAreas || [],
      wellnessGoals: input.wellnessGoals || input.wellnessAreas || [],
      challenges: input.challenges || (input.biggestChallenge ? [input.biggestChallenge] : []),
      secondaryGoals: input.secondaryGoals || [],
      checkInFrequency: input.checkInFrequency,
      motivation: input.desiredChange || input.motivation || null,
      stressLevel: input.stressLevel || null,
      confidenceLevel: input.confidenceLevel || null,
      focusLevel: input.focusLevel || null,
      sleepQuality: input.sleepQuality || null,
      motivationLevel: input.motivationLevel || null,
      biggestChallenge: input.biggestChallenge || null,
      desiredChange: input.desiredChange || null,
      onboardingResponses: input.onboardingResponses || null,
      recommendedJourney: null,
    })

    const profileData = {
      displayName: input.preferredName.trim(),
      onboardingCompleted: true,
      onboardingCompletedAt: now,
      ageRange: input.ageRange || null,
      gender: input.gender || null,
      currentMood: input.currentMood || null,
      primaryGoal: input.primaryGoal || null,
      wellnessAreas: stringifyStringArray(input.wellnessAreas || []),
      wellnessGoals: stringifyStringArray(input.wellnessGoals || input.wellnessAreas || []),
      challenges: stringifyStringArray(input.challenges || (input.biggestChallenge ? [input.biggestChallenge] : [])),
      secondaryGoals: stringifyStringArray(input.secondaryGoals || []),
      checkInFrequency: input.checkInFrequency || 'balanced',
      motivation: input.desiredChange?.trim() || input.motivation?.trim() || null,
      stressLevel: input.stressLevel || null,
      confidenceLevel: input.confidenceLevel || null,
      focusLevel: input.focusLevel || null,
      sleepQuality: input.sleepQuality || null,
      motivationLevel: input.motivationLevel || null,
      biggestChallenge: input.biggestChallenge || null,
      desiredChange: input.desiredChange?.trim() || null,
      onboardingResponses: stringifyJsonRecord(input.onboardingResponses || null),
      recommendedJourney: rec.journeyType,
    }

    // 2. Upsert user profile with wellness answers
    const profile = await ProfileRepository.upsertProfile(
      userId,
      profileData,
      profileData
    )

    // 3. Create recommended 30-day journey if none active
    const existingActive = await JourneyRepository.findActiveByUserId(userId)
    if (!existingActive) {
      await JourneyRepository.createJourney({
        userId,
        journeyType: rec.journeyType,
        title: rec.displayName,
        reason: input.desiredChange?.trim() || input.motivation?.trim() || null,
        targetDays: 30,
      })
    }

    // 4. Save initial AI memory anchor for Gemini grounding
    const challengesList = (input.wellnessAreas || []).concat(input.challenges || []).concat(input.biggestChallenge ? [input.biggestChallenge] : [])
    await db.memory
      .create({
        data: {
          userId,
          memoryType: 'FACT',
          content: `Primary Goal: ${input.primaryGoal || 'Mental wellness and personal growth'}. Desired Change: ${input.desiredChange || input.motivation || 'Build calm, clarity, and daily consistency'}. Key Areas: ${challengesList.slice(0, 5).join(', ')}. Recommended Journey: ${rec.displayName}.`,
          importance: 5,
        },
      })
      .catch(() => null)

    return {
      profile,
      recommendation: rec,
    }
  }
}

