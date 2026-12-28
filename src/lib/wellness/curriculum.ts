// ============================================================
// MITRA AI 2.0 — Controlled 30-Day Curriculum Re-exports
// ============================================================

export {
  CurriculumService,
  JOURNEYS_REGISTRY,
  type DailyCurriculumItem,
  type JourneyDefinition,
} from '@/backend/services/wellness/curriculumService'

import { CurriculumService } from '@/backend/services/wellness/curriculumService'

export function getDailyCurriculum(journeyType: string, day: number) {
  return CurriculumService.getDailyCurriculum(journeyType, day)
}
