'use client'

// ============================================================
// MITRA AI 2.0 — useEmotionalContext Controller Hook
// ============================================================

import { useState, useEffect, useRef, useCallback } from 'react'
import type {
  CameraSettingMode,
  StructuredEmotionalSignal,
  ContextDetectionResult,
  CameraDebugSnapshotInfo,
} from './types'
import { CameraManager } from './cameraManager'
import { detectEmotionalContext } from './contextDetector'
import { classifyBlendshapes } from './classifier'
import { EmotionSmoother } from './emotionSmoother'
import { getFaceLandmarker, cleanupFaceLandmarker } from './faceLandmarker'

export interface FrameQualityResult {
  isValid: boolean
  avgBrightness: number
  maxBrightness: number
  pixelVariance: number
  nonDarkRatio: number
  sharpnessScore: number
  compositeScore: number
}

/**
 * Evaluates video frame illumination, statistical variance, non-dark percentage,
 * and spatial edge sharpness to select the optimal stable camera frame.
 */
function evaluateFrameQuality(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): FrameQualityResult {
  try {
    const imgData = ctx.getImageData(0, 0, width, height)
    const data = imgData.data
    let totalSampled = 0
    let nonDarkCount = 0
    let totalBrightness = 0
    let maxBrightness = 0

    const rowStride = width * 4
    let totalGradient = 0
    let gradientCount = 0

    // Pass 1: Luminance distribution and spatial edge gradient (sharpness)
    for (let y = 0; y < height; y += 4) {
      const rowOffset = y * rowStride
      for (let x = 0; x < width; x += 4) {
        const idx = rowOffset + x * 4
        const r = data[idx]
        const g = data[idx + 1]
        const b = data[idx + 2]
        const brightness = 0.299 * r + 0.587 * g + 0.114 * b

        totalBrightness += brightness
        if (brightness > maxBrightness) maxBrightness = brightness
        if (brightness > 20) nonDarkCount++
        totalSampled++

        // Edge gradient (sharpness difference between neighboring samples)
        if (x + 4 < width) {
          const nextIdx = rowOffset + (x + 4) * 4
          const rN = data[nextIdx]
          const gN = data[nextIdx + 1]
          const bN = data[nextIdx + 2]
          const bNext = 0.299 * rN + 0.587 * gN + 0.114 * bN
          totalGradient += Math.abs(brightness - bNext)
          gradientCount++
        }
      }
    }

    const avgBrightness = totalSampled > 0 ? totalBrightness / totalSampled : 0
    const nonDarkRatio = totalSampled > 0 ? nonDarkCount / totalSampled : 0
    const sharpnessScore = gradientCount > 0 ? totalGradient / gradientCount : 0

    // Pass 2: Statistical pixel variance (standard deviation squared)
    let sumSquaredDiff = 0
    for (let y = 0; y < height; y += 4) {
      const rowOffset = y * rowStride
      for (let x = 0; x < width; x += 4) {
        const idx = rowOffset + x * 4
        const r = data[idx]
        const g = data[idx + 1]
        const b = data[idx + 2]
        const brightness = 0.299 * r + 0.587 * g + 0.114 * b
        const diff = brightness - avgBrightness
        sumSquaredDiff += diff * diff
      }
    }
    const pixelVariance = totalSampled > 0 ? sumSquaredDiff / totalSampled : 0

    // Composite quality score: balances exposure level, contrast variance, visible ratio, and sharpness
    const compositeScore =
      avgBrightness * 1.5 +
      Math.sqrt(pixelVariance) * 2.0 +
      nonDarkRatio * 60 +
      sharpnessScore * 1.5

    // Frame is considered genuinely illuminated (not blank or unexposed startup black)
    const isValid =
      (nonDarkRatio >= 0.08 && avgBrightness >= 10) ||
      (nonDarkRatio >= 0.02 && (pixelVariance >= 2.0 || maxBrightness >= 25))

    return {
      isValid,
      avgBrightness,
      maxBrightness,
      pixelVariance,
      nonDarkRatio,
      sharpnessScore,
      compositeScore,
    }
  } catch (err) {
    console.warn('[MITRA CAMERA DEBUG] Frame quality evaluation error:', err)
    return {
      isValid: false,
      avgBrightness: 0,
      maxBrightness: 0,
      pixelVariance: 0,
      nonDarkRatio: 0,
      sharpnessScore: 0,
      compositeScore: 0,
    }
  }
}

