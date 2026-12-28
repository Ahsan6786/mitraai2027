'use client'

import { useEffect } from 'react'

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('App Error:', error)
  }, [error])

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
      <h1 style={{ fontSize: '32px', margin: '0 0 10px', color: '#EF4444' }}>Something went wrong</h1>
      <p style={{ color: '#6B7280', maxWidth: '400px', margin: '0 0 24px', fontSize: '14px' }}>
        {error?.message || 'An unexpected error occurred while loading this view.'}
      </p>
      <button
        onClick={() => reset()}
        style={{
          background: '#6C63FF',
          color: '#FFFFFF',
          padding: '10px 20px',
          borderRadius: '8px',
          border: 'none',
          cursor: 'pointer',
          fontWeight: 600,
          fontSize: '14px'
        }}
      >
        Try Again
      </button>
    </div>
  )
}
