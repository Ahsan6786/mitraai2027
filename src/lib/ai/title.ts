// ============================================================
// MITRA AI 2.0 — AI Conversation Title Generator
// ============================================================

import { db } from '@/lib/db'
import { getGeminiClient, getGeminiModel, getChatLatencyConfig } from './gemini'

const TITLE_SYSTEM_PROMPT = `You are a concise conversation title generator for an AI mental wellness and companion app.
Generate a short, meaningful, high-clarity title (2 to 4 words max) summarizing the conversation topic or essence.
Never use generic labels like "New Conversation", "Chat with Mitra", "Hy", "Hello", "Question", or vulgarities.
If the message is just a simple greeting or casual opener, generate titles like "Casual Check-in", "Daily Catchup", or "Friendly Hello".
Do not use quotation marks, punctuation, or trailing periods.
Output ONLY the clean title text.`

export function generateFallbackTitle(firstMessage: string): string {
  const cleaned = firstMessage
    .replace(/[^\w\s]/gi, '')
    .trim()
    .split(/\s+/)
    .slice(0, 4)
    .join(' ')

  if (!cleaned || /^(hy|hi|hello|hey|test|sup)$/i.test(cleaned)) {
    return 'Casual Check-in'
  }
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
}

/**
 * Asynchronously generates a crisp, intelligent AI title for conversations
 */
export async function updateConversationTitleIfNeeded(
  conversationId: string,
  userId: string,
  userMessage: string
): Promise<void> {
  try {
    const conversation = await db.conversation.findFirst({
      where: { id: conversationId, userId },
      select: {
        title: true,
        messages: {
          select: { role: true, content: true },
          take: 4,
          orderBy: { createdAt: 'asc' },
        },
      },
    })

    if (!conversation) return

    // Update if conversation still has default placeholder or short initial title
    const isPlaceholder =
      conversation.title === 'New Conversation' ||
      conversation.title === 'Conversation' ||
      /^(hy|hi|hello|hey)$/i.test(conversation.title) ||
      conversation.messages.length <= 3

    if (isPlaceholder) {
      const messagesContext = conversation.messages
        .map((m) => `${m.role === 'USER' ? 'User' : 'Mitra'}: ${m.content.slice(0, 200)}`)
        .join('\n')

      const promptText = `Conversation snippet:\n${messagesContext || `User: ${userMessage.slice(0, 300)}`}\n\nGenerate a crisp 2 to 4 word title:`

      try {
        const ai = getGeminiClient()
        const model = getGeminiModel()

        const response = await ai.models.generateContent({
          model,
          contents: [{ role: 'user', parts: [{ text: promptText }] }],
          config: {
            systemInstruction: TITLE_SYSTEM_PROMPT,
            temperature: 0.3,
            maxOutputTokens: 30,
            ...getChatLatencyConfig(model),
          },
        })

        const rawTitle = response.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
        if (rawTitle && rawTitle.length >= 2) {
          const cleanTitle = rawTitle
            .replace(/^["'`]|["'`]$/g, '')
            .replace(/[.\n\r]/g, '')
            .trim()
            .slice(0, 60)

          if (cleanTitle && !/^(new conversation|untitled|chat)$/i.test(cleanTitle)) {
            await db.conversation.update({
              where: { id: conversationId },
              data: { title: cleanTitle },
            })
            return
          }
        }
      } catch (geminiErr) {
        console.warn('[AI TITLE GEMINI FALLBACK]', geminiErr)
      }

      // Fallback
      const fallback = generateFallbackTitle(userMessage)
      await db.conversation.update({
        where: { id: conversationId },
        data: { title: fallback },
      })
    }
  } catch (error) {
    console.error('[TITLE GENERATION ERROR]', error)
  }
}
