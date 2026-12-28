// ============================================================
// MITRA ACCESS — Temporal Gesture-to-Language & Two-Hand Engine
// Tracks motion trajectories, two-hand coordination, sentence
// boundaries, and separates Recognized / Uncertain / Unsupported.
// ============================================================

import { classifyHandLandmarks } from './gestureClassifier'
import { matchCustomGesture, type CustomGestureModel } from './customGestureStore'
import { getGestureById } from './vocabulary'
import type { GestureId, Point3D, RecognizedGestureItem } from './types'

export type GestureRecognitionStatus = 'IDLE' | 'RECOGNIZED' | 'UNCERTAIN' | 'UNSUPPORTED'

export interface TwoHandCoordinationState {
  active: boolean
  /** Normalized distance between wrists */
  wristDistance: number
  /** Dynamic or static two-hand sign detected */
  twoHandSign: 'TWO_HAND_STOP' | 'TWO_HAND_THANK_YOU' | 'TWO_HAND_CALM' | null
  /** True when user holds both hands up to send */
  sendGestureProgress: number
  sendTriggered: boolean
}

export interface TemporalGestureObservation {
  status: GestureRecognitionStatus
  gestureId: GestureId | null
  name: string | null
  meaning: string | null
  confidence: number
  movementDirection: 'Steady' | 'Left-Right Wave' | 'Rising' | 'Lowering'
  stabilityProgress: number
  twoHand: TwoHandCoordinationState
  acceptedItem: RecognizedGestureItem | null
  sentenceBoundaryReached: boolean
}

interface WristSample {
  x: number
  y: number
  t: number
}

const DYNAMIC_GESTURE_DEFS: Record<string, { name: string; meaning: string }> = {
  WAVE_GREETING: { name: 'Wave Greeting', meaning: 'Hello, I want to start talking' },
  TWO_HAND_STOP: { name: 'Two-Hand Wait', meaning: 'Please pause and wait a moment' },
  TWO_HAND_THANK_YOU: { name: 'Two-Hand Gratitude', meaning: 'Thank you, I appreciate your help' },
  TWO_HAND_CALM: { name: 'Two-Hand Calm', meaning: 'I am taking a calm pause' },
}

export function getDynamicOrVocabDefinition(id: GestureId | null) {
  if (!id) return null
  return DYNAMIC_GESTURE_DEFS[id] || getGestureById(id) || null
}

export class TemporalGestureEngine {
  private wristHistory: WristSample[] = []
  private candidateWindow: Array<{ id: GestureId | null; conf: number }> = []
  private lastAcceptedId: GestureId | null = null
  private lastAcceptedAt = 0
  private lastHandSeenAt = 0
  private unsupportedFrames = 0
  private twoHandHoldFrames = 0
  private twoHandCooldownUntil = 0
  private customModel: CustomGestureModel | null = null

  public setCustomModel(model: CustomGestureModel | null): void {
    this.customModel = model
  }

  public reset(): void {
    this.wristHistory = []
    this.candidateWindow = []
    this.unsupportedFrames = 0
    this.twoHandHoldFrames = 0
  }

  private detectWaveMotion(nowMs: number): boolean {
    const recent = this.wristHistory.filter((s) => nowMs - s.t <= 900)
    if (recent.length < 8) return false
    let minX = 1
    let maxX = 0
    let reversals = 0
    let prevDir = 0
    for (let i = 1; i < recent.length; i++) {
      const dx = recent[i].x - recent[i - 1].x
      if (recent[i].x < minX) minX = recent[i].x
      if (recent[i].x > maxX) maxX = recent[i].x
      if (Math.abs(dx) > 0.008) {
        const dir = dx > 0 ? 1 : -1
        if (prevDir !== 0 && dir !== prevDir) reversals++
        prevDir = dir
      }
    }
    return maxX - minX >= 0.09 && reversals >= 2
  }

