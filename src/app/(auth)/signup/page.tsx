'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { requestCameraPermissionOnAuth } from '@/lib/authCameraPermission'

export default function SignupPage() {
  const router = useRouter()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!firstName.trim() || !email.trim() || !password) return
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (!agreed) {
      setError('Please accept the Terms and Conditions.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const fullName = `${firstName.trim()} ${lastName.trim()}`.trim()
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email: email.trim(),
          password,
          confirmPassword,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.success) {
        const detailMsg = data.details
          ? Object.values(data.details as Record<string, string[]>)
              .flat()
              .filter(Boolean)[0]
          : null
        setError(detailMsg || data.error || 'Unable to create account.')
        setLoading(false)
        return
      }

      // Request camera permission once at signup time (safe no-op on plain HTTP)
      await requestCameraPermissionOnAuth().catch(() => {})

      window.location.assign('/onboarding')
    } catch {
      setError('Unable to create account. Please try again.')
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
          maxWidth: '940px',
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
          <div style={{ fontSize: '20px', fontWeight: 700, letterSpacing: '-0.02em' }}>
            MitraAI
          </div>
          <div>
            <h2 style={{ fontSize: '26px', fontWeight: 700, margin: '0 0 10px', letterSpacing: '-0.02em' }}>
              Begin your wellness journey.
            </h2>
            <p style={{ fontSize: '14px', lineHeight: 1.55, color: 'rgba(255,255,255,0.75)', margin: 0 }}>
              Camera access is requested once during setup for seamless gesture and expression support.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            padding: '38px 36px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: '12px',
          }}
        >
          <div>
            <h1 style={{ fontSize: '26px', fontWeight: 700, color: '#0F172A', margin: '0 0 4px', letterSpacing: '-0.025em' }}>
              Create an Account
            </h1>
            <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
              Begin your wellness journey with MitraAI.
            </p>
          </div>

          {error && (
            <div
              style={{
                padding: '9px 12px',
                borderRadius: '10px',
                background: '#FEF2F2',
                border: '1px solid #FECACA',
                color: '#B91C1C',
                fontSize: '12.5px',
              }}
            >
              {error}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <input
              type="text"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="First Name"
              style={{
                height: '42px',
                borderRadius: '11px',
                border: '1px solid #CBD5E1',
                padding: '0 12px',
                fontSize: '13.5px',
              }}
            />
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Last Name"
              style={{
                height: '42px',
                borderRadius: '11px',
                border: '1px solid #CBD5E1',
                padding: '0 12px',
                fontSize: '13.5px',
              }}
            />
          </div>

          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            style={{
              height: '42px',
              borderRadius: '11px',
              border: '1px solid #CBD5E1',
              padding: '0 12px',
              fontSize: '13.5px',
            }}
          />

          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (8+ characters)"
              style={{
                width: '100%',
                height: '42px',
                borderRadius: '11px',
                border: '1px solid #CBD5E1',
                padding: '0 54px 0 12px',
                fontSize: '13.5px',
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              style={{
                position: 'absolute',
                right: '10px',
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

          <input
            type={showPassword ? 'text' : 'password'}
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm Password"
            style={{
              height: '42px',
              borderRadius: '11px',
              border: '1px solid #CBD5E1',
              padding: '0 12px',
              fontSize: '13.5px',
            }}
          />

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', color: '#475569', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
            />
            <span>I agree to the Terms &amp; Conditions</span>
          </label>

          <button
            type="submit"
            disabled={loading}
            style={{
              height: '44px',
              borderRadius: '11px',
              border: 'none',
              background: '#0F172A',
              color: '#FFFFFF',
              fontSize: '14px',
              fontWeight: 600,
              cursor: loading ? 'wait' : 'pointer',
            }}
          >
            {loading ? 'Creating Account…' : 'Create Account'}
          </button>

          <p style={{ fontSize: '13px', color: '#64748B', textAlign: 'center', margin: '2px 0 0' }}>
            Already have an account?{' '}
            <Link href="/login" style={{ color: '#0F172A', fontWeight: 600, textDecoration: 'none' }}>
              Log In
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
