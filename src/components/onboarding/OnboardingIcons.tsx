'use client'

import React from 'react'

// ============================================================
// MITRA AI 2.0 — High Quality SVG Icons for Onboarding Flow
// Clean vector line icons matching the reference design system
// ============================================================

interface IconProps {
  size?: number
  color?: string
  className?: string
}

// ── Top Topic Icons (For the frosted glass circle at top) ────

export function ThoughtBubbleIcon({ size = 26, color = '#FFFFFF' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M24 18C25.6569 18 27 16.6569 27 15C27 13.5765 26.0093 12.3842 24.6853 12.0722C24.4984 9.19154 22.0831 6.92308 19.125 6.92308C18.1189 6.92308 17.1783 7.21886 16.3846 7.7289C15.4222 6.66692 14.0385 6 12.5 6C9.46243 6 7 8.46243 7 11.5C7 11.7588 7.01777 12.0135 7.05216 12.2625C5.27503 12.8715 4 14.5422 4 16.5C4 18.9853 6.01472 21 8.5 21H24C25.6569 21 27 19.6569 27 18"
        fill={color}
        fillOpacity="0.95"
      />
      <circle cx="9" cy="24.5" r="2" fill={color} fillOpacity="0.9" />
      <circle cx="6" cy="27.5" r="1.2" fill={color} fillOpacity="0.8" />
    </svg>
  )
}

export function SparklesTopIcon({ size = 26, color = '#FFFFFF' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M16 4L18.2 12.8L27 15L18.2 17.2L16 26L13.8 17.2L5 15L13.8 12.8L16 4Z"
        fill={color}
        fillOpacity="0.95"
      />
      <path
        d="M24 22L25 25.5L28.5 26.5L25 27.5L24 31L23 27.5L19.5 26.5L23 25.5L24 22Z"
        fill={color}
        fillOpacity="0.85"
      />
      <path
        d="M8 5L8.7 7.8L11.5 8.5L8.7 9.2L8 12L7.3 9.2L4.5 8.5L7.3 7.8L8 5Z"
        fill={color}
        fillOpacity="0.85"
      />
    </svg>
  )
}

export function UserTopIcon({ size = 26, color = '#FFFFFF' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="11" r="5.5" fill={color} fillOpacity="0.95" />
      <path
        d="M7 26C7 21.5817 11.0294 18 16 18C20.9706 18 25 21.5817 25 26"
        stroke={color}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="23" cy="8" r="2" fill={color} fillOpacity="0.8" />
    </svg>
  )
}

