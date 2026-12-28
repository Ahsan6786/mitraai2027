'use client'

// ============================================================
// MITRA AI 2.0 — useOnboarding Hook
// ============================================================

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { OnboardingInput } from '@/backend/validation/onboardingSchema'

export function useOnboarding() {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submitOnboarding = async (data: OnboardingInput) => {
    setSubmitting(true)
    setError(null)

    try {
      const res = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const json = await res.json()

      if (json.success) {
        router.replace('/dashboard')
        router.refresh()
        return { success: true }
      } else {
        setError(json.error || 'Failed to complete onboarding.')
        return { success: false, error: json.error }
      }
    } catch {
      setError('Network error. Please try again.')
      return { success: false, error: 'Network error.' }
    } finally {
      setSubmitting(false)
    }
  }

  return {
    submitting,
    error,
    submitOnboarding,
    setError,
  }
}
