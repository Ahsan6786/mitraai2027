'use client'

// ============================================================
// MITRA AI 2.0 — Challenges Tabular Button
// Apple-Style Clean Tabular Action Button • Minimal & Intentional
// ============================================================

import React, { useState } from 'react'
import Link from 'next/link'
import type { ActiveJourneyProgress } from '@/lib/wellness/journeys'

interface ChallengesSectionProps {
  activeJourney?: ActiveJourneyProgress | null
}

export default function ChallengesSection({ activeJourney }: ChallengesSectionProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [isPressed, setIsPressed] = useState(false)

  const label = 'Challenges'
  const subtext = activeJourney
    ? `Day ${activeJourney.currentDay} of ${activeJourney.targetDays}`
    : '30-Day Blueprint'

  return (
    <div style={{ width: '100%', marginTop: '8px', marginBottom: '16px' }}>
      <Link
        href="/onboarding"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false)
          setIsPressed(false)
        }}
        onMouseDown={() => setIsPressed(true)}
        onMouseUp={() => setIsPressed(false)}
        onTouchStart={() => setIsPressed(true)}
        onTouchEnd={() => setIsPressed(false)}
        style={{
          width: '100%',
          boxSizing: 'border-box',
          backgroundColor: isPressed ? '#242428' : isHovered ? '#1E1E22' : '#141416',
          border: '1px solid #28282A',
          borderRadius: '16px',
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          textDecoration: 'none',
          color: '#FFFFFF',
          transition: 'all 140ms cubic-bezier(0.16, 1, 0.3, 1)',
          transform: isPressed ? 'scale(0.985)' : isHovered ? 'translateY(-1px)' : 'none',
        }}
      >
        {/* Left Side: Title & Context */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Subtle Indicator Dot */}
          <div
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: '#F97316',
              flexShrink: 0,
            }}
          />
          <div>
            <div
              style={{
                fontSize: '15px',
                fontWeight: 700,
                color: '#FFFFFF',
                letterSpacing: '-0.02em',
                lineHeight: 1.2,
              }}
            >
              {label}
            </div>
            <div
              style={{
                fontSize: '11.5px',
                color: '#8E8E93',
                marginTop: '2px',
                fontWeight: 500,
              }}
            >
              {subtext}
            </div>
          </div>
        </div>

        {/* Right Side: Action Arrow Pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            backgroundColor: '#202024',
            border: '1px solid #2C2C30',
            borderRadius: '10px',
            padding: '5px 10px',
            fontSize: '12px',
            fontWeight: 600,
            color: '#FFFFFF',
          }}
        >
          <span>Open</span>
          <span style={{ fontSize: '13px', color: '#8E8E93' }}>→</span>
        </div>
      </Link>
    </div>
  )
}
