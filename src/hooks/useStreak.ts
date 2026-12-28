'use client'

// ============================================================
// MITRA AI 2.0 — useStreak Hook
// ============================================================

import { useState, useEffect } from 'react'

export function useStreak(initialSeconds = 10498) {
  const [seconds, setSeconds] = useState(initialSeconds)

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const hrs = Math.floor(seconds / 3600)
  const mins = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60

  return {
    seconds,
    formatted: `${hrs}hr ${mins}m ${secs}s`,
    hrs,
    mins,
    secs,
  }
}
