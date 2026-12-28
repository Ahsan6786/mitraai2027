// ============================================================
// MITRA ACCESS — Real-Time Face Mesh, Gaze, Head & Posture Tracker
// Uses MediaPipe FaceLandmarker (VIDEO mode, local /mediapipe/wasm)
// ============================================================

import type { FaceLandmarker as FaceLandmarkerType } from '@mediapipe/tasks-vision'
import type { Point3D } from './types'

export type BroadExpressionCategory =
  | 'Smiling'
  | 'Neutral'
  | 'Frowning'
  | 'Surprised'
  | 'Visibly Tense'

export type HeadMovementPattern = 'Steady' | 'Nodding' | 'Shaking' | 'Tilting'

export type GazeDirection = 'Center' | 'Left' | 'Right' | 'Up' | 'Down'

export type PostureCue = 'Upright & Centered' | 'Leaning Close' | 'Head Tilted' | 'Off-Center'

export interface FaceTrackingSnapshot {
  faceDetected: boolean
  expression: BroadExpressionCategory
  expressionConfidence: number
  smileIntensity: number
  browMovement: number
  eyeOpenness: number
  mouthMovement: number
  headOrientation: {
    yawDeg: number
    pitchDeg: number
    rollDeg: number
    lookingAtCamera: boolean
  }
  headMovement: HeadMovementPattern
  gazeDirection: GazeDirection
  posture: PostureCue
  timestamp: number
}

const FACE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'

let sharedVideoFaceLandmarker: FaceLandmarkerType | null = null
let faceInitPromise: Promise<FaceLandmarkerType | null> | null = null

export async function getVideoFaceLandmarker(): Promise<FaceLandmarkerType | null> {
  if (typeof window === 'undefined') return null
  if (sharedVideoFaceLandmarker) return sharedVideoFaceLandmarker
  if (faceInitPromise) return faceInitPromise

  faceInitPromise = (async () => {
    try {
      const { FilesetResolver, FaceLandmarker } = await import('@mediapipe/tasks-vision')
      const resolver = await FilesetResolver.forVisionTasks('/mediapipe/wasm')
      try {
        sharedVideoFaceLandmarker = await FaceLandmarker.createFromOptions(resolver, {
          baseOptions: { modelAssetPath: FACE_MODEL_URL, delegate: 'GPU' },
          runningMode: 'VIDEO',
          numFaces: 1,
          outputFaceBlendshapes: true,
          outputFacialTransformationMatrixes: true,
          minFaceDetectionConfidence: 0.5,
          minFacePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        })
      } catch {
        sharedVideoFaceLandmarker = await FaceLandmarker.createFromOptions(resolver, {
          baseOptions: { modelAssetPath: FACE_MODEL_URL, delegate: 'CPU' },
          runningMode: 'VIDEO',
          numFaces: 1,
          outputFaceBlendshapes: true,
          outputFacialTransformationMatrixes: true,
        })
      }
      return sharedVideoFaceLandmarker
    } catch {
      return null
    } finally {
      faceInitPromise = null
    }
  })()

  return faceInitPromise
}

// MediaPipe 468/478 landmark contour index chains (real anatomical points)
const FACE_OVAL_IDX = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288,
  397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
  172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109, 10,
]
const LEFT_EYE_IDX = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246, 33]
const RIGHT_EYE_IDX = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398, 362]
const LEFT_BROW_IDX = [70, 63, 105, 66, 107]
const RIGHT_BROW_IDX = [336, 296, 334, 293, 300]
const LIPS_OUTER_IDX = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185, 61]
const NOSE_BRIDGE_IDX = [168, 6, 197, 195, 5, 4]
const FOREHEAD_KEYPOINTS = [10, 151, 9, 109, 338, 67, 297, 103, 332]

function drawChain(
  ctx: CanvasRenderingContext2D,
  lm: Point3D[],
  indices: number[],
  w: number,
  h: number
): void {
  if (indices.length < 2) return
  ctx.beginPath()
  let started = false
  for (const idx of indices) {
    const pt = lm[idx]
    if (!pt) continue
    if (!started) {
      ctx.moveTo(pt.x * w, pt.y * h)
      started = true
    } else {
      ctx.lineTo(pt.x * w, pt.y * h)
    }
  }
  ctx.stroke()
}

/**
 * Draws a clean, research-grade face mesh overlay using real MediaPipe landmarks.
 */
