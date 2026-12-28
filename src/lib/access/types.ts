export type PredefinedGestureId =
  | 'THUMBS_UP'
  | 'RAISED_FIST'
  | 'OK_SIGN'
  | 'OPEN_PALM'
  | 'FINGERS_PINCH'
  | 'THUMBS_DOWN'
  | 'SPREAD_HAND'
  | 'HORNS_SIGN'
  | 'INDEX_POINT'
  | 'TWO_FINGERS'
  | 'INDEX_UP'

export type GestureId = PredefinedGestureId | (string & {})

export interface Point3D {
  x: number
  y: number
  z: number
}

export interface GestureDefinition {
  id: GestureId
  name: string
  meaning: string
  defaultClause: string
  howToPerform: string
}

export interface RawGesturePrediction {
  gestureId: GestureId | null
  confidence: number
  handedness: 'Left' | 'Right' | 'Unknown'
}

export type StabilizationStage =
  | 'IDLE'
  | 'DETECTING'
  | 'STABILIZING'
  | 'RECOGNIZED'

export interface RecognizedGestureItem {
  instanceId: string
  gestureId: GestureId
  name: string
  meaning: string
  confidence: number
  timestamp: number
}

export interface VisionDiagnostics {
  cameraStatus: 'inactive' | 'requesting' | 'active' | 'denied' | 'unavailable' | 'error'
  cameraError: string | null
  handStatus: 'none' | 'tracking' | 'multiple_hands' | 'low_confidence'
  handsCount: number
  fps: number
  stage: StabilizationStage
  recognitionStatus: 'IDLE' | 'RECOGNIZED' | 'UNCERTAIN' | 'UNSUPPORTED'
  currentGestureId: GestureId | null
  currentGestureName: string | null
  currentGestureMeaning: string | null
  confidence: number
  movementDirection: string
  stabilityProgress: number
  twoHandsProgress: number
  twoHandsLocked: boolean
  twoHandSign: string | null
  sentenceBoundaryReached: boolean
  faceDetected: boolean
  expression: string
  expressionConfidence: number
  headMovement: string
  gazeDirection: string
  lookingAtCamera: boolean
  posture: string
}
