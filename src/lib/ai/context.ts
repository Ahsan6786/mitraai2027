// ============================================================
// MITRA AI 2.0 — High-Speed Context Window Assembler
// ============================================================

import { db } from '@/lib/db'
import { buildMitraSystemPrompt } from './prompts'
import { checkMessageSafety } from './safety'
import { getPersonalizedUserContext } from '@/lib/memory'
import type { StructuredEmotionalSignal } from '@/lib/emotion/types'

export interface GeminiContentPart {
  text?: string
  inlineData?: {
    mimeType: string
    data: string // pure base64, no data-URL prefix
  }
}

export interface GeminiContentMessage {
  role: 'user' | 'model'
  parts: GeminiContentPart[]
}

export interface AssembledChatContext {
  systemInstruction: string
  contents: GeminiContentMessage[]
  isCrisis: boolean
  suggestResources: boolean
  companionName: string
  userName: string
}

const RECENT_MESSAGES_LIMIT = 14

export async function assembleChatContext(
  userId: string,
  conversationId: string,
  currentMessage: string,
  emotionalSignal?: StructuredEmotionalSignal | null,
  visualSnapshot?: { base64: string; mimeType: string } | null
): Promise<AssembledChatContext> {
  // 1. Run safety check instantly (zero IO overhead)
  const safety = checkMessageSafety(currentMessage)

  // 2. Fetch User Profile, Conversation Summary, Recent Messages, Memories, and Emotional Events in ONE parallel batch
  const [profile, conversation, recentMessages, allMemories, recentEmotionalEvents] = await Promise.all([
    db.userProfile.findUnique({
      where: { userId },
      select: {
        displayName: true,
        companionName: true,
        preferredLanguage: true,
      },
    }),
    db.conversation.findUnique({
      where: { id: conversationId },
      select: {
        summary: true,
      },
    }),
    db.message.findMany({
      where: { conversationId, userId },
      orderBy: { createdAt: 'desc' },
      take: RECENT_MESSAGES_LIMIT,
      select: {
        role: true,
        content: true,
      },
    }),
    db.memory.findMany({
      where: { userId },
      orderBy: [{ importance: 'desc' }, { createdAt: 'desc' }],
      take: 40,
    }),
    db.emotionalEvent.findMany({
      where: {
        userId,
        isImportant: true,
        createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }, // Last 30 days
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
  ])

  const userName = profile?.displayName || 'Friend'
  const companionName = profile?.companionName || 'Mitra'
  const preferredLanguage = profile?.preferredLanguage || 'en'
  const conversationSummary = conversation?.summary || null

  // 3. Extract recent message snippets for memory relevance scoring
  const recentHistoryTexts = recentMessages
    .slice(0, 4)
    .map((m) => m.content)

  // 4. Retrieve Personalized Memories, Communication Preferences & Time-Aware Emotional History (using prefetched data)
  const personalizedContext = await getPersonalizedUserContext(
    userId,
    currentMessage,
    recentHistoryTexts,
    {
      memories: allMemories,
      emotionalEvents: recentEmotionalEvents,
    }
  )

  // 5. Build system prompt with all personalized layers
  const systemInstruction = buildMitraSystemPrompt({
    userName,
    companionName,
    preferredLanguage,
    conversationSummary,
    identityAndPreferences: personalizedContext.identityAndPreferences,
    communicationStyleGuidelines: personalizedContext.communicationStyleGuidelines,
    memories: personalizedContext.relevantMemories,
    emotionalHistory: personalizedContext.emotionalHistory,
    crisisMode: safety.isCrisis && safety.severity === 'high',
    emotionalSignal: safety.isCrisis ? null : emotionalSignal,
    // Tell the prompt builder whether a real camera image is included in this request
    hasVisualSnapshot: Boolean(visualSnapshot?.base64),
  })

  // 6. Format previous messages in chronological order (dedup current message if already persisted)
  const newestFirst = [...recentMessages]
  if (
    newestFirst.length > 0 &&
    newestFirst[0].role === 'USER' &&
    newestFirst[0].content === currentMessage
  ) {
    newestFirst.shift()
  }
  const history = newestFirst.reverse()
  const contents: GeminiContentMessage[] = []

  for (const msg of history) {
    if (msg.role === 'USER') {
      contents.push({
        role: 'user',
        parts: [{ text: msg.content }],
      })
    } else if (msg.role === 'ASSISTANT') {
      contents.push({
        role: 'model',
        parts: [{ text: msg.content }],
      })
    }
  }

  // 7. Append current user message
  // If a visual snapshot was provided, include it as an inlineData multimodal part
  // so Gemini can actually see the camera frame and respond accurately.
  const currentUserParts: GeminiContentPart[] = [{ text: currentMessage }]
  if (visualSnapshot?.base64) {
    currentUserParts.push({
      inlineData: {
        mimeType: visualSnapshot.mimeType,
        data: visualSnapshot.base64,
      },
    })
    console.log(
      `[CONTEXT ASSEMBLER] multimodal image part injected: ${Math.round(visualSnapshot.base64.length * 0.75 / 1024)}KB — model will receive image`
    )
  }
  contents.push({
    role: 'user',
    parts: currentUserParts,
  })

  return {
    systemInstruction,
    contents,
    isCrisis: safety.isCrisis,
    suggestResources: safety.suggestResources,
    companionName,
    userName,
  }
}
