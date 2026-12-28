// ============================================================
// MITRA AI 2.0 — Journeys Service Re-exports
// ============================================================

export {
  CreateJourneySchema,
  type CreateJourneyInput,
} from '@/backend/validation/journeySchema'

export {
  JourneyService,
  calculateJourneyDay,
  getNextMilestoneDays,
  type ActiveJourneyProgress,
} from '@/backend/services/wellness/journeyService'

import { JourneyService } from '@/backend/services/wellness/journeyService'
import type { CreateJourneyInput } from '@/backend/validation/journeySchema'

export async function getActiveJourneyProgress(userId: string) {
  return JourneyService.getActiveJourneyProgress(userId)
}

export async function getUserJourneys(userId: string) {
  return JourneyService.getUserJourneys(userId)
}

export async function createJourney(userId: string, input: CreateJourneyInput) {
  return JourneyService.createJourney(userId, input)
}

export async function resetJourney(userId: string, journeyId: string, reason?: string) {
  return JourneyService.resetJourney(userId, journeyId, reason)
}
