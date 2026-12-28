import Link from 'next/link'

export default function NotFound() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      background: '#F9F8FF',
      color: '#1E1B3A',
      padding: '20px',
      textAlign: 'center'
    }}>
      <h1 style={{ fontSize: '48px', margin: '0 0 10px', color: '#6C63FF' }}>404</h1>
      <h2 style={{ fontSize: '20px', margin: '0 0 16px' }}>Page Not Found</h2>
      <p style={{ color: '#6B7280', maxWidth: '400px', margin: '0 0 24px' }}>
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/dashboard"
        style={{
          background: '#6C63FF',
          color: '#FFFFFF',
          padding: '10px 20px',
          borderRadius: '8px',
          textDecoration: 'none',
          fontWeight: 600,
          fontSize: '14px'
        }}
      >
        Return to Dashboard
      </Link>
    </div>
  )
}
