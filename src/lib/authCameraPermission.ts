'use client'

export const CAMERA_PERMISSION_KEY = 'mitra_camera_permission_status'

/**
 * Requests camera permission once during Login or Signup and immediately stops
 * the hardware stream so the browser remembers the permission for Mitra Access.
 * Mitra Access itself will never trigger a fresh permission prompt.
 */
export async function requestCameraPermissionOnAuth(): Promise<'granted' | 'denied' | 'unavailable'> {
  if (typeof window === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    try {
      window.localStorage.setItem(CAMERA_PERMISSION_KEY, 'unavailable')
    } catch {}
    return 'unavailable'
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
    stream.getTracks().forEach((t) => {
      try {
        t.stop()
      } catch {}
    })
    try {
      window.localStorage.setItem(CAMERA_PERMISSION_KEY, 'granted')
    } catch {}
    return 'granted'
  } catch {
    try {
      window.localStorage.setItem(CAMERA_PERMISSION_KEY, 'denied')
    } catch {}
    return 'denied'
  }
}
