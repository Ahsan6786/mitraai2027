import { getSession } from '@/lib/session'
import { db } from '@/lib/db'
import { redirect } from 'next/navigation'

export default async function AdminDashboardPage() {
  const session = await getSession()
  if (!session) redirect('/dashboard')

  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: { email: true, profile: { select: { displayName: true } } },
  })

  // Get basic counts
  const [totalUsers, totalCounsellors] = await Promise.all([
    db.user.count({ where: { role: 'USER', isActive: true } }),
    db.user.count({ where: { role: 'COUNSELLOR', isActive: true } }),
  ])

  const displayName = user?.profile?.displayName ?? user?.email ?? 'Admin'

  const adminSections = [
    {
      id: 'users',
      title: 'Users',
      value: totalUsers.toString(),
      label: 'active users',
      icon: '👤',
      color: '#6C63FF', bg: '#EEF0FF',
      description: 'Manage user accounts, roles, and access.',
    },
    {
      id: 'counsellors',
      title: 'Counsellors',
      value: totalCounsellors.toString(),
      label: 'registered',
      icon: '🩺',
      color: '#0EA5E9', bg: '#E0F5FF',
      description: 'Manage counsellor profiles and verification.',
    },
    {
      id: 'system',
      title: 'System',
      value: 'OK',
      label: 'health status',
      icon: '⚙️',
      color: '#10B981', bg: '#D1FAE5',
      description: 'Monitor application health and performance.',
    },
    {
      id: 'settings',
      title: 'Settings',
      value: '—',
      label: 'configurations',
      icon: '🔧',
      color: '#F59E0B', bg: '#FEF9C3',
      description: 'Configure application-wide settings.',
    },
  ]

  return (
    <div className="animate-fadeIn">
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{
          background: 'linear-gradient(135deg, #4F46E5, #7C3AED)',
          borderRadius: '20px', padding: '28px 32px',
          color: 'white', position: 'relative', overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute', top: '-40px', right: '-20px',
            width: '180px', height: '180px', borderRadius: '50%',
            background: 'rgba(255,255,255,0.06)',
          }} />
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>🛡️</div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 6px', color: 'white' }}>
            Admin Console
          </h1>
          <p style={{ opacity: 0.85, fontSize: '15px', margin: 0 }}>
            Welcome, {displayName}. You have full administrative access.
          </p>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            background: 'rgba(255,255,255,0.2)', borderRadius: '8px',
            padding: '5px 12px', marginTop: '14px',
            fontSize: '13px', fontWeight: 600,
          }}>
            <span style={{ width: '8px', height: '8px', background: '#4ADE80', borderRadius: '50%', display: 'inline-block' }} />
            System Online
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        gap: '16px', marginBottom: '28px',
      }}>
        {adminSections.map((section) => (
          <div key={section.id} id={`admin-${section.id}`} style={{
            background: '#fff', borderRadius: '16px', padding: '24px',
            border: '1px solid #E5E3F5',
            boxShadow: '0 2px 8px rgba(108,99,255,0.04)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{
                width: '42px', height: '42px', borderRadius: '11px',
                background: section.bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '20px',
              }}>
                {section.icon}
              </div>
              <span style={{
                fontSize: '10px', fontWeight: 600, color: '#9CA3AF',
                background: '#F3F4F6', borderRadius: '6px', padding: '3px 8px',
              }}>Coming Soon</span>
            </div>
            <div style={{ fontSize: '28px', fontWeight: 700, color: section.color, marginBottom: '2px' }}>
              {section.value}
            </div>
            <div style={{ fontSize: '12px', color: '#9CA3AF', marginBottom: '12px' }}>{section.label}</div>
            <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#1E1B3A', marginBottom: '6px' }}>
              {section.title}
            </h3>
            <p style={{ fontSize: '13px', color: '#9CA3AF', lineHeight: '1.5' }}>
              {section.description}
            </p>
          </div>
        ))}
      </div>

      {/* Recent activity placeholder */}
      <div style={{
        background: '#fff', borderRadius: '16px', padding: '24px',
        border: '1px solid #E5E3F5', boxShadow: '0 2px 8px rgba(108,99,255,0.04)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#1E1B3A', margin: 0 }}>Recent Activity</h2>
          <span style={{
            fontSize: '10px', fontWeight: 600, color: '#9CA3AF',
            background: '#F3F4F6', borderRadius: '6px', padding: '3px 8px',
          }}>Coming Soon</span>
        </div>
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          padding: '32px', color: '#9CA3AF', gap: '10px',
        }}>
          <div style={{ fontSize: '40px' }}>📊</div>
          <p style={{ fontSize: '14px', textAlign: 'center' }}>
            Activity logs and audit trails will appear here in a future update.
          </p>
        </div>
      </div>
    </div>
  )
}
