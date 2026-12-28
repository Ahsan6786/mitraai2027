// ============================================================
// MITRA AI — Shared VisualContextManager
// Bridges live camera streams, MediaPipe gesture/face outputs,
// semantic visual intent detection, and Gemini multimodal chat.
// ============================================================

import { evaluateVisualContextIntent, type SemanticDecision } from './contextDetector'
import type { StructuredEmotionalSignal } from './types'

export interface CachedVisualFrame {
  base64: string
  mimeType: string
  timestamp: number
}

export interface VisualContextInput {
  message: string
  recentHistory?: string[]
  videoElement: HTMLVideoElement | null
  cameraStatus: 'inactive' | 'requesting' | 'active' | 'denied' | 'unavailable' | 'error'
  isPaused: boolean
  gestureContext?: {
    name: string | null
    meaning: string | null
    handsCount: number
    stage: string
  } | null
  cachedFrame?: CachedVisualFrame | null
  maxFrameAgeMs?: number
}

export interface VisualContextOutput {
  intent: SemanticDecision
  visualSnapshot: { base64: string; mimeType: string } | null
  emotionalContext: StructuredEmotionalSignal | null
  capturedFrame: CachedVisualFrame | null
}

let sharedCaptureCanvas: HTMLCanvasElement | null = null

/**
 * Captures a single resolution-optimized JPEG frame (max 640px wide)
 * on demand from a live HTMLVideoElement without blocking the CV loop.
 */
export function captureOnDemandVideoFrame(
  video: HTMLVideoElement | null,
  maxWidth = 640,
  quality = 0.82
): CachedVisualFrame | null {
  if (!video || typeof document === 'undefined') return null
  if (video.readyState < 2 || video.videoWidth <= 0 || video.videoHeight <= 0) {
    return null
  }

  const scale = video.videoWidth > maxWidth ? maxWidth / video.videoWidth : 1
  const targetW = Math.max(1, Math.round(video.videoWidth * scale))
  const targetH = Math.max(1, Math.round(video.videoHeight * scale))

  if (!sharedCaptureCanvas) {
    sharedCaptureCanvas = document.createElement('canvas')
  }
  if (sharedCaptureCanvas.width !== targetW || sharedCaptureCanvas.height !== targetH) {
    sharedCaptureCanvas.width = targetW
    sharedCaptureCanvas.height = targetH
  }

  const ctx = sharedCaptureCanvas.getContext('2d', { willReadFrequently: false })
  if (!ctx) return null

  ctx.drawImage(video, 0, 0, targetW, targetH)
  const dataUrl = sharedCaptureCanvas.toDataURL('image/jpeg', quality)
  const commaIdx = dataUrl.indexOf(',')
  if (commaIdx === -1) return null

  const base64 = dataUrl.slice(commaIdx + 1)
  if (!base64) return null

  return {
    base64,
    mimeType: 'image/jpeg',
    timestamp: Date.now(),
  }
}

/**
 * Resolves visual intent and attaches an on-demand camera frame + gesture/session
 * state when visual context is required.
 */
export function prepareVisualContextForMessage(input: VisualContextInput): VisualContextOutput {
  const {
    message,
    recentHistory = [],
    videoElement,
    cameraStatus,
    isPaused,
    gestureContext = null,
    cachedFrame = null,
    maxFrameAgeMs = 2500,
  } = input

  const intent = evaluateVisualContextIntent(message, recentHistory)
  const now = Date.now()
  const cameraLive = cameraStatus === 'active' && !isPaused

  if (intent.decision === 'VISUAL_REQUIRED') {
    if (!cameraLive) {
      return {
        intent,
        visualSnapshot: null,
        capturedFrame: cachedFrame,
        emotionalContext: {
          expression: 'uncertain',
          confidence: 0.5,
          durationSeconds: 1,
          timestamp: now,
          cameraAttempted: true,
          cameraAvailable: false,
          cameraPaused: isPaused && cameraStatus === 'active',
          faceDetected: false,
          gestureContext,
          visualDecision: intent.decision,
        },
      }
    }

    // Reuse ultra-fresh frame if within maxFrameAgeMs, otherwise capture fresh frame now
    const freshFrame =
      cachedFrame && now - cachedFrame.timestamp <= maxFrameAgeMs
        ? cachedFrame
        : captureOnDemandVideoFrame(videoElement)

    if (!freshFrame) {
      return {
        intent,
        visualSnapshot: null,
        capturedFrame: cachedFrame,
        emotionalContext: {
          expression: 'uncertain',
          confidence: 0.5,
          durationSeconds: 1,
          timestamp: now,
          cameraAttempted: true,
          cameraAvailable: false,
          faceDetected: false,
          gestureContext,
          visualDecision: intent.decision,
        },
      }
    }

    return {
      intent,
      visualSnapshot: { base64: freshFrame.base64, mimeType: freshFrame.mimeType },
      capturedFrame: freshFrame,
      emotionalContext: {
        expression: 'calm_neutral',
        confidence: 0.85,
        durationSeconds: 1,
        timestamp: now,
        cameraAttempted: true,
        cameraAvailable: true,
        faceDetected: true,
        gestureContext,
        visualDecision: intent.decision,
      },
    }
  }

  // TEXT_ONLY or VISUAL_OPTIONAL — never force camera frame
  return {
    intent,
    visualSnapshot: null,
    capturedFrame: cachedFrame,
    emotionalContext:
      gestureContext?.name || intent.decision === 'VISUAL_OPTIONAL'
        ? {
            expression: 'calm_neutral',
            confidence: 0.75,
            durationSeconds: 1,
            timestamp: now,
            cameraAttempted: false,
            cameraAvailable: cameraLive,
            gestureContext,
            visualDecision: intent.decision,
          }
        : null,
  }
}
