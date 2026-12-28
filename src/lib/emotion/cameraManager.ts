// ============================================================
// MITRA AI 2.0 — Privacy-First Local Camera Lifecycle Manager
// ============================================================

export interface CameraManagerOptions {
  onPermissionChange?: (hasPermission: boolean) => void
  onError?: (error: string) => void
}

export class CameraManager {
  private stream: MediaStream | null = null
  private videoElement: HTMLVideoElement | null = null
  private isActive = false
  private options: CameraManagerOptions

  constructor(options: CameraManagerOptions = {}) {
    this.options = options
    this.handleVisibilityChange = this.handleVisibilityChange.bind(this)

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.handleVisibilityChange)
    }
  }

  public setVideoElement(video: HTMLVideoElement | null) {
    this.videoElement = video
    if (video && this.stream) {
      video.srcObject = this.stream
      video.muted = true
      video.playsInline = true
      video.play().catch(() => {})
    }
  }

  public getVideoElement(): HTMLVideoElement | null {
    return this.videoElement
  }

  public getStream(): MediaStream | null {
    return this.stream
  }

  public getIsActive(): boolean {
    return this.isActive
  }

  /**
   * Proactively prompts the user for camera permission upon entering Talk to Mitra,
   * then immediately releases the hardware stream so the camera indicator light
   * is not left running unnecessarily, allowing future AI emotional context captures
   * to work instantly and smoothly without interruption.
   */
  public async requestInitialPermission(): Promise<boolean> {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return false
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      })
      // Immediately release tracks
      stream.getTracks().forEach((track) => {
        try {
          track.stop()
        } catch {
          // Ignore
        }
      })
      this.options.onPermissionChange?.(true)
      console.log('[CAMERA PERMISSION PRE-WARMED] Permission successfully granted on entry.')
      return true
    } catch (err: unknown) {
      const isDenied =
        err instanceof Error &&
        (err.name === 'NotAllowedError' ||
          err.name === 'PermissionDeniedError' ||
          err.name === 'SecurityError')
      if (isDenied) {
        this.options.onPermissionChange?.(false)
      }
      console.log('[CAMERA PERMISSION INITIALIZATION]', err)
      return false
    }
  }

  /**
   * Starts local camera capture.
   * Feeds into a hidden off-screen video element for local landmark detection only.
   */
  public async startCamera(videoElement?: HTMLVideoElement | null): Promise<boolean> {
    if (videoElement) {
      this.videoElement = videoElement
    }

    if (this.isActive && this.stream) {
      console.log('[CAMERA STREAM STARTED] Reusing already active media stream.')
      return true
    }

    console.log('[CAMERA ACTIVATION START] Requesting user media permissions...')

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      console.warn('[CAMERA ACTIVATION FAILED] Camera API is not supported in this environment.')
      this.options.onError?.('Camera API is not supported in this browser.')
      return false
    }

    try {
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
          frameRate: { ideal: 30, max: 30 },
        },
        audio: false, // Never request audio access
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      this.stream = stream
      this.isActive = true

      console.log('[CAMERA PERMISSION RESULT] Permission granted: true')
      console.log(`[CAMERA STREAM STARTED] Tracks active: ${stream.getVideoTracks().length}`)

      if (this.videoElement) {
        this.videoElement.srcObject = stream
        this.videoElement.muted = true
        this.videoElement.playsInline = true
        this.videoElement.width = 640
        this.videoElement.height = 480

        try {
          await this.videoElement.play()
        } catch (playErr) {
          console.warn('[CAMERA VIDEO PLAY NOTICE]', playErr)
        }

        // Wait up to 600ms for video frame readyState >= 2 without blocking indefinitely
        await new Promise<void>((resolve) => {
          const timeout = setTimeout(resolve, 600)
          const checkReady = () => {
            if (this.videoElement && this.videoElement.readyState >= 2) {
              clearTimeout(timeout)
              resolve()
            }
          }
          if (this.videoElement) {
            this.videoElement.onloadeddata = checkReady
            this.videoElement.oncanplay = checkReady
            checkReady()
          }
        })
      }

      this.options.onPermissionChange?.(true)
      return true
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? `${err.name}: ${err.message}` : 'Unknown camera error'
      console.error('[CAMERA ACTIVATION ERROR]', errorMsg, err)

      const isDenied =
        err instanceof Error &&
        (err.name === 'NotAllowedError' ||
          err.name === 'PermissionDeniedError' ||
          err.name === 'SecurityError')

      console.log(`[CAMERA PERMISSION RESULT] Permission granted: false, reason: ${errorMsg}`)

      if (isDenied) {
        this.options.onPermissionChange?.(false)
        this.options.onError?.('Camera permission was denied.')
      } else {
        this.options.onError?.(`Could not access camera: ${errorMsg}`)
      }
      this.stopCamera()
      return false
    }
  }

  /**
   * Immediately stops all camera tracks and releases hardware resources.
   */
  public stopCamera(): void {
    if (this.stream) {
      const trackCount = this.stream.getTracks().length
      this.stream.getTracks().forEach((track) => {
        try {
          track.stop()
        } catch {
          // Ignore track stop error
        }
      })
      this.stream = null
      console.log(`[CAMERA STOPPED] Released ${trackCount} camera tracks.`)
    } else {
      console.log('[CAMERA STOPPED] No active camera stream to release.')
    }

    if (this.videoElement) {
      this.videoElement.srcObject = null
    }

    this.isActive = false
  }

  private handleVisibilityChange(): void {
    if (document.hidden && this.isActive) {
      // Release camera when browser tab is hidden to protect privacy & battery
      this.stopCamera()
    }
  }

  public destroy(): void {
    this.stopCamera()
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange)
    }
  }
}

