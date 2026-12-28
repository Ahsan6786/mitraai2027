'use client'

// ============================================================
// MITRA AI 2.0 — Premium Onboarding Input & Textarea
// Matches rounded white card design language
// ============================================================

import React, { useState } from 'react'

interface OnboardingTextInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  accentColor?: string
  autoFocus?: boolean
}

export function OnboardingTextInput({
  value,
  onChange,
  placeholder = 'Type your answer here…',
  accentColor = '#16A34A',
  autoFocus = true,
}: OnboardingTextInputProps) {
  const [isFocused, setIsFocused] = useState(false)

  return (
    <div style={{ width: '100%' }}>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={{
          width: '100%',
          height: '48px',
          padding: '0 16px',
          borderRadius: '16px',
          border: isFocused
            ? `2px solid ${accentColor}`
            : '2px solid rgba(255, 255, 255, 0.4)',
          background: '#FFFFFF',
          color: '#0F172A',
          fontSize: '15px',
          fontWeight: 600,
          outline: 'none',
          boxSizing: 'border-box',
          transition: 'all 160ms ease',
          boxShadow: isFocused
            ? '0 8px 24px rgba(0, 0, 0, 0.12)'
            : '0 4px 16px rgba(0, 0, 0, 0.08)',
        }}
      />
    </div>
  )
}

interface OnboardingTextareaProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  accentColor?: string
  rows?: number
}

export function OnboardingTextarea({
  value,
  onChange,
  placeholder = 'Write down what matters to you…',
  accentColor = '#16A34A',
  rows = 3,
}: OnboardingTextareaProps) {
  const [isFocused, setIsFocused] = useState(false)

  return (
    <div style={{ width: '100%' }}>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={{
          width: '100%',
          padding: '12px 16px',
          borderRadius: '16px',
          border: isFocused
            ? `2px solid ${accentColor}`
            : '2px solid rgba(255, 255, 255, 0.4)',
          background: '#FFFFFF',
          color: '#0F172A',
          fontSize: '14.5px',
          lineHeight: 1.45,
          fontWeight: 500,
          outline: 'none',
          boxSizing: 'border-box',
          resize: 'none',
          transition: 'all 160ms ease',
          boxShadow: isFocused
            ? '0 8px 24px rgba(0, 0, 0, 0.12)'
            : '0 4px 16px rgba(0, 0, 0, 0.08)',
          fontFamily: 'inherit',
        }}
      />
    </div>
  )
}
