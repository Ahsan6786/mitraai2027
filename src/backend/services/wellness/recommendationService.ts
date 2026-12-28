// ============================================================
// MITRA AI 2.0 — Journey Recommendation Service
// Multi-dimensional assessment across Mental Wellness,
// Confidence, Focus, Sleep, and Personal Growth
// ============================================================

import { CurriculumService, JOURNEYS_REGISTRY } from './curriculumService'
import { WellnessProfileData } from './wellnessProfileService'

export interface JourneyRecommendation {
  journeyType: string
  displayName: string
  icon: string
  tagline: string
  recommendationReason: string
  prompt: string
  focusAreas: string[]
}

export class RecommendationService {
  static getRecommendedJourney(profile?: WellnessProfileData | null): JourneyRecommendation {
    if (!profile) {
      const defaultDef = JOURNEYS_REGISTRY.calm_clarity || JOURNEYS_REGISTRY.discipline
      return {
        journeyType: 'stress',
        displayName: defaultDef.displayName,
        icon: defaultDef.icon,
        tagline: defaultDef.tagline,
        recommendationReason: 'Cultivating daily calm and emotional clarity is the foundation for all personal wellness.',
        prompt: `How about we start with your ${defaultDef.displayName}?`,
        focusAreas: ['Stress Management', 'Mental Clarity', 'Daily Consistency'],
      }
    }

    const currentMood = (profile.currentMood || '').toLowerCase()
    const primaryGoal = (profile.primaryGoal || '').toLowerCase()
    const wellnessAreas = (profile.wellnessAreas || profile.wellnessGoals || []).map((g) => g.toLowerCase())
    const challenges = (profile.challenges || []).map((c) => c.toLowerCase())
    const biggestChallenge = (profile.biggestChallenge || '').toLowerCase()
    const confidenceLevel = (profile.confidenceLevel || '').toLowerCase()
    const focusLevel = (profile.focusLevel || '').toLowerCase()
    const sleepQuality = (profile.sleepQuality || '').toLowerCase()
    const motivation = profile.desiredChange || profile.motivation || ''

    // Category scoring map
    const scores: Record<string, number> = {
      calm_clarity: 0,
      confidence: 0,
      focus: 0,
      sleep: 0,
      growth: 0,
    }

    // 1. Evaluate Calm & Clarity / Stress
    if (currentMood.includes('stress') || currentMood.includes('overwhelm') || currentMood.includes('low') || currentMood.includes('scattered')) scores.calm_clarity += 3
    if (primaryGoal.includes('calm') || primaryGoal.includes('stress') || primaryGoal.includes('overthink') || primaryGoal.includes('anxiety') || primaryGoal.includes('emotional')) scores.calm_clarity += 4
    if (wellnessAreas.some((a) => a.includes('stress') || a.includes('overthinking') || a.includes('mental') || a.includes('mood') || a.includes('calm'))) scores.calm_clarity += 3
    if (challenges.some((c) => c.includes('stress') || c.includes('anxiety') || c.includes('overthinking') || c.includes('overwhelm')) || biggestChallenge.includes('overthink') || biggestChallenge.includes('stress')) scores.calm_clarity += 3

    // 2. Evaluate Confidence & Communication
    if (primaryGoal.includes('confiden') || primaryGoal.includes('social') || primaryGoal.includes('speak') || primaryGoal.includes('communicat') || primaryGoal.includes('judgment')) scores.confidence += 4
    if (confidenceLevel.includes('hesitant') || confidenceLevel.includes('anxious') || confidenceLevel.includes('fear') || confidenceLevel.includes('low')) scores.confidence += 4
    if (wellnessAreas.some((a) => a.includes('confiden') || a.includes('social') || a.includes('speak') || a.includes('judgment') || a.includes('communicat'))) scores.confidence += 3
    if (challenges.some((c) => c.includes('confiden') || c.includes('social') || c.includes('judgment') || c.includes('stage fear')) || biggestChallenge.includes('judgment') || biggestChallenge.includes('confiden') || biggestChallenge.includes('social')) scores.confidence += 3

    // 3. Evaluate Focus & Discipline
    if (primaryGoal.includes('focus') || primaryGoal.includes('discipline') || primaryGoal.includes('procrastinat') || primaryGoal.includes('consisten') || primaryGoal.includes('time')) scores.focus += 4
    if (focusLevel.includes('distract') || focusLevel.includes('procrastinat') || focusLevel.includes('struggle') || focusLevel.includes('hard')) scores.focus += 4
    if (wellnessAreas.some((a) => a.includes('focus') || a.includes('discipline') || a.includes('procrastinat') || a.includes('consisten') || a.includes('routine'))) scores.focus += 3
    if (challenges.some((c) => c.includes('focus') || c.includes('discipline') || c.includes('procrastinat') || c.includes('screen time')) || biggestChallenge.includes('procrastinat') || biggestChallenge.includes('distract') || biggestChallenge.includes('routine')) scores.focus += 3

    // 4. Evaluate Sleep & Energy
    if (primaryGoal.includes('sleep') || primaryGoal.includes('energy') || primaryGoal.includes('rest') || primaryGoal.includes('vitality') || primaryGoal.includes('fatigue')) scores.sleep += 4
    if (sleepQuality.includes('poor') || sleepQuality.includes('irregular') || sleepQuality.includes('fatigue') || sleepQuality.includes('restless') || sleepQuality.includes('tired')) scores.sleep += 4
    if (wellnessAreas.some((a) => a.includes('sleep') || a.includes('energy') || a.includes('routine') || a.includes('rest'))) scores.sleep += 3
    if (challenges.some((c) => c.includes('sleep') || c.includes('energy') || c.includes('fatigue')) || biggestChallenge.includes('sleep') || biggestChallenge.includes('energy') || biggestChallenge.includes('exhaustion')) scores.sleep += 3

    // 5. Evaluate Personal Growth & Motivation
    if (primaryGoal.includes('growth') || primaryGoal.includes('esteem') || primaryGoal.includes('direction') || primaryGoal.includes('purpose') || primaryGoal.includes('motivat') || primaryGoal.includes('self-awareness')) scores.growth += 4
    if (wellnessAreas.some((a) => a.includes('esteem') || a.includes('growth') || a.includes('direction') || a.includes('motivat') || a.includes('purpose') || a.includes('clarity'))) scores.growth += 3
    if (challenges.some((c) => c.includes('motivat') || c.includes('loneliness') || c.includes('doubt') || c.includes('direction')) || biggestChallenge.includes('doubt') || biggestChallenge.includes('motivat') || biggestChallenge.includes('direction')) scores.growth += 3

    // Find highest scoring category
    const sortedCategories = Object.entries(scores).sort((a, b) => b[1] - a[1])
    const winningCategory = sortedCategories[0][1] > 0 ? sortedCategories[0][0] : 'calm_clarity'

    // Determine top 2-3 focus areas
    const focusAreaMap: Record<string, string> = {
      calm_clarity: 'Stress Management & Inner Calm',
      confidence: 'Social Confidence & Communication',
      focus: 'Focus & Anti-Procrastination',
      sleep: 'Sleep Quality & Daily Energy',
      growth: 'Personal Growth & Self-Esteem',
    }

    const topFocusAreas = sortedCategories
      .slice(0, 3)
      .filter((entry) => entry[1] > 0)
      .map((entry) => focusAreaMap[entry[0]])

    if (topFocusAreas.length === 0) {
      topFocusAreas.push('Stress Management & Inner Calm', 'Focus & Daily Consistency', 'Self-Awareness')
    }

    // Build journey response based on winning category
    if (winningCategory === 'confidence') {
      const confDef = JOURNEYS_REGISTRY.confidence
      const reason = motivation.trim()
        ? `You highlighted building natural self-assurance and ease in communication, especially: "${motivation.slice(0, 90).trim()}…"`
        : 'You expressed a desire to speak up with authenticity, let go of self-judgment, and feel grounded in social situations.'

      return {
        journeyType: 'confidence',
        displayName: confDef.displayName,
        icon: confDef.icon,
        tagline: confDef.tagline,
        recommendationReason: reason,
        prompt: `How about we begin with your ${confDef.displayName}?`,
        focusAreas: topFocusAreas,
      }
    }

    if (winningCategory === 'focus') {
      const focusDef = JOURNEYS_REGISTRY.focus || JOURNEYS_REGISTRY.discipline
      const reason = motivation.trim()
        ? `You mentioned wanting to beat procrastination and master daily consistency: "${motivation.slice(0, 90).trim()}…"`
        : 'Building deep focus, overcoming daily distractions, and showing up consistently will unlock massive momentum for you.'

      return {
        journeyType: 'discipline',
        displayName: focusDef.displayName,
        icon: focusDef.icon,
        tagline: focusDef.tagline,
        recommendationReason: reason,
        prompt: `How about we begin with your ${focusDef.displayName}?`,
        focusAreas: topFocusAreas,
      }
    }

    if (winningCategory === 'sleep') {
      const sleepDef = JOURNEYS_REGISTRY.sleep
      const reason = motivation.trim()
        ? `You mentioned rebuilding your rest and physical vitality: "${motivation.slice(0, 90).trim()}…"`
        : 'Restoring your natural sleep rhythm and evening wind-down routine is the fastest way to recharge your daytime energy.'

      return {
        journeyType: 'sleep',
        displayName: sleepDef.displayName,
        icon: sleepDef.icon,
        tagline: sleepDef.tagline,
        recommendationReason: reason,
        prompt: `How about we begin with your ${sleepDef.displayName}?`,
        focusAreas: topFocusAreas,
      }
    }

    if (winningCategory === 'growth') {
      const growthDef = JOURNEYS_REGISTRY.growth
      const reason = motivation.trim()
        ? `You expressed a clear desire for personal elevation and self-belief: "${motivation.slice(0, 90).trim()}…"`
        : 'Strengthening your self-esteem, clarifying your direction, and building sustainable motivation will guide your next steps.'

      return {
        journeyType: 'growth',
        displayName: growthDef.displayName,
        icon: growthDef.icon,
        tagline: growthDef.tagline,
        recommendationReason: reason,
        prompt: `How about we begin with your ${growthDef.displayName}?`,
        focusAreas: topFocusAreas,
      }
    }

    // Default: Calm & Clarity (Mental Wellness & Stress)
    const calmDef = JOURNEYS_REGISTRY.calm_clarity || JOURNEYS_REGISTRY.stress
    const reason = motivation.trim()
      ? `You mentioned bringing more ease, balance, and quiet clarity to your mind: "${motivation.slice(0, 90).trim()}…"`
      : 'Cultivating inner calm, soothing mental overthinking, and establishing emotional balance is your strongest starting point.'

    return {
      journeyType: 'stress',
      displayName: calmDef.displayName,
      icon: calmDef.icon,
      tagline: calmDef.tagline,
      recommendationReason: reason,
      prompt: `How about we begin with your ${calmDef.displayName}?`,
      focusAreas: topFocusAreas,
    }
  }
}

