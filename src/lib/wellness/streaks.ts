// ============================================================
// MITRA AI 2.0 — Streak Engine Re-exports
// ============================================================

export {
  StreakService,
  formatDateKey,
  type StreakStats,
} from '@/backend/services/wellness/streakService'

import { StreakService } from '@/backend/services/wellness/streakService'

export function computeStreakFromCheckIns(
  checkIns: { checkInDate: string; status: string }[],
  today?: Date
) {
  return StreakService.computeStreakFromCheckIns(checkIns, today)
}

export async function updateJourneyStreak(journeyId: string) {
  return StreakService.updateJourneyStreak(journeyId)
}
