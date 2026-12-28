// ============================================================
// MITRA AI 2.0 — Rolling Conversation Summarizer
// ============================================================

import { db } from '@/lib/db'
import { getGeminiClient, getGeminiModel, getChatLatencyConfig } from './gemini'

const SUMMARY_SYSTEM_PROMPT = `You are a conversation summarizer for an AI companion called Mitra.
Your job is to produce a compact, dense, high-information summary of the conversation so far.

PRESERVE:
- Main subjects & projects discussed (e.g. "User is building an AI mental wellness app named Mitra with PostgreSQL")
- Key decisions, preferences, and facts established
- Important people, tools, or problems mentioned
- Unresolved questions, pending tasks, or ongoing dilemmas
- General emotional context & shifts

FORMAT:
Write a dense 3-5 bullet point summary.
Do NOT include greetings or small talk.
Keep it strictly under 150 words.

Example:
- Project: User is building 'Mitra AI', an empathetic companion app using Next.js & PostgreSQL.
- Current Problem: Encountering connection and schema issues with the database.
- Decisions: Decided to use Prisma ORM for migrations and sliding-window rate limiting.
- Emotional State: Felt stressed earlier about deadlines, now feeling focused on resolving the bug.`

const SUMMARY_TRIGGER_THRESHOLD = 8 // Summarize after 8 messages

/**
 * Asynchronously updates the rolling summary for a conversation when it grows long
 */
export async function updateConversationSummaryIfNeeded(
  conversationId: string,
  userId: string
): Promise<void> {
  try {
    const conversation = await db.conversation.findFirst({
      where: { id: conversationId, userId },
      select: {
        id: true,
        summary: true,
        _count: {
          select: { messages: true },
        },
      },
    })

    if (!conversation) return

    const totalMessages = conversation._count.messages
    if (totalMessages < SUMMARY_TRIGGER_THRESHOLD) {
      return
    }

    // Fetch messages to summarize (take up to 30 messages)
    const messages = await db.message.findMany({
      where: { conversationId, userId },
      orderBy: { createdAt: 'asc' },
      take: 30,
      select: {
        role: true,
        content: true,
      },
    })

    if (messages.length < SUMMARY_TRIGGER_THRESHOLD) {
      return
    }

    const transcript = messages
      .map((m) => `${m.role === 'USER' ? 'User' : 'Mitra'}: ${m.content.slice(0, 300)}`)
      .join('\n')

    const ai = getGeminiClient()
    const model = getGeminiModel()

    const response = await ai.models.generateContent({
      model,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `Previous Summary:\n${conversation.summary || 'None'}\n\nRecent Conversation Messages:\n${transcript}\n\nGenerate an updated rolling summary:`,
            },
          ],
        },
      ],
      config: {
        systemInstruction: SUMMARY_SYSTEM_PROMPT,
        temperature: 0.1,
        maxOutputTokens: 300,
        ...getChatLatencyConfig(model),
      },
    })

    const newSummary = response.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
    if (newSummary && newSummary.length > 20) {
      await db.conversation.update({
        where: { id: conversationId },
        data: { summary: newSummary },
      })
    }
  } catch (err) {
    console.error('[CONVERSATION SUMMARY ERROR]', err)
  }
}
