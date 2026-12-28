// ============================================================
// MITRA AI 2.0 — Temporal Emotion Smoother & Signal Aggregator
// ============================================================

import type { EmotionalExpression, StructuredEmotionalSignal } from './types'
import type { ClassificationResult } from './classifier'

interface SamplePoint {
  expression: EmotionalExpression
  confidence: number
  timestamp: number
}

export class EmotionSmoother {
  private windowDurationMs: number
  private samples: SamplePoint[] = []
  private lastEmittedSignal: StructuredEmotionalSignal | null = null
  private persistentExpressionStart: number | null = null
  private currentPersistentExpression: EmotionalExpression = 'calm_neutral'

  constructor(windowDurationSeconds = 7) {
    this.windowDurationMs = windowDurationSeconds * 1000
  }

  /**
   * Adds a new frame classification to the rolling window.
   */
  public addSample(result: ClassificationResult, timestamp = Date.now()): void {
    this.samples.push({
      expression: result.expression,
      confidence: result.confidence,
      timestamp,
    })

    // Prune samples outside the rolling window
    const cutoff = timestamp - this.windowDurationMs
    this.samples = this.samples.filter((s) => s.timestamp >= cutoff)

    // Update persistence tracker
    if (this.currentPersistentExpression !== result.expression) {
      this.currentPersistentExpression = result.expression
      this.persistentExpressionStart = timestamp
    }
  }

  /**
   * Calculates a temporally smoothed structured emotional signal.
   * Only produces non-neutral signals if persistence threshold (>3 seconds) is met.
   */
  public getSmoothedSignal(now = Date.now()): StructuredEmotionalSignal | null {
    if (this.samples.length < 5) {
      return null
    }

    // 1. Calculate frequency distribution across rolling window
    const counts = new Map<EmotionalExpression, number>()
    let totalConfidence = 0

    for (const sample of this.samples) {
      counts.set(sample.expression, (counts.get(sample.expression) || 0) + 1)
      totalConfidence += sample.confidence
    }

    // Find dominant expression
    let dominantExpression: EmotionalExpression = 'calm_neutral'
    let maxCount = 0

    for (const [expr, count] of counts.entries()) {
      if (count > maxCount) {
        maxCount = count
      }
    }

    const dominantEntries = Array.from(counts.entries()).filter(([_, c]) => c === maxCount)
    if (dominantEntries.length > 0) {
      dominantExpression = dominantEntries[0][0]
    }

    const ratio = maxCount / this.samples.length
    const avgConfidence = totalConfidence / this.samples.length

    // 2. Enforce Temporal Persistence Rule
    // Non-neutral expressions must be dominant for at least 50% of the window
    if (dominantExpression !== 'calm_neutral' && ratio < 0.5) {
      dominantExpression = 'calm_neutral'
    }

    // Calculate persistent duration
    const durationSeconds = this.persistentExpressionStart
      ? Math.max(1, Math.round((now - this.persistentExpressionStart) / 1000))
      : Math.round((this.samples[this.samples.length - 1].timestamp - this.samples[0].timestamp) / 1000)

    // Calculate affect trend
    let affectTrend: 'stable' | 'decreasing' | 'improving' = 'stable'
    if (this.samples.length >= 10) {
      const firstHalf = this.samples.slice(0, Math.floor(this.samples.length / 2))
      const secondHalf = this.samples.slice(Math.floor(this.samples.length / 2))

      const positiveCountFirst = firstHalf.filter((s) => s.expression === 'positive_affect').length
      const positiveCountSecond = secondHalf.filter((s) => s.expression === 'positive_affect').length

      const lowCountFirst = firstHalf.filter((s) => s.expression === 'possible_low_affect').length
      const lowCountSecond = secondHalf.filter((s) => s.expression === 'possible_low_affect').length

      if (positiveCountSecond > positiveCountFirst && lowCountSecond < lowCountFirst) {
        affectTrend = 'improving'
      } else if (lowCountSecond > lowCountFirst && positiveCountSecond < positiveCountFirst) {
        affectTrend = 'decreasing'
      }
    }

    const signal: StructuredEmotionalSignal = {
      expression: dominantExpression,
      confidence: Number((avgConfidence * (0.6 + ratio * 0.4)).toFixed(2)),
      durationSeconds,
      affectTrend,
      timestamp: now,
    }

    this.lastEmittedSignal = signal
    return signal
  }

  public reset(): void {
    this.samples = []
    this.lastEmittedSignal = null
    this.persistentExpressionStart = null
    this.currentPersistentExpression = 'calm_neutral'
  }
}
