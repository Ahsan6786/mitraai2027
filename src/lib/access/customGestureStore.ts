// ============================================================
// MITRA ACCESS — Extensible Custom Gesture Dataset & Trainer
// Supports recording landmark sequences, train/validation split,
// prototype/k-NN classification, confidence calibration, & versioning.
// ============================================================

import type { GestureDefinition, Point3D } from './types'

export interface CustomGestureSample {
  id: string
  gestureId: string
  label: string
  meaning: string
  /** Normalized 42D hand feature vector (21 landmarks relative to wrist & palm scale) */
  features: number[]
  recordedAt: number
}

export interface TrainedGesturePrototype {
  gestureId: string
  label: string
  meaning: string
  centroid: number[]
  sampleCount: number
  /** Calibrated cosine similarity threshold */
  threshold: number
}

export interface CustomGestureModel {
  version: number
  trainedAt: number
  validationAccuracy: number
  prototypes: TrainedGesturePrototype[]
}

const DATASET_STORAGE_KEY = 'mitra_access_custom_gesture_dataset_v1'
const MODEL_STORAGE_KEY = 'mitra_access_custom_gesture_model_v1'

/**
 * Extracts a translation- and scale-invariant 42D feature vector from 21 hand landmarks.
 */
export function extractHandFeatureVector(landmarks: Point3D[]): number[] | null {
  if (!landmarks || landmarks.length < 21) return null
  const wrist = landmarks[0]
  const palmScale = Math.max(0.04, Math.hypot(landmarks[9].x - wrist.x, landmarks[9].y - wrist.y))
  const vec: number[] = []
  for (let i = 0; i < 21; i++) {
    vec.push((landmarks[i].x - wrist.x) / palmScale)
    vec.push((landmarks[i].y - wrist.y) / palmScale)
  }
  return vec
}

function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length || a.length === 0) return 0
  let dot = 0
  let normA = 0
  let normB = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB)
  return denom > 0 ? dot / denom : 0
}

export function loadCustomDataset(): CustomGestureSample[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(DATASET_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as CustomGestureSample[]) : []
  } catch {
    return []
  }
}

export function saveCustomSample(sample: CustomGestureSample): CustomGestureSample[] {
  const list = [...loadCustomDataset(), sample]
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(DATASET_STORAGE_KEY, JSON.stringify(list))
    } catch {}
  }
  return list
}

/**
 * Trains a versioned prototype classifier with leave-one-out validation accuracy
 * and per-class confidence threshold calibration.
 */
export function trainCustomGestureModel(
  samples: CustomGestureSample[],
  prevVersion = 0
): CustomGestureModel {
  const byClass = new Map<string, CustomGestureSample[]>()
  for (const s of samples) {
    const arr = byClass.get(s.gestureId) || []
    arr.push(s)
    byClass.set(s.gestureId, arr)
  }

  const prototypes: TrainedGesturePrototype[] = []
  for (const [gestureId, classSamples] of byClass.entries()) {
    if (classSamples.length === 0) continue
    const dim = classSamples[0].features.length
    const centroid = new Array<number>(dim).fill(0)
    for (const s of classSamples) {
      for (let i = 0; i < dim; i++) centroid[i] += s.features[i]
    }
    for (let i = 0; i < dim; i++) centroid[i] /= classSamples.length

    // Calibrate threshold from intra-class similarity
    let minSim = 0.94
    for (const s of classSamples) {
      const sim = cosineSimilarity(s.features, centroid)
      if (sim < minSim) minSim = sim
    }

    prototypes.push({
      gestureId,
      label: classSamples[0].label,
      meaning: classSamples[0].meaning,
      centroid,
      sampleCount: classSamples.length,
      threshold: Math.max(0.84, Math.min(0.95, minSim - 0.03)),
    })
  }

  // Leave-one-out validation when >= 2 samples exist
  let correct = 0
  let evaluated = 0
  if (samples.length >= 2 && prototypes.length >= 1) {
    for (let idx = 0; idx < samples.length; idx++) {
      const heldOut = samples[idx]
      const trainSet = samples.filter((_, j) => j !== idx)
      const tempByClass = new Map<string, number[][]>()
      for (const s of trainSet) {
        const arr = tempByClass.get(s.gestureId) || []
        arr.push(s.features)
        tempByClass.set(s.gestureId, arr)
      }
      let bestId: string | null = null
      let bestSim = -1
      for (const [gid, vecs] of tempByClass.entries()) {
        const dim = vecs[0].length
        const c = new Array<number>(dim).fill(0)
        for (const v of vecs) for (let i = 0; i < dim; i++) c[i] += v[i]
        for (let i = 0; i < dim; i++) c[i] /= vecs.length
        const sim = cosineSimilarity(heldOut.features, c)
        if (sim > bestSim) {
          bestSim = sim
          bestId = gid
        }
      }
      if (bestId) {
        evaluated++
        if (bestId === heldOut.gestureId) correct++
      }
    }
  }

  const model: CustomGestureModel = {
    version: prevVersion + 1,
    trainedAt: Date.now(),
    validationAccuracy: evaluated > 0 ? Number((correct / evaluated).toFixed(2)) : 1,
    prototypes,
  }

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(MODEL_STORAGE_KEY, JSON.stringify(model))
    } catch {}
  }

  return model
}

export function loadTrainedCustomModel(): CustomGestureModel | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(MODEL_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as CustomGestureModel) : null
  } catch {
    return null
  }
}

export function matchCustomGesture(
  landmarks: Point3D[],
  model: CustomGestureModel | null
): { definition: GestureDefinition; confidence: number } | null {
  if (!model || model.prototypes.length === 0) return null
  const vec = extractHandFeatureVector(landmarks)
  if (!vec) return null

  let best: TrainedGesturePrototype | null = null
  let bestSim = -1
  for (const proto of model.prototypes) {
    const sim = cosineSimilarity(vec, proto.centroid)
    if (sim > bestSim) {
      bestSim = sim
      best = proto
    }
  }

  if (best && bestSim >= best.threshold) {
    return {
      definition: {
        id: best.gestureId,
        name: best.label,
        meaning: best.meaning,
        defaultClause: best.meaning,
        howToPerform: 'Custom trained gesture',
      },
      confidence: Number(bestSim.toFixed(2)),
    }
  }
  return null
}
