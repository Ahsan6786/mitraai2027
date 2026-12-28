'use client'

// ============================================================
// MITRA AI 2.0 — 30-Day Journey Showcase
// Apple Health & Fitness Editorial Design • Warm Orange Palette
// Calm • Minimal • Spacious • Highly Readable • Intentional
// ============================================================

import React, { useState } from 'react'

interface JourneySummaryStepProps {
  preferredName: string
  recommendation: {
    journeyType: string
    displayName: string
    icon: string
    tagline: string
    recommendationReason: string
    focusAreas: string[]
  }
  onStartJourney: () => void
}

interface MilestonePoint {
  day: number
  label: string
  metric: string
  x: number
  y: number
}

const MILESTONES: MilestonePoint[] = [
  { day: 1, label: 'Kickoff', metric: 'Foundation', x: 28, y: 92 },
  { day: 7, label: 'Habit', metric: 'Initial Rhythm', x: 104, y: 72 },
  { day: 14, label: 'Midpoint', metric: 'Momentum', x: 180, y: 50 },
  { day: 21, label: 'Routine', metric: 'Flow State', x: 256, y: 32 },
  { day: 30, label: 'Mastery', metric: 'Sustainable Habit', x: 332, y: 16 },
]

export default function JourneySummaryStep({
  preferredName,
  recommendation,
  onStartJourney,
}: JourneySummaryStepProps) {
  const [activeMilestone, setActiveMilestone] = useState<MilestonePoint>(MILESTONES[0])
  const [btnHovered, setBtnHovered] = useState(false)
  const [btnPressed, setBtnPressed] = useState(false)

  const focusAreas =
    Array.isArray(recommendation?.focusAreas) && recommendation.focusAreas.length > 0
      ? recommendation.focusAreas
      : ['Focus & Self-Control', 'Mindful Habits', 'Daily Consistency']

  const journeyTitle = recommendation?.displayName || 'Focus & Self-Control Journey'
  const journeyDescription =
    recommendation?.tagline ||
    recommendation?.recommendationReason ||
    'Build deeper focus, reduce procrastination, and create consistent daily progress.'

  const chartWidth = 360
  const chartHeight = 110

  return (
    <div
      style={{
        width: '100%',
        maxWidth: '440px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        paddingBottom: '32px',
        boxSizing: 'border-box',
        color: '#FFFFFF',
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif',
        position: 'relative',
        backgroundColor: 'transparent',
      }}
      className="journey-summary-apple"
    >
      {/* ── 1. Clean Apple Header ──────────────────────────────── */}
      <div
        style={{
          width: '100%',
          textAlign: 'left',
          marginBottom: '20px',
          position: 'relative',
          zIndex: 1,
          paddingLeft: '4px',
          paddingRight: '4px',
        }}
      >
        <h1
          style={{
            fontSize: 'clamp(26px, 6vw, 30px)',
            fontWeight: 700,
            letterSpacing: '-0.03em',
            lineHeight: 1.15,
            margin: '0 0 6px 0',
            color: '#FFFFFF',
          }}
        >
          Your 30-Day Journey
        </h1>
        <p
          style={{
            fontSize: '14.5px',
            color: '#8E8E93',
            margin: 0,
            fontWeight: 400,
            lineHeight: 1.4,
          }}
        >
          A personalized growth roadmap built around you.
        </p>
      </div>

      {/* ── 2. Primary Journey Overview Section ─────────────────── */}
      <div
        style={{
          width: '100%',
          boxSizing: 'border-box',
          backgroundColor: '#141416',
          border: '1px solid #242426',
          borderRadius: '20px',
          padding: '20px 18px',
          marginBottom: '16px',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <div
          style={{
            fontSize: '11px',
            fontWeight: 600,
            color: '#FB923C',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            marginBottom: '4px',
          }}
        >
          CURRICULUM
        </div>

        <div
          style={{
            fontSize: '20px',
            fontWeight: 700,
            color: '#FFFFFF',
            letterSpacing: '-0.02em',
            lineHeight: 1.25,
            marginBottom: '8px',
          }}
        >
          {journeyTitle}
        </div>

        <p
          style={{
            fontSize: '13.5px',
            color: '#9CA3AF',
            lineHeight: 1.45,
            margin: '0 0 16px 0',
          }}
        >
          {journeyDescription}
        </p>

        {/* Minimal Circular Progress & Key Metrics Strip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            backgroundColor: '#0D0D0F',
            border: '1px solid #1E1E22',
            borderRadius: '14px',
            padding: '12px 14px',
          }}
        >
          {/* Minimal 2-Ring Circular Visualization (Warm Orange & Emerald) */}
          <div style={{ width: '64px', height: '64px', flexShrink: 0 }}>
            <svg width="64" height="64" viewBox="0 0 72 72">
              {/* Outer Ring: 30 Days Target (Orange) */}
              <circle cx="36" cy="36" r="28" fill="none" stroke="#261408" strokeWidth="6" />
              <circle
                cx="36"
                cy="36"
                r="28"
                fill="none"
                stroke="#F97316"
                strokeWidth="6"
                strokeDasharray="175.93"
                strokeDashoffset="44"
                strokeLinecap="round"
                transform="rotate(-90 36 36)"
              />
              {/* Inner Ring: Daily Habit (Green) */}
              <circle cx="36" cy="36" r="19" fill="none" stroke="#17221C" strokeWidth="5.5" />
              <circle
                cx="36"
                cy="36"
                r="19"
                fill="none"
                stroke="#30D158"
                strokeWidth="5.5"
                strokeDasharray="119.38"
                strokeDashoffset="30"
                strokeLinecap="round"
                transform="rotate(-90 36 36)"
              />
            </svg>
          </div>

          {/* Clean 4-Item Metric Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '8px 12px',
              flex: 1,
            }}
          >
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#FFFFFF' }}>30 Days</div>
              <div style={{ fontSize: '9.5px', color: '#71717A', fontWeight: 600, textTransform: 'uppercase' }}>
                Duration
              </div>
            </div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#FFFFFF' }}>3–5 min</div>
              <div style={{ fontSize: '9.5px', color: '#71717A', fontWeight: 600, textTransform: 'uppercase' }}>
                Daily Pace
              </div>
            </div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#FFFFFF' }}>1 Action</div>
              <div style={{ fontSize: '9.5px', color: '#71717A', fontWeight: 600, textTransform: 'uppercase' }}>
                Micro Win
              </div>
            </div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#FFFFFF' }}>Day 0</div>
              <div style={{ fontSize: '9.5px', color: '#71717A', fontWeight: 600, textTransform: 'uppercase' }}>
                Starting Streak
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── 3. Data Visualization: 30-Day Growth Curve ─────────── */}
      <div
        style={{
          width: '100%',
          boxSizing: 'border-box',
          backgroundColor: '#141416',
          border: '1px solid #242426',
          borderRadius: '20px',
          padding: '18px 18px 14px',
          marginBottom: '16px',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '14px',
          }}
        >
          <div
            style={{
              fontSize: '11px',
              fontWeight: 600,
              color: '#8E8E93',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}
          >
            30-DAY PROGRESSION
          </div>
          <div
            style={{
              fontSize: '11.5px',
              fontWeight: 600,
              color: '#FB923C',
            }}
          >
            Day {activeMilestone.day} • {activeMilestone.metric}
          </div>
        </div>

        {/* Apple-Style Minimal Progression Chart (Orange Theme) */}
        <div style={{ width: '100%', position: 'relative', height: '110px', marginBottom: '8px' }}>
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            style={{ width: '100%', height: '100%', overflow: 'visible' }}
          >
            {/* Subtle Horizontal Grid Guides */}
            <line x1="16" y1="96" x2={chartWidth - 16} y2="96" stroke="#222226" strokeDasharray="3,3" />
            <line x1="16" y1="56" x2={chartWidth - 16} y2="56" stroke="#1C1C20" strokeDasharray="3,3" />
            <line x1="16" y1="16" x2={chartWidth - 16} y2="16" stroke="#1C1C20" strokeDasharray="3,3" />

            {/* Smooth Shaded Area */}
            <path
              d={`M 28 92 C 90 84, 140 64, 180 50 C 220 38, 280 24, 332 16 L 332 96 L 28 96 Z`}
              fill="#F97316"
              fillOpacity="0.08"
            />

            {/* Smooth Progression Line */}
            <path
              d={`M 28 92 C 90 84, 140 64, 180 50 C 220 38, 280 24, 332 16`}
              fill="none"
              stroke="#F97316"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Clear Milestone Nodes on Curve */}
            {MILESTONES.map((pt) => {
              const isSelected = activeMilestone.day === pt.day
              return (
                <g
                  key={pt.day}
                  onClick={() => setActiveMilestone(pt)}
                  style={{ cursor: 'pointer' }}
                >
                  {isSelected && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="10"
                      fill="#F97316"
                      fillOpacity="0.2"
                      stroke="#F97316"
                      strokeWidth="1.5"
                    />
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? '5.5' : '4'}
                    fill="#141416"
                    stroke="#F97316"
                    strokeWidth={isSelected ? '2' : '1.5'}
                  />
                  {isSelected && (
                    <circle cx={pt.x} cy={pt.y} r="2" fill="#FFFFFF" />
                  )}
                </g>
              )
            })}
          </svg>
        </div>

        {/* Clean Milestone Progression Tabs */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: '4px',
            backgroundColor: '#0D0D0F',
            border: '1px solid #1E1E22',
            borderRadius: '10px',
            padding: '3px',
          }}
        >
          {MILESTONES.map((pt) => {
            const isSelected = activeMilestone.day === pt.day
            return (
              <button
                key={pt.day}
                type="button"
                onClick={() => setActiveMilestone(pt)}
                style={{
                  backgroundColor: isSelected ? '#242428' : 'transparent',
                  border: 'none',
                  borderRadius: '7px',
                  padding: '5px 2px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'background-color 140ms ease',
                }}
              >
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: isSelected ? 700 : 500,
                    color: isSelected ? '#FFFFFF' : '#8E8E93',
                  }}
                >
                  Day {pt.day}
                </div>
                <div
                  style={{
                    fontSize: '9.5px',
                    fontWeight: 600,
                    color: isSelected ? '#FB923C' : '#52525B',
                    marginTop: '1px',
                  }}
                >
                  {pt.label}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* ── 4. Compact Focus Areas ─────────────────────────────── */}
      <div style={{ width: '100%', marginBottom: '16px', boxSizing: 'border-box' }}>
        <div
          style={{
            fontSize: '11px',
            fontWeight: 600,
            color: '#8E8E93',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            marginBottom: '8px',
            paddingLeft: '4px',
          }}
        >
          FOCUS AREAS
        </div>

        <div
          style={{
            width: '100%',
            backgroundColor: '#141416',
            border: '1px solid #242426',
            borderRadius: '16px',
            overflow: 'hidden',
            boxSizing: 'border-box',
          }}
        >
          {focusAreas.map((area, idx) => {
            const isLast = idx === focusAreas.length - 1
            return (
              <div
                key={idx}
                style={{
                  padding: '11px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderBottom: isLast ? 'none' : '1px solid #1F1F23',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span
                    style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      backgroundColor: '#F97316',
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      fontSize: '13.5px',
                      fontWeight: 500,
                      color: '#E4E4E7',
                    }}
                  >
                    {area}
                  </span>
                </div>
                <span style={{ color: '#52525B', fontSize: '13px', fontWeight: 600 }}>
                  ›
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── 5. Daily Routine (Clean Rows) ──────────────────────── */}
      <div style={{ width: '100%', marginBottom: '22px', boxSizing: 'border-box' }}>
        <div
          style={{
            fontSize: '11px',
            fontWeight: 600,
            color: '#8E8E93',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            marginBottom: '8px',
            paddingLeft: '4px',
          }}
        >
          DAILY ROUTINE
        </div>

        <div
          style={{
            width: '100%',
            backgroundColor: '#141416',
            border: '1px solid #242426',
            borderRadius: '16px',
            padding: '12px 16px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#FFFFFF' }}>
                Daily Mindful Check-in
              </div>
              <div style={{ fontSize: '11.5px', color: '#71717A', marginTop: '1px' }}>
                2 minutes daily
              </div>
            </div>
            <span
              style={{
                fontSize: '11.5px',
                fontWeight: 600,
                color: '#FB923C',
                backgroundColor: '#261408',
                border: '1px solid rgba(249, 115, 22, 0.25)',
                padding: '3px 8px',
                borderRadius: '6px',
              }}
            >
              Morning
            </span>
          </div>

          <div style={{ height: '1px', backgroundColor: '#1F1F23' }} />

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#FFFFFF' }}>
                Micro Action
              </div>
              <div style={{ fontSize: '11.5px', color: '#71717A', marginTop: '1px' }}>
                1 small action each day
              </div>
            </div>
            <span
              style={{
                fontSize: '11.5px',
                fontWeight: 600,
                color: '#34D399',
                backgroundColor: '#102B18',
                border: '1px solid rgba(52, 211, 153, 0.25)',
                padding: '3px 8px',
                borderRadius: '6px',
              }}
            >
              Flexible
            </span>
          </div>
        </div>
      </div>

      {/* ── 6. Bottom Primary CTA ──────────────────────────────── */}
      <button
        type="button"
        id="accept-start-journey-btn"
        onClick={onStartJourney}
        onMouseEnter={() => setBtnHovered(true)}
        onMouseLeave={() => {
          setBtnHovered(false)
          setBtnPressed(false)
        }}
        onMouseDown={() => setBtnPressed(true)}
        onMouseUp={() => setBtnPressed(false)}
        onTouchStart={() => setBtnPressed(true)}
        onTouchEnd={() => setBtnPressed(false)}
        style={{
          width: '100%',
          height: '50px',
          borderRadius: '14px',
          backgroundColor: btnPressed ? '#D4D4D8' : btnHovered ? '#F4F4F5' : '#FFFFFF',
          border: 'none',
          color: '#000000',
          fontSize: '15.5px',
          fontWeight: 700,
          letterSpacing: '-0.01em',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          transform: btnPressed ? 'scale(0.985)' : btnHovered ? 'translateY(-1px)' : 'none',
          transition: 'background-color 140ms ease, transform 140ms ease',
          flexShrink: 0,
        }}
      >
        <span>Accept & Start Journey</span>
        <span style={{ fontSize: '16px', fontWeight: 700 }}>→</span>
      </button>

      {/* Small Reassurance Footnote */}
      <p
        style={{
          fontSize: '11.5px',
          color: '#52525B',
          margin: '10px 0 0 0',
          textAlign: 'center',
          fontWeight: 400,
        }}
      >
        Included with Mitra • Adapts to your daily rhythm
      </p>
    </div>
  )
}
