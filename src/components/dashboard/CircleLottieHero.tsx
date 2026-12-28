'use client'

// ============================================================
// MITRA AI — Hero Central Glowing Ring Lottie Animation Player
// Safe, resilient dynamic loading for Next.js 15 App Router
// Supports centering floating streak counter inside transparent ring
// ============================================================

import React, { useEffect, useRef, useState } from 'react'

interface CircleLottieHeroProps {
  size?: number
  children?: React.ReactNode
}

export default function CircleLottieHero({ size = 265, children }: CircleLottieHeroProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const animRef = useRef<{ destroy: () => void } | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (!containerRef.current) return

    let isMounted = true

    async function loadLottie() {
      try {
        const [lottieModule, animationData] = await Promise.all([
          import('lottie-web'),
          fetch('/Circle%20background%20animate.json').then((r) => r.json()),
        ])

        if (!isMounted || !containerRef.current) return

        if (animRef.current) {
          animRef.current.destroy()
        }

        const lottie = (lottieModule as any).default || lottieModule

        if (lottie && typeof lottie.loadAnimation === 'function') {
          animRef.current = lottie.loadAnimation({
            container: containerRef.current,
            renderer: 'svg',
            loop: true,
            autoplay: true,
            animationData,
          })
          setLoaded(true)
        }
      } catch (err) {
        console.warn('[LOTTIE LOAD ERROR]', err)
      }
    }

    loadLottie()

    return () => {
      isMounted = false
      if (animRef.current) {
        animRef.current.destroy()
        animRef.current = null
      }
      if (containerRef.current) {
        containerRef.current.innerHTML = ''
      }
    }
  }, [])

  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto',
      }}
    >
      {/* Subtle radial glow aura behind the ring — soft pink & white */}
      <div
        style={{
          position: 'absolute',
          width: '85%',
          height: '85%',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(244, 114, 182, 0.12) 0%, rgba(255, 255, 255, 0.04) 45%, transparent 70%)',
          filter: 'blur(32px)',
          pointerEvents: 'none',
        }}
      />
      <div
        ref={containerRef}
        style={{
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          opacity: loaded ? 1 : 0.6,
          transition: 'opacity 300ms ease',
          position: 'absolute',
          inset: 0,
          zIndex: 1,
        }}
      />
      {/* Centered floating content inside transparent center (No background disc) */}
      {children && (
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: '72%',
            height: '72%',
            textAlign: 'center',
            padding: '4px',
            boxSizing: 'border-box',
            pointerEvents: 'none',
          }}
        >
          {children}
        </div>
      )}
    </div>
  )
}