export function useEmotionalContext() {
  const [settingMode, setSettingMode] = useState<CameraSettingMode>('ON')
  const [isActive, setIsActive] = useState(false)
  const [hasPermission, setHasPermission] = useState<boolean | null>(null)
  const [currentSignal, setCurrentSignal] = useState<StructuredEmotionalSignal | null>(null)
  const [statusText, setStatusText] = useState('Emotional context off')

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const cameraManagerRef = useRef<CameraManager | null>(null)
  const smootherRef = useRef<EmotionSmoother>(new EmotionSmoother(6))
  const currentSignalRef = useRef<StructuredEmotionalSignal | null>(null)

  useEffect(() => {
    currentSignalRef.current = currentSignal
  }, [currentSignal])

  // Initialize CameraManager lazily without eager ~40MB WASM pre-warming
  useEffect(() => {
    const manager = new CameraManager({
      onPermissionChange: (granted) => {
        setHasPermission(granted)
        if (granted) {
          setIsActive(true)
          setStatusText('Emotional context active')
        } else {
          setIsActive(false)
          setStatusText('Camera permission denied')
        }
      },
      onError: (err) => {
        console.warn('[CAMERA HOOK ERROR]', err)
        setIsActive(false)
        setStatusText('Emotional context unavailable')
      },
    })
    cameraManagerRef.current = manager

    return () => {
      manager.destroy()
      cleanupFaceLandmarker()
    }
  }, [])

  // Sync video element with camera manager
  useEffect(() => {
    if (cameraManagerRef.current && videoRef.current) {
      cameraManagerRef.current.setVideoElement(videoRef.current)
    }
  }, [videoRef.current])

  // Auto-release timeout ref after a visual inquiry
  const autoReleaseTimerRef = useRef<NodeJS.Timeout | null>(null)

  // Stop camera helper - cleanly releases hardware media stream
  const stopCameraSession = useCallback(() => {
    if (autoReleaseTimerRef.current) {
      clearTimeout(autoReleaseTimerRef.current)
      autoReleaseTimerRef.current = null
    }
    if (cameraManagerRef.current) {
      cameraManagerRef.current.stopCamera()
    }
    smootherRef.current.reset()
    setIsActive(false)
    setCurrentSignal(null)
    currentSignalRef.current = null
    setStatusText('Emotional context off')
  }, [])

  // Start camera session lazily when enabled and requested
  const startCameraSession = useCallback(async () => {
    if (settingMode === 'OFF') return false
    if (!cameraManagerRef.current) return false

    if (cameraManagerRef.current.getIsActive()) {
      return true
    }

    setStatusText('Starting emotional context...')
    const started = await cameraManagerRef.current.startCamera(videoRef.current)
    if (started) {
      setIsActive(true)
      setStatusText('Emotional context active')
      return true
    } else {
      setStatusText('Emotional context off')
      return false
    }
  }, [settingMode])

  // If user explicitly toggles Camera Context OFF, release hardware stream immediately
  useEffect(() => {
    if (settingMode === 'OFF' && cameraManagerRef.current?.getIsActive()) {
      stopCameraSession()
    }
  }, [settingMode, stopCameraSession])

  /**
   * On-Demand Context-Aware Emotion Capture
   *
   * Flow: Semantic decision → camera activation (if needed) → presentation callback & illumination polling
   *       → full uncropped frame capture & base64 encoding → auto-release
   *
   * Black Frame Safety Guard: If no valid illuminated frame is obtained, NO snapshot is sent to Gemini.
   */
  const captureEmotionalSignal = useCallback(
    async (
      message: string,
      history: string[] = [],
      keepAlive = false
    ): Promise<{
      result: ContextDetectionResult
      signal: StructuredEmotionalSignal | null
      debugInfo?: CameraDebugSnapshotInfo
    }> => {
      const cameraBeforeDecision = Boolean(cameraManagerRef.current?.getIsActive())
      const previousContextUsed = history.length > 0

      // ── 1. Semantic Intent Classification (fast, synchronous, zero IO) ──────
      let detectionResult: ContextDetectionResult
      try {
        detectionResult = detectEmotionalContext(message, history)
      } catch {
        detectionResult = {
          mode: 'NORMAL',
          cameraRelevant: false,
          confidence: 0.9,
          reason: 'Classifier error — safe default: camera off',
          isVisualInquiry: false,
        }
      }

      // Explicit boolean decision: only true when BOTH classifier says true AND user has camera ON
      const isCameraNeeded = Boolean(
        detectionResult?.cameraRelevant === true &&
          settingMode !== 'OFF' &&
          detectionResult?.mode !== 'CRISIS'
      )

      console.log(
        `[MITRA CONTEXT]\n` +
        `message: "${message.slice(0, 80)}${message.length > 80 ? '…' : ''}"\n` +
        `intent: ${detectionResult.isVisualInquiry ? 'VISUAL_INQUIRY' : detectionResult.mode}\n` +
        `mode: ${detectionResult.mode}\n` +
        `cameraRelevant: ${detectionResult.cameraRelevant}\n` +
        `confidence: ${detectionResult.confidence}\n` +
        `reason: ${detectionResult.reason}\n` +
        `previousContextUsed: ${previousContextUsed} (${history.length} messages)\n` +
        `cameraBeforeDecision: ${cameraBeforeDecision}\n` +
        `cameraAfterDecision: ${isCameraNeeded} (settingMode: ${settingMode})`
      )

      // ── 2. camera: false → stop/release immediately if still running ─────────
      if (!isCameraNeeded) {
        if (cameraBeforeDecision) {
          stopCameraSession()
        }
        return { result: detectionResult, signal: null }
      }

      // ── 3. Clear any pending auto-release timers ──────────────────────────────
      if (autoReleaseTimerRef.current) {
        clearTimeout(autoReleaseTimerRef.current)
        autoReleaseTimerRef.current = null
      }

      // ── 4. Start camera if not already running ────────────────────────────────
      let cameraStarted = cameraBeforeDecision
      if (!cameraStarted && cameraManagerRef.current) {
        cameraStarted = await cameraManagerRef.current.startCamera(videoRef.current)
        if (cameraStarted) {
          setIsActive(true)
          setStatusText('Emotional context active')
        }
      }

      // ── 5. Camera unavailable (permission denied / hardware error) ────────────
      if (!cameraStarted) {
        console.log(
          `[MITRA CAMERA DEBUG]\n` +
          `videoWidth: 0\n` +
          `videoHeight: 0\n` +
          `readyState: 0\n` +
          `currentTime: 0.000\n` +
          `frameCaptured: false\n` +
          `canvasWidth: 0\n` +
          `canvasHeight: 0\n` +
          `pixelVariance / sampled brightness: var=0.00, avg=0.00, max=0\n` +
          `snapshotSize: 0\n` +
          `faceDetected: false\n` +
          `imageAttachedToModel: false\n` +
          `cameraReleased: true\n` +
          `reason: camera_permission_denied_or_unavailable`
        )
        const unavailableSignal: StructuredEmotionalSignal = {
          expression: 'uncertain',
          confidence: 0,
          durationSeconds: 0,
          timestamp: Date.now(),
          cameraAttempted: true,
          cameraAvailable: false,
          faceDetected: false,
        }
        setCurrentSignal(unavailableSignal)
        currentSignalRef.current = unavailableSignal
        setStatusText('Camera unavailable')
        return { result: detectionResult, signal: unavailableSignal }
      }

      const video = videoRef.current

      // ── 6. Dynamic Full-Frame Canvas Setup (Preserves exact stream dimensions) ─
      const initialVWidth = video?.videoWidth || 640
      const initialVHeight = video?.videoHeight || 480

      if (!canvasRef.current && typeof document !== 'undefined') {
        const canvas = document.createElement('canvas')
        canvas.width = initialVWidth
        canvas.height = initialVHeight
        canvasRef.current = canvas
      }

      const canvas = canvasRef.current
      const ctx = canvas?.getContext('2d', { willReadFrequently: true })

      let snapshotBase64: string | undefined
      let snapshotCaptured = false
      let faceDetected = false
      let lastQuality: FrameQualityResult = {
        isValid: false,
        avgBrightness: 0,
        maxBrightness: 0,
        pixelVariance: 0,
        nonDarkRatio: 0,
        sharpnessScore: 0,
        compositeScore: 0,
      }

      let bestCandidate: {
        snapshotBase64: string
        quality: FrameQualityResult
        attempt: number
        vWidth: number
        vHeight: number
        readyState: number
        currentTime: number
        timestamp: number
      } | null = null

      const captureStartTime = performance.now()
      let firstValidFrameTime: number | null = null
      let presentedFramesCount = 0
      let exposureStabilized = false
      const luminanceHistory: number[] = []

      // ── 7. Multi-Frame Presentation & ISP Stabilization Loop ────────────────
      // Requires at least 700–1200ms warm-up when started cold (or 200ms if already live),
      // and collects multiple candidate frames to select the sharpest, best-exposed, and stable frame.
      const MIN_WARMUP_MS = cameraBeforeDecision ? 200 : 750
      const MAX_WARMUP_MS = 1400
      const MIN_FRAMES = cameraBeforeDecision ? 3 : 8
      const MAX_ATTEMPTS = 28
      const POLL_INTERVAL = 55

      if (canvas && ctx && video) {
        const waitForNextVideoFrame = async (): Promise<boolean> => {
          if (typeof (video as any).requestVideoFrameCallback === 'function') {
            return new Promise<boolean>((resolve) => {
              const timer = setTimeout(() => resolve(false), POLL_INTERVAL)
              ;(video as any).requestVideoFrameCallback(() => {
                clearTimeout(timer)
                resolve(true)
              })
            })
          }
          await new Promise<void>((resolve) => setTimeout(resolve, POLL_INTERVAL))
          return true
        }

        for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
          await waitForNextVideoFrame()

          const readyState = video.readyState
          const currentVWidth = video.videoWidth
          const currentVHeight = video.videoHeight
          const currentTime = video.currentTime

          if (readyState >= 2 && currentVWidth > 0 && currentVHeight > 0) {
            presentedFramesCount++
            const now = performance.now()
            if (firstValidFrameTime === null) {
              firstValidFrameTime = now
            }

            // Sync canvas dimensions
            if (canvas.width !== currentVWidth || canvas.height !== currentVHeight) {
              canvas.width = currentVWidth
              canvas.height = currentVHeight
            }

            // Draw full uncropped video frame to canvas
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
            const quality = evaluateFrameQuality(ctx, canvas.width, canvas.height)
            lastQuality = quality
            luminanceHistory.push(quality.avgBrightness)

            // If quality is valid and beats previous best candidate score, encode & store candidate
            if (
              quality.isValid &&
              (!bestCandidate || quality.compositeScore > bestCandidate.quality.compositeScore)
            ) {
              try {
                const dataUrl = canvas.toDataURL('image/jpeg', 0.85)
                const commaIdx = dataUrl.indexOf(',')
                const b64 = commaIdx !== -1 ? dataUrl.slice(commaIdx + 1) : undefined
                if (b64) {
                  bestCandidate = {
                    snapshotBase64: b64,
                    quality,
                    attempt,
                    vWidth: currentVWidth,
                    vHeight: currentVHeight,
                    readyState,
                    currentTime,
                    timestamp: Date.now(),
                  }
                }
              } catch (encErr) {
                console.warn('[MITRA CAMERA DEBUG] Candidate encode error:', encErr)
              }
            }

            const elapsedFromFirst = firstValidFrameTime ? now - firstValidFrameTime : 0

            // Check exposure stabilization across recent frames
            if (
              presentedFramesCount >= MIN_FRAMES &&
              elapsedFromFirst >= MIN_WARMUP_MS &&
              luminanceHistory.length >= 4
            ) {
              const recent = luminanceHistory.slice(-4)
              const maxL = Math.max(...recent, 1)
              const minL = Math.min(...recent)
              const relativeDelta = (maxL - minL) / maxL

              // If brightness variation between recent 4 frames is under 12%, exposure has settled!
              if (relativeDelta < 0.12 && bestCandidate) {
                exposureStabilized = true
                console.log(
                  `[MITRA CAMERA DEBUG] Exposure STABILIZED on attempt ${attempt} ` +
                  `(${presentedFramesCount} frames, ${elapsedFromFirst.toFixed(0)}ms warmup): ` +
                  `avgLuminance=${quality.avgBrightness.toFixed(1)}, variance=${quality.pixelVariance.toFixed(1)}, ` +
                  `sharpness=${quality.sharpnessScore.toFixed(1)}, delta=${(relativeDelta * 100).toFixed(1)}%`
                )
                break
              }
            }

            if (elapsedFromFirst >= MAX_WARMUP_MS && bestCandidate) {
              console.log(
                `[MITRA CAMERA DEBUG] Warmup window max reached (${elapsedFromFirst.toFixed(0)}ms, ${presentedFramesCount} frames). Using best candidate.`
              )
              break
            }
          }
        }
      }

      // ── 8. Commit the selected BEST candidate frame ──────────────────────────
      if (bestCandidate) {
        snapshotCaptured = true
        snapshotBase64 = bestCandidate.snapshotBase64
        lastQuality = bestCandidate.quality
      }

      // ── 9. MediaPipe face detection (lazy-loaded on valid frame) ──────────────
      let detectedSignal: StructuredEmotionalSignal | null = null

      if (snapshotCaptured && canvas) {
        try {
          const landmarker = await getFaceLandmarker()
          if (landmarker) {
            const originalError = console.error
            console.error = () => {}
            let results = null
            try {
              results = landmarker.detect(canvas)
            } catch {
              // Transient frame detection issue — non-fatal
            } finally {
              console.error = originalError
            }

            if (results?.faceBlendshapes && results.faceBlendshapes.length > 0) {
              const blendshapes = results.faceBlendshapes[0].categories
              const rawClassification = classifyBlendshapes(blendshapes)
              smootherRef.current.addSample(rawClassification)
              const smoothed = smootherRef.current.getSmoothedSignal() || rawClassification
              faceDetected = true

              detectedSignal = {
                expression: smoothed.expression,
                confidence: smoothed.confidence,
                durationSeconds: 1,
                timestamp: Date.now(),
                cameraAttempted: true,
                cameraAvailable: true,
                faceDetected: true,
                indicators: rawClassification.indicators,
                snapshotBase64,
                snapshotMimeType: snapshotBase64 ? 'image/jpeg' : undefined,
              }
              setCurrentSignal(detectedSignal)
              currentSignalRef.current = detectedSignal
              setStatusText(`Detected: ${detectedSignal.expression.replace('_', ' ')}`)
            }
          }
        } catch (err) {
          console.warn('[MITRA CAMERA DEBUG] MediaPipe error (non-fatal):', err)
        }
      }

      // ── 10. Fallback signal (valid frame without face, OR failed frame without snapshot)
      if (!detectedSignal) {
        // BLACK FRAME SAFETY GUARD:
        // If snapshotCaptured is false, snapshotBase64 MUST remain undefined.
        // Never convert a blank or rejected canvas to a JPEG payload for Gemini.
        detectedSignal = {
          expression: snapshotCaptured ? 'no_face_detected' : 'uncertain',
          confidence: 0.5,
          durationSeconds: 1,
          timestamp: Date.now(),
          cameraAttempted: true,
          cameraAvailable: cameraStarted,
          faceDetected: false,
          snapshotBase64: snapshotCaptured ? snapshotBase64 : undefined,
          snapshotMimeType: snapshotCaptured && snapshotBase64 ? 'image/jpeg' : undefined,
        }
        setCurrentSignal(detectedSignal)
        currentSignalRef.current = detectedSignal
        setStatusText(snapshotCaptured ? 'Camera active (no face in frame)' : 'Camera active')
      }

      // ── 11. Auto-release camera hardware immediately after frame capture (unless keepAlive requested) ──
      if (!keepAlive) {
        stopCameraSession()
      }

      const totalCaptureTimeMs = Math.round(performance.now() - captureStartTime)
      const snapshotByteSize = snapshotBase64 ? Math.round(snapshotBase64.length * 0.75) : 0
      const imageAttached = Boolean(detectedSignal?.snapshotBase64)

      // ── 12. Detailed [MITRA CAMERA DEBUG] Log ─────────────────────────────────
      console.log(
        `[MITRA CAMERA DEBUG]\n` +
        `captureStarted: ${cameraStarted}\n` +
        `videoReady: ${Boolean(video && video.readyState >= 2)}\n` +
        `videoWidth: ${video?.videoWidth ?? 0}\n` +
        `videoHeight: ${video?.videoHeight ?? 0}\n` +
        `readyState: ${video?.readyState ?? 0}\n` +
        `currentTime: ${video?.currentTime?.toFixed(3) ?? '0.000'}\n` +
        `frameCaptured: ${snapshotCaptured}\n` +
        `presentedFrames: ${presentedFramesCount}\n` +
        `warmupDurationMs: ${firstValidFrameTime ? Math.round(performance.now() - firstValidFrameTime) : 0}\n` +
        `totalDurationMs: ${totalCaptureTimeMs}\n` +
        `exposureStabilized: ${exposureStabilized}\n` +
        `canvasWidth: ${canvas?.width ?? 0}\n` +
        `canvasHeight: ${canvas?.height ?? 0}\n` +
        `sampledQuality: avgLum=${lastQuality.avgBrightness.toFixed(2)}, var=${lastQuality.pixelVariance.toFixed(2)}, sharpness=${lastQuality.sharpnessScore.toFixed(2)}, nonDark=${(lastQuality.nonDarkRatio * 100).toFixed(1)}%\n` +
        `snapshotSize: ${snapshotByteSize > 0 ? Math.round(snapshotByteSize / 1024) + 'KB' : '0'}\n` +
        `snapshotMimeType: ${detectedSignal?.snapshotMimeType || 'image/jpeg'}\n` +
        `faceDetected: ${faceDetected}\n` +
        `imageAttachedToModel: ${imageAttached}\n` +
        `cameraReleased: ${!keepAlive}\n` +
        `expression: ${detectedSignal?.expression}`
      )

      const debugInfo: CameraDebugSnapshotInfo = {
        cameraStarted,
        videoReady: Boolean(video && video.readyState >= 2),
        videoWidth: video?.videoWidth ?? 0,
        videoHeight: video?.videoHeight ?? 0,
        frameCaptured: snapshotCaptured,
        snapshotAttached: imageAttached,
        dimensions: `${canvas?.width ?? 0}x${canvas?.height ?? 0}`,
        mimeType: detectedSignal?.snapshotMimeType || 'image/jpeg',
        snapshotSizeKb: Math.round(snapshotByteSize / 1024),
        readyState: video?.readyState ?? 0,
        currentTime: video?.currentTime?.toFixed(3) ?? '0.000',
        timestamp: new Date().toLocaleTimeString(),
        presentedFrames: presentedFramesCount,
        warmupDurationMs: firstValidFrameTime ? Math.round(performance.now() - firstValidFrameTime) : 0,
        avgLuminance: Number(lastQuality.avgBrightness.toFixed(2)),
        pixelVariance: Number(lastQuality.pixelVariance.toFixed(2)),
        sharpnessScore: Number(lastQuality.sharpnessScore.toFixed(2)),
        exposureStabilized,
      }

      return { result: detectionResult, signal: detectedSignal, debugInfo }
    },
    [settingMode, stopCameraSession]
  )

  const captureCurrentFrame = useCallback((): {
    snapshotBase64: string
    mimeType: string
    debugInfo: CameraDebugSnapshotInfo
  } | null => {
    const video = videoRef.current
    if (!video || video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
      return null
    }

    let canvas = canvasRef.current
    if (!canvas && typeof document !== 'undefined') {
      canvas = document.createElement('canvas')
      canvasRef.current = canvas
    }
    if (!canvas) return null

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return null

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    const quality = evaluateFrameQuality(ctx, canvas.width, canvas.height)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85)
    const commaIdx = dataUrl.indexOf(',')
    const snapshotBase64 = commaIdx !== -1 ? dataUrl.slice(commaIdx + 1) : undefined
    if (!snapshotBase64) return null

    const sizeKb = Math.round((snapshotBase64.length * 0.75) / 1024)

    const debugInfo: CameraDebugSnapshotInfo = {
      cameraStarted: true,
      videoReady: true,
      videoWidth: video.videoWidth,
      videoHeight: video.videoHeight,
      frameCaptured: true,
      snapshotAttached: true,
      dimensions: `${canvas.width}x${canvas.height}`,
      mimeType: 'image/jpeg',
      snapshotSizeKb: sizeKb,
      readyState: video.readyState,
      currentTime: video.currentTime.toFixed(3),
      timestamp: new Date().toLocaleTimeString(),
      presentedFrames: 1,
      warmupDurationMs: 0,
      avgLuminance: Number(quality.avgBrightness.toFixed(2)),
      pixelVariance: Number(quality.pixelVariance.toFixed(2)),
      sharpnessScore: Number(quality.sharpnessScore.toFixed(2)),
      exposureStabilized: true,
    }

    return {
      snapshotBase64,
      mimeType: 'image/jpeg',
      debugInfo,
    }
  }, [])

  const requestInitialPermission = useCallback(async () => {
    if (cameraManagerRef.current) {
      return await cameraManagerRef.current.requestInitialPermission()
    }
    return false
  }, [])

  const getMediaStream = useCallback(() => {
    return cameraManagerRef.current?.getStream() ?? null
  }, [])

  return {
    videoRef,
    isActive,
    hasPermission,
    settingMode,
    setSettingMode,
    currentSignal,
    statusText,
    captureEmotionalSignal,
    captureCurrentFrame,
    startCameraSession,
    stopCameraSession,
    requestInitialPermission,
    getMediaStream,
  }
}