export function MoodTopIcon({ size = 26, color = '#FFFFFF' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="16" r="12" stroke={color} strokeWidth="2.5" />
      <circle cx="12" cy="13.5" r="1.8" fill={color} />
      <circle cx="20" cy="13.5" r="1.8" fill={color} />
      <path
        d="M11 19.5C12.3 22 19.7 22 21 19.5"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function GoalTopIcon({ size = 26, color = '#FFFFFF' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="16" r="12" stroke={color} strokeWidth="2.5" />
      <circle cx="16" cy="16" r="7" stroke={color} strokeWidth="2.2" />
      <circle cx="16" cy="16" r="2.5" fill={color} />
      <path d="M22 6L26 2M26 2H22M26 2V6" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ChallengeTopIcon({ size = 26, color = '#FFFFFF' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M16 4L6 8.5V15.5C6 21.8 10.3 27.6 16 29C21.7 27.6 26 21.8 26 15.5V8.5L16 4Z"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 11V17M16 21V21.5"
        stroke={color}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function SocialTopIcon({ size = 26, color = '#FFFFFF' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M21 16C23.2 16 25 14.2 25 12C25 9.8 23.2 8 21 8C18.8 8 17 9.8 17 12C17 14.2 18.8 16 21 16Z"
        stroke={color}
        strokeWidth="2"
      />
      <path
        d="M11 18C13.8 18 16 15.8 16 13C16 10.2 13.8 8 11 8C8.2 8 6 10.2 6 13C6 15.8 8.2 18 11 18Z"
        stroke={color}
        strokeWidth="2.2"
      />
      <path
        d="M4 25C4 21.5 7.1 19 11 19C14.9 19 18 21.5 18 25"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M18 23C18.8 21.8 20.3 21 22 21C24.8 21 27 22.8 27 25"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function FocusTopIcon({ size = 26, color = '#FFFFFF' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="16" r="11" stroke={color} strokeWidth="2.2" />
      <path d="M16 8V12M16 20V24M8 16H12M20 16H24" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="16" cy="16" r="3" fill={color} />
    </svg>
  )
}

export function SleepTopIcon({ size = 26, color = '#FFFFFF' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M23.5 19C22.6 19.3 21.6 19.5 20.5 19.5C14.7 19.5 10 14.8 10 9C10 7.9 10.2 6.9 10.5 6C6.7 7.7 4 11.5 4 16C4 22.1 8.9 27 15 27C19.5 27 23.3 24.3 25 20.5C24.5 20.7 24 20.8 23.5 20.9"
        fill={color}
        fillOpacity="0.95"
      />
      <path
        d="M22 6L23 9L26 10L23 11L22 14L21 11L18 10L21 9L22 6Z"
        fill={color}
        fillOpacity="0.85"
      />
    </svg>
  )
}

export function FrequencyTopIcon({ size = 26, color = '#FFFFFF' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="5" y="7" width="22" height="20" rx="4" stroke={color} strokeWidth="2.4" />
      <path d="M10 4V8M22 4V8M5 13H27" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="11" cy="18" r="1.5" fill={color} />
      <circle cx="16" cy="18" r="1.5" fill={color} />
      <circle cx="21" cy="18" r="1.5" fill={color} />
      <circle cx="11" cy="22" r="1.5" fill={color} />
      <circle cx="16" cy="22" r="1.5" fill={color} />
    </svg>
  )
}

export function VisionTopIcon({ size = 26, color = '#FFFFFF' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="16" r="12" stroke={color} strokeWidth="2.4" />
      <polygon points="16,8 20,15 16,24 12,15" fill={color} fillOpacity="0.95" />
      <circle cx="16" cy="16" r="2" fill="#000000" fillOpacity="0.3" />
    </svg>
  )
}

export function AwardTopIcon({ size = 26, color = '#FFFFFF' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="12" r="7.5" stroke={color} strokeWidth="2.4" />
      <path d="M16 9L17.5 12L20.5 12.5L18.2 14.5L19 17.5L16 15.8L13 17.5L13.8 14.5L11.5 12.5L14.5 12L16 9Z" fill={color} />
      <path d="M11 18.5L9 28L16 24.5L23 28L21 18.5" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}


// ── Option Badge Icons (Left-hand rounded container inside option cards) ────

export function BrainStressIcon({ size = 20, color = '#EA580C' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-2.04" />
      <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-2.04" />
    </svg>
  )
}

export function ChatDotsIcon({ size = 20, color = '#EA580C' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      <circle cx="8.5" cy="11.5" r="1" fill={color} />
      <circle cx="12" cy="11.5" r="1" fill={color} />
      <circle cx="15.5" cy="11.5" r="1" fill={color} />
    </svg>
  )
}

export function TargetBullseyeIcon({ size = 20, color = '#EA580C' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" fill={color} />
    </svg>
  )
}

export function MoonStarsIcon({ size = 20, color = '#EA580C' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      <path d="M19 3v4M21 5h-4" />
    </svg>
  )
}

export function SunPersonIcon({ size = 20, color = '#EA580C' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M6 20v-2a6 6 0 0 1 12 0v2" />
      <path d="M12 2v2M4.93 4.93l1.41 1.41M2 12h2M19.07 4.93l-1.41 1.41M22 12h-2" />
    </svg>
  )
}

export function HeartBalanceIcon({ size = 20, color = '#EA580C' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  )
}

export function SparkleStarIcon({ size = 20, color = '#EA580C' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l2.4 6.8L21 11l-5.6 4.4L17 22l-5-4-5 4 1.6-6.6L3 11l6.6-2.2L12 2z" />
    </svg>
  )
}

export function LeafCalmIcon({ size = 20, color = '#EA580C' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 20A7 7 0 0 1 4 13C4 7 11 3 20 3c0 9-4 16-9 17Z" />
      <path d="M4 21c5-3 8-7 9-11" />
    </svg>
  )
}

export function CloudStormIcon({ size = 20, color = '#EA580C' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
      <path d="M13 13l-2 4h3l-2 4" />
    </svg>
  )
}

export function SpiralKnotIcon({ size = 20, color = '#EA580C' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12a4 4 0 0 1 8 0c0 3-4 3-4 6" />
      <circle cx="12" cy="19" r="0.5" fill={color} />
    </svg>
  )
}

export function PhoneScreenIcon({ size = 20, color = '#EA580C' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
      <path d="M12 18h.01" />
      <path d="M9 6h6" />
    </svg>
  )
}

export function ShieldProtectIcon({ size = 20, color = '#EA580C' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  )
}

export function BatteryLowIcon({ size = 20, color = '#EA580C' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="16" height="10" x="2" y="7" rx="2" ry="2" />
      <line x1="22" x2="22" y1="11" y2="13" />
      <line x1="6" x2="6" y1="11" y2="13" />
    </svg>
  )
}

export function ClockRoutineIcon({ size = 20, color = '#EA580C' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  )
}

export function CompassDirectionIcon({ size = 20, color = '#EA580C' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
    </svg>
  )
}

export function UsersGroupIcon({ size = 20, color = '#EA580C' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}

export function LightBulbIcon({ size = 20, color = '#EA580C' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
      <path d="M9 18h6M10 22h4" />
    </svg>
  )
}

export function FlameEnergyIcon({ size = 20, color = '#EA580C' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 3.5z" />
    </svg>
  )
}

export function ScaleBalanceIcon({ size = 20, color = '#EA580C' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
      <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
      <path d="M7 21h10M12 3v18M3 7h18" />
    </svg>
  )
}

export function FeatherLightIcon({ size = 20, color = '#EA580C' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
      <line x1="16" y1="8" x2="2" y2="22" />
      <line x1="17.5" y1="15" x2="9" y2="15" />
    </svg>
  )
}

export function CheckmarkCircleIcon({ size = 20, color = '#EA580C' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  )
}

// ── Smart Helper: Get relevant icon by option text / key ────

export function getOptionIcon(text: string, color?: string): React.ReactNode {
  const t = text.toLowerCase()
  const c = color || '#EA580C'

  // Wellness Areas & Mind (Matches Reference)
  if (t.includes('managing stress') || t.includes('overthinking')) return <BrainStressIcon color={c} />
  if (t.includes('social confidence') || t.includes('speaking up') || t.includes('communication')) return <ChatDotsIcon color={c} />
  if (t.includes('focus, discipline') || t.includes('procrastination') || t.includes('sharpen focus')) return <TargetBullseyeIcon color={c} />
  if (t.includes('restful sleep') || t.includes('sleep quality') || t.includes('vitality')) return <MoonStarsIcon color={c} />
  if (t.includes('self-esteem') || t.includes('finding direction') || t.includes('purpose')) return <SunPersonIcon color={c} />
  if (t.includes('emotional balance') || t.includes('resilience')) return <HeartBalanceIcon color={c} />

  // Moods
  if (t.includes('great') || t.includes('energized')) return <SparkleStarIcon color={c} />
  if (t.includes('calm') || t.includes('content') || t.includes('ease anxiety')) return <LeafCalmIcon color={c} />
  if (t.includes('stressed') || t.includes('a bit stressed')) return <CloudStormIcon color={c} />
  if (t.includes('overwhelmed')) return <SpiralKnotIcon color={c} />
  if (t.includes('low mood') || t.includes('down')) return <BatteryLowIcon color={c} />
  if (t.includes('scattered') || t.includes('unfocused')) return <CompassDirectionIcon color={c} />

  // Challenges
  if (t.includes('screen time') || t.includes('distractions') || t.includes('phone')) return <PhoneScreenIcon color={c} />
  if (t.includes('fear of judgment') || t.includes('hesitation') || t.includes('often anxious')) return <ShieldProtectIcon color={c} />
  if (t.includes('exhaustion') || t.includes('fatigue')) return <BatteryLowIcon color={c} />
  if (t.includes('routine') || t.includes('consistency') || t.includes('maintain daily')) return <ClockRoutineIcon color={c} />

  // Confidence & Social
  if (t.includes('very confident') || t.includes('at ease')) return <SparkleStarIcon color={c} />
  if (t.includes('familiar groups') || t.includes('comfortable')) return <UsersGroupIcon color={c} />
  if (t.includes('somewhat hesitant') || t.includes('cautious')) return <LightBulbIcon color={c} />

  // Focus Levels
  if (t.includes('sharp, disciplined')) return <TargetBullseyeIcon color={c} />
  if (t.includes('good intentions')) return <CompassDirectionIcon color={c} />
  if (t.includes('struggle with procrastination')) return <ClockRoutineIcon color={c} />

  // Sleep Levels
  if (t.includes('deep, restful')) return <MoonStarsIcon color={c} />
  if (t.includes('decent sleep') || t.includes('afternoon')) return <LeafCalmIcon color={c} />
  if (t.includes('irregular sleep')) return <ClockRoutineIcon color={c} />
  if (t.includes('restless nights')) return <CloudStormIcon color={c} />

  // Frequency
  if (t.includes('light')) return <FeatherLightIcon color={c} />
  if (t.includes('balanced')) return <ScaleBalanceIcon color={c} />
  if (t.includes('focused')) return <FlameEnergyIcon color={c} />

  // Default fallback
  return <CheckmarkCircleIcon color={c} />
}
