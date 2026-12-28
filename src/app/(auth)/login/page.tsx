'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { requestCameraPermissionOnAuth } from '@/lib/authCameraPermission'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim() || !password) return
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.success) {
        setError(data.error || 'Invalid email or password.')
        setLoading(false)
        return
      }

      // Request camera permission once at login time (safe no-op on plain HTTP)
      await requestCameraPermissionOnAuth().catch(() => {})

      const dest =
        typeof window !== 'undefined' && window.innerWidth > 768
          ? '/talk-to-mitra'
          : '/dashboard'
      window.location.assign(dest)
    } catch {
      setError('Unable to sign in. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100dvh',
        width: '100%',
        background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", system-ui, sans-serif',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '920px',
          background: '#FFFFFF',
          borderRadius: '24px',
          overflow: 'hidden',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.35)',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(160deg, #090D16 0%, #0F1F3D 55%, #1B3B6F 100%)',
            color: '#FFFFFF',
            padding: '44px 38px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '240px',
          }}
        >
          <div style={{ fontSize: '20px', fontWeight: 700, letterSpacing: '-0.02em', color: '#FFFFFF' }}>
            MitraAI
          </div>
          <div>
            <h2 style={{ fontSize: '26px', fontWeight: 700, margin: '0 0 10px', letterSpacing: '-0.02em', color: '#FFFFFF' }}>
              Your calm, attentive AI companion.
            </h2>
            <p style={{ fontSize: '14px', lineHeight: 1.55, color: 'rgba(255,255,255,0.75)', margin: 0 }}>
              Talk naturally, express yourself with gestures in Mitra Access, and track your growth privately.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            padding: '44px 38px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: '16px',
          }}
        >
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#0F172A', margin: '0 0 6px', letterSpacing: '-0.025em' }}>
              Welcome Back
            </h1>
            <p style={{ fontSize: '14px', color: '#64748B', margin: 0 }}>
              Continue your wellness journey with MitraAI.
            </p>
          </div>

          {error && (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '10px',
                background: '#FEF2F2',
                border: '1px solid #FECACA',
                color: '#B91C1C',
                fontSize: '13px',
              }}
            >
              {error}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label htmlFor="login-email" style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={{
                height: '44px',
                borderRadius: '12px',
                border: '1px solid #CBD5E1',
                padding: '0 14px',
                fontSize: '14px',
                color: '#0F172A',
                outline: 'none',
              }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label htmlFor="login-password" style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>
              Password
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                style={{
                  width: '100%',
                  height: '44px',
                  borderRadius: '12px',
                  border: '1px solid #CBD5E1',
                  padding: '0 58px 0 14px',
                  fontSize: '14px',
                  color: '#0F172A',
                  outline: 'none',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  background: 'transparent',
                  border: 'none',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#475569',
                  cursor: 'pointer',
                }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              height: '46px',
              borderRadius: '12px',
              border: 'none',
              background: '#0F172A',
              color: '#FFFFFF',
              fontSize: '14.5px',
              fontWeight: 600,
              cursor: loading ? 'wait' : 'pointer',
              marginTop: '4px',
            }}
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>

          <p style={{ fontSize: '13px', color: '#64748B', textAlign: 'center', margin: '4px 0 0' }}>
            New to MitraAI?{' '}
            <Link href="/signup" style={{ color: '#0F172A', fontWeight: 600, textDecoration: 'none' }}>
              Create an Account
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
