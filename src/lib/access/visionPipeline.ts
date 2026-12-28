// ============================================================
// MITRA ACCESS — Multimodal Local Vision Pipeline
// HandLandmarker (2 hands) + FaceLandmarker (478-pt Face Mesh)
// Temporal Gesture Engine + Gaze/Head/Posture Tracking
// ============================================================

import type { HandLandmarker as HandLandmarkerType } from '@mediapipe/tasks-vision'
import {
  drawFaceMeshOverlay,
  getVideoFaceLandmarker,
  TemporalHeadTracker,
  type FaceTrackingSnapshot,
} from './faceTracker'
import {
  loadTrainedCustomModel,
  extractHandFeatureVector,
  saveCustomSample,
  trainCustomGestureModel,
  type CustomGestureModel,
} from './customGestureStore'
import { TemporalGestureEngine } from './temporalGestureEngine'
import type { Point3D, RecognizedGestureItem, StabilizationStage, VisionDiagnostics } from './types'

let sharedHandLandmarker: HandLandmarkerType | null = null
let handInitPromise: Promise<HandLandmarkerType | null> | null = null

const HAND_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'

export async function getHandLandmarker(): Promise<HandLandmarkerType | null> {
  if (typeof window === 'undefined') return null
  if (sharedHandLandmarker) return sharedHandLandmarker
  if (handInitPromise) return handInitPromise

  handInitPromise = (async () => {
    try {
      const { FilesetResolver, HandLandmarker } = await import('@mediapipe/tasks-vision')
      const resolver = await FilesetResolver.forVisionTasks('/mediapipe/wasm')
      try {
        sharedHandLandmarker = await HandLandmarker.createFromOptions(resolver, {
          baseOptions: { modelAssetPath: HAND_MODEL_URL, delegate: 'GPU' },
          runningMode: 'VIDEO',
          numHands: 2,
          minHandDetectionConfidence: 0.55,
          minHandPresenceConfidence: 0.55,
          minTrackingConfidence: 0.55,
        })
      } catch {
        sharedHandLandmarker = await HandLandmarker.createFromOptions(resolver, {
          baseOptions: { modelAssetPath: HAND_MODEL_URL, delegate: 'CPU' },
          runningMode: 'VIDEO',
          numHands: 2,
        })
      }
      return sharedHandLandmarker
    } catch {
      return null
    } finally {
      handInitPromise = null
    }
  })()

  return handInitPromise
}

export function warmUpVisionModels(): void {
  if (typeof window === 'undefined') return
  const run = () => {
    getHandLandmarker().catch(() => {})
    getVideoFaceLandmarker().catch(() => {})
  }
  if ('requestIdleCallback' in window) {
    ;(window as any).requestIdleCallback(run, { timeout: 400 })
  } else {
    setTimeout(run, 80)
  }
}

const HAND_BONES: Array<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
]

export class MitraVisionPipeline {
  private stream: MediaStream | null = null
  private videoEl: HTMLVideoElement | null = null
  private canvasEl: HTMLCanvasElement | null = null
  private rafId: number | null = null
  private isRunning = false
  private isPaused = false
  private hasDraftSentence = false
  private lastVideoTime = -1
  private lastTimestampMs = 0
  private frameCounter = 0

  private temporalEngine = new TemporalGestureEngine()
  private headTracker = new TemporalHeadTracker()
  private latestFaceLandmarks: Point3D[] = []
  private latestFaceSnapshot: FaceTrackingSnapshot | null = null
  private latestHands: Point3D[][] = []

  private lastUiEmitAt = 0
  private fpsFrames = 0
  private fpsStart = 0
  private currentFps = 0

  constructor(
    private readonly callbacks: {
      onDiagnostics: (d: VisionDiagnostics) => void
      onGestureRecognized: (item: RecognizedGestureItem) => void
      onTwoHandsSend?: () => void
    }
  ) {
    this.temporalEngine.setCustomModel(loadTrainedCustomModel())
  }

  public setHasDraftSentence(hasDraft: boolean): void {
    this.hasDraftSentence = hasDraft
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused
    if (paused) {
      this.temporalEngine.reset()
      this.headTracker.reset()
    }
  }

  public reloadCustomModel(model: CustomGestureModel | null): void {
    this.temporalEngine.setCustomModel(model)
  }

