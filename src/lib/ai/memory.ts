// ============================================================
// MITRA AI 2.0 — Intelligent Long-Term Memory System
// ============================================================

import { db } from '@/lib/db'
import { getGeminiClient, getGeminiModel, getChatLatencyConfig } from './gemini'
import type { MemoryType } from '@/lib/memory/types'

export interface ExtractedMemory {
  content: string
  memoryType: MemoryType
  importance: number
}

const MEMORY_EXTRACTION_PROMPT = `You are a memory extractor for an AI companion called Mitra.
Your job is to analyze the user's message and determine if there is any permanent, high-value personal context worth remembering long-term.

WHAT TO REMEMBER (High-Value):
- User's name, preferred nicknames, identity
- Core goals, milestones, upcoming events (interviews, exams, trips, projects)
- Specific projects, tools, or subjects the user is building or working on (e.g. "I'm building an AI app called Mitra", "I use PostgreSQL")
- Important people mentioned (spouse, kids, boss, close friends, parents)
- Explicit preferences ("I prefer Hinglish", "I like step-by-step answers", "remember that I'm vegan")
- Recurring chronic struggles or emotional insights ("I struggle with public speaking", "I get anxious before exams")
- Things the user explicitly asks Mitra to remember ("Please remember that...", "Don't forget...")

WHAT NOT TO REMEMBER (Ephemeral / Low-Value):
- Casual greetings ("Hi", "How are you")
- Temporary ephemeral states ("I'm eating an apple", "it's raining outside")
- Factual queries, jokes, math, coding assistance questions without personal disclosures
- Transient emotions that aren't recurring patterns ("I feel tired right now")

If there is NOTHING worth remembering, return an empty array: []
If there are memories worth remembering, return JSON:
[
  {
    "content": "User works as a software engineer at a startup.",
    "memoryType": "FACT",
    "importance": 3
  }
]

Allowed memoryType: "FACT" | "PREFERENCE" | "GOAL" | "EMOTIONAL_INSIGHT"
importance: integer from 1 (minor preference) to 5 (vital identity/goal)

Respond ONLY with valid JSON array, no extra text.`

/**
 * Asynchronously extracts high-value memories from user messages using Gemini
 */
export async function extractAndSaveMemories(
  userId: string,
  userMessage: string
): Promise<void> {
  // Fast skip for trivial messages
  const trimmed = userMessage.trim()
  if (trimmed.length < 5 || trimmed.split(/\s+/).length < 2) {
    return
  }

  // Fast skip for common non-memory queries
  const lower = trimmed.toLowerCase()
  if (
    /^(hi|hello|hey|good\s+morning|good\s+night|how\s+are\s+you|what\s+is|what\s+are|tell\s+me|explain|write\s+a\s+code|help\s+me\s+with)\b/i.test(
      lower
    ) &&
    !lower.includes('remember') &&
    !lower.includes('my name') &&
    !lower.includes('i am') &&
    !lower.includes('i work') &&
    !lower.includes('i prefer')
  ) {
    return
  }

  try {
    const ai = getGeminiClient()
    const model = getGeminiModel()

    const response = await ai.models.generateContent({
      model,
      contents: [{ role: 'user', parts: [{ text: `User message:\n"${trimmed}"` }] }],
      config: {
        systemInstruction: MEMORY_EXTRACTION_PROMPT,
        temperature: 0.1,
        maxOutputTokens: 300,
        ...getChatLatencyConfig(model),
      },
    })

    const rawText = response.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || ''
    const cleanJson = rawText.replace(/```(?:json)?/gi, '').replace(/```/g, '').trim()
    const jsonMatch = cleanJson.match(/\[[\s\S]*?\]/)
    const target = jsonMatch ? jsonMatch[0] : cleanJson

    let candidates: ExtractedMemory[] = []
    try {
      const parsed = JSON.parse(target)
      if (Array.isArray(parsed)) {
        candidates = parsed.filter(
          (m) =>
            typeof m.content === 'string' &&
            ['FACT', 'PREFERENCE', 'GOAL', 'EMOTIONAL_INSIGHT'].includes(m.memoryType)
        )
      }
    } catch {
      return
    }

    if (candidates.length === 0) return

    for (const item of candidates) {
      const content = item.content.trim()
      if (!content || content.length < 5) continue

      // Deduplicate: check if a very similar memory already exists
      const existing = await db.memory.findFirst({
        where: {
          userId,
          content: {
            contains: content.slice(0, 30),
          },
        },
      })

      if (!existing) {
        await db.memory.create({
          data: {
            userId,
            memoryType: item.memoryType,
            content,
            importance: Math.min(5, Math.max(1, item.importance || 2)),
          },
        })
      }
    }
  } catch (error) {
    console.error('[MEMORY EXTRACTION ERROR]', error)
  }
}

