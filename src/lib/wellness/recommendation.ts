// ============================================================
// MITRA AI 2.0 — Journey Recommendation Re-exports
// ============================================================

export {
  RecommendationService,
  type JourneyRecommendation,
} from '@/backend/services/wellness/recommendationService'

import { RecommendationService } from '@/backend/services/wellness/recommendationService'
import type { WellnessProfileData } from '@/backend/services/wellness/wellnessProfileService'

export function getRecommendedJourney(profile?: WellnessProfileData | null) {
  return RecommendationService.getRecommendedJourney(profile)
}