export function drawFaceMeshOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  landmarks: Point3D[],
  tracking: FaceTrackingSnapshot | null
): void {
  if (!landmarks || landmarks.length < 400) return

  ctx.save()

  // 1. Subtle facial oval & jawline outline
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.34)'
  ctx.lineWidth = 1.1
  drawChain(ctx, landmarks, FACE_OVAL_IDX, w, h)

  // 2. Eyebrows, nose bridge, and lip contour
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)'
  ctx.lineWidth = 1.15
  drawChain(ctx, landmarks, LEFT_BROW_IDX, w, h)
  drawChain(ctx, landmarks, RIGHT_BROW_IDX, w, h)
  drawChain(ctx, landmarks, NOSE_BRIDGE_IDX, w, h)
  drawChain(ctx, landmarks, LIPS_OUTER_IDX, w, h)

  // 3. Eye contours (higher precision accent)
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.72)'
  ctx.lineWidth = 1.25
  drawChain(ctx, landmarks, LEFT_EYE_IDX, w, h)
  drawChain(ctx, landmarks, RIGHT_EYE_IDX, w, h)

  // 4. Landmark dots (subset of key anatomical points + sparse mesh grid, no clutter)
  ctx.fillStyle = 'rgba(224, 242, 254, 0.78)'
  for (let i = 0; i < landmarks.length; i += 4) {
    const pt = landmarks[i]
    ctx.beginPath()
    ctx.arc(pt.x * w, pt.y * h, 1.15, 0, Math.PI * 2)
    ctx.fill()
  }

  // Highlight forehead, eye centers, nose tip, and mouth corners
  const highlightPts = [...FOREHEAD_KEYPOINTS, 4, 33, 133, 362, 263, 61, 291, 152]
  ctx.fillStyle = '#38BDF8'
  for (const idx of highlightPts) {
    const pt = landmarks[idx]
    if (!pt) continue
    ctx.beginPath()
    ctx.arc(pt.x * w, pt.y * h, 2.0, 0, Math.PI * 2)
    ctx.fill()
  }

  // 5. Head orientation indicator from nose tip
  const nose = landmarks[4]
  if (nose && tracking) {
    const nx = nose.x * w
    const ny = nose.y * h
    const dx = Math.max(-22, Math.min(22, (tracking.headOrientation.yawDeg / 35) * 20))
    const dy = Math.max(-22, Math.min(22, (tracking.headOrientation.pitchDeg / 30) * 20))
    ctx.strokeStyle = tracking.headOrientation.lookingAtCamera ? '#34D399' : '#FBBF24'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.moveTo(nx, ny)
    ctx.lineTo(nx + dx, ny + dy)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(nx + dx, ny + dy, 2.4, 0, Math.PI * 2)
    ctx.fillStyle = tracking.headOrientation.lookingAtCamera ? '#34D399' : '#FBBF24'
    ctx.fill()
  }

  ctx.restore()
}

export class TemporalHeadTracker {
  private history: Array<{ yaw: number; pitch: number; t: number }> = []

  public reset(): void {
    this.history = []
  }

  public analyze(
    landmarks: Point3D[],
    blendshapes: Array<{ categoryName: string; score: number }> | undefined,
    matrixData: number[] | Float32Array | undefined,
    nowMs: number
  ): FaceTrackingSnapshot {
    const bs = new Map<string, number>()
    if (blendshapes) {
      for (const b of blendshapes) {
        bs.set(b.categoryName, b.score)
      }
    }

    const smile = ((bs.get('mouthSmileLeft') || 0) + (bs.get('mouthSmileRight') || 0)) / 2
    const frown = ((bs.get('mouthFrownLeft') || 0) + (bs.get('mouthFrownRight') || 0)) / 2
    const browDown = ((bs.get('browDownLeft') || 0) + (bs.get('browDownRight') || 0)) / 2
    const browUp = bs.get('browInnerUp') || 0
    const jawOpen = bs.get('jawOpen') || 0
    const eyeBlink = ((bs.get('eyeBlinkLeft') || 0) + (bs.get('eyeBlinkRight') || 0)) / 2
    const eyeWide = ((bs.get('eyeWideLeft') || 0) + (bs.get('eyeWideRight') || 0)) / 2

    // Broad expression category (uncertain contextual estimate, never clinical diagnosis)
    let expression: BroadExpressionCategory = 'Neutral'
    let expressionConfidence = 0.72
    if (smile >= 0.36) {
      expression = 'Smiling'
      expressionConfidence = Math.min(0.95, 0.65 + smile * 0.4)
    } else if (jawOpen >= 0.35 && (browUp >= 0.28 || eyeWide >= 0.3)) {
      expression = 'Surprised'
      expressionConfidence = 0.78
    } else if (browDown >= 0.35 && frown >= 0.22) {
      expression = 'Visibly Tense'
      expressionConfidence = 0.72
    } else if (frown >= 0.28 || browDown >= 0.32) {
      expression = 'Frowning'
      expressionConfidence = 0.7
    }

    // Head orientation (from 4x4 transformation matrix if present, else landmark geometry)
    let yawDeg = 0
    let pitchDeg = 0
    let rollDeg = 0
    if (matrixData && matrixData.length >= 12) {
      // Row-major 4x4 rotation matrix
      const r00 = matrixData[0]
      const r10 = matrixData[4]
      const r20 = matrixData[8]
      const r21 = matrixData[9]
      const r22 = matrixData[10]
      const sy = Math.hypot(r00, r10)
      pitchDeg = Math.round((Math.atan2(r21, r22) * 180) / Math.PI)
      yawDeg = Math.round((Math.atan2(-r20, sy) * 180) / Math.PI)
      rollDeg = Math.round((Math.atan2(r10, r00) * 180) / Math.PI)
    } else if (landmarks.length > 263) {
      const nose = landmarks[4]
      const leftEye = landmarks[33]
      const rightEye = landmarks[263]
      const eyeMidX = (leftEye.x + rightEye.x) / 2
      const eyeDist = Math.max(0.05, Math.hypot(rightEye.x - leftEye.x, rightEye.y - leftEye.y))
      yawDeg = Math.round(((nose.x - eyeMidX) / eyeDist) * 45)
      rollDeg = Math.round((Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x) * 180) / Math.PI)
    }

