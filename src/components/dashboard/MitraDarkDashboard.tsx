'use client'

// ============================================================
// MITRA AI 2.0 — Premium Wellness Mobile/PWA Dashboard
// Apple-Inspired Minimalist Design System • Soft White Cards
// Generous 30px Smooth Rounded Geometry • Spacious Breathing Room
// Row 1: Full-Width Leaderboard • Row 2: Community + Learn Side-by-Side
// ============================================================

import React, { useState, useEffect, useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  Flame,
  Trophy,
  Users,
  BookOpen,
  ChevronRight,
  Menu,
} from 'lucide-react'
import type { ActiveJourneyProgress } from '@/lib/wellness/journeys'
import type { JourneyRecommendation } from '@/lib/wellness/recommendation'

interface MitraDarkDashboardProps {
  streakDays?: number
  initialActiveJourney?: ActiveJourneyProgress | null
  initialRecommendation?: JourneyRecommendation | null
  greeting?: { title: string; subtitle: string } | null
  userProfile?: {
    displayName?: string | null
    avatarUrl?: string | null
    preferredName?: string | null
  } | null
}

export default function MitraDarkDashboard({
  streakDays: initialStreakDays = 0,
  initialActiveJourney,
  userProfile,
}: MitraDarkDashboardProps) {
  const [activeJourney, setActiveJourney] = useState<ActiveJourneyProgress | null | undefined>(
    initialActiveJourney
  )
  const [streakDays, setStreakDays] = useState(
    initialActiveJourney ? initialActiveJourney.currentStreak : initialStreakDays
  )

  // Generate 7 Days for Weekly Calendar
  const weekDays = useMemo(() => {
    const today = new Date()
    const currentDayOfWeek = today.getDay() // 0 = Sun, 1 = Mon, ...
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

    const days = []
    for (let i = 0; i < 7; i++) {
      const d = new Date(today)
      d.setDate(today.getDate() - currentDayOfWeek + i)
      days.push({
        dayName: dayNames[i],
        dateNumber: d.getDate(),
        isToday: i === currentDayOfWeek,
        fullDate: d,
      })
    }
    return days
  }, [])

  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(() => {
    return new Date().getDay()
  })

  // Sync state when props change
  useEffect(() => {
    if (initialActiveJourney !== undefined) {
      setActiveJourney(initialActiveJourney)
      if (initialActiveJourney) {
        setStreakDays(initialActiveJourney.currentStreak)
      }
    }
  }, [initialActiveJourney])

  // Fetch dashboard data if not provided via server props
  useEffect(() => {
    if (initialActiveJourney === undefined) {
      fetch('/api/wellness/dashboard')
        .then((res) => res.json())
        .then((json) => {
          if (json.success && json.data) {
            setActiveJourney(json.data.activeJourney)
            if (json.data.activeJourney) {
              setStreakDays(json.data.activeJourney.currentStreak)
            }
          }
        })
        .catch(() => {})
    }
  }, [initialActiveJourney])

  // Clean formatted user name & greeting
  const formattedName = useMemo(() => {
    const raw = userProfile?.preferredName || userProfile?.displayName || ''
    if (!raw) return 'Friend'
    const cleaned = raw.split('@')[0].trim()
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
  }, [userProfile?.preferredName, userProfile?.displayName])

  const greetingTime = useMemo(() => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning,'
    if (hour < 17) return 'Good afternoon,'
    return 'Good evening,'
  }, [])

  // Circular gauge percentage calculation
  const gaugePercent = useMemo(() => {
    if (activeJourney?.progressPercent !== undefined && activeJourney.progressPercent > 0) {
      return Math.min(100, Math.round(activeJourney.progressPercent))
    }
    if (streakDays > 0) {
      return Math.min(100, Math.round((streakDays / 30) * 100))
    }
    return 80 // Default reference baseline
  }, [activeJourney?.progressPercent, streakDays])

  function handleOpenSidebar() {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('mitra:open-sidebar'))
    }
  }

  return (
    <div
      style={{
        width: '100%',
        minHeight: '100%',
        background: 'linear-gradient(180deg, #CCEBF8 0%, #DCF1FC 160px, #EDF7FC 340px, #FFF4EB 560px, #FAF4ED 820px, #FAF5EF 100%)',
        color: '#0F172A',
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif',
        position: 'relative',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        overflowY: 'auto',
        overflowX: 'hidden',
      }}
      className="mitra-wellness-dashboard no-scrollbar"
    >
      {/* ── 1. Atmospheric Mountain Background (Shifted Upward) ── */}
      <div
        style={{
          position: 'absolute',
          top: '-30px',
          left: 0,
          right: 0,
          height: '300px',
          overflow: 'hidden',
          pointerEvents: 'none',
          zIndex: 0,
          maskImage: 'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.65) 60%, rgba(0,0,0,0) 100%)',
          WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.65) 60%, rgba(0,0,0,0) 100%)',
        }}
      >
        <Image
          src="/mountains.png"
          alt=""
          fill
          priority
          sizes="100vw"
          style={{
            objectFit: 'cover',
            objectPosition: 'center 35%',
            opacity: 0.22,
            filter: 'contrast(1.1) brightness(1.02)',
          }}
        />
      </div>

      {/* Atmospheric rich sky-blue and warm-peach glow orbs */}
      <div
        style={{
          position: 'absolute',
          top: '-30px',
          left: '5%',
          width: '320px',
          height: '260px',
          background: 'radial-gradient(circle, rgba(56, 189, 248, 0.28) 0%, rgba(14, 165, 233, 0.12) 45%, transparent 75%)',
          filter: 'blur(55px)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '280px',
          right: '4%',
          width: '340px',
          height: '300px',
          background: 'radial-gradient(circle, rgba(251, 146, 60, 0.18) 0%, rgba(249, 115, 22, 0.08) 50%, transparent 75%)',
          filter: 'blur(55px)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '520px',
          left: '8%',
          width: '280px',
          height: '260px',
          background: 'radial-gradient(circle, rgba(251, 191, 36, 0.12) 0%, transparent 70%)',
          filter: 'blur(50px)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      {/* ── 2. Content Container (Responsive Width with Generous Margins) ── */}
      <div
        style={{
          width: '100%',
          maxWidth: '430px',
          paddingTop: 'max(14px, env(safe-area-inset-top, 0px))',
          paddingLeft: 'max(20px, calc(env(safe-area-inset-left, 0px) + 20px))',
          paddingRight: 'max(20px, calc(env(safe-area-inset-right, 0px) + 20px))',
          paddingBottom: 'max(32px, calc(env(safe-area-inset-bottom, 0px) + 20px))',
          position: 'relative',
          zIndex: 1,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* ── Top Header: Sign-Out (Left) + Menu Button (Right) ── */}
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '2px',
            paddingBottom: '16px',
            width: '100%',
          }}
        >

          {/* Right: Clean Circular Hamburger / Menu Button */}
          <button
            type="button"
            onClick={handleOpenSidebar}
            aria-label="Open Menu"
            title="Open Menu"
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 255, 255, 0.92)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255, 255, 255, 0.85)',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#334155',
              padding: 0,
              transition: 'transform 120ms ease',
            }}
          >
            <Menu size={18} strokeWidth={2.2} />
          </button>
        </header>

        {/* ── 3. Date Row (Compact 7-Day Weekly Calendar Pills) ─────── */}
        <section
          aria-label="Weekly Calendar"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '5px',
            width: '100%',
            marginBottom: '18px',
          }}
        >
          {weekDays.map((day, idx) => {
            const isSelected = selectedDayIndex === idx
            return (
              <button
                key={day.dayName + idx}
                type="button"
                onClick={() => setSelectedDayIndex(idx)}
                style={{
                  flex: 1,
                  height: '58px',
                  borderRadius: '20px',
                  backgroundColor: isSelected ? 'transparent' : 'rgba(255, 255, 255, 0.82)',
                  background: isSelected
                    ? 'linear-gradient(180deg, #38BDF8 0%, #0284C7 100%)'
                    : 'rgba(255, 255, 255, 0.82)',
                  backdropFilter: 'blur(10px)',
                  border: isSelected ? 'none' : '1px solid rgba(255, 255, 255, 0.9)',
                  boxShadow: isSelected
                    ? '0 3px 10px rgba(2, 132, 199, 0.3)'
                    : '0 1px 4px rgba(0, 0, 0, 0.02)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 1px 5px',
                  cursor: 'pointer',
                  transition: 'all 140ms cubic-bezier(0.16, 1, 0.3, 1)',
                  boxSizing: 'border-box',
                }}
              >
                {/* Day Name */}
                <span
                  style={{
                    fontSize: '10.5px',
                    fontWeight: isSelected ? 600 : 500,
                    color: isSelected ? '#FFFFFF' : '#64748B',
                    letterSpacing: '-0.01em',
                  }}
                >
                  {day.dayName}
                </span>

                {/* Date Number Badge */}
                {isSelected ? (
                  <div
                    style={{
                      width: '26px',
                      height: '26px',
                      borderRadius: '50%',
                      backgroundColor: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 1px 4px rgba(0, 0, 0, 0.06)',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        color: '#0284C7',
                      }}
                    >
                      {day.dateNumber}
                    </span>
                  </div>
                ) : (
                  <span
                    style={{
                      fontSize: '13px',
                      fontWeight: 600,
                      color: '#1E293B',
                      marginBottom: '2px',
                    }}
                  >
                    {day.dateNumber}
                  </span>
                )}
              </button>
            )
          })}
        </section>

        {/* ── 4. STREAK Card (Large 28px Rounded Soft White Card) ───── */}
        <section
          aria-label="Discipline Streak"
          style={{
            width: '100%',
            borderRadius: '28px',
            backgroundColor: '#FFFFFF',
            boxShadow: '0 10px 30px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(0, 0, 0, 0.015)',
            padding: '22px 22px',
            boxSizing: 'border-box',
            marginBottom: '16px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
            }}
          >
            {/* Left: Soft Overlapping Blue Rings with Flame + Streak Data */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              {/* Concentric Soft Translucent Blue Rings with Flame Icon */}
              <div
                style={{
                  position: 'relative',
                  width: '50px',
                  height: '50px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {/* Outer Ring */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '50%',
                    backgroundColor: 'rgba(14, 165, 233, 0.09)',
                  }}
                />
                {/* Middle Ring */}
                <div
                  style={{
                    position: 'absolute',
                    inset: '5px',
                    borderRadius: '50%',
                    backgroundColor: 'rgba(14, 165, 233, 0.17)',
                  }}
                />
                {/* White Center Circle */}
                <div
                  style={{
                    position: 'relative',
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    backgroundColor: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 6px rgba(2, 132, 199, 0.18)',
                  }}
                >
                  <Flame size={16} color="#0284C7" fill="#0284C7" />
                </div>
              </div>

              {/* Title & Streak Value */}
              <div>
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#0284C7',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                  }}
                >
                  STREAK
                </div>
                <div
                  style={{
                    fontSize: '22px',
                    fontWeight: 800,
                    color: '#0F172A',
                    letterSpacing: '-0.02em',
                    lineHeight: 1.15,
                    marginTop: '2px',
                  }}
                >
                  {streakDays} {streakDays === 1 ? 'Day' : 'Days'}
                </div>
                <div
                  style={{
                    fontSize: '12.5px',
                    color: '#64748B',
                    fontWeight: 400,
                    marginTop: '2px',
                  }}
                >
                  You are doing great today
                </div>
              </div>
            </div>

            {/* Right: Circular Progress Gauge */}
            <div
              style={{
                position: 'relative',
                width: '56px',
                height: '56px',
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg width="56" height="56" viewBox="0 0 56 56">
                {/* Background Track */}
                <circle
                  cx="28"
                  cy="28"
                  r="23"
                  fill="none"
                  stroke="#F1F5F9"
                  strokeWidth="4.5"
                />
                {/* Active Progress Arc */}
                <circle
                  cx="28"
                  cy="28"
                  r="23"
                  fill="none"
                  stroke="#0284C7"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 23}`}
                  strokeDashoffset={`${2 * Math.PI * 23 * (1 - gaugePercent / 100)}`}
                  transform="rotate(-90 28 28)"
                  style={{ transition: 'stroke-dashoffset 400ms ease' }}
                />
              </svg>
              <span
                style={{
                  position: 'absolute',
                  fontSize: '12.5px',
                  fontWeight: 750,
                  color: '#0F172A',
                }}
              >
                {gaugePercent}%
              </span>
            </div>
          </div>
        </section>

        {/* ── 5. Feature Cards: Spacious Apple Card Geometry ───────── */}
        <section aria-label="Features" style={{ width: '100%', boxSizing: 'border-box' }}>
          {/* ── ROW 1: LEADERBOARD (Full Width Large Rounded Card) ───── */}
          <Link
            href="/leaderboard"
            style={{
              width: '100%',
              borderRadius: '28px',
              backgroundColor: '#FFFFFF',
              boxShadow: '0 10px 30px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(0, 0, 0, 0.015)',
              padding: '20px 22px',
              textDecoration: 'none',
              color: '#0F172A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxSizing: 'border-box',
              marginBottom: '16px',
              position: 'relative',
              overflow: 'hidden',
              transition: 'transform 140ms ease',
            }}
          >
            {/* Left: Pastel Peach Icon & Title/Subtitle */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1, minWidth: 0 }}>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '14px',
                  backgroundColor: '#FFEDD5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Trophy size={21} color="#EA580C" strokeWidth={2.2} />
              </div>

              <div style={{ minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    fontSize: '15px',
                    fontWeight: 750,
                    color: '#1E293B',
                    letterSpacing: '-0.01em',
                    lineHeight: 1.25,
                  }}
                >
                  Leaderboard
                </div>
                <div
                  style={{
                    fontSize: '12.5px',
                    color: '#64748B',
                    marginTop: '2px',
                    lineHeight: 1.3,
                  }}
                >
                  Compete with the elite & build momentum
                </div>
              </div>
            </div>

            {/* Right: Ascending Bars Artwork + Soft Arrow Button */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0, marginLeft: '8px' }}>
              {/* Ascending Bars Graphic */}
              <div style={{ opacity: 0.45, display: 'flex', alignItems: 'flex-end', gap: '3px', height: '14px' }}>
                <div style={{ width: '3.5px', height: '5px', backgroundColor: '#F97316', borderRadius: '1px' }} />
                <div style={{ width: '3.5px', height: '8px', backgroundColor: '#F97316', borderRadius: '1px' }} />
                <div style={{ width: '3.5px', height: '11px', backgroundColor: '#F97316', borderRadius: '1px' }} />
                <div style={{ width: '3.5px', height: '14px', backgroundColor: '#F97316', borderRadius: '1px' }} />
              </div>

              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid rgba(226, 232, 240, 0.8)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.03)',
                }}
              >
                <ChevronRight size={14} color="#94A3B8" strokeWidth={2.4} />
              </div>
            </div>
          </Link>

          {/* ── ROW 2: COMMUNITY HUB + LEARN (Side-by-Side Large Rounded Cards) ── */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '14px',
              width: '100%',
              boxSizing: 'border-box',
            }}
          >
            {/* Card 2: COMMUNITY HUB (Soft White 28px Rounded Card) */}
            <Link
              href="/talk-to-mitra"
              style={{
                borderRadius: '28px',
                backgroundColor: '#FFFFFF',
                boxShadow: '0 10px 30px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(0, 0, 0, 0.015)',
                padding: '18px 16px 16px',
                textDecoration: 'none',
                color: '#0F172A',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '142px',
                boxSizing: 'border-box',
                position: 'relative',
                overflow: 'hidden',
                transition: 'transform 140ms ease',
              }}
            >
              {/* Top row: Pastel Blue Icon & Title */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '12px',
                    backgroundColor: '#E0F2FE',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Users size={19} color="#0284C7" strokeWidth={2.2} />
                </div>
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: 750,
                    color: '#1E293B',
                    letterSpacing: '-0.01em',
                    lineHeight: 1.25,
                  }}
                >
                  Community
                </div>
              </div>

              {/* Bottom area: Subtitle & Flowing Wave Graphic */}
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: '6px' }}>
                <div
                  style={{
                    fontSize: '11.5px',
                    color: '#64748B',
                    lineHeight: 1.3,
                  }}
                >
                  Sync with collective
                </div>

                <div style={{ opacity: 0.5, height: '14px', display: 'flex', alignItems: 'center', flexShrink: 0, marginLeft: '4px' }}>
                  <svg width="38" height="14" viewBox="0 0 38 14" fill="none">
                    <path d="M1 10C5 5 9 3 13 8C17 13 21 13 25 8C29 3 33 5 37 9" stroke="#0284C7" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </div>
              </div>
            </Link>

            {/* Card 3: LEARN (Soft White 28px Rounded Card) */}
            <Link
              href="/settings"
              style={{
                borderRadius: '28px',
                backgroundColor: '#FFFFFF',
                boxShadow: '0 10px 30px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(0, 0, 0, 0.015)',
                padding: '18px 16px 16px',
                textDecoration: 'none',
                color: '#0F172A',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '142px',
                boxSizing: 'border-box',
                position: 'relative',
                overflow: 'hidden',
                transition: 'transform 140ms ease',
              }}
            >
              {/* Top row: Pastel Purple Icon & Title */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '12px',
                    backgroundColor: '#F3E8FF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <BookOpen size={19} color="#7C3AED" strokeWidth={2.2} />
                </div>
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: 750,
                    color: '#1E293B',
                    letterSpacing: '-0.01em',
                    lineHeight: 1.25,
                  }}
                >
                  Learn
                </div>
              </div>

              {/* Bottom area: Subtitle & Open Book Graphic */}
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: '6px' }}>
                <div
                  style={{
                    fontSize: '11.5px',
                    color: '#64748B',
                    lineHeight: 1.3,
                  }}
                >
                  Mental discipline
                </div>

                <div style={{ opacity: 0.5, height: '14px', display: 'flex', alignItems: 'center', flexShrink: 0, marginLeft: '4px' }}>
                  <svg width="30" height="14" viewBox="0 0 30 14" fill="none">
                    <path d="M15 12V2C12 0.5 4 0.5 2 2V12C4 10.5 12 10.5 15 12Z" stroke="#7C3AED" strokeWidth="1.6" strokeLinejoin="round" />
                    <path d="M15 12V2C18 0.5 26 0.5 28 2V12C26 10.5 18 10.5 15 12Z" stroke="#7C3AED" strokeWidth="1.6" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>
            </Link>
          </div>
        </section>
      </div>

      {/* ── Scrollbar utility ────────────────────────────────────── */}
      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none !important;
          width: 0 !important;
          height: 0 !important;
        }
        .no-scrollbar {
          -ms-overflow-style: none !important;
          scrollbar-width: none !important;
        }
      `}</style>
    </div>
  )
}
