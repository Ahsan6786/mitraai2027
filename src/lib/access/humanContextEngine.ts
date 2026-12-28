// ============================================================
// MITRA ACCESS — Unified HumanContextEngine
// Combines Hand Intelligence, Two-Hand Coordination, Face Mesh,
// Expressions, Gaze, Head Movement, Posture, & Chat History
// into a compact structured observation for MitraAI's Soul.
// ============================================================

import type { RecognizedGestureItem, VisionDiagnostics } from './types'

export interface HumanContextSnapshot {
  timestamp: number
  inputChannel: 'gesture' | 'voice' | 'text' | 'multimodal'
  gestureSentence: string | null
  recognizedGestures: Array<{ name: string; meaning: string; confidence: number }>
  twoHandState: string | null
  faceDetected: boolean
  expression: string
  expressionConfidence: number
  headMovement: string
  gazeDirection: string
  lookingAtCamera: boolean
  posture: string
  recentUserIntentSummary: string | null
}

export function buildHumanContextSnapshot(params: {
  diagnostics: VisionDiagnostics
  gestureSequence: RecognizedGestureItem[]
  reconstructedSentence: string
  recentMessages: string[]
  usedVoice?: boolean
}): HumanContextSnapshot {
  const { diagnostics, gestureSequence, reconstructedSentence, recentMessages, usedVoice } = params

  const hasGestures = gestureSequence.length > 0
  const inputChannel: HumanContextSnapshot['inputChannel'] =
    hasGestures && usedVoice
      ? 'multimodal'
      : hasGestures
        ? 'gesture'
        : usedVoice
          ? 'voice'
          : diagnostics.faceDetected
            ? 'multimodal'
            : 'text'

  return {
    timestamp: Date.now(),
    inputChannel,
    gestureSentence: reconstructedSentence.trim() || null,
    recognizedGestures: gestureSequence.map((g) => ({
      name: g.name,
      meaning: g.meaning,
      confidence: g.confidence,
    })),
    twoHandState: diagnostics.twoHandSign,
    faceDetected: diagnostics.faceDetected,
    expression: diagnostics.expression,
    expressionConfidence: diagnostics.expressionConfidence,
    headMovement: diagnostics.headMovement,
    gazeDirection: diagnostics.gazeDirection,
    lookingAtCamera: diagnostics.lookingAtCamera,
    posture: diagnostics.posture,
    recentUserIntentSummary:
      recentMessages.length > 0 ? recentMessages.slice(-2).join(' | ').slice(0, 180) : null,
  }
}
