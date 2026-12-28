'use client'

// ============================================================
// MITRA AI 2.0 — 30-Day Wellness Journey Dashboard Card
// Minimalist, OLED Black, Interactive Check-In & 30-Day Curriculum
// ============================================================

import React, { useState, useEffect } from 'react'
import type { ActiveJourneyProgress } from '@/lib/wellness/journeys'
import type { JourneyRecommendation } from '@/lib/wellness/recommendation'

interface WellnessJourneyCardProps {
  initialActiveJourney?: ActiveJourneyProgress | null
  initialRecommendation?: JourneyRecommendation | null
  onJourneyChange?: () => void
}

export default function WellnessJourneyCard({
  initialActiveJourney,
  initialRecommendation,
  onJourneyChange,
}: WellnessJourneyCardProps) {
  const [activeJourney, setActiveJourney] = useState<ActiveJourneyProgress | null | undefined>(
    initialActiveJourney
  )
  const [recommendation, setRecommendation] = useState<JourneyRecommendation | null | undefined>(
    initialRecommendation
  )
  const [isCheckInOpen, setIsCheckInOpen] = useState(false)
  const [isStartingJourney, setIsStartingJourney] = useState(false)
  const [submittingCheckIn, setSubmittingCheckIn] = useState(false)

  // Check-In Form State
  const [selectedStatus, setSelectedStatus] = useState<'COMPLETED' | 'STRUGGLED' | 'RELAPSED'>('COMPLETED')
  const [selectedMood, setSelectedMood] = useState('good')
  const [reflectionNotes, setReflectionNotes] = useState('')
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null)

  // Sync state when props change
  useEffect(() => {
    if (initialActiveJourney !== undefined) {
      setActiveJourney(initialActiveJourney)
    }
  }, [initialActiveJourney])

  useEffect(() => {
    if (initialRecommendation !== undefined) {
      setRecommendation(initialRecommendation)
    }
  }, [initialRecommendation])

  // ── Handle Starting Recommended Journey ───────────────────
  async function handleStartJourney(journeyType: string) {
    setIsStartingJourney(true)
    try {
      const res = await fetch('/api/wellness/journeys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ journeyType, targetDays: 30 }),
      })
      const data = await res.json()
      if (data.success) {
        setRecommendation(null)
        // Refresh dashboard data
        const dashRes = await fetch('/api/wellness/dashboard')
        const dashData = await dashRes.json()
        if (dashData.success && dashData.data.activeJourney) {
          setActiveJourney(dashData.data.activeJourney)
        }
        if (onJourneyChange) onJourneyChange()
      }
    } catch {
      // Graceful fallback
    } finally {
      setIsStartingJourney(false)
    }
  }

  function getLocalDateKey(): string {
    const d = new Date()
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }

  // ── Handle Submitting Daily Check-In ───────────────────────
  async function handleDailyCheckIn() {
    if (!activeJourney) return
    setSubmittingCheckIn(true)
    try {
      const res = await fetch('/api/wellness/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          journeyId: activeJourney.journeyId,
          checkInDate: getLocalDateKey(),
          status: selectedStatus,
          mood: selectedMood,
          notes: reflectionNotes.trim() || undefined,
        }),
      })

      const data = await res.json()
      if (data.success) {
        setFeedbackBanner(data.data.feedbackMessage || 'Check-in recorded! ✨')
        setIsCheckInOpen(false)

        // Refresh journey status
        const dashRes = await fetch('/api/wellness/dashboard')
        const dashData = await dashRes.json()
        if (dashData.success && dashData.data.activeJourney) {
          setActiveJourney(dashData.data.activeJourney)
        }
        if (onJourneyChange) onJourneyChange()
      }
    } catch {
      setFeedbackBanner('Failed to record check-in. Please try again.')
    } finally {
      setSubmittingCheckIn(false)
    }
  }

  // ──────────────────────────────────────────────────────────
  // CASE 1: NO ACTIVE JOURNEY → SHOW RECOMMENDATION BANNER
  // ──────────────────────────────────────────────────────────
  if (!activeJourney && recommendation) {
    return (
      <div
        style={{
          width: '100%',
          background: 'rgba(28, 28, 30, 0.75)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '18px',
          padding: '16px 18px',
          boxSizing: 'border-box',
          margin: '10px 0',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <span style={{ fontSize: '20px' }}>{recommendation.icon}</span>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#A5B4FC', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              Suggested Journey
            </div>
            <div style={{ fontSize: '15px', fontWeight: 700, color: '#FFFFFF' }}>
              {recommendation.displayName}
            </div>
          </div>
        </div>

        <p style={{ fontSize: '13px', color: '#D1D5DB', lineHeight: 1.45, margin: '8px 0 14px' }}>
          {recommendation.recommendationReason}
        </p>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={() => handleStartJourney(recommendation.journeyType)}
            disabled={isStartingJourney}
            style={{
              flex: 1,
              padding: '10px 16px',
              borderRadius: '10px',
              background: '#6C63FF',
              border: 'none',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: 600,
              cursor: isStartingJourney ? 'not-allowed' : 'pointer',
              boxShadow: '0 2px 10px rgba(108,99,255,0.3)',
            }}
          >
            {isStartingJourney ? 'Starting…' : 'Start My Journey →'}
          </button>

          <button
            type="button"
            onClick={() => setRecommendation(null)}
            style={{
              padding: '10px 14px',
              borderRadius: '10px',
              background: 'transparent',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: '#9CA3AF',
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            Maybe Later
          </button>
        </div>
      </div>
    )
  }

  // If no journey and recommendation dismissed
  if (!activeJourney) return null

  const { todayMission } = activeJourney

  // ──────────────────────────────────────────────────────────
  // CASE 2: ACTIVE 30-DAY JOURNEY CARD
  // ──────────────────────────────────────────────────────────
  return (
    <div
      style={{
        width: '100%',
        background: '#141418',
        border: '1px solid rgba(255, 255, 255, 0.09)',
        borderRadius: '20px',
        padding: '18px 18px',
        boxSizing: 'border-box',
        margin: '10px 0',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      {/* Feedback banner */}
      {feedbackBanner && (
        <div
          style={{
            padding: '8px 12px',
            borderRadius: '10px',
            background: 'rgba(108, 99, 255, 0.18)',
            border: '1px solid rgba(108, 99, 255, 0.35)',
            color: '#E0E7FF',
            fontSize: '12.5px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>{feedbackBanner}</span>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            style={{ background: 'none', border: 'none', color: '#A5B4FC', cursor: 'pointer', fontSize: '13px' }}
          >
            ✕
          </button>
        </div>
      )}

      {/* Header: Title, Icon & Streak Pill */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '22px' }}>{activeJourney.icon}</span>
          <div>
            <div style={{ fontSize: '15px', fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.01em' }}>
              {activeJourney.displayName}
            </div>
            <div style={{ fontSize: '11.5px', color: '#9CA3AF', fontWeight: 500 }}>
              Day {activeJourney.currentDay} of {activeJourney.targetDays}
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            background: '#222228',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '14px',
            padding: '4px 10px',
            fontSize: '12px',
            fontWeight: 700,
            color: '#FBBF24',
          }}
        >
          <span>🔥</span>
          <span>{activeJourney.currentStreak}d streak</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div style={{ width: '100%', height: '4px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '2px', overflow: 'hidden' }}>
        <div
          style={{
            width: `${activeJourney.progressPercent}%`,
            height: '100%',
            background: '#6C63FF',
            transition: 'width 300ms ease',
          }}
        />
      </div>

      {/* 30-Day Completion View */}
      {activeJourney.isDay30Complete ? (
        <div style={{ padding: '10px 0', textAlign: 'center' }}>
          <div style={{ fontSize: '18px', fontWeight: 800, color: '#FBBF24', marginBottom: '4px' }}>
            🎉 30 Days Complete!
          </div>
          <p style={{ fontSize: '13px', color: '#D1D5DB', lineHeight: 1.45, marginBottom: '14px' }}>
            You completed 30 days of dedication on your {activeJourney.displayName}. Your discipline and self-understanding have transformed.
          </p>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
            <button
              type="button"
              onClick={() => handleDailyCheckIn()}
              style={{
                padding: '9px 16px',
                borderRadius: '10px',
                background: '#6C63FF',
                border: 'none',
                color: '#fff',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Continue My Journey ✨
            </button>
          </div>
        </div>
      ) : (
        /* Daily Mission Focus */
        <div
          style={{
            background: '#1A1A22',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            borderRadius: '14px',
            padding: '12px 14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#8B85FF', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {todayMission.phase}
            </span>
            {todayMission.milestoneTitle && (
              <span style={{ fontSize: '11px', color: '#FBBF24', fontWeight: 600 }}>
                {todayMission.milestoneTitle}
              </span>
            )}
          </div>

          <div style={{ fontSize: '14px', fontWeight: 600, color: '#FFFFFF', marginBottom: '4px' }}>
            {todayMission.title}
          </div>

          <div style={{ fontSize: '12.5px', color: '#D1D5DB', lineHeight: 1.4, marginBottom: '8px' }}>
            {todayMission.mission}
          </div>

          <div style={{ fontSize: '11.5px', color: '#9CA3AF', fontStyle: 'italic' }}>
            💭 {todayMission.reflectionPrompt}
          </div>
        </div>
      )}

      {/* Action Footer */}
      {!activeJourney.isDay30Complete && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '2px' }}>
          <div style={{ fontSize: '11.5px', color: '#9CA3AF' }}>
            Next goal: Day {activeJourney.nextMilestoneDays} 🎯
          </div>

          {activeJourney.isTodayCheckedIn ? (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                background: 'rgba(34, 197, 94, 0.15)',
                border: '1px solid rgba(34, 197, 94, 0.3)',
                borderRadius: '8px',
                padding: '6px 12px',
                fontSize: '12px',
                fontWeight: 600,
                color: '#86EFAC',
              }}
            >
              ✓ Checked In Today
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsCheckInOpen(true)}
              style={{
                padding: '8px 16px',
                borderRadius: '10px',
                background: '#6C63FF',
                border: 'none',
                color: '#FFFFFF',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(108,99,255,0.25)',
              }}
            >
              Daily Check-In →
            </button>
          )}
        </div>
      )}

      {/* ────────────────────────────────────────────────────────
          INTERACTIVE CHECK-IN MODAL
      ────────────────────────────────────────────────────────── */}
      {isCheckInOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '16px',
          }}
          onClick={() => setIsCheckInOpen(false)}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '420px',
              background: '#16161E',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '20px',
              padding: '24px 20px',
              boxShadow: '0 10px 40px rgba(0,0,0,0.7)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '20px' }}>{activeJourney.icon}</span>
                <div>
                  <div style={{ fontSize: '15px', fontWeight: 700, color: '#fff' }}>
                    Day {activeJourney.currentDay} Check-In
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#9CA3AF' }}>{activeJourney.displayName}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCheckInOpen(false)}
                style={{ background: 'none', border: 'none', color: '#9CA3AF', fontSize: '16px', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            {/* Journey Specific Question */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#E5E7EB', marginBottom: '8px' }}>
                {todayMission.checkInQuestion}
              </label>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {todayMission.checkInOptions.map((opt) => {
                  const isSelected = selectedStatus === opt.value
                  return (
                    <button
                      key={opt.value + opt.label}
                      type="button"
                      onClick={() => setSelectedStatus(opt.value as 'COMPLETED' | 'STRUGGLED' | 'RELAPSED')}
                      style={{
                        textAlign: 'left',
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: isSelected ? '1px solid #6C63FF' : '1px solid rgba(255,255,255,0.08)',
                        background: isSelected ? 'rgba(108,99,255,0.22)' : '#1F1F2A',
                        color: isSelected ? '#FFFFFF' : '#D1D5DB',
                        fontSize: '13px',
                        fontWeight: isSelected ? 600 : 400,
                        cursor: 'pointer',
                      }}
                    >
                      {isSelected ? `● ${opt.label}` : `○ ${opt.label}`}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* General Mood */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#E5E7EB', marginBottom: '8px' }}>
                How did your energy/mood feel today?
              </label>
              <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '2px' }}>
                {[
                  { value: 'great', label: '😊 Great' },
                  { value: 'good', label: '🙂 Good' },
                  { value: 'okay', label: '😐 Okay' },
                  { value: 'low', label: '😔 Low' },
                  { value: 'overwhelmed', label: '😵 Drained' },
                ].map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setSelectedMood(m.value)}
                    style={{
                      flex: 1,
                      padding: '8px 6px',
                      borderRadius: '8px',
                      border: selectedMood === m.value ? '1px solid #6C63FF' : '1px solid rgba(255,255,255,0.08)',
                      background: selectedMood === m.value ? 'rgba(108,99,255,0.2)' : '#1F1F2A',
                      color: selectedMood === m.value ? '#A5B4FC' : '#9CA3AF',
                      fontSize: '12px',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Reflection Notes */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: '#E5E7EB', marginBottom: '6px' }}>
                Quick Reflection (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="What helped you stay mindful today?"
                value={reflectionNotes}
                onChange={(e) => setReflectionNotes(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '10px',
                  border: '1px solid rgba(255,255,255,0.1)',
                  background: '#1F1F2A',
                  color: '#fff',
                  fontSize: '12.5px',
                  outline: 'none',
                  boxSizing: 'border-box',
                  resize: 'none',
                }}
              />
            </div>

            {/* Submit Button */}
            <button
              type="button"
              onClick={handleDailyCheckIn}
              disabled={submittingCheckIn}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '12px',
                background: '#6C63FF',
                border: 'none',
                color: '#FFFFFF',
                fontSize: '13.5px',
                fontWeight: 600,
                cursor: submittingCheckIn ? 'not-allowed' : 'pointer',
                boxShadow: '0 3px 12px rgba(108,99,255,0.3)',
              }}
            >
              {submittingCheckIn ? 'Saving…' : 'Record Check-In ✨'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
