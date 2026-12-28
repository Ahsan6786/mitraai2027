'use client'

// ============================================================
// MITRA AI 2.0 — useWellness Hook
// ============================================================

import { useState, useEffect, useCallback } from 'react'
import type { ActiveJourneyProgress } from '@/backend/services/wellness/journeyService'
import type { JourneyRecommendation } from '@/backend/services/wellness/recommendationService'

export function useWellness() {
  const [activeJourney, setActiveJourney] = useState<ActiveJourneyProgress | null>(null)
  const [recommendation, setRecommendation] = useState<JourneyRecommendation | null>(null)
  const [greeting, setGreeting] = useState<{ title: string; subtitle: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/wellness/dashboard')
      const json = await res.json()
      if (json.success && json.data) {
        setActiveJourney(json.data.activeJourney || null)
        setRecommendation(json.data.recommendedJourney || null)
        setGreeting(json.data.greeting || null)
      }
    } catch {
      setError('Failed to fetch wellness data.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboard()
  }, [fetchDashboard])

  const submitCheckIn = async (data: {
    journeyId?: string | null
    status: 'COMPLETED' | 'STRUGGLED' | 'RELAPSED'
    mood?: string
    notes?: string
  }) => {
    const res = await fetch('/api/wellness/checkin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    const json = await res.json()
    if (json.success) {
      await fetchDashboard()
    }
    return json
  }

  const startJourney = async (journeyType: string, targetDays = 30) => {
    const res = await fetch('/api/wellness/journeys', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ journeyType, targetDays }),
    })
    const json = await res.json()
    if (json.success) {
      await fetchDashboard()
    }
    return json
  }

  return {
    activeJourney,
    recommendation,
    greeting,
    loading,
    error,
    refresh: fetchDashboard,
    submitCheckIn,
    startJourney,
  }
}
