'use client'

// ============================================================
// MITRA AI 2.0 — Fullscreen Welcome Transition Animation
// Plays Welcome.json Lottie animation to completion before routing to dashboard
// ============================================================

import React, { useEffect, useRef, useState } from 'react'

interface WelcomeAnimationProps {
  onComplete: () => void
}

export default function WelcomeAnimation({ onComplete }: WelcomeAnimationProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const animRef = useRef<any>(null)
  const [loaded, setLoaded] = useState(false)
  const completeRef = useRef(onComplete)
  completeRef.current = onComplete

  useEffect(() => {
    let isMounted = true
    let fallbackTimer: NodeJS.Timeout | null = null

    // Ensure seamless pure black background from the very first paint
    document.documentElement.style.backgroundColor = '#000000'
    document.body.style.backgroundColor = '#000000'
    let metaTheme = document.querySelector('meta[name="theme-color"]')
    if (metaTheme) metaTheme.setAttribute('content', '#000000')

    async function loadLottie() {
      try {
        const lottieModulePromise = import('lottie-web').catch(() => null)
        const fetchJsonPromise = fetch('/Welcome.json')
          .then((r) => (r.ok ? r.json().catch(() => null) : null))
          .catch(() => null)

        const [lottieModule, animationData] = await Promise.all([
          lottieModulePromise,
          fetchJsonPromise,
        ])

        if (!isMounted || !containerRef.current) return

        if (!animationData || !lottieModule) {
          completeRef.current()
          return
        }

        const lottie = (lottieModule as any).default || lottieModule

        if (lottie && typeof lottie.loadAnimation === 'function') {
          const anim = lottie.loadAnimation({
            container: containerRef.current,
            renderer: 'svg',
            loop: false,
            autoplay: true,
            animationData,
          })
          animRef.current = anim

          anim.addEventListener('DOMLoaded', () => {
            if (isMounted) setLoaded(true)
          })

          // Primary completion trigger: Wait until Lottie animation has completely finished
          anim.addEventListener('complete', () => {
            if (isMounted) {
              completeRef.current()
            }
          })

          anim.addEventListener('error', () => {
            if (isMounted) {
              completeRef.current()
            }
          })
        } else {
          // If lottie not available, proceed cleanly
          completeRef.current()
        }
      } catch (err) {
        console.warn('[WELCOME LOTTIE ERROR]', err)
        if (isMounted) {
          completeRef.current()
        }
      }
    }

    loadLottie()

    // Safe fallback timeout (10s) ONLY if animation stalls or Lottie fails to complete
    fallbackTimer = setTimeout(() => {
      if (isMounted) {
        completeRef.current()
      }
    }, 10000)

    return () => {
      isMounted = false
      if (fallbackTimer) clearTimeout(fallbackTimer)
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
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: '#000000',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      <div
        ref={containerRef}
        style={{
          width: '100%',
          maxWidth: '428px',
          height: 'auto',
          aspectRatio: '428 / 123',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: loaded ? 1 : 0.01,
          transition: 'opacity 200ms ease',
        }}
      />
    </div>
  )
}