  public captureCustomGestureSample(
    gestureId: string,
    label: string,
    meaning: string
  ): { sampleCount: number; model: CustomGestureModel } | null {
    if (this.latestHands.length === 0) return null
    const features = extractHandFeatureVector(this.latestHands[0])
    if (!features) return null
    const samples = saveCustomSample({
      id: `${gestureId}-${Date.now()}`,
      gestureId,
      label,
      meaning,
      features,
      recordedAt: Date.now(),
    })
    const prev = loadTrainedCustomModel()
    const model = trainCustomGestureModel(samples, prev?.version || 0)
    this.temporalEngine.setCustomModel(model)
    return { sampleCount: samples.length, model }
  }

  public async start(videoEl: HTMLVideoElement, canvasEl: HTMLCanvasElement): Promise<boolean> {
    this.videoEl = videoEl
    this.canvasEl = canvasEl

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      this.emitError('unavailable', 'Camera not supported in this browser.')
      return false
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } },
        audio: false,
      })
      this.stream = stream
      videoEl.srcObject = stream
      videoEl.muted = true
      videoEl.playsInline = true
      videoEl.play().catch(() => {})

      this.isRunning = true
      this.isPaused = false
      this.fpsStart = performance.now()
      getHandLandmarker().catch(() => {})
      getVideoFaceLandmarker().catch(() => {})

      this.callbacks.onDiagnostics(this.baseDiagnostics('active', null))
      this.loop()
      return true
    } catch {
      this.stop()
      this.emitError('denied', 'Camera access was not granted at login. Using text & voice mode.')
      return false
    }
  }

  private loop = (): void => {
    if (!this.isRunning) return
    this.rafId = requestAnimationFrame(this.loop)

    const video = this.videoEl
    const canvas = this.canvasEl
    if (!video || !canvas || video.readyState < 2 || video.videoWidth === 0 || this.isPaused) return
    if (video.currentTime === this.lastVideoTime) return
    this.lastVideoTime = video.currentTime
    this.frameCounter += 1

    const nowPerf = Math.floor(performance.now())
    const ts = nowPerf <= this.lastTimestampMs ? this.lastTimestampMs + 1 : nowPerf
    this.lastTimestampMs = ts

    this.fpsFrames += 1
    if (nowPerf - this.fpsStart >= 500) {
      this.currentFps = Math.round((this.fpsFrames * 1000) / (nowPerf - this.fpsStart))
      this.fpsFrames = 0
      this.fpsStart = nowPerf
    }

    const now = Date.now()

    // 1. Hand Landmarker (every frame for crisp 46-54 FPS hand tracking)
    let hands: Point3D[][] = []
    if (sharedHandLandmarker) {
      try {
        const res = sharedHandLandmarker.detectForVideo(video, ts)
        hands = (res.landmarks || []) as Point3D[][]
      } catch {}
    }
    this.latestHands = hands

    // 2. Face Landmarker (every 2nd frame for smooth ~25 FPS face mesh without hurting FPS)
    if (this.frameCounter % 2 === 0) {
      getVideoFaceLandmarker()
        .then((fl) => {
          if (!fl || !this.isRunning || this.isPaused || video.readyState < 2) return
          try {
            const faceTs = Math.floor(performance.now())
            const fres = fl.detectForVideo(video, faceTs > ts ? faceTs : ts + 1)
            const lm = (fres.faceLandmarks?.[0] || []) as Point3D[]
            this.latestFaceLandmarks = lm
            if (lm.length > 0) {
              const blendshapes = fres.faceBlendshapes?.[0]?.categories
              const matrix = fres.facialTransformationMatrixes?.[0]?.data
              this.latestFaceSnapshot = this.headTracker.analyze(lm, blendshapes, matrix, now)
            } else {
              this.latestFaceSnapshot = null
            }
          } catch {}
        })
        .catch(() => {})
    }

    // 3. Temporal Gesture & Two-Hand Engine
    const obs = this.temporalEngine.processFrame(hands, now, this.hasDraftSentence)
    if (obs.acceptedItem) {
      this.callbacks.onGestureRecognized(obs.acceptedItem)
    }
    if (obs.twoHand.sendTriggered) {
      this.callbacks.onTwoHandsSend?.()
    }

    // 4. Render real Face Mesh + Hand Skeletons on Canvas
    this.drawOverlay(
      canvas,
      video.videoWidth,
      video.videoHeight,
      hands,
      obs.twoHand.active || obs.status === 'RECOGNIZED'
    )

    // 5. Throttled UI Diagnostics Emit (~10 Hz)
    if (now - this.lastUiEmitAt >= 95 || obs.twoHand.sendTriggered || obs.acceptedItem) {
      this.lastUiEmitAt = now
      const stage: StabilizationStage =
        obs.status === 'RECOGNIZED'
          ? 'RECOGNIZED'
          : obs.status === 'UNCERTAIN'
            ? 'STABILIZING'
            : obs.gestureId
              ? 'DETECTING'
              : 'IDLE'

      this.callbacks.onDiagnostics({
        cameraStatus: 'active',
        cameraError: null,
        handStatus:
          hands.length === 0
            ? 'none'
            : obs.twoHand.active
              ? 'multiple_hands'
              : obs.status === 'UNCERTAIN'
                ? 'low_confidence'
                : 'tracking',
        handsCount: hands.length,
        fps: this.currentFps,
        stage,
        recognitionStatus: obs.status,
        currentGestureId: obs.gestureId,
        currentGestureName: obs.name,
        currentGestureMeaning: obs.meaning,
        confidence: obs.confidence,
        movementDirection: obs.movementDirection,
        stabilityProgress: obs.stabilityProgress,
        twoHandsProgress: obs.twoHand.sendGestureProgress,
        twoHandsLocked: false,
        twoHandSign: obs.twoHand.twoHandSign,
        sentenceBoundaryReached: obs.sentenceBoundaryReached,
        faceDetected: Boolean(this.latestFaceSnapshot?.faceDetected),
        expression: this.latestFaceSnapshot?.expression || 'Neutral',
        expressionConfidence: this.latestFaceSnapshot?.expressionConfidence || 0,
        headMovement: this.latestFaceSnapshot?.headMovement || 'Steady',
        gazeDirection: this.latestFaceSnapshot?.gazeDirection || 'Center',
        lookingAtCamera: this.latestFaceSnapshot?.headOrientation.lookingAtCamera ?? false,
        posture: this.latestFaceSnapshot?.posture || 'Upright & Centered',
      })
    }
  }

  private drawOverlay(
    canvas: HTMLCanvasElement,
    w: number,
    h: number,
    hands: Point3D[][],
    isGreen: boolean
  ): void {
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, w, h)

    // Draw real Face Mesh first
    if (this.latestFaceLandmarks.length > 0) {
      drawFaceMeshOverlay(ctx, w, h, this.latestFaceLandmarks, this.latestFaceSnapshot)
    }

    // Draw Hand Landmarks on top
    for (const lm of hands) {
      ctx.strokeStyle = isGreen ? '#34C759' : 'rgba(255,255,255,0.88)'
      ctx.lineWidth = 2.2
      for (const [a, b] of HAND_BONES) {
        ctx.beginPath()
        ctx.moveTo(lm[a].x * w, lm[a].y * h)
        ctx.lineTo(lm[b].x * w, lm[b].y * h)
        ctx.stroke()
      }
      for (let i = 0; i < lm.length; i++) {
        const isTip = i === 4 || i === 8 || i === 12 || i === 16 || i === 20
        ctx.beginPath()
        ctx.arc(lm[i].x * w, lm[i].y * h, isTip ? 4 : 2.5, 0, Math.PI * 2)
        ctx.fillStyle = isTip ? (isGreen ? '#34C759' : '#0A84FF') : '#FFFFFF'
        ctx.fill()
      }
    }
  }

  private baseDiagnostics(
    status: VisionDiagnostics['cameraStatus'],
    error: string | null
  ): VisionDiagnostics {
    return {
      cameraStatus: status,
      cameraError: error,
      handStatus: 'none',
      handsCount: 0,
      fps: 0,
      stage: 'IDLE',
      recognitionStatus: 'IDLE',
      currentGestureId: null,
      currentGestureName: null,
      currentGestureMeaning: null,
      confidence: 0,
      movementDirection: 'Steady',
      stabilityProgress: 0,
      twoHandsProgress: 0,
      twoHandsLocked: false,
      twoHandSign: null,
      sentenceBoundaryReached: false,
      faceDetected: false,
      expression: 'Neutral',
      expressionConfidence: 0,
      headMovement: 'Steady',
      gazeDirection: 'Center',
      lookingAtCamera: false,
      posture: 'Upright & Centered',
    }
  }

  private emitError(status: VisionDiagnostics['cameraStatus'], msg: string): void {
    this.callbacks.onDiagnostics(this.baseDiagnostics(status, msg))
  }

  public stop(): void {
    this.isRunning = false
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => {
        try {
          t.stop()
        } catch {}
      })
      this.stream = null
    }
    if (this.videoEl) {
      this.videoEl.srcObject = null
    }
    this.temporalEngine.reset()
    this.headTracker.reset()
    this.latestFaceLandmarks = []
    this.latestFaceSnapshot = null
    this.latestHands = []
    this.callbacks.onDiagnostics(this.baseDiagnostics('inactive', null))
  }
}
