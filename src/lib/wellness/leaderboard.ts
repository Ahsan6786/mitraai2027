// ============================================================
// MITRA AI 2.0 — Leaderboard Re-exports
// ============================================================

export {
  LeaderboardService,
  type LeaderboardData,
  type LeaderboardUserEntry,
} from '@/backend/services/wellness/leaderboardService'

import { LeaderboardService } from '@/backend/services/wellness/leaderboardService'

export async function getLeaderboard(currentUserId: string) {
  return LeaderboardService.getLeaderboard(currentUserId)
}
