// ============================================================
// MITRA AI 2.0 — Context-Aware Camera & Emotional Signal Types
// ============================================================

export type EmotionalContextMode = 'NORMAL' | 'EMOTIONAL' | 'SENSITIVE' | 'CRISIS'

export type VisualIntentDecision = 'TEXT_ONLY' | 'VISUAL_REQUIRED' | 'VISUAL_OPTIONAL'

export type CameraSettingMode = 'OFF' | 'ASK' | 'ON'

export type EmotionalExpression =
  | 'calm_neutral'
  | 'possible_low_affect'
  | 'subtle_tension'
  | 'positive_affect'
  | 'fatigued'
  | 'uncertain'
  | 'no_face_detected'

export interface StructuredEmotionalSignal {
  expression: EmotionalExpression
  confidence: number
  durationSeconds: number
  affectTrend?: 'stable' | 'decreasing' | 'improving'
  timestamp: number
  cameraAttempted?: boolean
  cameraAvailable?: boolean
  faceDetected?: boolean
  indicators?: {
    smile?: number
    frown?: number
    browFurrow?: number
    browRaise?: number
    fatigue?: number
  }
  /** Raw camera snapshot encoded as base64 (no data-URL prefix) for Gemini multimodal */
  snapshotBase64?: string
  /** MIME type of the snapshot, defaults to 'image/jpeg' */
  snapshotMimeType?: string
  /** True when camera exists but is paused by user */
  cameraPaused?: boolean
  /** Live hand gesture recognition output from Mitra Access */
  gestureContext?: {
    name: string | null
    meaning: string | null
    handsCount: number
    stage: string
  } | null
  /** Three-outcome visual intent classification */
  visualDecision?: VisualIntentDecision
  /** Structured multimodal human context from Mitra Access (no raw landmarks) */
  humanContext?: {
    inputChannel: string
    gestureSentence: string | null
    twoHandState: string | null
    expression: string
    expressionConfidence: number
    headMovement: string
    gazeDirection: string
    lookingAtCamera: boolean
    posture: string
  } | null
}

export interface ContextDetectionResult {
  mode: EmotionalContextMode
  cameraRelevant: boolean
  confidence: number
  reason?: string
  isVisualInquiry?: boolean
  decision?: VisualIntentDecision
}

export interface CameraDebugSnapshotInfo {
  cameraStarted: boolean
  videoReady: boolean
  videoWidth: number
  videoHeight: number
  frameCaptured: boolean
  snapshotAttached: boolean
  dimensions: string
  mimeType: string
  snapshotSizeKb: number
  readyState: number
  currentTime: string
  timestamp: string
  presentedFrames?: number
  warmupDurationMs?: number
  avgLuminance?: number
  pixelVariance?: number
  sharpnessScore?: number
  exposureStabilized?: boolean
}

export interface CameraState {
  isActive: boolean
  hasPermission: boolean | null // null = unknown/prompt
  isAnalyzing: boolean
  currentSignal: StructuredEmotionalSignal | null
  settingMode: CameraSettingMode
  statusText: string
}

