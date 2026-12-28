'use client'

// ============================================================
// MITRA ACCESS — Super-Fast Multimodal Assistive Workspace
// No Permission Prompt on Open • Streaming Sentence TTS (1.12x)
// 1-Hand Gesture Composition • 2-Hand Hands-Free Send
// ============================================================

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Volume2, VolumeX, ArrowUp, Pause, Play, RotateCcw } from 'lucide-react'
import { MitraVisionPipeline, warmUpVisionModels } from '@/lib/access/visionPipeline'
import { composeLocalSemanticSentence } from '@/lib/access/sentenceEngine'
import { MitraSpeechSynthesizer, type TtsStateSnapshot } from '@/lib/access/speechEngine'
import { getAllGestures } from '@/lib/access/vocabulary'
import { CAMERA_PERMISSION_KEY } from '@/lib/authCameraPermission'
import { prepareVisualContextForMessage, type CachedVisualFrame } from '@/lib/emotion'
import { buildHumanContextSnapshot } from '@/lib/access/humanContextEngine'
import type { RecognizedGestureItem, VisionDiagnostics } from '@/lib/access/types'

interface AccessChatMessage {
  id: string
  role: 'USER' | 'ASSISTANT'
  content: string
  gestureSummary?: string
}

interface MitraAccessWorkspaceProps {
  userName: string
  companionName: string
  preferredLanguage: string
}