/**
 * Topic-Relevance Memory Scoring & Retrieval
 * Retrieves ONLY memories that are contextually relevant to the current user message and recent dialogue.
 */
export async function getRelevantMemories(
  userId: string,
  currentMessage: string,
  recentHistory: string[] = [],
  limit = 5
): Promise<{ category: string; content: string }[]> {
  try {
    const allMemories = await db.memory.findMany({
      where: { userId },
      orderBy: [{ importance: 'desc' }, { createdAt: 'desc' }],
      take: 25,
      select: {
        id: true,
        memoryType: true,
        content: true,
        importance: true,
      },
    })

    if (allMemories.length === 0) {
      return []
    }

    // High-priority core identity memories (name, core preferences) are always included if available
    const identityMemories = allMemories.filter(
      (m) =>
        m.importance >= 4 &&
        (m.memoryType === 'FACT' || m.memoryType === 'PREFERENCE') &&
        (m.content.toLowerCase().includes('name') || m.content.toLowerCase().includes('prefers'))
    )

    // Tokenize search query from current message + last user message
    const combinedQuery = `${currentMessage} ${recentHistory.slice(-2).join(' ')}`
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')
    const queryTokens = new Set(
      combinedQuery
        .split(/\s+/)
        .filter((t) => t.length > 2 && !STOP_WORDS.has(t))
    )

    // Score memories by keyword overlap & importance
    const scoredMemories = allMemories.map((m) => {
      const memText = m.content.toLowerCase()
      const memTokens = memText.split(/\s+/).filter((t) => t.length > 2 && !STOP_WORDS.has(t))

      let overlapCount = 0
      for (const t of memTokens) {
        if (queryTokens.has(t)) {
          overlapCount++
        }
      }

      // Base score = keyword matches * 3 + importance
      const score = overlapCount * 3 + m.importance

      return {
        ...m,
        score,
        hasOverlap: overlapCount > 0,
      }
    })

    // Sort by relevance score
    scoredMemories.sort((a, b) => b.score - a.score)

    // Pick top relevant memories + identity memories
    const selectedMap = new Map<string, { id: string; category: string; content: string }>()

    // Add identity memories first (up to 2)
    for (const im of identityMemories.slice(0, 2)) {
      selectedMap.set(im.id, {
        id: im.id,
        category: im.memoryType,
        content: im.content,
      })
    }

    // Add topic-relevant memories
    for (const sm of scoredMemories) {
      if (selectedMap.size >= limit) break
      if (sm.hasOverlap || selectedMap.size < 3) {
        selectedMap.set(sm.id, {
          id: sm.id,
          category: sm.memoryType,
          content: sm.content,
        })
      }
    }

    // Update lastUsedAt timestamp asynchronously
    const retrievedIds = Array.from(selectedMap.keys())
    if (retrievedIds.length > 0) {
      db.memory
        .updateMany({
          where: { id: { in: retrievedIds } },
          data: { lastUsedAt: new Date() },
        })
        .catch(() => {})
    }

    return Array.from(selectedMap.values()).map((m) => ({
      category: m.category,
      content: m.content,
    }))
  } catch (err) {
    console.error('[MEMORY RETRIEVAL ERROR]', err)
    return []
  }
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'from', 'have', 'what',
  'when', 'where', 'which', 'who', 'will', 'about', 'there', 'they',
  'them', 'their', 'some', 'could', 'would', 'should', 'been', 'were',
  'very', 'just', 'more', 'also', 'than', 'then', 'into', 'only',
  'your', 'user', 'tell', 'feel', 'feeling', 'like', 'know', 'want',
])
