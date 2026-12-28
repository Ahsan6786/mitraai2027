// ============================================================
// MITRA AI 2.0 — Production Hourly Notification Scheduler
// Safe Background Worker with Concurrency Locks & Error Resilience
// ============================================================

import { sendHourlyNotificationsToEligibleUsers } from './webpush'

// Singleton timer reference in Node.js global state to avoid duplicate intervals across hot-reloads
declare global {
  // eslint-disable-next-line no-var
  var __mitraHourlySchedulerStarted: boolean | undefined
  // eslint-disable-next-line no-var
  var __mitraHourlySchedulerTimer: NodeJS.Timeout | undefined
}

let isRunning = false

export async function runHourlyCheck(): Promise<{
  executed: boolean
  stats?: {
    eligibleUsers: number
    sentCount: number
    skippedCount: number
    errorCount: number
  }
  reason?: string
}> {
  if (isRunning) {
    return { executed: false, reason: 'Already running (concurrency lock active)' }
  }

  isRunning = true
  try {
    const stats = await sendHourlyNotificationsToEligibleUsers()
    console.log(
      `[HOURLY SCHEDULER] Dispatched: ${stats.sentCount} sent, ${stats.skippedCount} skipped, ${stats.errorCount} errors (${stats.eligibleUsers} eligible).`
    )
    return { executed: true, stats }
  } catch (error) {
    console.error('[HOURLY SCHEDULER ERROR]', error)
    return { executed: false, reason: (error as Error).message }
  } finally {
    isRunning = false
  }
}

/**
 * Initializes the background hourly timer in the Node server process.
 * Runs once every 30 minutes to check if users are due for their hourly notification.
 */
export function startHourlyScheduler(): void {
  if (typeof window !== 'undefined') return // Never run on browser client

  if (global.__mitraHourlySchedulerStarted) {
    return
  }

  global.__mitraHourlySchedulerStarted = true

  // Check every 30 minutes (the webpush module will enforce the 50-60 min anti-spam window per user)
  const CHECK_INTERVAL_MS = 30 * 60 * 1000

  // Initial delayed check 2 minutes after server start (gives DB and server time to warm up)
  setTimeout(() => {
    runHourlyCheck().catch(() => {})
  }, 2 * 60 * 1000)

  // Recurring background interval
  global.__mitraHourlySchedulerTimer = setInterval(() => {
    runHourlyCheck().catch(() => {})
  }, CHECK_INTERVAL_MS)

  // Ensure timer does not block Node process termination
  if (global.__mitraHourlySchedulerTimer.unref) {
    global.__mitraHourlySchedulerTimer.unref()
  }

  console.log('[HOURLY SCHEDULER] Initialized background hourly notification worker.')
}

// Auto-start scheduler only in long-lived active server runtime (not during next build static phase or test)
if (
  typeof window === 'undefined' &&
  process.env.NODE_ENV !== 'test' &&
  process.env.NEXT_PHASE !== 'phase-production-build' &&
  process.env.NEXT_PHASE !== 'phase-export'
) {
  startHourlyScheduler()
}