const INITIAL_DIAGNOSTICS: VisionDiagnostics = {
  cameraStatus: 'inactive',
  cameraError: null,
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

export default function MitraAccessWorkspace({
  userName,
  companionName,
  preferredLanguage,
}: MitraAccessWorkspaceProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const pipelineRef = useRef<MitraVisionPipeline | null>(null)
  const ttsRef = useRef<MitraSpeechSynthesizer | null>(null)
  const chatScrollRef = useRef<HTMLDivElement | null>(null)
  const twoHandsSendRef = useRef<() => void>(() => {})
  const cachedFrameRef = useRef<CachedVisualFrame | null>(null)

  const [diagnostics, setDiagnostics] = useState<VisionDiagnostics>(INITIAL_DIAGNOSTICS)
  const [isPaused, setIsPaused] = useState(false)
  const [isAnalyzingVisual, setIsAnalyzingVisual] = useState(false)
  const [showList, setShowList] = useState(false)
  const [gestureSequence, setGestureSequence] = useState<RecognizedGestureItem[]>([])
  const [draftSentence, setDraftSentence] = useState('')
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [messages, setMessages] = useState<AccessChatMessage[]>([])
  const [isSending, setIsSending] = useState(false)
  const [chatError, setChatError] = useState<string | null>(null)
  const [justSentTwoHands, setJustSentTwoHands] = useState(false)

  const [ttsState, setTtsState] = useState<TtsStateSnapshot>({
    state: 'idle',
    rate: 1.12,
    volume: 0.95,
    autoSpeak: true,
    lastSpokenText: '',
    error: null,
  })

  const langTag = preferredLanguage?.startsWith('hi')
    ? 'hi-IN'
    : preferredLanguage?.startsWith('es')
      ? 'es-ES'
      : 'en-US'

  const startCameraIfAlreadyPermitted = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return

    // Do NOT trigger a fresh browser camera permission prompt when Mitra Access opens.
    // Only open camera automatically if permission was already granted at login/signup.
    let permState: PermissionState | 'unknown' = 'unknown'
    try {
      if (navigator.permissions?.query) {
        const status = await navigator.permissions.query({ name: 'camera' as PermissionName })
        permState = status.state
      }
    } catch {
      permState = 'unknown'
    }

    const stored =
      typeof window !== 'undefined'
        ? window.localStorage.getItem(CAMERA_PERMISSION_KEY)
        : null

    if (permState === 'denied' || (permState === 'prompt' && stored !== 'granted')) {
      setDiagnostics((prev) => ({
        ...prev,
        cameraStatus: 'denied',
        cameraError: 'Camera permission is requested at login/signup. Using text & voice mode.',
      }))
      return
    }

    if (permState !== 'granted' && stored !== 'granted') {
      setDiagnostics((prev) => ({
        ...prev,
        cameraStatus: 'inactive',
        cameraError: 'Camera permission is requested at login/signup. Using text & voice mode.',
      }))
      return
    }

    if (!pipelineRef.current) {
      pipelineRef.current = new MitraVisionPipeline({
        onDiagnostics: (d) => setDiagnostics(d),
        onGestureRecognized: (item) => setGestureSequence((prev) => [...prev, item]),
        onTwoHandsSend: () => twoHandsSendRef.current(),
      })
    }

    setIsPaused(false)
    await pipelineRef.current.start(videoRef.current, canvasRef.current)
  }, [])

  useEffect(() => {
    warmUpVisionModels()
    ttsRef.current = new MitraSpeechSynthesizer((snap) => setTtsState(snap))

    const raf = requestAnimationFrame(() => {
      startCameraIfAlreadyPermitted()
    })

    return () => {
      cancelAnimationFrame(raf)
      pipelineRef.current?.stop()
      ttsRef.current?.destroy()
    }
  }, [startCameraIfAlreadyPermitted])

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight
    }
  }, [messages, isSending])

  useEffect(() => {
    if (gestureSequence.length === 0) {
      setDraftSentence('')
      return
    }

    const local = composeLocalSemanticSentence(gestureSequence)
    setDraftSentence(local.sentence)

    if (!local.needsAiRefinement) return

    let cancelled = false
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch('/api/mitra-access/compose', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ gestures: gestureSequence }),
        })
        const data = await res.json()
        if (!cancelled && data.success && data.sentence) {
          setDraftSentence(data.sentence)
        }
      } catch {
        // Keep local sentence
      }
    }, 180)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [gestureSequence])

  useEffect(() => {
    pipelineRef.current?.setHasDraftSentence(Boolean(draftSentence.trim()))
  }, [draftSentence])

  const handleSendToMitra = useCallback(async () => {
    const finalMessage = draftSentence.trim()
    if (!finalMessage || isSending) return

    setIsSending(true)
    setChatError(null)
    ttsRef.current?.stop()

    const capturedGestures = [...gestureSequence]
    const gestureSummary =
      capturedGestures.length > 0 ? capturedGestures.map((g) => g.name).join(' → ') : undefined

    const userMsgId = `u-${Date.now()}`
    const assistantMsgId = `a-${Date.now() + 1}`

    setMessages((prev) => [
      ...prev,
      { id: userMsgId, role: 'USER', content: finalMessage, gestureSummary },
      { id: assistantMsgId, role: 'ASSISTANT', content: '' },
    ])

    setGestureSequence([])
    setDraftSentence('')

    const recentHistory = messages.slice(-6).map((m) => m.content)
    const humanCtx = buildHumanContextSnapshot({
      diagnostics,
      gestureSequence: capturedGestures,
      reconstructedSentence: finalMessage,
      recentMessages: recentHistory,
    })
    const visualCtx = prepareVisualContextForMessage({
      message: finalMessage,
      recentHistory,
      videoElement: videoRef.current,
      cameraStatus: diagnostics.cameraStatus,
      isPaused,
      gestureContext: {
        name: diagnostics.currentGestureName,
        meaning: diagnostics.currentGestureMeaning,
        handsCount: diagnostics.handsCount,
        stage: diagnostics.stage,
      },
      cachedFrame: cachedFrameRef.current,
    })
    cachedFrameRef.current = visualCtx.capturedFrame
    if (visualCtx.visualSnapshot) {
      setIsAnalyzingVisual(true)
    }

    const enrichedEmotionalContext = visualCtx.emotionalContext
      ? {
          ...visualCtx.emotionalContext,
          humanContext: {
            inputChannel: humanCtx.inputChannel,
            gestureSentence: humanCtx.gestureSentence,
            twoHandState: humanCtx.twoHandState,
            expression: humanCtx.expression,
            expressionConfidence: humanCtx.expressionConfidence,
            headMovement: humanCtx.headMovement,
            gazeDirection: humanCtx.gazeDirection,
            lookingAtCamera: humanCtx.lookingAtCamera,
            posture: humanCtx.posture,
          },
        }
      : null

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: finalMessage,
          conversationId,
          emotionalContext: enrichedEmotionalContext,
          visualSnapshot: visualCtx.visualSnapshot,
        }),
      })

      if (!res.ok || !res.body) {
        const errJson = await res.json().catch(() => ({}))
        setMessages((prev) => prev.filter((m) => m.id !== assistantMsgId))
        setChatError(errJson.error || 'Unable to reach Mitra.')
        setIsSending(false)
        return
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let sseBuffer = ''
      let fullReply = ''
      let spokenOffset = 0

      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        sseBuffer += decoder.decode(value, { stream: true })

        const events = sseBuffer.split('\n\n')
        sseBuffer = events.pop() || ''

        for (const rawEv of events) {
          const line = rawEv.trim()
          if (!line.startsWith('data:')) continue
          const jsonStr = line.slice(5).trim()
          if (!jsonStr) continue

          try {
            const payload = JSON.parse(jsonStr)
            if (payload.type === 'init' && payload.conversationId) {
              setConversationId(payload.conversationId)
            } else if (payload.type === 'chunk' && payload.text) {
              fullReply += payload.text
              const snapshotText = fullReply
              setMessages((prev) =>
                prev.map((m) => (m.id === assistantMsgId ? { ...m, content: snapshotText } : m))
              )

              // Streaming TTS: speak completed sentences immediately instead of waiting for full reply!
              if (ttsRef.current?.getSnapshot().autoSpeak) {
                const unspoken = fullReply.slice(spokenOffset)
                const match = unspoken.match(/^([\s\S]*?[.!?])(?:\s|$)/)
                if (match?.[1] && match[1].trim().length >= 8) {
                  ttsRef.current.enqueueStreamSentence(match[1], langTag)
                  spokenOffset += match[1].length
                }
              }
            } else if (payload.type === 'error') {
              setChatError(payload.error || 'Connection interrupted.')
            }
          } catch {
            // Ignore partial chunk
          }
        }
      }

      const remaining = fullReply.slice(spokenOffset).trim()
      if (remaining && ttsRef.current?.getSnapshot().autoSpeak) {
        ttsRef.current.enqueueStreamSentence(remaining, langTag)
      }
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== assistantMsgId))
      setChatError('Connection interrupted. Please try again.')
    } finally {
      setIsAnalyzingVisual(false)
      setIsSending(false)
    }
  }, [draftSentence, isSending, gestureSequence, conversationId, langTag, messages, diagnostics, isPaused])

  twoHandsSendRef.current = () => {
    if (!draftSentence.trim() || isSending) return
    setJustSentTwoHands(true)
    window.setTimeout(() => setJustSentTwoHands(false), 1200)
    handleSendToMitra()
  }

  const cameraIsLive = diagnostics.cameraStatus === 'active'
  const hasDraft = Boolean(draftSentence.trim())
  const isTwoHands = diagnostics.handStatus === 'multiple_hands'

  return (
    <div className="maw-root">
      <header className="maw-topbar">
        <h1 className="maw-title">Mitra Access</h1>
        <div className="maw-top-actions">
          <span
            className={`maw-pill ${cameraIsLive && !isPaused ? 'is-on' : ''}`}
            style={{ cursor: 'default' }}
            aria-live="polite"
          >
            {isAnalyzingVisual
              ? 'Analyzing Visual Context'
              : cameraIsLive
                ? isPaused
                  ? 'Camera Paused'
                  : 'Visual Context Active'
                : 'Camera Unavailable'}
          </span>

          <button
            type="button"
            onClick={() => {
              if (ttsState.state === 'speaking') ttsRef.current?.stop()
              else ttsRef.current?.setAutoSpeak(!ttsState.autoSpeak)
            }}
            className={`maw-pill ${ttsState.autoSpeak ? 'is-on' : ''}`}
          >
            {ttsState.autoSpeak ? <Volume2 size={14} /> : <VolumeX size={14} />}
            <span>
              {ttsState.state === 'speaking'
                ? 'Stop Voice'
                : ttsState.autoSpeak
                  ? 'Voice On'
                  : 'Voice Off'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              const next = ttsState.rate >= 1.25 ? 1.0 : Number((ttsState.rate + 0.12).toFixed(2))
              ttsRef.current?.setRate(next)
            }}
            className="maw-pill"
          >
            Speed {ttsState.rate}x
          </button>

          {ttsState.lastSpokenText && ttsState.state !== 'speaking' && (
            <button
              type="button"
              onClick={() => ttsRef.current?.replayLast(langTag)}
              className="maw-pill"
            >
              Replay
            </button>
          )}
        </div>
      </header>

      <div className="maw-grid">
        <section className="maw-cam-stage">
          <video
            ref={videoRef}
            playsInline
            muted
            className={`maw-video ${cameraIsLive ? 'is-live' : ''}`}
          />
          <canvas
            ref={canvasRef}
            className={`maw-canvas ${cameraIsLive && !isPaused ? 'is-live' : ''}`}
          />

          {cameraIsLive && (
            <div className="maw-cam-top">
              <span className="maw-live-tag">
                {isPaused ? 'Paused' : isTwoHands ? 'Both hands · Send' : `Live · ${diagnostics.fps} FPS`}
              </span>
              <div className="maw-cam-btns">
                <button type="button" onClick={() => setShowList((v) => !v)} className="maw-cam-btn">
                  {showList ? 'Hide Gestures' : '11 Gestures'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = !isPaused
                    pipelineRef.current?.setPaused(next)
                    setIsPaused(next)
                  }}
                  className="maw-cam-btn"
                >
                  {isPaused ? <Play size={12} /> : <Pause size={12} />}
                  <span>{isPaused ? 'Resume' : 'Pause'}</span>
                </button>
              </div>
            </div>
          )}

          {showList && cameraIsLive && (
            <div className="maw-list-overlay">
              <div className="maw-list-row is-send">
                <strong>Both Hands</strong>
                <span>Send message</span>
              </div>
              {getAllGestures().map((g) => (
                <div key={g.id} className="maw-list-row">
                  <strong>{g.name}</strong>
                  <span>{g.meaning}</span>
                </div>
              ))}
            </div>
          )}

          {!cameraIsLive && (
            <div className="maw-cam-fallback">
              <p>
                {diagnostics.cameraError ||
                  'Camera permission is granted at login or signup. Type your message on the right.'}
              </p>
            </div>
          )}

          {cameraIsLive && !isPaused && (
            <div className="maw-caption">
              <div className="maw-caption-row" style={{ fontSize: '11px', opacity: 0.88, marginBottom: '4px' }}>
                <span>
                  {diagnostics.faceDetected
                    ? `Face: ${diagnostics.expression} (${Math.round(diagnostics.expressionConfidence * 100)}%) · Gaze: ${diagnostics.gazeDirection} · Head: ${diagnostics.headMovement}`
                    : 'Face mesh: searching…'}
                </span>
                <span className="maw-caption-sub">{diagnostics.faceDetected ? diagnostics.posture : ''}</span>
              </div>
              <div className="maw-caption-row">
                <span>
                  {justSentTwoHands
                    ? 'Message sent'
                    : isTwoHands
                      ? hasDraft
                        ? 'Hold both hands to send…'
                        : diagnostics.currentGestureMeaning || 'Two-hand tracking active'
                      : diagnostics.recognitionStatus === 'UNSUPPORTED'
                        ? 'Unsupported gesture — not in vocabulary'
                        : diagnostics.recognitionStatus === 'UNCERTAIN'
                          ? `Uncertain: ${diagnostics.currentGestureName} (${Math.round(diagnostics.confidence * 100)}%)`
                          : diagnostics.currentGestureMeaning || 'Show a hand gesture or wave…'}
                </span>
                <span className="maw-caption-sub">
                  {isTwoHands
                    ? diagnostics.currentGestureName || 'Both Hands'
                    : diagnostics.currentGestureName
                      ? `${diagnostics.currentGestureName} · ${diagnostics.movementDirection}`
                      : ''}
                </span>
              </div>
              <div className="maw-progress">
                <div
                  className={`maw-progress-fill ${isTwoHands || diagnostics.stage === 'RECOGNIZED' ? 'is-green' : ''}`}
                  style={{
                    width: `${
                      justSentTwoHands
                        ? 100
                        : isTwoHands && hasDraft
                          ? Math.round(diagnostics.twoHandsProgress * 100)
                          : Math.round(diagnostics.stabilityProgress * 100)
                    }%`,
                  }}
                />
              </div>
            </div>
          )}
        </section>

        <section className="maw-chat-panel">
          <div ref={chatScrollRef} className="maw-thread">
            {messages.length === 0 ? (
              <div className="maw-empty">
                <h2>Hi {userName}</h2>
                <p>
                  Show 1 hand to build a sentence, show both hands to send, or type below. {companionName} replies in text and fast voice.
                </p>
              </div>
            ) : (
              messages.map((m) => (
                <div key={m.id} className={`maw-msg ${m.role === 'USER' ? 'is-user' : 'is-ai'}`}>
                  <div className="maw-bubble">
                    {m.gestureSummary && <span className="maw-tag">{m.gestureSummary}</span>}
                    <p>{m.content || (isSending ? '…' : '')}</p>
                    {m.role === 'ASSISTANT' && m.content && (
                      <button
                        type="button"
                        onClick={() => ttsRef.current?.speak(m.content, langTag)}
                        className="maw-speak-btn"
                      >
                        Speak
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
            {chatError && <div className="maw-err">{chatError}</div>}
          </div>

          <div className="maw-composer">
            {(gestureSequence.length > 0 || diagnostics.recognitionStatus === 'UNCERTAIN' || diagnostics.recognitionStatus === 'RECOGNIZED') && (
              <div className="maw-chips" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', fontSize: '12px' }}>
                  <span style={{ fontWeight: 600, color: diagnostics.recognitionStatus === 'UNCERTAIN' ? '#D97706' : '#0A84FF' }}>
                    {diagnostics.recognitionStatus === 'UNCERTAIN'
                      ? `Uncertain (${Math.round(diagnostics.confidence * 100)}%)`
                      : gestureSequence.length > 0
                        ? `Sentence Builder (${gestureSequence.length} signs)`
                        : `Live: ${diagnostics.currentGestureName || ''}`}
                  </span>
                  {gestureSequence.length > 0 && (
                    <span style={{ color: '#64748B' }}>
                      {gestureSequence.map((g) => g.name).join(' → ')}
                    </span>
                  )}
                </div>
                {gestureSequence.length > 0 && (
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      type="button"
                      onClick={() => setGestureSequence((p) => p.slice(0, -1))}
                      className="maw-undo"
                    >
                      <RotateCcw size={12} /> Undo
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setGestureSequence([])
                        setDraftSentence('')
                      }}
                      className="maw-undo"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="maw-input-bar">
              <input
                type="text"
                value={draftSentence}
                onChange={(e) => setDraftSentence(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && draftSentence.trim() && !isSending) {
                    e.preventDefault()
                    handleSendToMitra()
                  }
                }}
                placeholder="Hold 1 hand for gestures · Show 2 hands to send · Or type…"
              />
              <button
                type="button"
                onClick={handleSendToMitra}
                disabled={!draftSentence.trim() || isSending}
                className="maw-send"
                aria-label="Send message"
              >
                <ArrowUp size={16} />
              </button>
            </div>
          </div>
        </section>
      </div>

      <style>{`
        .maw-root {
          width: 100%;
          height: 100%;
          background: #F5F5F7;
          color: #1D1D1F;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", system-ui, sans-serif;
        }
        .maw-topbar {
          background: #FFFFFF;
          border-bottom: 1px solid #E5E5EA;
          padding: 12px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .maw-title {
          font-size: 17px;
          font-weight: 700;
          margin: 0;
        }
        .maw-top-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .maw-pill {
          height: 30px;
          padding: 0 12px;
          border-radius: 9999px;
          border: 1px solid #E5E5EA;
          background: #FFFFFF;
          color: #1D1D1F;
          font-size: 12px;
          font-weight: 550;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          cursor: pointer;
        }
        .maw-pill.is-on {
          background: #EDF5FF;
          border-color: #C7E0FC;
          color: #0071E3;
        }
        .maw-grid {
          flex: 1;
          min-height: 0;
          display: grid;
          grid-template-columns: 1.05fr 1fr;
          gap: 14px;
          padding: 14px 24px 18px;
        }
        .maw-cam-stage {
          position: relative;
          background: #0D0D10;
          border-radius: 20px;
          overflow: hidden;
          min-height: 320px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .maw-video, .maw-canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transform: scaleX(-1);
          opacity: 0;
        }
        .maw-video.is-live, .maw-canvas.is-live {
          opacity: 1;
        }
        .maw-canvas { pointer-events: none; }
        .maw-cam-top {
          position: absolute;
          top: 14px;
          left: 14px;
          right: 14px;
          display: flex;
          justify-content: space-between;
          z-index: 4;
        }
        .maw-live-tag, .maw-cam-btn {
          height: 28px;
          padding: 0 11px;
          border-radius: 9999px;
          background: rgba(15, 15, 18, 0.74);
          color: #FFFFFF;
          border: 1px solid rgba(255,255,255,0.14);
          font-size: 11.5px;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          cursor: pointer;
        }
        .maw-cam-btns { display: flex; gap: 6px; }
        .maw-list-overlay {
          position: absolute;
          top: 50px;
          left: 14px;
          width: 240px;
          max-height: calc(100% - 120px);
          overflow-y: auto;
          background: rgba(20, 20, 24, 0.92);
          border-radius: 14px;
          padding: 8px 12px;
          z-index: 5;
        }
        .maw-list-row {
          display: flex;
          justify-content: space-between;
          padding: 6px 0;
          border-bottom: 1px solid rgba(255,255,255,0.08);
          font-size: 11.5px;
          color: #D4D4D8;
        }
        .maw-list-row.is-send { color: #34C759; font-weight: 600; }
        .maw-cam-fallback {
          color: #D4D4D8;
          font-size: 13px;
          text-align: center;
          max-width: 280px;
          padding: 20px;
        }
        .maw-caption {
          position: absolute;
          left: 14px;
          right: 14px;
          bottom: 14px;
          background: rgba(15, 15, 18, 0.84);
          border-radius: 14px;
          padding: 10px 14px;
          color: #FFFFFF;
          z-index: 4;
          display: flex;
          flex-direction: column;
          gap: 7px;
        }
        .maw-caption-row {
          display: flex;
          justify-content: space-between;
          font-size: 13.5px;
          font-weight: 600;
        }
        .maw-caption-sub { color: #A1A1AA; font-size: 12px; font-weight: 500; }
        .maw-progress { height: 4px; border-radius: 9999px; background: rgba(255,255,255,0.16); overflow: hidden; }
        .maw-progress-fill { height: 100%; background: #0A84FF; transition: width 70ms linear; }
        .maw-progress-fill.is-green { background: #34C759; }
        .maw-chat-panel {
          background: #FFFFFF;
          border-radius: 20px;
          border: 1px solid rgba(0,0,0,0.06);
          padding: 16px 18px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          min-height: 0;
        }
        .maw-thread {
          flex: 1;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .maw-empty {
          margin: auto;
          text-align: center;
          max-width: 300px;
          color: #6E6E73;
          font-size: 13.5px;
        }
        .maw-empty h2 { color: #1D1D1F; font-size: 18px; margin: 0 0 6px; }
        .maw-msg { display: flex; }
        .maw-msg.is-user { justify-content: flex-end; }
        .maw-msg.is-ai { justify-content: flex-start; }
        .maw-bubble {
          max-width: 82%;
          padding: 11px 15px;
          border-radius: 18px;
          font-size: 14px;
          line-height: 1.5;
        }
        .maw-msg.is-user .maw-bubble { background: #1D1D1F; color: #FFFFFF; }
        .maw-msg.is-ai .maw-bubble { background: #F5F5F7; color: #1D1D1F; }
        .maw-bubble p { margin: 0; }
        .maw-tag { display: block; font-size: 11px; color: #A1A1AA; margin-bottom: 3px; }
        .maw-speak-btn {
          margin-top: 4px;
          background: transparent;
          border: none;
          padding: 0;
          font-size: 11.5px;
          font-weight: 600;
          color: #0071E3;
          cursor: pointer;
        }
        .maw-err { padding: 9px 12px; border-radius: 10px; background: #FEF2F2; color: #991B1B; font-size: 12.5px; }
        .maw-composer { display: flex; flex-direction: column; gap: 8px; }
        .maw-chips { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
        .maw-chip-list { display: flex; flex-wrap: wrap; gap: 5px; }
        .maw-chip { background: #F2F2F7; border-radius: 9999px; padding: 3px 10px; font-size: 12px; font-weight: 550; }
        .maw-undo { background: transparent; border: none; color: #6E6E73; font-size: 12px; display: inline-flex; align-items: center; gap: 4px; cursor: pointer; }
        .maw-input-bar {
          display: flex;
          align-items: center;
          gap: 6px;
          background: #F5F5F7;
          border: 1px solid #E5E5EA;
          border-radius: 9999px;
          padding: 4px 5px 4px 16px;
        }
        .maw-input-bar input {
          flex: 1;
          border: none;
          background: transparent;
          height: 34px;
          font-size: 14px;
          outline: none;
        }
        .maw-send {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: none;
          background: #1D1D1F;
          color: #FFFFFF;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }
        .maw-send:disabled { opacity: 0.3; cursor: not-allowed; }
        @media (max-width: 960px) {
          .maw-root { overflow-y: auto; }
          .maw-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  )
}
