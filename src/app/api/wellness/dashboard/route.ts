// ============================================================
// MITRA AI 2.0 — Wellness Dashboard Data API
// GET /api/wellness/dashboard
// ============================================================

import { NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { getWellnessProfile } from '@/lib/wellness/profile'
import { getUserJourneys, getActiveJourneyProgress } from '@/lib/wellness/journeys'
import { getUserCheckIns } from '@/lib/wellness/checkins'
import { getUserMilestones } from '@/lib/wellness/milestones'
import { getRecommendedJourney } from '@/lib/wellness/recommendation'
import { getPersonalizationContext, buildPersonalizedGreeting } from '@/lib/wellness/personalization'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    const [profile, activeJourney, journeys, checkIns, milestones, personalizationContext] =
      await Promise.all([
        getWellnessProfile(session.userId),
        getActiveJourneyProgress(session.userId),
        getUserJourneys(session.userId),
        getUserCheckIns(session.userId, 14),
        getUserMilestones(session.userId),
        getPersonalizationContext(session.userId),
      ])

    const recommendedJourney = !activeJourney ? getRecommendedJourney(profile) : null
    const greeting = buildPersonalizedGreeting(personalizationContext, activeJourney)

    return NextResponse.json({
      success: true,
      data: {
        profile,
        activeJourney,
        recommendedJourney,
        greeting,
        journeys,
        recentCheckIns: checkIns,
        milestones,
      },
    })
  } catch (error) {
    console.error('[GET /api/wellness/dashboard ERROR]', error)
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve wellness dashboard data.' },
      { status: 500 }
    )
  }
}
