'use client'

// ============================================================
// MITRA AI 2.0 — Premium Multi-Select Option Card
// Matches reference: Large rounded card, left icon badge, right rounded-square checkbox
// ============================================================

import React, { useState } from 'react'
import { getOptionIcon } from './OnboardingIcons'

interface MultiSelectCardProps {
  label: string
  icon?: React.ReactNode
  isSelected: boolean
  onClick: () => void
  accentColor?: string
}

export default function MultiSelectCard({
  label,
  icon,
  isSelected,
  onClick,
  accentColor = '#EA580C',
}: MultiSelectCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const renderedIcon = icon || getOptionIcon(label, accentColor)

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        width: '100%',
        textAlign: 'left',
        padding: '9px 14px',
        borderRadius: '16px',
        border: isSelected
          ? `2px solid ${accentColor}`
          : '2px solid transparent',
        background: '#FFFFFF',
        color: '#0F172A',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        transition: 'all 160ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        boxSizing: 'border-box',
        minHeight: '48px',
        boxShadow: isSelected
          ? '0 8px 24px rgba(0, 0, 0, 0.12), 0 2px 6px rgba(0, 0, 0, 0.06)'
          : isHovered
          ? '0 6px 18px rgba(0, 0, 0, 0.09), 0 2px 4px rgba(0, 0, 0, 0.04)'
          : '0 3px 12px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.03)',
        transform: isSelected
          ? 'translateY(-1.5px) scale(1.005)'
          : isHovered
          ? 'translateY(-1px)'
          : 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', minWidth: 0, flex: 1 }}>
        {/* Left Icon Badge */}
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '11px',
            background: isSelected ? 'rgba(234, 88, 12, 0.12)' : '#FFF4ED',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            marginRight: '12px',
            transition: 'background-color 160ms ease, transform 160ms ease',
            transform: isSelected ? 'scale(1.04)' : 'none',
          }}
        >
          {renderedIcon}
        </div>

        {/* Center Text */}
        <div style={{ minWidth: 0, flex: 1, paddingRight: '10px' }}>
          <span
            style={{
              fontSize: '14.5px',
              fontWeight: 700,
              color: '#0F172A',
              lineHeight: 1.3,
              letterSpacing: '-0.01em',
              display: 'block',
            }}
          >
            {label}
          </span>
        </div>
      </div>

      {/* Right Rounded-Square Checkbox (Exact match with reference) */}
      <div
        style={{
          width: '20px',
          height: '20px',
          borderRadius: '6px',
          border: isSelected
            ? `2px solid ${accentColor}`
            : '2px solid rgba(234, 88, 12, 0.55)',
          background: isSelected ? accentColor : 'transparent',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          color: '#FFFFFF',
          transition: 'all 160ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        }}
      >
        {isSelected && (
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
            <path
              d="M2.5 6L5 8.5L9.5 3.5"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
    </button>
  )
}