    const lookingAtCamera = Math.abs(yawDeg) <= 16 && Math.abs(pitchDeg) <= 16

    // Temporal head movement (nodding / shaking)
    this.history.push({ yaw: yawDeg, pitch: pitchDeg, t: nowMs })
    this.history = this.history.filter((h) => nowMs - h.t <= 1400)

    let headMovement: HeadMovementPattern = Math.abs(rollDeg) >= 14 ? 'Tilting' : 'Steady'
    if (this.history.length >= 6) {
      let yawRange = 0
      let pitchRange = 0
      let minY = 999
      let maxY = -999
      let minP = 999
      let maxP = -999
      for (const h of this.history) {
        if (h.yaw < minY) minY = h.yaw
        if (h.yaw > maxY) maxY = h.yaw
        if (h.pitch < minP) minP = h.pitch
        if (h.pitch > maxP) maxP = h.pitch
      }
      yawRange = maxY - minY
      pitchRange = maxP - minP
      if (pitchRange >= 12 && pitchRange > yawRange * 1.2) {
        headMovement = 'Nodding'
      } else if (yawRange >= 16 && yawRange > pitchRange * 1.2) {
        headMovement = 'Shaking'
      }
    }

    // Approximate gaze direction from eye blendshapes
    const lookLeft = ((bs.get('eyeLookOutLeft') || 0) + (bs.get('eyeLookInRight') || 0)) / 2
    const lookRight = ((bs.get('eyeLookInLeft') || 0) + (bs.get('eyeLookOutRight') || 0)) / 2
    const lookUp = ((bs.get('eyeLookUpLeft') || 0) + (bs.get('eyeLookUpRight') || 0)) / 2
    const lookDown = ((bs.get('eyeLookDownLeft') || 0) + (bs.get('eyeLookDownRight') || 0)) / 2

    let gazeDirection: GazeDirection = 'Center'
    const maxGaze = Math.max(lookLeft, lookRight, lookUp, lookDown)
    if (maxGaze >= 0.34) {
      if (maxGaze === lookLeft) gazeDirection = 'Left'
      else if (maxGaze === lookRight) gazeDirection = 'Right'
      else if (maxGaze === lookUp) gazeDirection = 'Up'
      else gazeDirection = 'Down'
    }

    // Upper-body posture proxy from face scale, center X, and roll
    let posture: PostureCue = 'Upright & Centered'
    if (landmarks.length > 263) {
      const faceWidth = Math.hypot(landmarks[454].x - landmarks[234].x, landmarks[454].y - landmarks[234].y)
      const centerX = (landmarks[454].x + landmarks[234].x) / 2
      if (faceWidth >= 0.36) posture = 'Leaning Close'
      else if (Math.abs(rollDeg) >= 14) posture = 'Head Tilted'
      else if (Math.abs(centerX - 0.5) >= 0.2) posture = 'Off-Center'
    }

    return {
      faceDetected: true,
      expression,
      expressionConfidence: Number(expressionConfidence.toFixed(2)),
      smileIntensity: Number(smile.toFixed(2)),
      browMovement: Number(Math.max(browUp, browDown).toFixed(2)),
      eyeOpenness: Number(Math.max(0, 1 - eyeBlink).toFixed(2)),
      mouthMovement: Number(Math.max(jawOpen, smile, frown).toFixed(2)),
      headOrientation: { yawDeg, pitchDeg, rollDeg, lookingAtCamera },
      headMovement,
      gazeDirection,
      posture,
      timestamp: nowMs,
    }
  }
}
