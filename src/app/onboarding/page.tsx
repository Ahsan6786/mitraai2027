'use client'

// ============================================================
// MITRA AI 2.0 — Mental Wellness & Personal Growth Onboarding
// Reference Card Design System + Apple-Style Sleek Summary Page
// ============================================================

import React, { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import OnboardingShell from '@/components/onboarding/OnboardingShell'
import OptionCard from '@/components/onboarding/OptionCard'
import MultiSelectCard from '@/components/onboarding/MultiSelectCard'
import { OnboardingTextInput, OnboardingTextarea } from '@/components/onboarding/OnboardingInput'
import OnboardingNavigation from '@/components/onboarding/OnboardingNavigation'
import WelcomeAnimation from '@/components/onboarding/WelcomeAnimation'
import JourneySummaryStep from '@/components/onboarding/JourneySummaryStep'
import {
  ThoughtBubbleIcon,
  SparklesTopIcon,
  UserTopIcon,
  MoodTopIcon,
  GoalTopIcon,
  ChallengeTopIcon,
  SocialTopIcon,
  FocusTopIcon,
  SleepTopIcon,
  FrequencyTopIcon,
  VisionTopIcon,
  AwardTopIcon,
} from '@/components/onboarding/OnboardingIcons'

interface OnboardingFormState {
  preferredName: string
  currentMood: string
  wellnessAreas: string[]
  primaryGoal: string
  biggestChallenge: string[]
  confidenceLevel: string
  focusLevel: string
  sleepQuality: string
  checkInFrequency: 'light' | 'balanced' | 'focused' | ''
  desiredChange: string
}

interface RecommendationResult {
  journeyType: string
  displayName: string
  icon: string
  tagline: string
  recommendationReason: string
  focusAreas: string[]
}

// ── Question Options ────────────────────────────────────────

const MOOD_OPTIONS = [
  { value: 'great', label: 'Great & Energized' },
  { value: 'calm', label: 'Calm & Content' },
  { value: 'stressed', label: 'A bit stressed' },
  { value: 'overwhelmed', label: 'Mentally overwhelmed' },
  { value: 'low', label: 'Low mood & Down' },
  { value: 'scattered', label: 'Scattered & Unfocused' },
]

const WELLNESS_AREAS = [
  'Managing stress & overthinking',
  'Social confidence & speaking up',
  'Focus, discipline & procrastination',
  'Restful sleep & daily energy',
  'Self-esteem & finding direction',
  'Emotional balance & resilience',
]

const PRIMARY_GOALS = [
  'Calm my mind & ease anxiety',
  'Build social confidence & communication',
  'Sharpen focus & beat procrastination',
  'Improve sleep quality & restore vitality',
  'Grow self-esteem & discover my purpose',
  'Build daily emotional resilience',
]

const CHALLENGES = [
  'Overthinking & self-doubt',
  'Distractions & phone screen time',
  'Fear of judgment & hesitation',
  'Low energy & physical exhaustion',
  'Lack of routine & consistency',
  'Feeling overwhelmed easily',
]

const CONFIDENCE_LEVELS = [
  'Very confident & at ease',
  'Comfortable in familiar groups',
  'Somewhat hesitant & cautious',
  'Often anxious or fear judgment',
]

const FOCUS_LEVELS = [
  'Sharp, disciplined & consistent',
  'Good intentions, easily distracted',
  'Struggle with procrastination',
  'Hard to maintain daily routines',
]

const SLEEP_LEVELS = [
  'Deep, restful sleep & high energy',
  'Decent sleep, afternoon energy dips',
  'Irregular sleep & feeling drained',
  'Restless nights & constant fatigue',
]

const FREQUENCY_OPTIONS: { value: 'light' | 'balanced' | 'focused'; label: string }[] = [
  { value: 'light', label: 'Light — Few mindful check-ins per week' },
  { value: 'balanced', label: 'Balanced — Regular daily check-ins' },
  { value: 'focused', label: 'Focused — Frequent accountability & habits' },
]

// Step Themes: Steps 0-10 maintain their signature solid tones, Step 11 is Apple Sleek Black
const STEP_THEMES: Record<number, { bg: string; accent: string }> = {
  0: { bg: '#16A34A', accent: '#16A34A' }, // Green: Welcome
  1: { bg: '#16A34A', accent: '#16A34A' }, // Green: Name
  2: { bg: '#2563EB', accent: '#2563EB' }, // Blue: Mood
  3: { bg: '#EA580C', accent: '#EA580C' }, // Orange: On Your Mind (Areas)
  4: { bg: '#16A34A', accent: '#16A34A' }, // Green: Primary Goal
  5: { bg: '#2563EB', accent: '#2563EB' }, // Blue: Gets in the way
  6: { bg: '#EA580C', accent: '#EA580C' }, // Orange: Confidence Level
  7: { bg: '#16A34A', accent: '#16A34A' }, // Green: Focus & Consistency
  8: { bg: '#2563EB', accent: '#2563EB' }, // Blue: Sleep & Energy
  9: { bg: '#EA580C', accent: '#EA580C' }, // Orange: Frequency
  10: { bg: '#16A34A', accent: '#16A34A' }, // Green: 30-Day Desired Change
  11: { bg: '#000000', accent: '#EA580C' }, // Pure OLED Black & Warm Orange
}

export default function OnboardingPage() {
  const router = useRouter()
  // Step 0: Welcome, Steps 1-10: Questions, Step 11: Your Starting Point Summary
  const [step, setStep] = useState(0)
  const [loadingInitial, setLoadingInitial] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showWelcome, setShowWelcome] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [recommendation, setRecommendation] = useState<RecommendationResult | null>(null)
  const advanceTimerRef = useRef<NodeJS.Timeout | null>(null)

  // Empty initial state so nothing is pre-selected on any step
  const [formData, setFormData] = useState<OnboardingFormState>({
    preferredName: '',
    currentMood: '',
    wellnessAreas: [],
    primaryGoal: '',
    biggestChallenge: [],
    confidenceLevel: '',
    focusLevel: '',
    sleepQuality: '',
    checkInFrequency: '',
    desiredChange: '',
  })

  const currentTheme = STEP_THEMES[step] || { bg: '#16A34A', accent: '#16A34A' }

  // ── iOS notch / safe-area / PWA background sync ─────────────────────────
  // useLayoutEffect fires synchronously after DOM mutations and before the
  // browser composites the next frame – this guarantees that the notch color
  // is already updated before the user ever sees the new step.
  //
  // Strategy:
  //   1. On mount   → add .onboarding-active to <html> (activates CSS rules)
  //   2. Every step → set --onboarding-bg CSS variable (drives html/body/::before)
  //   3. Every step → update <meta name="theme-color"> (controls iOS status-bar)
  //   4. On unmount → remove .onboarding-active, clear --onboarding-bg, restore meta
  useLayoutEffect(() => {
    if (typeof window === 'undefined') return
    const html = document.documentElement

    // Activate the CSS ruleset that overrides html/body backgrounds
    html.classList.add('onboarding-active')

    return () => {
      // Full cleanup so we never leave onboarding styles on non-onboarding pages
      html.classList.remove('onboarding-active')
      html.style.removeProperty('--onboarding-bg')
      const metaTheme = document.querySelector('meta[name="theme-color"]')
      if (metaTheme) metaTheme.setAttribute('content', '#000000')
    }
  }, []) // mount / unmount only

  // Sync color on every step change, synchronously before paint
  useLayoutEffect(() => {
    if (typeof window === 'undefined') return
    const color = currentTheme.bg
    const html = document.documentElement

    // Drive the CSS custom property – html/body/::before all follow this
    html.style.setProperty('--onboarding-bg', color)

    // Also update the theme-color meta so the iOS status-bar chrome matches
    const metaTheme = document.querySelector('meta[name="theme-color"]')
    if (metaTheme) metaTheme.setAttribute('content', color)
  }, [currentTheme.bg])

  // Clean up any pending auto-advance timer on unmount
  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current)
    }
  }, [])

  // Check if onboarding is already completed
  useEffect(() => {
    let isMounted = true
    async function checkStatus() {
      try {
        const res = await fetch('/api/onboarding')
        if (!res.ok) return
        const data = await res.json()
        if (!isMounted) return
        if (data.success && data.onboardingCompleted) {
          router.replace('/dashboard')
          return
        }
        if (data.profile?.preferredName) {
          setFormData((prev) => ({
            ...prev,
            preferredName: data.profile.preferredName,
          }))
        }
      } catch {
        // Continue with default
      } finally {
        if (isMounted) {
          setLoadingInitial(false)
        }
      }
    }
    checkStatus()
    return () => {
      isMounted = false
    }
  }, [router])

  function toggleItem(list: string[], item: string): string[] {
    return list.includes(item) ? list.filter((i) => i !== item) : [...list, item]
  }

  // Smooth auto-advance for single-select questions
  function handleSelectAndAdvance(key: keyof OnboardingFormState, value: any, nextStep: number) {
    setFormData((prev) => ({ ...prev, [key]: value }))
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current)
    advanceTimerRef.current = setTimeout(() => {
      setStep(nextStep)
    }, 200)
  }

  async function handleFinalSubmit() {
    setSubmitting(true)
    setError(null)

    try {
      const payload = {
        preferredName: formData.preferredName.trim(),
        currentMood: formData.currentMood || 'calm',
        wellnessAreas: formData.wellnessAreas,
        wellnessGoals: formData.wellnessAreas,
        primaryGoal: formData.primaryGoal || 'Calm my mind & ease anxiety',
        challenges: formData.biggestChallenge,
        biggestChallenge: formData.biggestChallenge.join(', ') || null,
        confidenceLevel: formData.confidenceLevel || null,
        focusLevel: formData.focusLevel || null,
        sleepQuality: formData.sleepQuality || null,
        checkInFrequency: formData.checkInFrequency || 'balanced',
        desiredChange: formData.desiredChange.trim() || null,
        motivation: formData.desiredChange.trim() || null,
        onboardingResponses: formData,
      }

      const res = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (data.success) {
        if (data.recommendation) {
          setRecommendation(data.recommendation)
        } else {
          setRecommendation({
            journeyType: 'stress',
            displayName: 'Calm & Clarity Journey',
            icon: '🌿',
            tagline: 'Cultivate inner calm, manage overthinking, and build emotional balance.',
            recommendationReason: 'Cultivating inner calm and establishing emotional balance is your strongest starting point.',
            focusAreas: ['Stress Management & Inner Calm', 'Focus & Daily Consistency', 'Self-Awareness'],
          })
        }
        // Move to Step 11: "Your Starting Point"
        setStep(11)
      } else {
        setError(data.error || 'Failed to complete onboarding. Please try again.')
      }
    } catch {
      setError('Network error. Please check connection and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  function handleStartJourney() {
    try {
      router.prefetch('/dashboard')
    } catch {}
    setShowWelcome(true)
  }

  if (loadingInitial) {
    return (
      <div
        style={{
          minHeight: '100dvh',
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#16A34A',
          color: '#FFFFFF',
          fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        }}
      >
        <p style={{ fontSize: '16px', fontWeight: 600, opacity: 0.9 }}>Loading your journey…</p>
      </div>
    )
  }

  if (showWelcome) {
    return (
      <WelcomeAnimation
        onComplete={() => {
          try {
            router.replace('/dashboard')
            router.refresh()
          } catch {}
        }}
      />
    )
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        height: '100%',
        width: '100%',
        background:
          step === 11
            ? 'linear-gradient(180deg, #3A1B07 0%, #201007 160px, #0F0906 340px, #000000 540px)'
            : currentTheme.bg,
        transition: 'background 280ms cubic-bezier(0.4, 0, 0.2, 1)',
        color: '#FFFFFF',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: step === 11 ? 'flex-start' : 'center',
        paddingTop: 'max(env(safe-area-inset-top, 0px) + 16px, 20px)',
        paddingBottom: 'max(env(safe-area-inset-bottom, 0px) + 28px, 32px)',
        paddingLeft: 'max(env(safe-area-inset-left, 0px) + 16px, 16px)',
        paddingRight: 'max(env(safe-area-inset-right, 0px) + 16px, 16px)',
        boxSizing: 'border-box',
        overflowY: 'auto',
        overflowX: 'hidden',
        WebkitOverflowScrolling: 'touch',
      }}
      className="onboarding-scroll-container no-scrollbar"
    >
      <div
        style={{
          width: '100%',
          maxWidth: '420px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {/* Global Error Banner */}
        {error && (
          <div
            style={{
              width: '100%',
              marginBottom: '12px',
              padding: '11px 16px',
              borderRadius: '16px',
              background: '#FFFFFF',
              border: '2px solid #EF4444',
              color: '#DC2626',
              fontSize: '13.5px',
              fontWeight: 700,
              textAlign: 'center',
              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
            }}
          >
            {error}
          </div>
        )}

        {/* ────────────────────────────────────────────────────────
            SCREEN 0: WELCOME SCREEN
        ────────────────────────────────────────────────────────── */}
        {step === 0 && (
          <OnboardingShell
            topIcon={<SparklesTopIcon />}
            title="Let’s get to know you."
          >
            <div style={{ width: '100%', marginTop: '12px' }}>
              <OnboardingNavigation
                canGoBack={false}
                showContinue={true}
                continueText="Let’s begin →"
                accentColor={currentTheme.accent}
                onContinue={() => setStep(1)}
              />
            </div>
          </OnboardingShell>
        )}

        {/* ────────────────────────────────────────────────────────
            SCREEN 1: PREFERRED NAME
        ────────────────────────────────────────────────────────── */}
        {step === 1 && (
          <OnboardingShell
            topIcon={<UserTopIcon />}
            title="What should Mitra call you?"
          >
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <OnboardingTextInput
                value={formData.preferredName}
                accentColor={currentTheme.accent}
                onChange={(name) => {
                  setFormData({ ...formData, preferredName: name })
                  if (error) setError(null)
                }}
                placeholder="Enter your name"
              />

              <OnboardingNavigation
                canGoBack={true}
                showContinue={true}
                accentColor={currentTheme.accent}
                isDisabled={!formData.preferredName.trim()}
                onBack={() => setStep(0)}
                onContinue={() => {
                  if (!formData.preferredName.trim()) {
                    setError('Please enter your name.')
                    return
                  }
                  setError(null)
                  setStep(2)
                }}
              />
            </div>
          </OnboardingShell>
        )}

        {/* ────────────────────────────────────────────────────────
            SCREEN 2: FEELING LATELY (Auto-advancing)
        ────────────────────────────────────────────────────────── */}
        {step === 2 && (
          <OnboardingShell
            topIcon={<MoodTopIcon />}
            title="How have you been feeling lately?"
          >
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {MOOD_OPTIONS.map((opt) => (
                <OptionCard
                  key={opt.value}
                  label={opt.label}
                  isSelected={formData.currentMood === opt.value}
                  accentColor={currentTheme.accent}
                  onClick={() => handleSelectAndAdvance('currentMood', opt.value, 3)}
                />
              ))}
            </div>

            <OnboardingNavigation
              canGoBack={true}
              showContinue={false}
              accentColor={currentTheme.accent}
              onBack={() => setStep(1)}
            />
          </OnboardingShell>
        )}

        {/* ────────────────────────────────────────────────────────
            SCREEN 3: ON YOUR MIND RECENTLY (Multi-select)
        ────────────────────────────────────────────────────────── */}
        {step === 3 && (
          <OnboardingShell
            topIcon={<ThoughtBubbleIcon />}
            title="What has been on your mind the most recently?"
          >
            <div
              style={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              {WELLNESS_AREAS.map((item) => (
                <MultiSelectCard
                  key={item}
                  label={item}
                  isSelected={formData.wellnessAreas.includes(item)}
                  accentColor={currentTheme.accent}
                  onClick={() =>
                    setFormData({ ...formData, wellnessAreas: toggleItem(formData.wellnessAreas, item) })
                  }
                />
              ))}
            </div>

            <OnboardingNavigation
              canGoBack={true}
              showContinue={true}
              accentColor={currentTheme.accent}
              onBack={() => setStep(2)}
              onContinue={() => setStep(4)}
            />
          </OnboardingShell>
        )}

        {/* ────────────────────────────────────────────────────────
            SCREEN 4: MOST LIKE TO IMPROVE (Auto-advancing)
        ────────────────────────────────────────────────────────── */}
        {step === 4 && (
          <OnboardingShell
            topIcon={<GoalTopIcon />}
            title="What would you most like to improve in yourself?"
          >
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {PRIMARY_GOALS.map((goal) => (
                <OptionCard
                  key={goal}
                  label={goal}
                  isSelected={formData.primaryGoal === goal}
                  accentColor={currentTheme.accent}
                  onClick={() => handleSelectAndAdvance('primaryGoal', goal, 5)}
                />
              ))}
            </div>

            <OnboardingNavigation
              canGoBack={true}
              showContinue={false}
              accentColor={currentTheme.accent}
              onBack={() => setStep(3)}
            />
          </OnboardingShell>
        )}

        {/* ────────────────────────────────────────────────────────
            SCREEN 5: GETS IN THE WAY (Multi-select)
        ────────────────────────────────────────────────────────── */}
        {step === 5 && (
          <OnboardingShell
            topIcon={<ChallengeTopIcon />}
            title="What usually gets in the way of your progress?"
          >
            <div
              style={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              {CHALLENGES.map((item) => (
                <MultiSelectCard
                  key={item}
                  label={item}
                  isSelected={formData.biggestChallenge.includes(item)}
                  accentColor={currentTheme.accent}
                  onClick={() =>
                    setFormData({ ...formData, biggestChallenge: toggleItem(formData.biggestChallenge, item) })
                  }
                />
              ))}
            </div>

            <OnboardingNavigation
              canGoBack={true}
              showContinue={true}
              accentColor={currentTheme.accent}
              onBack={() => setStep(4)}
              onContinue={() => setStep(6)}
            />
          </OnboardingShell>
        )}

        {/* ────────────────────────────────────────────────────────
            SCREEN 6: CONFIDENCE IN SOCIAL SITUATIONS (Auto-advancing)
        ────────────────────────────────────────────────────────── */}
        {step === 6 && (
          <OnboardingShell
            topIcon={<SocialTopIcon />}
            title="How confident do you feel in social situations?"
          >
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {CONFIDENCE_LEVELS.map((lvl) => (
                <OptionCard
                  key={lvl}
                  label={lvl}
                  isSelected={formData.confidenceLevel === lvl}
                  accentColor={currentTheme.accent}
                  onClick={() => handleSelectAndAdvance('confidenceLevel', lvl, 7)}
                />
              ))}
            </div>

            <OnboardingNavigation
              canGoBack={true}
              showContinue={false}
              accentColor={currentTheme.accent}
              onBack={() => setStep(5)}
            />
          </OnboardingShell>
        )}

        {/* ────────────────────────────────────────────────────────
            SCREEN 7: FOCUS & CONSISTENCY (Auto-advancing)
        ────────────────────────────────────────────────────────── */}
        {step === 7 && (
          <OnboardingShell
            topIcon={<FocusTopIcon />}
            title="How would you describe your focus and consistency?"
          >
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {FOCUS_LEVELS.map((lvl) => (
                <OptionCard
                  key={lvl}
                  label={lvl}
                  isSelected={formData.focusLevel === lvl}
                  accentColor={currentTheme.accent}
                  onClick={() => handleSelectAndAdvance('focusLevel', lvl, 8)}
                />
              ))}
            </div>

            <OnboardingNavigation
              canGoBack={true}
              showContinue={false}
              accentColor={currentTheme.accent}
              onBack={() => setStep(6)}
            />
          </OnboardingShell>
        )}

        {/* ────────────────────────────────────────────────────────
            SCREEN 8: SLEEP & DAILY ENERGY (Auto-advancing)
        ────────────────────────────────────────────────────────── */}
        {step === 8 && (
          <OnboardingShell
            topIcon={<SleepTopIcon />}
            title="How would you describe your sleep and daily energy?"
          >
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {SLEEP_LEVELS.map((lvl) => (
                <OptionCard
                  key={lvl}
                  label={lvl}
                  isSelected={formData.sleepQuality === lvl}
                  accentColor={currentTheme.accent}
                  onClick={() => handleSelectAndAdvance('sleepQuality', lvl, 9)}
                />
              ))}
            </div>

            <OnboardingNavigation
              canGoBack={true}
              showContinue={false}
              accentColor={currentTheme.accent}
              onBack={() => setStep(7)}
            />
          </OnboardingShell>
        )}

        {/* ────────────────────────────────────────────────────────
            SCREEN 9: CHECK-IN FREQUENCY (Auto-advancing)
        ────────────────────────────────────────────────────────── */}
        {step === 9 && (
          <OnboardingShell
            topIcon={<FrequencyTopIcon />}
            title="How often should Mitra check in with you?"
          >
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {FREQUENCY_OPTIONS.map((opt) => (
                <OptionCard
                  key={opt.value}
                  label={opt.label}
                  isSelected={formData.checkInFrequency === opt.value}
                  accentColor={currentTheme.accent}
                  onClick={() => handleSelectAndAdvance('checkInFrequency', opt.value, 10)}
                />
              ))}
            </div>

            <OnboardingNavigation
              canGoBack={true}
              showContinue={false}
              accentColor={currentTheme.accent}
              onBack={() => setStep(8)}
            />
          </OnboardingShell>
        )}

        {/* ────────────────────────────────────────────────────────
            SCREEN 10: 30-DAY VISION & MOTIVATION
        ────────────────────────────────────────────────────────── */}
        {step === 10 && (
          <OnboardingShell
            topIcon={<VisionTopIcon />}
            title="If the next 30 days went really well, what would you want to be different?"
          >
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <OnboardingTextarea
                rows={3}
                placeholder="e.g. I want to feel calmer, stop putting things off, and speak with natural confidence..."
                value={formData.desiredChange}
                accentColor={currentTheme.accent}
                onChange={(text) => setFormData({ ...formData, desiredChange: text })}
              />

              <OnboardingNavigation
                canGoBack={true}
                showContinue={true}
                accentColor={currentTheme.accent}
                continueText={submitting ? 'Analyzing your answers…' : 'See My Starting Point →'}
                isLoading={submitting}
                onBack={() => setStep(9)}
                onContinue={handleFinalSubmit}
              />
            </div>
          </OnboardingShell>
        )}

        {/* ────────────────────────────────────────────────────────
            SCREEN 11: 30-DAY JOURNEY SUMMARY & ACCEPT (Friendly Report Card)
        ────────────────────────────────────────────────────────── */}
        {step === 11 && recommendation && (
          <JourneySummaryStep
            preferredName={formData.preferredName}
            recommendation={recommendation}
            onStartJourney={handleStartJourney}
          />
        )}
      </div>
    </div>
  )
}
