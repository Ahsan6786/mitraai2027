// ============================================================
// MITRA AI 2.0 — In-Memory Sliding-Window Rate Limiter
// ============================================================

interface RateLimitRecord {
  timestamps: number[]
}

const userRequestMap = new Map<string, RateLimitRecord>()

// Clean up old entries every 5 minutes
setInterval(() => {
  const now = Date.now()
  const windowMs = 60 * 1000 // 1 minute
  for (const [userId, record] of userRequestMap.entries()) {
    record.timestamps = record.timestamps.filter((t) => now - t < windowMs)
    if (record.timestamps.length === 0) {
      userRequestMap.delete(userId)
    }
  }
}, 5 * 60 * 1000)

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetInSeconds: number
  error?: string
}

/**
 * Checks if a user has exceeded the allowed message rate.
 * Default: 20 messages per minute.
 */
export function checkRateLimit(
  userId: string,
  maxRequests = 20,
  windowMs = 60 * 1000
): RateLimitResult {
  const now = Date.now()
  const record = userRequestMap.get(userId) || { timestamps: [] }

  // Filter timestamps within the current window
  const validTimestamps = record.timestamps.filter((t) => now - t < windowMs)

  if (validTimestamps.length >= maxRequests) {
    const oldestTimestamp = validTimestamps[0]
    const resetInSeconds = Math.ceil((oldestTimestamp + windowMs - now) / 1000)
    return {
      allowed: false,
      remaining: 0,
      resetInSeconds: Math.max(resetInSeconds, 1),
      error: `You are sending messages too quickly. Please wait ${Math.max(resetInSeconds, 1)} seconds.`,
    }
  }

  validTimestamps.push(now)
  userRequestMap.set(userId, { timestamps: validTimestamps })

  return {
    allowed: true,
    remaining: maxRequests - validTimestamps.length,
    resetInSeconds: Math.ceil(windowMs / 1000),
  }
}
