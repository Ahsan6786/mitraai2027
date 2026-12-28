import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import { db } from '@/lib/db'
import DashboardShell from '@/components/dashboard/DashboardShell'

export const dynamic = 'force-dynamic'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession().catch(() => null)
  if (!session) redirect('/login')

  const user = await db.user
    .findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        profile: {
          select: {
            displayName: true,
            avatarUrl: true,
            companionName: true,
            onboardingCompleted: true,
          },
        },
      },
    })
    .catch(() => null)

  if (!user || !user.isActive) redirect('/login')

  // Enforce first-login onboarding for users
  if (user.role === 'USER' && !user.profile?.onboardingCompleted) {
    redirect('/onboarding')
  }

  return <DashboardShell user={user}>{children}</DashboardShell>
}
