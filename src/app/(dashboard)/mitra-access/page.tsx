import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import { db } from '@/lib/db'
import MitraAccessWorkspace from '@/components/access/MitraAccessWorkspace'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Mitra Access — Mitra AI',
  description: 'Real-time hand gesture and voice communication.',
}

export default async function MitraAccessPage() {
  const session = await getSession().catch(() => null)
  if (!session) redirect('/login')

  const user = await db.user
    .findUnique({
      where: { id: session.userId },
      select: {
        profile: {
          select: {
            displayName: true,
            companionName: true,
            preferredLanguage: true,
          },
        },
      },
    })
    .catch(() => null)

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <MitraAccessWorkspace
        userName={user?.profile?.displayName || 'Friend'}
        companionName={user?.profile?.companionName || 'Mitra'}
        preferredLanguage={user?.profile?.preferredLanguage || 'en'}
      />
    </div>
  )
}
