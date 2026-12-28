'use client'

// ============================================================
// MITRA AI 2.0 — Safe PWA Service Worker Registration Component
// Prevents reload loops, handles updates quietly, captures install prompt
// ============================================================

import { useEffect } from 'react'

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
  prompt(): Promise<void>
}

declare global {
  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent
  }
  interface Window {
    __mitraDeferredInstallPrompt?: BeforeInstallPromptEvent
  }
}

export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return
    }

    // 1. Capture beforeinstallprompt for PWA install UI
    const handleBeforeInstallPrompt = (e: BeforeInstallPromptEvent) => {
      e.preventDefault()
      window.__mitraDeferredInstallPrompt = e
      window.dispatchEvent(new CustomEvent('mitra:install-prompt-ready'))
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)

    // 2. Register Service Worker on window load
    const registerWorker = async () => {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
        })

        // Check for updates periodically
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                console.log('[PWA] New version installed and ready.')
              }
            })
          }
        })
      } catch (err) {
        console.warn('[PWA] Service Worker registration failed (app will continue normally):', err)
      }
    }

    if (document.readyState === 'complete') {
      registerWorker()
    } else {
      window.addEventListener('load', registerWorker)
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('load', registerWorker)
    }
  }, [])

  return null
}
