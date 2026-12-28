'use client'

// ============================================================
// MITRA AI 2.0 — Premium Onboarding Shell
// Top Frosted Glass Topic Disc + Crisp Typographic Hierarchy
// ============================================================

import React from 'react'

interface OnboardingShellProps {
  title: string
  subtitle?: string
  topIcon?: React.ReactNode
  children: React.ReactNode
}

export default function OnboardingShell({
  title,
  subtitle,
  topIcon,
  children,
}: OnboardingShellProps) {
  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      {/* Top Topic Icon Disc */}
      {topIcon && (
        <div
          style={{
            width: '50px',
            height: '50px',
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.22)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1.5px solid rgba(255, 255, 255, 0.4)',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08), inset 0 1px 2px rgba(255, 255, 255, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '12px',
            flexShrink: 0,
            transition: 'transform 200ms ease',
          }}
        >
          {topIcon}
        </div>
      )}

      {/* Question Header */}
      <div
        style={{
          width: '100%',
          marginBottom: subtitle ? '14px' : '12px',
          textAlign: 'center',
          paddingLeft: '4px',
          paddingRight: '4px',
        }}
      >
        <h1
          style={{
            fontSize: 'clamp(19px, 4.4vw, 22px)',
            fontWeight: 800,
            color: '#FFFFFF',
            letterSpacing: '-0.02em',
            lineHeight: 1.25,
            margin: 0,
            textWrap: 'balance' as any,
          }}
        >
          {title}
        </h1>

        {subtitle && (
          <p
            style={{
              fontSize: '13.5px',
              color: 'rgba(255, 255, 255, 0.90)',
              lineHeight: 1.35,
              marginTop: '6px',
              marginBottom: 0,
              maxWidth: '380px',
              marginLeft: 'auto',
              marginRight: 'auto',
              fontWeight: 500,
              letterSpacing: '-0.01em',
            }}
          >
            {subtitle}
          </p>
        )}
      </div>

      {/* Question Content & Controls */}
      <div style={{ width: '100%' }}>{children}</div>
    </div>
  )
}
