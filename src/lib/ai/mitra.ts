// ============================================================
// MITRA AI 2.0 — Mitra Conversational Engine Coordinator
// ============================================================

import { getChatLatencyConfig, getGeminiClient, getGeminiModel } from './gemini'
import { assembleChatContext, type AssembledChatContext } from './context'
import { checkRateLimit } from './rate-limit'
import { extractAndPersistUserContext } from '@/lib/memory'
import { updateConversationSummaryIfNeeded } from './summary'
import { updateConversationTitleIfNeeded } from './title'
import { CRISIS_RESOURCES } from './safety'

import { db } from '@/lib/db'
import type { StructuredEmotionalSignal } from '@/lib/emotion/types'

export interface ChatStreamInitEvent {
  type: 'init'
  conversationId: string
  isCrisis: boolean
  suggestResources: boolean
  resources?: typeof CRISIS_RESOURCES
}

export interface ChatStreamChunkEvent {
  type: 'chunk'
  text: string
}

export interface ChatStreamDoneEvent {
  type: 'done'
  conversationId: string
  metrics?: {
    ttftMs: number
    totalDurationMs: number
  }
}

export interface ChatStreamErrorEvent {
  type: 'error'
  error: string
}

export type ChatStreamEvent =
  | ChatStreamInitEvent
  | ChatStreamChunkEvent
  | ChatStreamDoneEvent
  | ChatStreamErrorEvent

export class MitraEngine {
  /**
   * Executes a streaming chat session with Mitra
   */
  static async streamChat(
    userId: string,
    rawMessage: string,
    existingConversationId: string | null,
    emotionalSignal?: StructuredEmotionalSignal | null,
    visualSnapshot?: { base64: string; mimeType: string } | null
  ): Promise<{ stream: ReadableStream; conversationId: string }> {
    const startTime = Date.now()
    let firstTokenTime: number | null = null

    // 1. Rate Limiting Check
    const rateLimit = checkRateLimit(userId, 35, 60 * 1000)
    if (!rateLimit.allowed) {
      throw new Error(rateLimit.error || 'Rate limit exceeded.')
    }

    // 2. Resolve or Create Conversation
    let conversationId = existingConversationId
    if (conversationId) {
      const existing = await db.conversation.findFirst({
        where: { id: conversationId, userId },
        select: { id: true },
      })
      if (!existing) {
        throw new Error('Conversation not found or unauthorized.')
      }
    } else {
      const newConv = await db.conversation.create({
        data: {
          userId,
          title: 'New Conversation',
        },
        select: { id: true },
      })
      conversationId = newConv.id
    }

    // 3 & 4. Save User Message and Assemble Context Window CONCURRENTLY for minimum latency
    const [, context]: [unknown, AssembledChatContext] = await Promise.all([
      db.message.create({
        data: {
          conversationId,
          userId,
          role: 'USER',
          content: rawMessage,
        },
      }),
      assembleChatContext(
        userId,
        conversationId,
        rawMessage,
        emotionalSignal,
        visualSnapshot
      ),
    ])

    // 5. Initialize Gemini Stream with lowest-latency thinking config & crisp response budget
    const ai = getGeminiClient()
    const model = getGeminiModel()
    const wantsDetailedReply = /\b(explain|detail|detailed|step\s+by\s+step|in\s+depth|code|tutorial|list\s+all)\b/i.test(rawMessage)
    const maxOutputTokens = wantsDetailedReply
      ? 480
      : visualSnapshot || emotionalSignal?.gestureContext
        ? 140
        : 220

    const responseStream = await ai.models.generateContentStream({
      model,
      contents: context.contents,
      config: {
        systemInstruction: context.systemInstruction,
        temperature: 0.7,
        maxOutputTokens,
        ...getChatLatencyConfig(model),
      },
    })

    // 6. Build Stream response
    const encoder = new TextEncoder()
    const targetConversationId = conversationId

    const stream = new ReadableStream({
      async start(controller) {
        let fullAssistantReply = ''

        // Emit Init event
        const initPayload: ChatStreamInitEvent = {
          type: 'init',
          conversationId: targetConversationId,
          isCrisis: context.isCrisis,
          suggestResources: context.suggestResources,
          resources: context.suggestResources ? CRISIS_RESOURCES : undefined,
        }
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(initPayload)}\n\n`))

        try {
          for await (const chunk of responseStream) {
            const text = chunk.text || ''
            if (text) {
              if (firstTokenTime === null) {
                firstTokenTime = Date.now()
              }
              fullAssistantReply += text
              const chunkPayload: ChatStreamChunkEvent = {
                type: 'chunk',
                text,
              }
              controller.enqueue(encoder.encode(`data: ${JSON.stringify(chunkPayload)}\n\n`))
            }
          }

          const endTime = Date.now()
          const ttftMs = firstTokenTime ? firstTokenTime - startTime : 0
          const totalDurationMs = endTime - startTime

          // Emit Done event
          const donePayload: ChatStreamDoneEvent = {
            type: 'done',
            conversationId: targetConversationId,
            metrics: {
              ttftMs,
              totalDurationMs,
            },
          }
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(donePayload)}\n\n`))
          controller.close()

          // 7. Background Persistence & Post-processing (Async / Non-blocking)
          if (fullAssistantReply.trim()) {
            try {
              await db.$transaction(async (tx) => {
                const conv = await tx.conversation.findUnique({
                  where: { id: targetConversationId },
                  select: { id: true },
                })
                if (!conv) return

                await tx.message.create({
                  data: {
                    conversationId: targetConversationId,
                    userId,
                    role: 'ASSISTANT',
                    content: fullAssistantReply.trim(),
                    metadata: JSON.stringify({
                      model,
                      ttftMs,
                      totalDurationMs,
                      isCrisis: context.isCrisis,
                      usedEmotionalContext: Boolean(emotionalSignal),
                    }),
                  },
                })

                await tx.conversation.update({
                  where: { id: targetConversationId },
                  data: { lastMessageAt: new Date() },
                })
              })

              // Async Background Tasks:
              // 1. Intelligent Title Generation
              updateConversationTitleIfNeeded(targetConversationId, userId, rawMessage).catch((e) =>
                console.error('[BG TITLE ERROR]', e)
              )

              // 2. High-Value Memory & Emotional Event Extraction
              extractAndPersistUserContext(userId, targetConversationId, rawMessage).catch((e) =>
                console.error('[BG MEMORY ERROR]', e)
              )


              // 3. Rolling Conversation Summarization
              updateConversationSummaryIfNeeded(targetConversationId, userId).catch((e) =>
                console.error('[BG SUMMARY ERROR]', e)
              )
            } catch (persistErr) {
              console.error('[MESSAGE PERSISTENCE ERROR]', persistErr)
            }
          }
        } catch (streamError) {
          console.error('[MITRA STREAM ERROR]', streamError)
          const errorPayload: ChatStreamErrorEvent = {
            type: 'error',
            error: 'Connection interrupted while streaming response.',
          }
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(errorPayload)}\n\n`))
          controller.close()
        }
      },
    })

    return { stream, conversationId }
  }
}
