// ============================================================
// MITRA AI 2.0 — Talk to Mitra Page
// /talk-to-mitra
// ============================================================

import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import { db } from '@/lib/db'
import ChatContainer from '@/components/chat/ChatContainer'

export const metadata = {
  title: 'Talk to Mitra',
  description: 'Have a real-time conversation with your AI mental-wellness companion.',
}

export default async function TalkToMitraPage() {
  const session = await getSession()
  if (!session) redirect('/dashboard')

  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: {
      profile: {
        select: {
          displayName: true,
          companionName: true,
        },
      },
    },
  })

  const userName = user?.profile?.displayName || 'Friend'
  const companionName = user?.profile?.companionName || 'Mitra'

  return (
    <div style={{ height: '100%', width: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <ChatContainer
        initialUserName={userName}
        initialCompanionName={companionName}
      />
    </div>
  )
}
