'use client'

// ============================================================
// MITRA AI 2.0 — Ambient Companion Experience (Gemini-Inspired)
// Flowing cosmic gradient aura, distraction-free typography,
// invisible background camera context, and minimal floating composer.
// ============================================================

import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import type { ChatConversation, ChatMessage } from '@/types'
import type { HelplineResource } from '@/lib/ai/safety'
import { detectEmotionalContext, useEmotionalContext } from '@/lib/emotion'
import { FormattedMessage } from './FormattedMessage'

interface ChatContainerProps {
  initialUserName: string
  initialCompanionName: string
}

function formatConversationTime(dateStr: string): string {
  const d = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays === 0) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
  if (diffDays === 1) {
    return 'Yesterday'
  }
  if (diffDays < 7) {
    return d.toLocaleDateString([], { weekday: 'short' })
  }
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

interface ChatMessageItemProps {
  message: ChatMessage
  isCopied: boolean
  onCopy: (id: string, text: string) => void
}

const ChatMessageItem = React.memo(({ message, isCopied, onCopy }: ChatMessageItemProps) => {
  const isUser = message.role === 'USER'

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: isUser ? 'flex-end' : 'flex-start',
        marginBottom: '20px',
        width: '100%',
      }}
    >
      {isUser ? (
        <div
          style={{
            background: '#1C1F2E',
            color: '#FFFFFF',
            borderRadius: '22px 22px 6px 22px',
            padding: '12px 18px',
            maxWidth: '82%',
            fontSize: '15px',
            lineHeight: 1.5,
            wordBreak: 'break-word',
            boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
          }}
        >
          {message.content}
        </div>
      ) : (
        <div
          style={{
            color: '#F8FAFC',
            maxWidth: '92%',
            fontSize: '15px',
            lineHeight: 1.6,
            wordBreak: 'break-word',
            position: 'relative',
          }}
        >
          <FormattedMessage content={message.content} />

          {/* Copy message button */}
          <button
            onClick={() => onCopy(message.id, message.content)}
            aria-label="Copy response"
            style={{
              background: 'transparent',
              border: 'none',
              color: '#64748B',
              cursor: 'pointer',
              fontSize: '12px',
              marginTop: '6px',
              padding: '4px 6px',
              borderRadius: '6px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            {isCopied ? (
              <span style={{ color: '#38BDF8' }}>Copied</span>
            ) : (
              <>
                <CopyIcon />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  )
})

ChatMessageItem.displayName = 'ChatMessageItem'

export default function ChatContainer({
  initialUserName,
  initialCompanionName,
}: ChatContainerProps) {
  // ── States ────────────────────────────────────────────────
  const [conversations, setConversations] = useState<ChatConversation[]>([])
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const isUserTyping = inputMessage.trim().length > 0
  const [isStreaming, setIsStreaming] = useState(false)
  const [streamingText, setStreamingText] = useState('')
  const [loadingConversations, setLoadingConversations] = useState(true)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [errorBanner, setErrorBanner] = useState<string | null>(null)
  const [lastFailedMessage, setLastFailedMessage] = useState<string | null>(null)
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [showPlusMenu, setShowPlusMenu] = useState(false)
  const [showOptionsMenu, setShowOptionsMenu] = useState(false)

  // Safety / Crisis state
  const [crisisResources, setCrisisResources] = useState<HelplineResource[] | null>(null)

  // Rename & Delete state for conversation sidebar
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameText, setRenameText] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // Automatic Context-Aware Camera Hook
  const [isAnalyzingVisual, setIsAnalyzingVisual] = useState(false)
  const {
    videoRef,
    isActive: isCameraActive,
    settingMode,
    setSettingMode,
    currentSignal,
    statusText: emotionalStatusText,
    captureEmotionalSignal,
    stopCameraSession,
  } = useEmotionalContext()

  const abortControllerRef = useRef<AbortController | null>(null)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)
  const scrollContainerRef = useRef<HTMLDivElement | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  const isUserScrolledUpRef = useRef(false)
  const activeConversationIdRef = useRef<string | null>(activeConversationId)
  const lastLoadedConversationIdRef = useRef<string | null>(null)
  
  // ── Streaming Performance & Incremental Rendering Refs ──
  const targetStreamTextRef = useRef('')
  const displayedStreamTextRef = useRef('')
  const streamRafRef = useRef<number | null>(null)
  const isStreamNetworkCompleteRef = useRef(false)
  const lastScrollTimeRef = useRef(0)

  // Keep ref in sync
  useEffect(() => {
    activeConversationIdRef.current = activeConversationId
  }, [activeConversationId])

  // Auto-scroll helper
  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior,
      })
    } else {
      messagesEndRef.current?.scrollIntoView({ behavior, block: 'end' })
    }
  }, [])

  // Optimized smooth scroll during streaming
  const requestScrollToBottom = useCallback(() => {
    if (isUserScrolledUpRef.current) return
    const now = performance.now()
    if (now - lastScrollTimeRef.current > 30) {
      lastScrollTimeRef.current = now
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight
      }
    }
  }, [])

  // ── Sync root background and iOS notch / PWA theme-color ─────────
  useLayoutEffect(() => {
    if (typeof window === 'undefined') return
    const html = document.documentElement
    html.style.setProperty('--app-bg', '#0A1F4D')
    const metaTheme = document.querySelector('meta[name="theme-color"]')
    if (metaTheme) metaTheme.setAttribute('content', '#0A1F4D')
  }, [])

  // Detect manual user scrolling: re-enable auto-scroll when user scrolls back near bottom (<= 80px)
  const handleScroll = useCallback(() => {
    if (!scrollContainerRef.current) return
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight
    isUserScrolledUpRef.current = distanceFromBottom > 80
  }, [])

  // Automatically scroll to latest message whenever new user or assistant message is added
  useEffect(() => {
    if (messages.length > 0 && !isUserScrolledUpRef.current) {
      const timer = setTimeout(() => {
        scrollToBottom('smooth')
      }, 30)
      return () => clearTimeout(timer)
    }
  }, [messages.length, scrollToBottom])

  // Automatically scroll when streaming finishes
  useEffect(() => {
    if (!isStreaming && messages.length > 0 && !isUserScrolledUpRef.current) {
      const timer = setTimeout(() => {
        scrollToBottom('smooth')
      }, 50)
      return () => clearTimeout(timer)
    }
  }, [isStreaming, messages.length, scrollToBottom])

  // ── Load Conversation List ────────────────────────────────
  const loadConversations = useCallback(async () => {
    try {
      setLoadingConversations(true)
      const res = await fetch('/api/conversations')
      if (!res.ok) throw new Error('Failed to load conversations')
      const data = await res.json()
      const convList: ChatConversation[] = Array.isArray(data)
        ? data
        : Array.isArray(data?.conversations)
        ? data.conversations
        : []
      setConversations(convList)
      // Note: We do NOT auto-select convList[0] on initial load so the clean "Let's talk" welcome screen is always displayed first!
    } catch (err) {
      console.error('[CONVERSATIONS LOAD ERROR]', err)
      setConversations([])
    } finally {
      setLoadingConversations(false)
    }
  }, [])

  useEffect(() => {
    loadConversations()
  }, [loadConversations])

  // ── Conversation Sidebar Rename & Delete Handlers ─────────
  const handleStartRename = (id: string, currentTitle: string, e?: React.MouseEvent) => {
    e?.stopPropagation()
    setRenamingId(id)
    setRenameText(currentTitle || 'Conversation')
  }

  const handleSaveRename = async (id: string, e?: React.MouseEvent | React.FormEvent) => {
    e?.stopPropagation()
    e?.preventDefault()
    const title = renameText.trim()
    if (!title) {
      setRenamingId(null)
      return
    }
    try {
      const res = await fetch(`/api/conversations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
      })
      if (res.ok) {
        setConversations((prev) =>
          prev.map((c) => (c.id === id ? { ...c, title } : c))
        )
      }
    } catch (err) {
      console.error('[RENAME CONVERSATION ERROR]', err)
    } finally {
      setRenamingId(null)
    }
  }

  const handleDeleteConversation = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation()
    setDeletingId(id)
    try {
      const res = await fetch(`/api/conversations/${id}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        setConversations((prev) => prev.filter((c) => c.id !== id))
        if (activeConversationId === id) {
          handleNewChat()
        }
      }
    } catch (err) {
      console.error('[DELETE CONVERSATION ERROR]', err)
    } finally {
      setDeletingId(null)
    }
  }

  // ── Load Messages for Active Conversation ─────────────────
  const loadMessages = useCallback(async (convId: string) => {
    try {
      setLoadingMessages(true)
      const res = await fetch(`/api/conversations/${convId}`)
      if (!res.ok) throw new Error('Failed to load messages')
      const data = await res.json()
      const msgList = data.messages || []
      setMessages(msgList)
      lastLoadedConversationIdRef.current = convId
      setTimeout(() => scrollToBottom('auto'), 40)
    } catch (err) {
      console.error('[MESSAGES LOAD ERROR]', err)
      setMessages([])
    } finally {
      setLoadingMessages(false)
    }
  }, [scrollToBottom])

  useEffect(() => {
    if (activeConversationId && activeConversationId !== lastLoadedConversationIdRef.current) {
      loadMessages(activeConversationId)
    } else if (!activeConversationId) {
      setMessages([])
      lastLoadedConversationIdRef.current = null
    }
  }, [activeConversationId, loadMessages])

  // ── Stop Streaming Handler ────────────────────────────────
  const handleStopStreaming = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    if (streamRafRef.current) {
      cancelAnimationFrame(streamRafRef.current)
      streamRafRef.current = null
    }
    const currentConvId = activeConversationIdRef.current
    const currentText = targetStreamTextRef.current || displayedStreamTextRef.current
    if (currentText.trim()) {
      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        conversationId: currentConvId || 'temp',
        role: 'ASSISTANT',
        content: currentText,
        createdAt: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, assistantMsg])
    }
    setStreamingText('')
    setIsStreaming(false)
    targetStreamTextRef.current = ''
    displayedStreamTextRef.current = ''
    isStreamNetworkCompleteRef.current = false
  }, [])

  // ── Start New Chat ────────────────────────────────────────
  const handleNewChat = useCallback(() => {
    if (isStreaming) {
      handleStopStreaming()
    }
    lastLoadedConversationIdRef.current = null
    activeConversationIdRef.current = null
    setActiveConversationId(null)
    setMessages([])
    setStreamingText('')
    setErrorBanner(null)
    setLastFailedMessage(null)
    setCrisisResources(null)
    setDrawerOpen(false)
    setShowPlusMenu(false)
    setShowOptionsMenu(false)
    if (textareaRef.current) {
      textareaRef.current.focus()
    }
  }, [isStreaming, handleStopStreaming])

  // ── Select Conversation ───────────────────────────────────
  const handleSelectConversation = useCallback((id: string) => {
    if (id === activeConversationId) {
      setDrawerOpen(false)
      return
    }
    if (isStreaming) {
      handleStopStreaming()
    }
    lastLoadedConversationIdRef.current = null
    activeConversationIdRef.current = id
    setActiveConversationId(id)
    setStreamingText('')
    setErrorBanner(null)
    setLastFailedMessage(null)
    setCrisisResources(null)
    setDrawerOpen(false)
    setShowOptionsMenu(false)
  }, [activeConversationId, isStreaming, handleStopStreaming])

  // ── Send Message with Smooth Progressive Incremental Streaming ───────────
  const handleSendMessage = useCallback(async (textToSend?: string) => {
    const content = (textToSend || inputMessage).trim()
    if (!content || isStreaming) return

    setInputMessage('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
    setErrorBanner(null)
    setLastFailedMessage(null)
    setCrisisResources(null)
    setShowPlusMenu(false)

    // Current active conversation ID
    let currentConvId = activeConversationIdRef.current

    // 1. Optimistic user message & streaming state at 0ms (NEVER block UI on camera hardware!)
    const tempUserMsg: ChatMessage = {
      id: `temp-user-${Date.now()}`,
      conversationId: currentConvId || 'temp',
      role: 'USER',
      content,
      createdAt: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, tempUserMsg])
    setIsStreaming(true)
    setStreamingText('')
    isUserScrolledUpRef.current = false
    scrollToBottom('smooth')

    // 2. Only await camera capture on explicit visual inquiries; otherwise fire /api/chat immediately
    let emotionalContextPayload =
      currentSignal && Date.now() - currentSignal.timestamp < 45_000
        ? { ...currentSignal }
        : null
    let visualSnapshot: { base64: string; mimeType: string } | null = null

    const recentHistory = messages.slice(-6).map((m) => m.content)
    const visualIntent = detectEmotionalContext(content, recentHistory)
    const isExplicitVisualQuestion =
      settingMode !== 'OFF' && Boolean(visualIntent?.isVisualInquiry)

    if (isExplicitVisualQuestion) {
      setIsAnalyzingVisual(true)
      try {
        const emotionCapture = await captureEmotionalSignal(content, recentHistory, false)
        const sig = emotionCapture?.signal ? { ...emotionCapture.signal } : null
        emotionalContextPayload = sig

        if (sig?.snapshotBase64) {
          visualSnapshot = {
            base64: sig.snapshotBase64,
            mimeType: sig.snapshotMimeType || 'image/jpeg',
          }
          delete sig.snapshotBase64
          delete sig.snapshotMimeType
        }
      } catch (e) {
        console.warn('[CAMERA CONTEXT SKIPPED]', e)
      } finally {
        setIsAnalyzingVisual(false)
      }
    } else if (visualIntent?.decision === 'VISUAL_REQUIRED' && settingMode === 'OFF') {
      // Camera is turned off by user, but query needs visual context -> let Mitra explain gracefully
      emotionalContextPayload = {
        expression: 'uncertain',
        confidence: 0.5,
        durationSeconds: 1,
        timestamp: Date.now(),
        cameraAttempted: true,
        cameraAvailable: false,
        faceDetected: false,
      }
    } else if (settingMode !== 'OFF') {
      if (emotionalContextPayload) {
        delete emotionalContextPayload.snapshotBase64
        delete emotionalContextPayload.snapshotMimeType
      }
      const recentHistory = messages.slice(-6).map((m) => m.content)
      captureEmotionalSignal(content, recentHistory, false).catch(() => {})
    }

    // Reset progressive text buffers
    targetStreamTextRef.current = ''
    displayedStreamTextRef.current = ''
    isStreamNetworkCompleteRef.current = false
    if (streamRafRef.current) {
      cancelAnimationFrame(streamRafRef.current)
      streamRafRef.current = null
    }

    // Launch RAF-driven Progressive Streaming Pump (Smooth 60FPS Token Reveal)
    const pumpCompletionPromise = new Promise<void>((resolve) => {
      const pumpTick = () => {
        const target = targetStreamTextRef.current
        const current = displayedStreamTextRef.current

        if (current.length < target.length) {
          const diff = target.length - current.length
          // Adaptive fluid pacing:
          // Large buffer accumulated -> faster step to stay in sync
          // Small buffer -> natural smooth typewriter speed
          const step = Math.max(8, Math.ceil(diff * 0.5))

          const nextLen = Math.min(current.length + step, target.length)
          const nextStr = target.slice(0, nextLen)
          displayedStreamTextRef.current = nextStr
          setStreamingText(nextStr)
          requestScrollToBottom()
        }

        if (
          isStreamNetworkCompleteRef.current &&
          displayedStreamTextRef.current.length >= targetStreamTextRef.current.length
        ) {
          streamRafRef.current = null
          resolve()
        } else {
          streamRafRef.current = requestAnimationFrame(pumpTick)
        }
      }

      streamRafRef.current = requestAnimationFrame(pumpTick)
    })

    abortControllerRef.current = new AbortController()

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: currentConvId || undefined,
          message: content,
          emotionalContext: emotionalContextPayload,
          // Optional raw camera frame for Gemini multimodal — only present on visual inquiries
          visualSnapshot: visualSnapshot || undefined,
        }),
        signal: abortControllerRef.current.signal,
      })

      if (!response.ok) {
        throw new Error(`Chat request failed with status: ${response.status}`)
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      if (reader) {
        let buffer = ''
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() || ''

          for (const line of lines) {
            const trimmedLine = line.trim()
            if (trimmedLine.startsWith('data: ')) {
              const dataStr = trimmedLine.slice(6).trim()
              if (dataStr === '[DONE]') continue

              try {
                const parsed = JSON.parse(dataStr)

                // Handle text chunks (supports chunk / text field)
                const chunkText = parsed.text ?? parsed.chunk ?? ''
                if (chunkText) {
                  targetStreamTextRef.current += chunkText
                }

                // Handle conversation ID from init/done event
                if (parsed.conversationId) {
                  currentConvId = parsed.conversationId
                  activeConversationIdRef.current = parsed.conversationId
                  lastLoadedConversationIdRef.current = parsed.conversationId
                }

                // Handle crisis resources
                const resources = parsed.resources ?? parsed.crisisResources
                if (resources && Array.isArray(resources)) {
                  setCrisisResources(resources)
                }
              } catch {
                // Ignore partial JSON parse errors
              }
            }
          }
        }
      }

      // Signal network arrival complete and wait for smooth progressive pump to finish draining
      isStreamNetworkCompleteRef.current = true
      await pumpCompletionPromise

      // Finalize and commit assistant message to state
      const finalAccumulated = targetStreamTextRef.current
      if (finalAccumulated.trim()) {
        const assistantMsg: ChatMessage = {
          id: `assistant-${Date.now()}`,
          conversationId: currentConvId || 'temp',
          role: 'ASSISTANT',
          content: finalAccumulated,
          createdAt: new Date().toISOString(),
        }
        setMessages((prev) => [...prev, assistantMsg])
      }

      setStreamingText('')
      setIsStreaming(false)
      targetStreamTextRef.current = ''
      displayedStreamTextRef.current = ''

      if (currentConvId && currentConvId !== activeConversationId) {
        setActiveConversationId(currentConvId)
      }

      // Refresh recent conversations drawer list in background
      loadConversations()
    } catch (err: unknown) {
      if ((err as Error)?.name === 'AbortError') {
        console.log('[CHAT STREAM CANCELLED BY USER]')
      } else {
        console.error('[CHAT STREAM ERROR]', err)
        setErrorBanner('Failed to receive complete response. You can retry.')
        setLastFailedMessage(content)
      }
      if (streamRafRef.current) {
        cancelAnimationFrame(streamRafRef.current)
        streamRafRef.current = null
      }
      setIsStreaming(false)
      setStreamingText('')
      targetStreamTextRef.current = ''
      displayedStreamTextRef.current = ''
    }
  }, [inputMessage, isStreaming, captureEmotionalSignal, currentSignal, settingMode, activeConversationId, loadConversations, messages, scrollToBottom, requestScrollToBottom])

  // Handle Enter key (Enter to send, Shift+Enter for newline)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  // Handle textarea auto-resize
  const handleTextareaInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputMessage(e.target.value)
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`
    }
  }

  // Copy message
  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedMessageId(id)
    setTimeout(() => setCopiedMessageId(null), 2000)
  }

  return (
    <div
      style={{
        position: 'relative',
        height: '100%',
        width: '100%',
        background: 'radial-gradient(ellipse 130% 60% at 50% -10%, rgba(29, 78, 216, 0.45) 0%, rgba(13, 59, 142, 0.28) 40%, #000000 75%), #000000',
        color: '#FFFFFF',
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", Roboto, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        boxSizing: 'border-box',
      }}
      className="mitra-gemini-canvas"
    >
      {/* ── Full-Bleed Dynamic Fluid Aurora (Blue -> Green -> Orange -> Blue, Downward Fade) ── */}
      <div
        className={`mitra-fluid-aurora ${isStreaming ? 'active' : 'inactive'}`}
        aria-hidden="true"
      >
        <div className="aurora-flood-base" />
        <div className="aurora-liquid-pool pool-blue" />
        <div className="aurora-liquid-pool pool-green" />
        <div className="aurora-liquid-pool pool-orange" />
        <div className="aurora-liquid-highlight" />
      </div>

      {/* ── Clearly Visible Deep Blue Fluid Glow (Welcome Screen / Idle) ── */}
      {messages.length === 0 && !isStreaming && (
        <div className="welcome-bottom-glow-container" aria-hidden="true">
          <div className="welcome-bottom-flood-base" />
          <div className="welcome-bottom-liquid-pool" />
          <div className="welcome-bottom-sapphire-accent" />
        </div>
      )}

      {/* ── Top Ambient Navigation Bar (Safe-Area Aware) ─────── */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: 'max(14px, calc(env(safe-area-inset-top, 0px) + 8px))',
          paddingBottom: '8px',
          paddingLeft: 'max(16px, calc(env(safe-area-inset-left, 0px) + 16px))',
          paddingRight: 'max(16px, calc(env(safe-area-inset-right, 0px) + 16px))',
          zIndex: 20,
          position: 'relative',
          flexShrink: 0,
        }}
      >
        {/* Left: Drawer Menu (=) */}
        <button
          onClick={() => setDrawerOpen(true)}
          aria-label="Open chat history"
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '50%',
            background: '#131520',
            border: '1px solid rgba(255,255,255,0.08)',
            color: '#E5E5EA',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'background 150ms ease',
          }}
        >
          <MenuLinesIcon />
        </button>

        {/* Right: Options (•••) */}
        <button
          onClick={() => setShowOptionsMenu((prev) => !prev)}
          aria-label="More options"
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '50%',
            background: '#131520',
            border: '1px solid rgba(255,255,255,0.08)',
            color: '#E5E5EA',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'background 150ms ease',
          }}
        >
          <ThreeDotsIcon />
        </button>
      </header>

      {/* ── Top Options Popover ─────────────────────────────── */}
      {showOptionsMenu && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(max(14px, calc(env(safe-area-inset-top, 0px) + 8px)) + 46px)',
            right: 'max(18px, calc(env(safe-area-inset-right, 0px) + 18px))',
            background: '#181A26',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '16px',
            padding: '8px',
            zIndex: 40,
            boxShadow: '0 12px 32px rgba(0,0,0,0.6)',
            width: '200px',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => {
              setSettingMode(settingMode === 'ON' ? 'OFF' : 'ON')
              setShowOptionsMenu(false)
            }}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 12px',
              background: 'transparent',
              border: 'none',
              borderRadius: '10px',
              color: '#FFFFFF',
              fontSize: '13px',
              textAlign: 'left',
              cursor: 'pointer',
            }}
          >
            <CameraContextIcon active={settingMode !== 'OFF'} />
            <span>Visual Context: {settingMode !== 'OFF' ? 'On' : 'Off'}</span>
          </button>

          <button
            onClick={handleNewChat}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 12px',
              background: 'transparent',
              border: 'none',
              borderRadius: '10px',
              color: '#FFFFFF',
              fontSize: '13px',
              textAlign: 'left',
              cursor: 'pointer',
            }}
          >
            <ClearChatIcon />
            <span>Clear conversation</span>
          </button>
        </div>
      )}

      {/* ── Main Message Stream (Single Isolated Scroll Area) ── */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          overflowX: 'hidden',
          overscrollBehaviorY: 'contain',
          WebkitOverflowScrolling: 'touch',
          paddingTop: '12px',
          paddingBottom: '20px',
          paddingLeft: 'max(18px, calc(env(safe-area-inset-left, 0px) + 18px))',
          paddingRight: 'max(18px, calc(env(safe-area-inset-right, 0px) + 18px))',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 10,
          position: 'relative',
        }}
        className="no-scrollbar"
      >
        {/* Minimalist Personalized Welcome / Greeting Screen */}
        {messages.length === 0 && !isStreaming && (
          <div
            style={{
              margin: 'auto 0',
              textAlign: 'center',
              padding: '48px 16px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 10,
              width: '100%',
              userSelect: 'none',
            }}
          >
            {/* Mitra Logo Image (l.png) */}
            <div
              style={{
                width: '52px',
                height: '52px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px',
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/l.png"
                alt="Mitra AI"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 4px 16px rgba(56, 189, 248, 0.25))',
                }}
              />
            </div>

            {/* Clean, Large Personalized Greeting */}
            <h1
              style={{
                fontSize: 'clamp(24px, 6vw, 34px)',
                fontWeight: 400,
                color: '#FFFFFF',
                margin: 0,
                letterSpacing: '-0.02em',
                lineHeight: 1.25,
                textAlign: 'center',
              }}
            >
              {(() => {
                const trimmed = (initialUserName || '').trim()
                const formattedName =
                  trimmed && trimmed !== 'Friend' && trimmed !== 'User'
                    ? trimmed.replace(/[a-zA-Z]/, (c) => c.toUpperCase())
                    : ''
                return formattedName ? `Let’s talk, ${formattedName}` : 'Let’s talk'
              })()}
            </h1>
          </div>
        )}

        {/* Message bubbles (Memoized for high-performance streaming without historical re-renders) */}
        {messages.map((msg) => (
          <ChatMessageItem
            key={msg.id}
            message={msg}
            isCopied={copiedMessageId === msg.id}
            onCopy={handleCopyMessage}
          />
        ))}

        {/* Active Streaming Response (Progressive & Non-blocking) */}
        {isStreaming && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', marginBottom: '20px', width: '100%' }}>
            {streamingText ? (
              <div style={{ color: '#F8FAFC', maxWidth: '92%', fontSize: '15px', lineHeight: 1.6 }}>
                <FormattedMessage content={streamingText} isStreaming={true} />
                <span className="streaming-cursor" aria-hidden="true" />
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 0' }}>
                <span className="dot-pulse" style={{ animationDelay: '0ms' }} />
                <span className="dot-pulse" style={{ animationDelay: '200ms' }} />
                <span className="dot-pulse" style={{ animationDelay: '400ms' }} />
              </div>
            )}
          </div>
        )}

        {/* Crisis Support Card if Triggered */}
        {crisisResources && crisisResources.length > 0 && (
          <div
            style={{
              background: '#1C0C10',
              border: '1px solid #EF4444',
              borderRadius: '18px',
              padding: '16px',
              marginTop: '12px',
              marginBottom: '20px',
              width: '100%',
              maxWidth: '420px',
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#F87171', marginBottom: '6px' }}>
              Immediate Help Resources
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {crisisResources.map((res, i) => (
                <div key={i} style={{ fontSize: '13px', color: '#FFFFFF' }}>
                  <strong>{res.name}</strong>: <span style={{ color: '#F87171' }}>{res.contact}</span> ({res.availability})
                </div>
              ))}
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* ── Error Banner ────────────────────────────────────── */}
      {errorBanner && (
        <div
          style={{
            background: '#2A1115',
            border: '1px solid #7F1D1D',
            color: '#FCA5A5',
            padding: '8px 16px',
            fontSize: '12.5px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            margin: '0 16px 8px',
            borderRadius: '12px',
            zIndex: 20,
          }}
        >
          <span>{errorBanner}</span>
          {lastFailedMessage && (
            <button
              onClick={() => handleSendMessage(lastFailedMessage)}
              style={{
                background: '#EF4444',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '8px',
                padding: '4px 10px',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Retry
            </button>
          )}
        </div>
      )}

      {/* ── Plus Menu Drawer Popover ────────────────────────── */}
      {showPlusMenu && (
        <div
          style={{
            position: 'absolute',
            bottom: 'calc(100% + 10px)',
            left: '18px',
            background: '#161824',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '18px',
            padding: '8px',
            zIndex: 40,
            boxShadow: '0 16px 36px rgba(0,0,0,0.7)',
            width: '210px',
          }}
        >
          <button
            onClick={() => {
              setSettingMode(settingMode === 'ON' ? 'OFF' : 'ON')
              setShowPlusMenu(false)
            }}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 12px',
              background: 'transparent',
              border: 'none',
              borderRadius: '12px',
              color: '#FFFFFF',
              fontSize: '13px',
              textAlign: 'left',
              cursor: 'pointer',
            }}
          >
            <CameraContextIcon active={settingMode !== 'OFF'} />
            <div>
              <div style={{ fontWeight: 600 }}>Visual Context</div>
              <div style={{ fontSize: '11px', color: '#94A3B8' }}>{settingMode !== 'OFF' ? 'Active' : 'Disabled'}</div>
            </div>
          </button>

          <button
            onClick={handleNewChat}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 12px',
              background: 'transparent',
              border: 'none',
              borderRadius: '12px',
              color: '#FFFFFF',
              fontSize: '13px',
              textAlign: 'left',
              cursor: 'pointer',
            }}
          >
            <ClearChatIcon />
            <div>
              <div style={{ fontWeight: 600 }}>New Chat</div>
              <div style={{ fontSize: '11px', color: '#94A3B8' }}>Reset thread</div>
            </div>
          </button>
        </div>
      )}

      {/* ── Minimal Floating Composer Pill (Sticky slightly above bottom, Safe-Area Aware) ── */}
      <footer
        style={{
          paddingTop: '6px',
          paddingBottom: 'max(16px, calc(env(safe-area-inset-bottom, 0px) + 12px))',
          paddingLeft: 'max(16px, calc(env(safe-area-inset-left, 0px) + 16px))',
          paddingRight: 'max(16px, calc(env(safe-area-inset-right, 0px) + 16px))',
          zIndex: 20,
          position: 'relative',
          background: 'transparent',
          flexShrink: 0,
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            background: 'rgba(30, 31, 43, 0.92)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid rgba(255,255,255,0.09)',
            borderRadius: '28px',
            padding: '6px 8px 6px 12px',
            maxWidth: '560px',
            margin: '0 auto',
            boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
          }}
          className="gemini-composer"
        >
          {/* Left Plus Action (+) */}
          <button
            onClick={() => setShowPlusMenu((prev) => !prev)}
            aria-label="Add options"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: 'transparent',
              border: 'none',
              color: '#94A3B8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
              transition: 'color 150ms ease, background 150ms ease',
            }}
            className="composer-plus-btn"
          >
            <PlusIcon />
          </button>

          {/* Center Text Area */}
          <textarea
            ref={textareaRef}
            value={inputMessage}
            onChange={handleTextareaInput}
            onKeyDown={handleKeyDown}
            placeholder="Ask Mitra..."
            rows={1}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#FFFFFF',
              fontSize: '15px',
              fontFamily: 'inherit',
              padding: '6px 10px',
              resize: 'none',
              maxHeight: '120px',
              lineHeight: 1.4,
            }}
          />

          {/* Right Action Button (Send / Stop) */}
          {isStreaming ? (
            <button
              onClick={() => {
                abortControllerRef.current?.abort()
                setIsStreaming(false)
              }}
              aria-label="Stop generation"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: '#334155',
                border: 'none',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <StopSquareIcon />
            </button>
          ) : (
            <button
              onClick={() => handleSendMessage()}
              disabled={!inputMessage.trim()}
              aria-label="Send message"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: inputMessage.trim() ? '#38BDF8' : '#232636',
                border: 'none',
                color: inputMessage.trim() ? '#020817' : '#64748B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: inputMessage.trim() ? 'pointer' : 'default',
                flexShrink: 0,
                transition: 'all 150ms ease',
              }}
            >
              <SendArrowIcon />
            </button>
          )}
        </div>
      </footer>

      {/* ── Full-Screen Solid Black Conversations Panel ──────── */}
      {drawerOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            width: '100%',
            height: '100%',
            background: '#000000',
            zIndex: 60,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            paddingTop: 'max(16px, calc(env(safe-area-inset-top, 0px) + 12px))',
            paddingBottom: 'max(20px, calc(env(safe-area-inset-bottom, 0px) + 12px))',
            paddingLeft: 'max(20px, calc(env(safe-area-inset-left, 0px) + 20px))',
            paddingRight: 'max(20px, calc(env(safe-area-inset-right, 0px) + 20px))',
            boxSizing: 'border-box',
            animation: 'fadeInOverlay 180ms ease',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '680px',
              margin: '0 auto',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Header: Mitra AI Logo + Minimal Apple-Style Circular Close Button */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: '24px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <img
                  src="/mitra.png"
                  alt="Mitra AI"
                  style={{
                    height: '38px',
                    width: 'auto',
                    objectFit: 'contain',
                    display: 'block',
                  }}
                />
              </div>

              <button
                onClick={() => {
                  setDrawerOpen(false)
                  setRenamingId(null)
                }}
                aria-label="Close"
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  background: '#1C1C1E',
                  border: 'none',
                  color: '#A1A1AA',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'background 150ms ease, color 150ms ease',
                }}
                className="apple-close-circle"
              >
                <AppleCloseIcon />
              </button>
            </div>

            {/* Clean Text Navigation Actions (No Cards / Borders) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', paddingBottom: '16px' }}>
              <button
                onClick={handleNewChat}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '10px 0',
                  color: '#FFFFFF',
                  fontSize: '15px',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'opacity 150ms ease',
                }}
                className="sidebar-text-action"
              >
                <span style={{ color: '#FFFFFF', display: 'flex' }}>
                  <PlusIcon />
                </span>
                <span>New Conversation</span>
              </button>

              <Link
                href="/dashboard"
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '10px 0',
                  color: '#8E8E93',
                  fontSize: '15px',
                  fontWeight: 400,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  textDecoration: 'none',
                  transition: 'color 150ms ease',
                }}
                className="sidebar-text-action"
              >
                <span style={{ display: 'flex' }}>
                  <HomeIcon />
                </span>
                <span>Dashboard</span>
              </Link>
            </div>

            {/* Conversation List (Clean White Text Rows) */}
            <div style={{ flex: 1, overflowY: 'auto', paddingTop: '8px' }} className="no-scrollbar">
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#8E8E93',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  paddingBottom: '8px',
                }}
              >
                Recent
              </div>

              {loadingConversations ? (
                <div style={{ color: '#8E8E93', fontSize: '14px', padding: '40px 0', textAlign: 'center' }}>
                  Loading conversations...
                </div>
              ) : !Array.isArray(conversations) || conversations.length === 0 ? (
                <div style={{ color: '#8E8E93', fontSize: '14px', padding: '40px 0', textAlign: 'center', lineHeight: 1.6 }}>
                  No past conversations yet.
                </div>
              ) : (
                conversations.map((c) => {
                  const isActive = c.id === activeConversationId
                  const isRenaming = renamingId === c.id
                  const isDeleting = deletingId === c.id

                  if (isRenaming) {
                    return (
                      <div
                        key={c.id}
                        style={{
                          padding: '12px 0',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                        }}
                      >
                        <input
                          type="text"
                          value={renameText}
                          onChange={(e) => setRenameText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveRename(c.id, e)
                            if (e.key === 'Escape') setRenamingId(null)
                          }}
                          autoFocus
                          style={{
                            flex: 1,
                            background: 'transparent',
                            border: 'none',
                            borderBottom: '1px solid #FFFFFF',
                            borderRadius: 0,
                            outline: 'none',
                            color: '#FFFFFF',
                            fontSize: '15px',
                            padding: '4px 0',
                            fontFamily: 'inherit',
                          }}
                        />
                        <button
                          onClick={(e) => handleSaveRename(c.id, e)}
                          title="Save"
                          style={{
                            background: '#FFFFFF',
                            border: 'none',
                            color: '#000000',
                            width: '26px',
                            height: '26px',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                          }}
                        >
                          <CheckIcon />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            setRenamingId(null)
                          }}
                          title="Cancel"
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#8E8E93',
                            width: '26px',
                            height: '26px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            fontSize: '13px',
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    )
                  }

                  return (
                    <div
                      key={c.id}
                      onClick={() => handleSelectConversation(c.id)}
                      style={{
                        padding: '13px 0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        gap: '12px',
                        opacity: isDeleting ? 0.3 : 1,
                        transition: 'opacity 150ms ease',
                      }}
                      className="clean-conversation-row"
                    >
                      <span
                        style={{
                          fontSize: '15px',
                          fontWeight: isActive ? 600 : 400,
                          color: isActive ? '#FFFFFF' : '#8E8E93',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          flex: 1,
                          transition: 'color 150ms ease',
                        }}
                        className="conv-title-text"
                      >
                        {c.title || 'Conversation'}
                      </span>

                      {/* Minimal clean actions on right */}
                      <div
                        className="conv-row-actions"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          flexShrink: 0,
                        }}
                      >
                        <button
                          onClick={(e) => handleStartRename(c.id, c.title, e)}
                          title="Rename"
                          aria-label="Rename conversation"
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#8E8E93',
                            padding: '4px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'color 150ms ease',
                          }}
                          className="conv-icon-btn"
                        >
                          <SmallPencilIcon />
                        </button>

                        <button
                          onClick={(e) => handleDeleteConversation(c.id, e)}
                          title="Delete"
                          aria-label="Delete conversation"
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#8E8E93',
                            padding: '4px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'color 150ms ease',
                          }}
                          className="conv-icon-btn delete-btn"
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Flowing Ambient Keyframe Animations ────────────── */}
      <style>{`
        .starter-prompt-btn:hover {
          background: #1C1F30 !important;
          border-color: rgba(255,255,255,0.15) !important;
        }
        .composer-plus-btn:hover {
          color: #FFFFFF !important;
          background: rgba(255,255,255,0.06) !important;
        }
        .dot-pulse {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #38BDF8;
          display: inline-block;
          animation: dotBounce 1.4s infinite ease-in-out both;
        }
        @keyframes dotBounce {
          0%, 80%, 100% { transform: scale(0); opacity: 0.3; }
          40% { transform: scale(1); opacity: 1; }
        }

        .streaming-cursor {
          display: inline-block;
          width: 7px;
          height: 15px;
          margin-left: 4px;
          vertical-align: -2px;
          background: #38BDF8;
          border-radius: 2px;
          animation: cursorBlink 0.8s infinite cubic-bezier(0.4, 0, 0.6, 1);
        }
        @keyframes cursorBlink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }

        /* ── Full-Bleed Dynamic Fluid Aurora (Blue -> Green -> Orange -> Blue) ── */
        .mitra-fluid-aurora {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 100%;
          pointer-events: none;
          overflow: hidden;
          z-index: 1;
          opacity: 0;
          transition: opacity 1000ms cubic-bezier(0.16, 1, 0.3, 1);
          contain: strict;
        }
        .mitra-fluid-aurora.active {
          opacity: 1;
          transition: opacity 600ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        /* Top Flood Base: Ensures 100% full-width coverage in all corners, notch, and Dynamic Island */
        .aurora-flood-base {
          position: absolute;
          top: calc(-1 * env(safe-area-inset-top, 0px) - 30px);
          left: -10%;
          width: 120%;
          height: 520px;
          background: radial-gradient(ellipse 90% 60% at 50% 0%, rgba(13, 59, 142, 0.9) 0%, rgba(9, 30, 80, 0.55) 50%, transparent 85%);
          filter: blur(40px);
          mask-image: linear-gradient(to bottom, #000 0%, #000 50%, transparent 100%);
          -webkit-mask-image: linear-gradient(to bottom, #000 0%, #000 50%, transparent 100%);
          transform: translateZ(0);
        }
        .mitra-fluid-aurora.active .aurora-flood-base {
          animation: floodBaseColorShift 18s ease-in-out infinite;
        }

        .aurora-liquid-pool {
          position: absolute;
          top: -120px;
          left: -35%;
          width: 170%;
          height: 780px;
          border-radius: 46%;
          filter: blur(65px);
          mask-image: linear-gradient(to bottom, #000 0%, rgba(0,0,0,0.95) 30%, rgba(0,0,0,0.55) 60%, rgba(0,0,0,0.12) 85%, transparent 100%);
          -webkit-mask-image: linear-gradient(to bottom, #000 0%, rgba(0,0,0,0.95) 30%, rgba(0,0,0,0.55) 60%, rgba(0,0,0,0.12) 85%, transparent 100%);
          transform: translateZ(0);
        }

        /* Blue Phase Pool */
        .pool-blue {
          background: 
            radial-gradient(ellipse 75% 55% at 30% 20%, rgba(29, 78, 216, 0.9) 0%, transparent 70%),
            radial-gradient(ellipse 65% 50% at 75% 25%, rgba(37, 99, 235, 0.8) 0%, transparent 65%),
            radial-gradient(ellipse 85% 60% at 50% 15%, rgba(13, 59, 142, 0.95) 0%, transparent 75%);
          opacity: 1;
        }
        .mitra-fluid-aurora.active .pool-blue {
          animation: fluidBlueCycle 18s ease-in-out infinite;
        }

        /* Green Phase Pool */
        .pool-green {
          background: 
            radial-gradient(ellipse 70% 55% at 65% 22%, rgba(16, 185, 129, 0.85) 0%, transparent 68%),
            radial-gradient(ellipse 60% 50% at 30% 28%, rgba(5, 150, 105, 0.75) 0%, transparent 65%),
            radial-gradient(ellipse 80% 55% at 50% 18%, rgba(52, 211, 153, 0.5) 0%, transparent 72%);
          opacity: 0;
        }
        .mitra-fluid-aurora.active .pool-green {
          animation: fluidGreenCycle 18s ease-in-out infinite;
        }

        /* Orange Phase Pool */
        .pool-orange {
          background: 
            radial-gradient(ellipse 75% 55% at 40% 20%, rgba(249, 115, 22, 0.85) 0%, transparent 70%),
            radial-gradient(ellipse 65% 50% at 70% 26%, rgba(217, 119, 6, 0.75) 0%, transparent 65%),
            radial-gradient(ellipse 80% 55% at 50% 15%, rgba(245, 158, 11, 0.6) 0%, transparent 72%);
          opacity: 0;
        }
        .mitra-fluid-aurora.active .pool-orange {
          animation: fluidOrangeCycle 18s ease-in-out infinite;
        }

        /* Ambient Highlight Core */
        .aurora-liquid-highlight {
          position: absolute;
          top: -60px;
          left: -15%;
          width: 130%;
          height: 500px;
          background: radial-gradient(ellipse 60% 40% at 50% 20%, rgba(255, 255, 255, 0.12) 0%, rgba(56, 189, 248, 0.25) 35%, transparent 70%);
          filter: blur(50px);
          mask-image: linear-gradient(to bottom, #000 0%, rgba(0,0,0,0.8) 40%, transparent 100%);
          -webkit-mask-image: linear-gradient(to bottom, #000 0%, rgba(0,0,0,0.8) 40%, transparent 100%);
          transform: translateZ(0);
        }
        .mitra-fluid-aurora.active .aurora-liquid-highlight {
          animation: highlightBreathe 6s ease-in-out infinite alternate;
        }

        /* ── Dynamic Fluid Keyframes (Blue -> Green -> Orange -> Blue) ── */
        @keyframes floodBaseColorShift {
          0%, 100% {
            background: radial-gradient(ellipse 90% 60% at 50% 0%, rgba(13, 59, 142, 0.85) 0%, rgba(9, 30, 80, 0.5) 50%, transparent 85%);
          }
          33% {
            background: radial-gradient(ellipse 90% 60% at 50% 0%, rgba(5, 150, 105, 0.8) 0%, rgba(6, 78, 59, 0.45) 50%, transparent 85%);
          }
          66% {
            background: radial-gradient(ellipse 90% 60% at 50% 0%, rgba(194, 65, 12, 0.8) 0%, rgba(124, 45, 18, 0.45) 50%, transparent 85%);
          }
        }

        @keyframes fluidBlueCycle {
          0% {
            opacity: 1;
            transform: scale(1) translate(0, 0) rotate(0deg);
          }
          22% {
            opacity: 0.85;
            transform: scale(1.08) translate(-25px, 15px) rotate(1.5deg);
          }
          33% {
            opacity: 0.15;
            transform: scale(1.04) translate(20px, 10px) rotate(-1deg);
          }
          45% {
            opacity: 0;
            transform: scale(0.96) translate(30px, -10px) rotate(-2deg);
          }
          75% {
            opacity: 0.1;
            transform: scale(1.02) translate(-15px, 20px) rotate(1deg);
          }
          88% {
            opacity: 0.8;
            transform: scale(1.06) translate(-10px, 10px) rotate(0.5deg);
          }
          100% {
            opacity: 1;
            transform: scale(1) translate(0, 0) rotate(0deg);
          }
        }

        @keyframes fluidGreenCycle {
          0% {
            opacity: 0;
            transform: scale(0.96) translate(25px, -15px) rotate(-1.5deg);
          }
          18% {
            opacity: 0.3;
            transform: scale(1.02) translate(-10px, 10px) rotate(0.8deg);
          }
          33% {
            opacity: 1;
            transform: scale(1.08) translate(-20px, 20px) rotate(1.8deg);
          }
          50% {
            opacity: 0.6;
            transform: scale(1.04) translate(15px, 10px) rotate(-1deg);
          }
          62% {
            opacity: 0.05;
            transform: scale(0.95) translate(30px, -10px) rotate(-2deg);
          }
          100% {
            opacity: 0;
            transform: scale(0.96) translate(25px, -15px) rotate(-1.5deg);
          }
        }

        @keyframes fluidOrangeCycle {
          0% {
            opacity: 0;
            transform: scale(0.95) translate(-20px, 15px) rotate(1.5deg);
          }
          42% {
            opacity: 0.05;
            transform: scale(0.98) translate(15px, -10px) rotate(-1deg);
          }
          55% {
            opacity: 0.65;
            transform: scale(1.04) translate(-15px, 15px) rotate(1deg);
          }
          66% {
            opacity: 1;
            transform: scale(1.1) translate(-25px, 20px) rotate(2deg);
          }
          82% {
            opacity: 0.55;
            transform: scale(1.03) translate(20px, 10px) rotate(-1.2deg);
          }
          95% {
            opacity: 0.08;
            transform: scale(0.96) translate(10px, -15px) rotate(-0.5deg);
          }
          100% {
            opacity: 0;
            transform: scale(0.95) translate(-20px, 15px) rotate(1.5deg);
          }
        }

        @keyframes highlightBreathe {
          0% { transform: scale(0.95) translate(0, 0); opacity: 0.5; }
          50% { transform: scale(1.12) translate(15px, 12px); opacity: 0.85; }
          100% { transform: scale(0.98) translate(-15px, 8px); opacity: 0.6; }
        }

        /* ── Welcome Screen Clearly Visible Deep Blue Fluid Glow (Rises from bottom, wrapping under composer) ── */
        .welcome-bottom-glow-container {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 520px;
          pointer-events: none;
          overflow: hidden;
          z-index: 1;
          opacity: 1;
          transition: opacity 800ms cubic-bezier(0.16, 1, 0.3, 1);
          contain: strict;
        }
        .welcome-bottom-flood-base {
          position: absolute;
          bottom: -70px;
          left: -15%;
          width: 130%;
          height: 550px;
          background: radial-gradient(ellipse 110% 85% at 50% 100%, rgba(13, 59, 142, 0.95) 0%, rgba(29, 78, 216, 0.78) 32%, rgba(10, 37, 95, 0.45) 60%, transparent 85%);
          filter: blur(42px);
          mask-image: linear-gradient(to top, #000 0%, #000 25%, rgba(0,0,0,0.65) 60%, transparent 100%);
          -webkit-mask-image: linear-gradient(to top, #000 0%, #000 25%, rgba(0,0,0,0.65) 60%, transparent 100%);
          animation: bottomGlowPulse 8s ease-in-out infinite alternate;
          transform: translateZ(0);
        }
        .welcome-bottom-liquid-pool {
          position: absolute;
          bottom: -70px;
          left: -25%;
          width: 150%;
          height: 520px;
          border-radius: 46%;
          background: 
            radial-gradient(ellipse 75% 60% at 35% 100%, rgba(29, 78, 216, 0.88) 0%, transparent 68%),
            radial-gradient(ellipse 70% 55% at 68% 95%, rgba(37, 99, 235, 0.78) 0%, transparent 62%);
          filter: blur(55px);
          mask-image: linear-gradient(to top, #000 0%, rgba(0,0,0,0.95) 28%, rgba(0,0,0,0.45) 65%, transparent 100%);
          -webkit-mask-image: linear-gradient(to top, #000 0%, rgba(0,0,0,0.95) 28%, rgba(0,0,0,0.45) 65%, transparent 100%);
          animation: bottomLiquidMorph 9s ease-in-out infinite alternate;
          transform: translateZ(0);
        }
        .welcome-bottom-sapphire-accent {
          position: absolute;
          bottom: -40px;
          left: 20%;
          width: 60%;
          height: 340px;
          background: radial-gradient(ellipse 60% 50% at 50% 100%, rgba(56, 189, 248, 0.42) 0%, rgba(29, 78, 216, 0.25) 45%, transparent 75%);
          filter: blur(45px);
          animation: bottomSapphireBreathe 6.5s ease-in-out infinite alternate;
          transform: translateZ(0);
        }
        @keyframes bottomGlowPulse {
          0% { transform: scale(1) translate(0, 0); opacity: 0.85; }
          50% { transform: scale(1.06) translate(10px, -8px); opacity: 1; }
          100% { transform: scale(0.96) translate(-10px, 5px); opacity: 0.9; }
        }
        @keyframes bottomLiquidMorph {
          0% { transform: scale(1) translate(0, 0) rotate(0deg); }
          50% { transform: scale(1.1) translate(-20px, -15px) rotate(1.5deg); }
          100% { transform: scale(0.95) translate(20px, 10px) rotate(-1.5deg); }
        }
        @keyframes bottomSapphireBreathe {
          0% { transform: scale(0.95) translate(-15px, 0); opacity: 0.7; }
          50% { transform: scale(1.12) translate(15px, -10px); opacity: 1; }
          100% { transform: scale(1) translate(-5px, 5px); opacity: 0.8; }
        }

        /* ── Full-Screen Minimal Sidebar Hover & Interactive Styles ── */
        .apple-close-circle:hover {
          background: #2C2C2E !important;
          color: #FFFFFF !important;
        }
        .sidebar-text-action:hover {
          color: #FFFFFF !important;
          opacity: 0.9;
        }
        .clean-conversation-row:hover .conv-title-text {
          color: #FFFFFF !important;
        }
        .conv-row-actions {
          opacity: 0.5;
          transition: opacity 150ms ease;
        }
        .clean-conversation-row:hover .conv-row-actions {
          opacity: 1;
        }
        .conv-icon-btn:hover {
          color: #FFFFFF !important;
        }
        .conv-icon-btn.delete-btn:hover {
          color: #EF4444 !important;
        }
      `}</style>
      {/* ── Live Visual Context Camera Preview (Visible only when active; permanently mounted for instant capture) ── */}
      <div
        aria-live="polite"
        style={
          isCameraActive || isAnalyzingVisual
            ? {
                position: 'fixed',
                top: '68px',
                right: '16px',
                width: '168px',
                borderRadius: '14px',
                overflow: 'hidden',
                background: 'rgba(13, 17, 23, 0.92)',
                border: '1px solid rgba(52, 211, 153, 0.35)',
                boxShadow: '0 12px 32px rgba(0, 0, 0, 0.45)',
                zIndex: 45,
                backdropFilter: 'blur(12px)',
              }
            : {
                position: 'fixed',
                top: 0,
                left: 0,
                width: '640px',
                height: '480px',
                pointerEvents: 'none',
                opacity: 0.001,
                zIndex: -1,
              }
        }
      >
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          width={640}
          height={480}
          style={
            isCameraActive || isAnalyzingVisual
              ? {
                  width: '100%',
                  height: '108px',
                  objectFit: 'cover',
                  transform: 'scaleX(-1)',
                  display: 'block',
                  background: '#05070B',
                }
              : {
                  width: '640px',
                  height: '480px',
                }
          }
        />
        {(isCameraActive || isAnalyzingVisual) && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '6px',
              padding: '6px 8px',
              fontSize: '11px',
              color: '#E2E8F0',
              background: 'rgba(15, 23, 42, 0.95)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: 0 }}>
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '999px',
                  background: isAnalyzingVisual ? '#38BDF8' : '#34D399',
                  flexShrink: 0,
                }}
              />
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {isAnalyzingVisual ? 'Analyzing...' : 'Visual Context Active'}
              </span>
            </div>
            <button
              type="button"
              aria-label="Turn off camera"
              onClick={() => {
                stopCameraSession()
                setSettingMode('OFF')
              }}
              style={{
                background: 'rgba(239, 68, 68, 0.16)',
                color: '#FCA5A5',
                border: '1px solid rgba(239, 68, 68, 0.35)',
                borderRadius: '6px',
                padding: '2px 6px',
                fontSize: '10px',
                fontWeight: 600,
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              Off
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Minimalist SVG Icons ────────────────────────────────────

function AppleCloseIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}

function ChatBubbleIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  )
}

function SmallPencilIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function MitraFourPointSparkIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="mitraSparkGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="30%" stopColor="#FBBF24" />
          <stop offset="65%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
      </defs>
      <path
        d="M12 2C12 7.52285 7.52285 12 2 12C7.52285 12 12 16.4771 12 22C12 16.4771 16.4771 12 22 12C16.4771 12 12 7.52285 12 2Z"
        fill="url(#mitraSparkGradient)"
      />
    </svg>
  )
}

function MenuLinesIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="4" y1="9" x2="20" y2="9" />
      <line x1="4" y1="15" x2="20" y2="15" />
    </svg>
  )
}

function EditPenIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </svg>
  )
}

function ThreeDotsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="1.5" />
      <circle cx="18" cy="12" r="1.5" />
      <circle cx="6" cy="12" r="1.5" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  )
}

function SendArrowIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="19" x2="12" y2="5" />
      <polyline points="5 12 12 5 19 12" />
    </svg>
  )
}

function StopSquareIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <rect x="4" y="4" width="16" height="16" rx="3" />
    </svg>
  )
}

function SparkleGeminiIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#A78BFA" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M4.93 19.07l14.14-14.14" />
    </svg>
  )
}

function CopyIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  )
}

function CameraContextIcon({ active = false }: { active?: boolean }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={active ? '#38BDF8' : '#94A3B8'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  )
}

function ClearChatIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  )
}

function HomeIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  )
}
