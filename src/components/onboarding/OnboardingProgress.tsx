'use client'

// ============================================================
// MITRA AI 2.0 — Minimal Onboarding Progress Indicator
// Compact "STEP 2 OF 9" + subtle white track & solid white bar
// ============================================================

import React from 'react'

interface OnboardingProgressProps {
  currentStep: number
  totalSteps: number
}

export default function OnboardingProgress({
  currentStep,
  totalSteps,
}: OnboardingProgressProps) {
  const percent = Math.min(100, Math.max(0, (currentStep / totalSteps) * 100))

  return (
    <div style={{ width: '100%', marginBottom: '16px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '6px',
        }}
      >
        <span
          style={{
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.07em',
            textTransform: 'uppercase',
            color: '#FFFFFF',
            opacity: 0.9,
          }}
        >
          STEP {currentStep} OF {totalSteps}
        </span>
      </div>

      <div
        style={{
          width: '100%',
          height: '4px',
          background: 'rgba(255, 255, 255, 0.25)',
          borderRadius: '9999px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${percent}%`,
            height: '100%',
            background: '#FFFFFF',
            borderRadius: '9999px',
            transition: 'width 250ms cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        />
      </div>
    </div>
  )
}


