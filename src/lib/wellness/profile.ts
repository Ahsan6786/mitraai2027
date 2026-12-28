// ============================================================
// MITRA AI 2.0 — Wellness Profile Re-exports
// ============================================================

export {
  OnboardingInputSchema,
  type OnboardingInput,
} from '@/backend/validation/onboardingSchema'

export {
  WellnessProfileService,
  type WellnessProfileData,
} from '@/backend/services/wellness/wellnessProfileService'

export {
  OnboardingService,
} from '@/backend/services/wellness/onboardingService'

// Backward-compatible helper functions
import { WellnessProfileService } from '@/backend/services/wellness/wellnessProfileService'
import { OnboardingService } from '@/backend/services/wellness/onboardingService'
import type { OnboardingInput } from '@/backend/validation/onboardingSchema'

export async function getWellnessProfile(userId: string) {
  return WellnessProfileService.getWellnessProfile(userId)
}

export async function saveOnboardingProfile(userId: string, input: OnboardingInput) {
  return OnboardingService.saveOnboardingProfile(userId, input)
}
