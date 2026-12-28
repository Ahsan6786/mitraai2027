'use client'

// ============================================================
// MITRA AI 2.0 — Premium Onboarding Navigation
// Matches reference: Solid white action button with orange/accent text + Back link
// ============================================================

import React, { useState } from 'react'

interface OnboardingNavigationProps {
  onContinue?: () => void
  onBack?: () => void
  canGoBack?: boolean
  showContinue?: boolean
  continueText?: string
  isDisabled?: boolean
  isLoading?: boolean
  accentColor?: string
}

export default function OnboardingNavigation({
  onContinue,
  onBack,
  canGoBack = true,
  showContinue = true,
  continueText = 'Continue →',
  isDisabled = false,
  isLoading = false,
  accentColor = '#EA580C',
}: OnboardingNavigationProps) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <div
      style={{
        width: '100%',
        marginTop: showContinue ? '12px' : '8px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '6px',
      }}
    >
      {showContinue && onContinue && (
        <button
          type="button"
          onClick={onContinue}
          disabled={isDisabled || isLoading}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          style={{
            width: '100%',
            height: '48px',
            borderRadius: '16px',
            background: '#FFFFFF',
            border: 'none',
            color: isDisabled ? 'rgba(15, 23, 42, 0.35)' : accentColor,
            fontSize: '15px',
            fontWeight: 800,
            cursor: isDisabled || isLoading ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            transition: 'all 160ms cubic-bezier(0.2, 0.8, 0.2, 1)',
            opacity: isDisabled ? 0.7 : 1,
            boxShadow: isDisabled
              ? 'none'
              : isHovered
              ? '0 8px 24px rgba(0, 0, 0, 0.16)'
              : '0 4px 16px rgba(0, 0, 0, 0.12)',
            transform: !isDisabled && !isLoading && isHovered ? 'translateY(-1.5px)' : 'none',
          }}
        >
          {isLoading ? (
            <span>Saving your answers…</span>
          ) : (
            <span>{continueText}</span>
          )}
        </button>
      )}

      {canGoBack && onBack && (
        <button
          type="button"
          onClick={onBack}
          disabled={isLoading}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#FFFFFF',
            fontSize: '13.5px',
            fontWeight: 600,
            cursor: 'pointer',
            padding: '6px 12px',
            opacity: 0.9,
            transition: 'opacity 150ms ease, transform 150ms ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = '1'
            e.currentTarget.style.transform = 'translateX(-2px)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = '0.9'
            e.currentTarget.style.transform = 'none'
          }}
        >
          ← Back
        </button>
      )}
    </div>
  )
}
