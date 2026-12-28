'use client'

// ============================================================
// MITRA AI 2.0 — usePushNotifications Hook
// ============================================================

import { useState, useEffect, useCallback } from 'react'

export function usePushNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>('default')
  const [isSubscribed, setIsSubscribed] = useState(false)
  const [loading, setLoading] = useState(true)
  const [testing, setTesting] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const checkStatus = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window) || !('serviceWorker' in navigator)) {
      setLoading(false)
      return
    }

    setPermission(Notification.permission)

    try {
      const reg = await navigator.serviceWorker.ready
      const sub = await reg.pushManager.getSubscription()
      setIsSubscribed(Boolean(sub))
    } catch {
      // Ignored
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    checkStatus()
  }, [checkStatus])

  const sendTestNotification = async () => {
    setTesting(true)
    setMessage(null)
    try {
      const res = await fetch('/api/notifications/test', { method: 'POST' })
      const json = await res.json()
      if (json.success) {
        setMessage('Test notification dispatched! ✨')
      } else {
        setMessage(json.error || 'Failed to dispatch test notification.')
      }
    } catch {
      setMessage('Network error while testing notification.')
    } finally {
      setTesting(false)
    }
  }

  return {
    permission,
    isSubscribed,
    loading,
    testing,
    message,
    sendTestNotification,
    refreshStatus: checkStatus,
  }
}