  private getMovementDirection(nowMs: number): TemporalGestureObservation['movementDirection'] {
    if (this.detectWaveMotion(nowMs)) return 'Left-Right Wave'
    const recent = this.wristHistory.filter((s) => nowMs - s.t <= 450)
    if (recent.length < 4) return 'Steady'
    const dy = recent[recent.length - 1].y - recent[0].y
    if (dy < -0.05) return 'Rising'
    if (dy > 0.05) return 'Lowering'
    return 'Steady'
  }

  public processFrame(hands: Point3D[][], nowMs: number, hasDraftSentence: boolean): TemporalGestureObservation {
    if (hands.length === 0) {
      const idleDuration = this.lastHandSeenAt > 0 ? nowMs - this.lastHandSeenAt : 0
      const sentenceBoundaryReached = idleDuration >= 2200 && this.lastAcceptedAt > 0 && nowMs - this.lastAcceptedAt >= 2200
      this.wristHistory = []
      this.candidateWindow = []
      this.unsupportedFrames = 0
      this.twoHandHoldFrames = 0
      return {
        status: 'IDLE',
        gestureId: null,
        name: null,
        meaning: null,
        confidence: 0,
        movementDirection: 'Steady',
        stabilityProgress: 0,
        twoHand: {
          active: false,
          wristDistance: 0,
          twoHandSign: null,
          sendGestureProgress: 0,
          sendTriggered: false,
        },
        acceptedItem: null,
        sentenceBoundaryReached,
      }
    }

    this.lastHandSeenAt = nowMs

    // Two-hand coordination
    if (hands.length >= 2 && hands[0].length >= 21 && hands[1].length >= 21) {
      const wristDist = Math.hypot(hands[0][0].x - hands[1][0].x, hands[0][0].y - hands[1][0].y)
      const p0 = classifyHandLandmarks(hands[0], 'Left')
      const p1 = classifyHandLandmarks(hands[1], 'Right')

      let twoHandSign: TwoHandCoordinationState['twoHandSign'] = null
      if (wristDist < 0.2 && (p0.gestureId === 'OPEN_PALM' || p1.gestureId === 'OPEN_PALM')) {
        twoHandSign = 'TWO_HAND_THANK_YOU'
      } else if (p0.gestureId === 'SPREAD_HAND' && p1.gestureId === 'SPREAD_HAND') {
        twoHandSign = 'TWO_HAND_STOP'
      } else if (p0.gestureId === 'OPEN_PALM' && p1.gestureId === 'OPEN_PALM') {
        twoHandSign = 'TWO_HAND_CALM'
      }

      // Two-hand hold triggers send ONLY when a draft sentence exists
      let sendTriggered = false
      let sendProgress = 0
      if (hasDraftSentence && nowMs >= this.twoHandCooldownUntil) {
        this.twoHandHoldFrames += 1
        sendProgress = Math.min(1, this.twoHandHoldFrames / 9)
        if (this.twoHandHoldFrames >= 9) {
          this.twoHandHoldFrames = 0
          this.twoHandCooldownUntil = nowMs + 1600
          sendTriggered = true
        }
      } else {
        this.twoHandHoldFrames = 0
      }

      const def = getDynamicOrVocabDefinition(twoHandSign)
      return {
        status: twoHandSign ? 'RECOGNIZED' : 'IDLE',
        gestureId: twoHandSign,
        name: def?.name || (hasDraftSentence ? 'Both Hands · Send' : 'Two-Hand Tracking'),
        meaning: def?.meaning || (hasDraftSentence ? 'Hold both hands to send' : 'Two hands detected'),
        confidence: twoHandSign ? 0.86 : 0.75,
        movementDirection: 'Steady',
        stabilityProgress: sendProgress,
        twoHand: {
          active: true,
          wristDistance: Number(wristDist.toFixed(2)),
          twoHandSign,
          sendGestureProgress: sendProgress,
          sendTriggered,
        },
        acceptedItem: null,
        sentenceBoundaryReached: false,
      }
    }

    // Single-hand temporal tracking
    this.twoHandHoldFrames = 0
    const hand = hands[0]
    this.wristHistory.push({ x: hand[0].x, y: hand[0].y, t: nowMs })
    this.wristHistory = this.wristHistory.filter((s) => nowMs - s.t <= 1100)

    const movementDirection = this.getMovementDirection(nowMs)
    const staticPred = classifyHandLandmarks(hand, 'Unknown')
    const customMatch = !staticPred.gestureId ? matchCustomGesture(hand, this.customModel) : null

    let frameGestureId: GestureId | null = null
    let frameConf = 0
    if (movementDirection === 'Left-Right Wave' && (staticPred.gestureId === 'OPEN_PALM' || staticPred.gestureId === 'SPREAD_HAND')) {
      frameGestureId = 'WAVE_GREETING'
      frameConf = 0.87
    } else if (staticPred.gestureId && staticPred.confidence >= 0.65) {
      frameGestureId = staticPred.gestureId
      frameConf = staticPred.confidence
    } else if (customMatch) {
      frameGestureId = customMatch.definition.id
      frameConf = customMatch.confidence
    }

    this.candidateWindow.push({ id: frameGestureId, conf: frameConf })
    if (this.candidateWindow.length > 9) this.candidateWindow.shift()

    const counts = new Map<GestureId, { count: number; confSum: number }>()
    for (const c of this.candidateWindow) {
      if (!c.id) continue
      const prev = counts.get(c.id) || { count: 0, confSum: 0 }
      counts.set(c.id, { count: prev.count + 1, confSum: prev.confSum + c.conf })
    }

    let bestId: GestureId | null = null
    let bestCount = 0
    let avgConf = 0
    for (const [id, stat] of counts.entries()) {
      if (stat.count > bestCount) {
        bestCount = stat.count
        bestId = id
        avgConf = stat.confSum / stat.count
      }
    }

    const stabilityProgress = Math.min(1, bestCount / 7)
    let status: GestureRecognitionStatus = 'IDLE'
    let acceptedItem: RecognizedGestureItem | null = null

    if (bestId && bestCount >= 7 && avgConf >= 0.78) {
      status = 'RECOGNIZED'
      this.unsupportedFrames = 0
      const cooldown = bestId === this.lastAcceptedId ? 1400 : 500
      if (nowMs - this.lastAcceptedAt >= cooldown) {
        const def = getDynamicOrVocabDefinition(bestId)
        if (def) {
          this.lastAcceptedId = bestId
          this.lastAcceptedAt = nowMs
          this.candidateWindow = []
          acceptedItem = {
            instanceId: `${bestId}-${nowMs}`,
            gestureId: bestId,
            name: def.name,
            meaning: def.meaning,
            confidence: Number(avgConf.toFixed(2)),
            timestamp: nowMs,
          }
        }
      }
    } else if (bestId && bestCount >= 3) {
      status = 'UNCERTAIN'
      this.unsupportedFrames = 0
    } else {
      this.unsupportedFrames += 1
      status = this.unsupportedFrames >= 6 ? 'UNSUPPORTED' : 'IDLE'
    }

    const def = getDynamicOrVocabDefinition(bestId)
    return {
      status,
      gestureId: bestId,
      name: def?.name || (status === 'UNSUPPORTED' ? 'Unsupported Gesture' : null),
      meaning:
        def?.meaning ||
        (status === 'UNSUPPORTED' ? 'Hand pose not in trained vocabulary' : null),
      confidence: Number(avgConf.toFixed(2)),
      movementDirection,
      stabilityProgress,
      twoHand: {
        active: false,
        wristDistance: 0,
        twoHandSign: null,
        sendGestureProgress: 0,
        sendTriggered: false,
      },
      acceptedItem,
      sentenceBoundaryReached: false,
    }
  }
}
