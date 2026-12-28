// ============================================================
// MITRA AI 2.0 — Personalization Service Re-exports
// ============================================================

export {
  PersonalizationService,
  type PersonalizationContext,
} from '@/backend/services/wellness/personalizationService'

import { PersonalizationService, type PersonalizationContext } from '@/backend/services/wellness/personalizationService'
import type { ActiveJourneyProgress } from '@/backend/services/wellness/journeyService'

export async function getPersonalizationContext(userId: string) {
  return PersonalizationService.getPersonalizationContext(userId)
}

export function buildPersonalizedGreeting(
  context?: PersonalizationContext | null,
  journeyProgress?: ActiveJourneyProgress | null
) {
  return PersonalizationService.buildPersonalizedGreeting(context, journeyProgress)
}
