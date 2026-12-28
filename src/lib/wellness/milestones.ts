// ============================================================
// MITRA AI 2.0 — Milestone Achievements Re-exports
// ============================================================

export {
  MilestoneService,
  STANDARD_STREAK_MILESTONES,
  type MilestoneDefinition,
} from '@/backend/services/wellness/milestoneService'

import { MilestoneService } from '@/backend/services/wellness/milestoneService'

export async function checkAndAwardMilestones(
  userId: string,
  journeyId: string,
  journeyType: string,
  currentStreak: number
) {
  return MilestoneService.checkAndAwardMilestones(userId, journeyId, journeyType, currentStreak)
}

export async function getUserMilestones(userId: string) {
  return MilestoneService.getUserMilestones(userId)
}
