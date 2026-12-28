// ============================================================
// MITRA AI 2.0 — Community Leaderboard Page
// Server-Side Prefetched Streak Rankings
// ============================================================

import { getSession } from '@/lib/session'
import { redirect } from 'next/navigation'
import LeaderboardView from '@/components/leaderboard/LeaderboardView'
import { getLeaderboard } from '@/lib/wellness/leaderboard'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Leaderboard — Mitra AI',
  description: 'Community wellness streaks and daily consistency rankings.',
}

export default async function LeaderboardPage() {
  const session = await getSession().catch(() => null)
  if (!session) redirect('/dashboard')

  const leaderboardData = await getLeaderboard(session.userId).catch(() => null)

  return (
    <div style={{ background: '#000000', width: '100%', height: '100%', minHeight: '100dvh', display: 'flex', flexDirection: 'column', flex: 1 }}>
      <LeaderboardView
        initialData={leaderboardData}
        currentUserId={session.userId}
      />
    </div>
  )
}
