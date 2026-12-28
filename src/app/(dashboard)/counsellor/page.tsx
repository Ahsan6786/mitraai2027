import { getSession } from '@/lib/session'
import { db } from '@/lib/db'
import { redirect } from 'next/navigation'

export default async function CounsellorDashboardPage() {
  const session = await getSession()
  if (!session) redirect('/dashboard')

  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: { email: true, profile: { select: { displayName: true } } },
  })

  const displayName = user?.profile?.displayName ?? user?.email ?? 'Counsellor'

  const placeholderSections = [
    {
      id: 'appointments',
      title: 'Appointments',
      description: 'Manage your upcoming and past counselling sessions.',
      icon: '📅',
      stat: '—', statLabel: 'upcoming',
    },
    {
      id: 'clients',
      title: 'Active Clients',
      description: 'View and manage your current client relationships.',
      icon: '👤',
      stat: '—', statLabel: 'active',
    },
    {
      id: 'availability',
      title: 'Availability',
      description: 'Set your working hours and session availability.',
      icon: '🕐',
      stat: '—', statLabel: 'slots open',
    },
  ]

  return (
    <div className="animate-fadeIn">
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{
          background: 'linear-gradient(135deg, #0EA5E9, #38BDF8)',
          borderRadius: '20px', padding: '28px 32px',
          color: 'white', position: 'relative', overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute', top: '-30px', right: '-30px',
            width: '150px', height: '150px', borderRadius: '50%',
            background: 'rgba(255,255,255,0.08)',
          }} />
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>🩺</div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 6px', color: 'white' }}>
            Welcome, {displayName}
          </h1>
          <p style={{ opacity: 0.85, fontSize: '15px', margin: 0 }}>
            Your counsellor workspace is ready. Features are coming soon.
          </p>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            background: 'rgba(255,255,255,0.2)', borderRadius: '8px',
            padding: '5px 12px', marginTop: '14px',
            fontSize: '13px', fontWeight: 600,
          }}>
            <span style={{ width: '8px', height: '8px', background: '#4ADE80', borderRadius: '50%', display: 'inline-block' }} />
            Counsellor Portal
          </div>
        </div>
      </div>

      {/* Placeholder sections */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        {placeholderSections.map((section) => (
          <div key={section.id} id={`counsellor-${section.id}`} style={{
            background: '#fff', borderRadius: '16px', padding: '24px',
            border: '1px solid #E5E3F5',
            boxShadow: '0 2px 8px rgba(108,99,255,0.04)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ fontSize: '28px' }}>{section.icon}</div>
              <span style={{
                fontSize: '10px', fontWeight: 600, color: '#9CA3AF',
                background: '#F3F4F6', borderRadius: '6px', padding: '3px 8px',
              }}>Coming Soon</span>
            </div>
            <div style={{ fontSize: '26px', fontWeight: 700, color: '#1E1B3A', marginBottom: '4px' }}>
              {section.stat}
            </div>
            <div style={{ fontSize: '13px', color: '#6B7280', marginBottom: '12px' }}>
              {section.statLabel}
            </div>
            <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#1E1B3A', marginBottom: '6px' }}>
              {section.title}
            </h3>
            <p style={{ fontSize: '13px', color: '#9CA3AF', lineHeight: '1.5' }}>
              {section.description}
            </p>
          </div>
        ))}
      </div>

      {/* Profile card */}
      <div style={{
        background: '#fff', borderRadius: '16px', padding: '24px',
        border: '1px solid #E5E3F5',
        boxShadow: '0 2px 8px rgba(108,99,255,0.04)',
      }}>
        <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#1E1B3A', marginBottom: '16px' }}>
          Your Profile
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '14px',
            background: 'linear-gradient(135deg, #0EA5E922, #38BDF833)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '20px', fontWeight: 700, color: '#0EA5E9',
            border: '1.5px solid rgba(14,165,233,0.2)',
          }}>
            {displayName.split(' ').map((n: string) => n[0]).join('').slice(0,2).toUpperCase()}
          </div>
          <div>
            <div style={{ fontWeight: 600, color: '#1E1B3A' }}>{displayName}</div>
            <div style={{ fontSize: '13px', color: '#6B7280' }}>{user?.email}</div>
            <span style={{
              fontSize: '11px', fontWeight: 600, color: '#0EA5E9',
              background: '#E0F5FF', borderRadius: '5px', padding: '2px 8px',
              display: 'inline-block', marginTop: '4px',
            }}>Counsellor</span>
          </div>
        </div>
      </div>
    </div>
  )
}
