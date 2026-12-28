// ============================================================
// MITRA AI 2.0 — Facial Expression & Affect Classifier
// ============================================================

import type { EmotionalExpression } from './types'

export interface ClassificationResult {
  expression: EmotionalExpression
  confidence: number
  indicators: {
    smile: number
    frown: number
    browFurrow: number
    browRaise: number
    fatigue: number
  }
}

export interface BlendshapeCategory {
  categoryName: string
  score: number
}

/**
 * Classifies facial blendshapes into an emotional affect signal.
 * Evaluates facial action units (AU1, AU2, AU4, AU12, AU15).
 */
export function classifyBlendshapes(
  blendshapes: BlendshapeCategory[]
): ClassificationResult {
  const shapeMap = new Map<string, number>()
  for (const b of blendshapes) {
    shapeMap.set(b.categoryName, b.score)
  }

  const getScore = (name: string) => shapeMap.get(name) || 0

  // 1. Calculate Action Unit Groups
  const smile = (getScore('mouthSmileLeft') + getScore('mouthSmileRight')) / 2
  const frown =
    (getScore('mouthFrownLeft') +
      getScore('mouthFrownRight') +
      getScore('mouthRollLower') +
      getScore('mouthShrugLower')) /
    3
  const browFurrow =
    (getScore('browDownLeft') + getScore('browDownRight')) / 2
  const browRaise = getScore('browInnerUp')
  const eyeBlink =
    (getScore('eyeBlinkLeft') + getScore('eyeBlinkRight')) / 2
  const eyeSquint =
    (getScore('eyeSquintLeft') + getScore('eyeSquintRight')) / 2

  const fatigue = (eyeBlink * 0.6 + eyeSquint * 0.4)

  // 2. Score candidate expressions
  let expression: EmotionalExpression = 'calm_neutral'
  let confidence = 0.65

  if (smile > 0.35 && smile > frown) {
    expression = 'positive_affect'
    confidence = Math.min(0.5 + smile * 0.5, 0.95)
  } else if (frown > 0.25 || (browRaise > 0.35 && frown > 0.15)) {
    // Low affect / sadness signal: inner brow raise + downturned mouth corners
    expression = 'possible_low_affect'
    confidence = Math.min(0.5 + (frown + browRaise) * 0.4, 0.88)
  } else if (browFurrow > 0.3 && eyeSquint > 0.2) {
    // Subtle tension / concentration / stress
    expression = 'subtle_tension'
    confidence = Math.min(0.5 + browFurrow * 0.45, 0.85)
  } else if (fatigue > 0.45 && smile < 0.2) {
    expression = 'fatigued'
    confidence = Math.min(0.5 + fatigue * 0.4, 0.8)
  } else {
    expression = 'calm_neutral'
    confidence = 0.75
  }

  return {
    expression,
    confidence: Number(confidence.toFixed(2)),
    indicators: {
      smile: Number(smile.toFixed(2)),
      frown: Number(frown.toFixed(2)),
      browFurrow: Number(browFurrow.toFixed(2)),
      browRaise: Number(browRaise.toFixed(2)),
      fatigue: Number(fatigue.toFixed(2)),
    },
  }
}
