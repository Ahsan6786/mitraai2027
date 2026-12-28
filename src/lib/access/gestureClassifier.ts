import type { Point3D, RawGesturePrediction } from './types'

function dist2D(a: Point3D, b: Point3D): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function isFingerExtended(lm: Point3D[], mcp: number, pip: number, tip: number, palmSize: number): boolean {
  const wrist = lm[0]
  return dist2D(wrist, lm[tip]) > dist2D(wrist, lm[pip]) + palmSize * 0.14 &&
    dist2D(wrist, lm[tip]) > dist2D(wrist, lm[mcp]) + palmSize * 0.28
}

function isFingerCurled(lm: Point3D[], mcp: number, pip: number, tip: number, palmSize: number): boolean {
  const wrist = lm[0]
  return dist2D(wrist, lm[tip]) < dist2D(wrist, lm[pip]) + palmSize * 0.08 ||
    dist2D(lm[mcp], lm[tip]) < palmSize * 0.52
}

export function classifyHandLandmarks(
  landmarks: Point3D[],
  handedness: 'Left' | 'Right' | 'Unknown' = 'Unknown'
): RawGesturePrediction {
  if (!landmarks || landmarks.length < 21) {
    return { gestureId: null, confidence: 0, handedness }
  }

  const palmSize = Math.max(0.04, dist2D(landmarks[0], landmarks[9]))
  const indexExt = isFingerExtended(landmarks, 5, 6, 8, palmSize)
  const middleExt = isFingerExtended(landmarks, 9, 10, 12, palmSize)
  const ringExt = isFingerExtended(landmarks, 13, 14, 16, palmSize)
  const pinkyExt = isFingerExtended(landmarks, 17, 18, 20, palmSize)

  const indexCurled = isFingerCurled(landmarks, 5, 6, 8, palmSize)
  const middleCurled = isFingerCurled(landmarks, 9, 10, 12, palmSize)
  const ringCurled = isFingerCurled(landmarks, 13, 14, 16, palmSize)
  const pinkyCurled = isFingerCurled(landmarks, 17, 18, 20, palmSize)

  const thumbToIndexMcp = dist2D(landmarks[4], landmarks[5]) / palmSize
  const thumbExtended = thumbToIndexMcp > 0.65 && dist2D(landmarks[4], landmarks[9]) / palmSize > 0.72
  const thumbIndexDist = dist2D(landmarks[4], landmarks[8]) / palmSize

  // 1. OK Sign / Fingers Pinch
  if (thumbIndexDist < 0.36) {
    if (middleExt && ringExt && pinkyExt) {
      return { gestureId: 'OK_SIGN', confidence: 0.9, handedness }
    }
    if (middleCurled && ringCurled && pinkyCurled) {
      return { gestureId: 'FINGERS_PINCH', confidence: 0.88, handedness }
    }
  }

  // 2. Thumbs Up / Thumbs Down
  if (thumbExtended && indexCurled && middleCurled && ringCurled && pinkyCurled) {
    const dy = landmarks[4].y - landmarks[2].y
    if (dy < -palmSize * 0.35) {
      return { gestureId: 'THUMBS_UP', confidence: 0.91, handedness }
    }
    if (dy > palmSize * 0.35) {
      return { gestureId: 'THUMBS_DOWN', confidence: 0.91, handedness }
    }
  }

  // 3. Raised Fist
  if (!thumbExtended && indexCurled && middleCurled && ringCurled && pinkyCurled) {
    return { gestureId: 'RAISED_FIST', confidence: 0.87, handedness }
  }

  // 4. Open Palm vs Spread Hand
  if (indexExt && middleExt && ringExt && pinkyExt) {
    const spreadRatio =
      (dist2D(landmarks[8], landmarks[12]) +
        dist2D(landmarks[12], landmarks[16]) +
        dist2D(landmarks[16], landmarks[20])) /
      (3 * palmSize)
    if (spreadRatio >= 0.36) {
      return { gestureId: 'SPREAD_HAND', confidence: 0.89, handedness }
    }
    return { gestureId: 'OPEN_PALM', confidence: 0.89, handedness }
  }

  // 5. Horns / Rock Sign
  if (indexExt && middleCurled && ringCurled && pinkyExt) {
    return { gestureId: 'HORNS_SIGN', confidence: 0.88, handedness }
  }

  // 6. Two Fingers (V sign)
  if (indexExt && middleExt && ringCurled && pinkyCurled) {
    return { gestureId: 'TWO_FINGERS', confidence: 0.89, handedness }
  }

  // 7. Index Up vs Index Point (horizontal)
  if (indexExt && middleCurled && ringCurled && pinkyCurled) {
    const dx = Math.abs(landmarks[8].x - landmarks[5].x)
    const dy = landmarks[5].y - landmarks[8].y
    if (dx > Math.abs(dy) * 1.15) {
      return { gestureId: 'INDEX_POINT', confidence: 0.87, handedness }
    }
    if (dy > palmSize * 0.45) {
      return { gestureId: 'INDEX_UP', confidence: 0.9, handedness }
    }
  }

  return { gestureId: null, confidence: 0, handedness }
}
