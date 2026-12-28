// ============================================================
// MITRA AI 2.0 — Calm & Premium Wellness Dashboard Page
// Server-Side Prefetched Wellness Journey, Streaks & Greetings
// ============================================================

import { getSession } from '@/lib/session'
import { redirect } from 'next/navigation'
import MitraDarkDashboard from '@/components/dashboard/MitraDarkDashboard'
import { getWellnessProfile } from '@/lib/wellness/profile'
import { getActiveJourneyProgress } from '@/lib/wellness/journeys'
import { getRecommendedJourney } from '@/lib/wellness/recommendation'
import { getPersonalizationContext, buildPersonalizedGreeting } from '@/lib/wellness/personalization'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Dashboard — Mitra AI',
  description: 'Your personal AI companion & daily mental wellness streak.',
}

export default async function DashboardPage() {
  const session = await getSession().catch(() => null)
  if (!session) redirect('/login')

  const [profile, activeJourney, personalizationContext] = await Promise.all([
    getWellnessProfile(session.userId).catch(() => null),
    getActiveJourneyProgress(session.userId).catch(() => null),
    getPersonalizationContext(session.userId).catch(() => null),
  ])

  const recommendedJourney = !activeJourney ? getRecommendedJourney(profile) : null
  const greeting = buildPersonalizedGreeting(personalizationContext, activeJourney)

  return (
    <div style={{ background: '#FAF9F6', height: '100%', width: '100%', display: 'flex', flexDirection: 'column' }}>
      <MitraDarkDashboard
        streakDays={activeJourney ? activeJourney.currentStreak : 0}
        initialActiveJourney={activeJourney}
        initialRecommendation={recommendedJourney}
        greeting={greeting}
        userProfile={{
          displayName: profile?.preferredName || personalizationContext?.name || 'Friend',
          preferredName: profile?.preferredName || personalizationContext?.name || null,
        }}
      />
    </div>
  )
}
