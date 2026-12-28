'use client'

// ============================================================
// MITRA AI 2.0 — Web Push & PWA Client Hook
// ============================================================

import { useState, useEffect, useCallback } from 'react'

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

export type NotificationPermissionState = 'default' | 'granted' | 'denied' | 'unsupported'

export interface PushNotificationHookState {
  isSupported: boolean
  permission: NotificationPermissionState
  isSubscribed: boolean
  isLoading: boolean
  error: string | null
  subscribe: () => Promise<boolean>
  unsubscribe: () => Promise<boolean>
  sendTestNotification: () => Promise<{ success: boolean; message: string }>
}

export function usePushNotifications(): PushNotificationHookState {
  const [isSupported, setIsSupported] = useState(false)
  const [permission, setPermission] = useState<NotificationPermissionState>('default')
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // ── 1. Check support and current subscription on mount ──
  const checkStatus = useCallback(async () => {
    if (typeof window === 'undefined') return

    const supported =
      'serviceWorker' in navigator &&
      'PushManager' in window &&
      'Notification' in window

    setIsSupported(supported)

    if (!supported) {
      setPermission('unsupported')
      return
    }

    setPermission(Notification.permission as NotificationPermissionState)

    try {
      // Register service worker if not already registered (failsafe, passive)
      const registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/',
      })

      const existingSubscription = await registration.pushManager.getSubscription()
      setIsSubscribed(Boolean(existingSubscription))
    } catch (err) {
      console.warn('[PWA/PUSH] Service worker check:', err)
    }
  }, [])

  useEffect(() => {
    checkStatus()
  }, [checkStatus])

  // ── 2. User-Triggered Subscription Flow ───────────────────
  const subscribe = useCallback(async (): Promise<boolean> => {
    if (!isSupported) {
      setError('Push notifications are not supported by this browser.')
      return false
    }

    setIsLoading(true)
    setError(null)

    try {
      // Step A: Request browser permission (only after user action)
      const permResult = await Notification.requestPermission()
      setPermission(permResult as NotificationPermissionState)

      if (permResult !== 'granted') {
        if (permResult === 'denied') {
          setError('Notification permission was denied. You can re-enable it in your browser site settings.')
        }
        setIsLoading(false)
        return false
      }

      // Step B: Get VAPID public key
      const keyRes = await fetch('/api/notifications/vapid-public-key')
      const keyData = await keyRes.json()
      const publicKey = keyData.publicKey

      if (!publicKey) {
        throw new Error('VAPID public key not available from server.')
      }

      // Step C: Ensure SW is ready
      const registration = await navigator.serviceWorker.ready
      let subscription = await registration.pushManager.getSubscription()

      if (!subscription) {
        const applicationServerKey = urlBase64ToUint8Array(publicKey)
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: applicationServerKey as BufferSource,
        })
      }

      // Step D: Send subscription to backend
      const subJson = subscription.toJSON()
      const res = await fetch('/api/notifications/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          endpoint: subJson.endpoint,
          keys: {
            p256dh: subJson.keys?.p256dh,
            auth: subJson.keys?.auth,
          },
          userAgent: navigator.userAgent,
        }),
      })

      const data = await res.json()
      if (!data.success) {
        throw new Error(data.error || 'Failed to save push subscription.')
      }

      setIsSubscribed(true)
      setIsLoading(false)
      return true
    } catch (err: unknown) {
      console.error('[PUSH SUBSCRIBE ERROR]', err)
      setError((err as Error).message || 'Failed to enable notifications.')
      setIsLoading(false)
      return false
    }
  }, [isSupported])

  // ── 3. Unsubscribe Flow ───────────────────────────────────
  const unsubscribe = useCallback(async (): Promise<boolean> => {
    setIsLoading(true)
    setError(null)

    try {
      const registration = await navigator.serviceWorker.ready
      const subscription = await registration.pushManager.getSubscription()

      if (subscription) {
        const endpoint = subscription.endpoint
        await subscription.unsubscribe()

        await fetch('/api/notifications/unsubscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint }),
        })
      }

      setIsSubscribed(false)
      setIsLoading(false)
      return true
    } catch (err: unknown) {
      console.error('[PUSH UNSUBSCRIBE ERROR]', err)
      setError((err as Error).message || 'Failed to disable notifications.')
      setIsLoading(false)
      return false
    }
  }, [])

  // ── 4. Send Live Test Notification ────────────────────────
  const sendTestNotification = useCallback(async () => {
    try {
      const res = await fetch('/api/notifications/test', {
        method: 'POST',
      })
      const data = await res.json()
      if (data.success) {
        return { success: true, message: data.message || 'Test notification sent successfully ✓' }
      }
      return {
        success: false,
        message: data.error || "Couldn't send the notification. Please check your notification permission and try again.",
      }
    } catch {
      return {
        success: false,
        message: "Couldn't send the notification. Please check your network connection and try again.",
      }
    }
  }, [])

  return {
    isSupported,
    permission,
    isSubscribed,
    isLoading,
    error,
    subscribe,
    unsubscribe,
    sendTestNotification,
  }
}
