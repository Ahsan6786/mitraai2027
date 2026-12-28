// ============================================================
// MITRA AI 2.0 — Chat API Route
// POST /api/chat
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { MitraEngine } from '@/lib/ai/mitra'
import type { StructuredEmotionalSignal } from '@/lib/emotion/types'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_MESSAGE_LENGTH = 4000

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate user
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Authentication required. Please sign in.' },
        { status: 401 }
      )
    }

    const { userId } = session

    // 2. Parse & validate request payload
    const body = await request.json().catch(() => ({}))
    const rawMessage = typeof body.message === 'string' ? body.message.trim() : ''
    const conversationId = typeof body.conversationId === 'string' ? body.conversationId.trim() : null
    
    // Optional structured emotional context (sanitized)
    let emotionalSignal: StructuredEmotionalSignal | null = null
    if (body.emotionalContext && typeof body.emotionalContext === 'object') {
      const ec = body.emotionalContext
      if (typeof ec.expression === 'string' && typeof ec.confidence === 'number') {
        emotionalSignal = {
          expression: ec.expression,
          confidence: Math.max(0, Math.min(1, ec.confidence)),
          durationSeconds: typeof ec.durationSeconds === 'number' ? Math.max(0, ec.durationSeconds) : 1,
          affectTrend: ec.affectTrend,
          timestamp: Date.now(),
          cameraAttempted: typeof ec.cameraAttempted === 'boolean' ? ec.cameraAttempted : undefined,
          cameraAvailable: typeof ec.cameraAvailable === 'boolean' ? ec.cameraAvailable : undefined,
          faceDetected: typeof ec.faceDetected === 'boolean' ? ec.faceDetected : undefined,
          indicators: ec.indicators && typeof ec.indicators === 'object' ? ec.indicators : undefined,
          cameraPaused: typeof ec.cameraPaused === 'boolean' ? ec.cameraPaused : undefined,
          gestureContext: ec.gestureContext && typeof ec.gestureContext === 'object' ? ec.gestureContext : undefined,
          visualDecision: typeof ec.visualDecision === 'string' ? ec.visualDecision : undefined,
          humanContext: ec.humanContext && typeof ec.humanContext === 'object' ? ec.humanContext : undefined,
        }
      }
    }

    // Optional camera snapshot for Gemini multimodal (validated + size-capped)
    let visualSnapshot: { base64: string; mimeType: string } | null = null
    if (
      body.visualSnapshot &&
      typeof body.visualSnapshot === 'object' &&
      typeof body.visualSnapshot.base64 === 'string' &&
      body.visualSnapshot.base64.length > 0 &&
      body.visualSnapshot.base64.length < 5_000_000 // ~3.75MB raw — safety cap
    ) {
      visualSnapshot = {
        base64: body.visualSnapshot.base64,
        mimeType: typeof body.visualSnapshot.mimeType === 'string' ? body.visualSnapshot.mimeType : 'image/jpeg',
      }
      console.log(`[VISUAL CONTEXT API] snapshot received: ${Math.round(visualSnapshot.base64.length * 0.75 / 1024)}KB, mimeType: ${visualSnapshot.mimeType}`)
    }

    if (!rawMessage) {
      return NextResponse.json(
        { success: false, error: 'Message cannot be empty.' },
        { status: 400 }
      )
    }

    if (rawMessage.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json(
        {
          success: false,
          error: `Message exceeds maximum allowed length of ${MAX_MESSAGE_LENGTH} characters.`,
        },
        { status: 400 }
      )
    }

    // 3. Delegate to Mitra Engine
    const { stream } = await MitraEngine.streamChat(
      userId,
      rawMessage,
      conversationId,
      emotionalSignal,
      visualSnapshot
    )

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    })
  } catch (error: unknown) {
    console.error('[CHAT API ERROR]', error)
    const message = error instanceof Error ? error.message : 'An unexpected error occurred.'
    const status = message.includes('Rate limit') ? 429 : message.includes('unauthorized') ? 404 : 500

    return NextResponse.json(
      {
        success: false,
        error: message.includes('API_KEY')
          ? 'Mitra service is currently being configured.'
          : message,
      },
      { status }
    )
  }
}
