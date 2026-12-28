// ============================================================
// MITRA AI 2.0 — Robust On-Device Face Landmarker
// ============================================================

import type { FaceLandmarker as FaceLandmarkerType } from '@mediapipe/tasks-vision'

let faceLandmarkerInstance: FaceLandmarkerType | null = null
let isInitializing = false

/**
 * Dynamically loads MediaPipe Face Landmarker WASM bundle ONLY when camera is active.
 * Uses IMAGE mode on frame snapshots to eliminate video graph timestamp constraints.
 */
export async function getFaceLandmarker(): Promise<FaceLandmarkerType | null> {
  if (faceLandmarkerInstance) return faceLandmarkerInstance
  if (isInitializing) {
    while (isInitializing) {
      await new Promise((r) => setTimeout(r, 50))
    }
    return faceLandmarkerInstance
  }

  isInitializing = true
  const originalError = console.error
  try {
    // Suppress Emscripten module loading notices from Next.js error overlay
    console.error = (...args: unknown[]) => {
      const msg = typeof args[0] === 'string' ? args[0] : ''
      if (
        msg.includes('vision_wasm_internal') ||
        msg.includes('mediapipe') ||
        msg.includes('GL_') ||
        msg.includes('INFO:') ||
        msg.includes('WARNING:')
      ) {
        return
      }
      originalError.apply(console, args)
    }

    const { FilesetResolver, FaceLandmarker } = await import('@mediapipe/tasks-vision')

    const filesetResolver = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
    )

    try {
      faceLandmarkerInstance = await FaceLandmarker.createFromOptions(filesetResolver, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
          delegate: 'CPU',
        },
        outputFaceBlendshapes: true,
        outputFacialTransformationMatrixes: false,
        runningMode: 'IMAGE',
        numFaces: 1,
      })
    } catch {
      faceLandmarkerInstance = await FaceLandmarker.createFromOptions(filesetResolver, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
          delegate: 'GPU',
        },
        outputFaceBlendshapes: true,
        outputFacialTransformationMatrixes: false,
        runningMode: 'IMAGE',
        numFaces: 1,
      })
    }

    console.error = originalError
    return faceLandmarkerInstance
  } catch (err) {
    console.error = originalError
    console.warn('[MEDIAPIPE LOAD ERROR]', err)
    return null
  } finally {
    console.error = originalError
    isInitializing = false
  }
}

export function cleanupFaceLandmarker(): void {
  if (faceLandmarkerInstance) {
    try {
      faceLandmarkerInstance.close()
    } catch {}
    faceLandmarkerInstance = null
  }
}
