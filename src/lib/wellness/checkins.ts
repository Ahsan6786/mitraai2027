// ============================================================
// MITRA AI 2.0 — Check-In Service Re-exports
// ============================================================

export {
  CheckInInputSchema,
  type CheckInInput,
} from '@/backend/validation/checkInSchema'

export {
  CheckInService,
} from '@/backend/services/wellness/checkInService'

import { CheckInService } from '@/backend/services/wellness/checkInService'
import type { CheckInInput } from '@/backend/validation/checkInSchema'

export async function recordDailyCheckIn(userId: string, input: CheckInInput) {
  return CheckInService.recordDailyCheckIn(userId, input)
}

export async function getUserCheckIns(userId: string, limit = 30) {
  return CheckInService.getUserCheckIns(userId, limit)
}
