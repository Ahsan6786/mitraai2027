// ============================================================
// MITRA AI 2.0 — Time-Aware Personal Memory & Context Retriever
// ============================================================

import { db } from '@/lib/db'
import { parseJsonRecord } from '@/lib/db/sqliteJson'
import type { PersonalizedMemoryContext } from './types'

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'from', 'have', 'what',
  'when', 'where', 'which', 'who', 'will', 'about', 'there', 'they',
  'them', 'their', 'some', 'could', 'would', 'should', 'been', 'were',
  'very', 'just', 'more', 'also', 'than', 'then', 'into', 'only',
  'your', 'user', 'tell', 'feel', 'feeling', 'like', 'know', 'want',
  'help', 'need', 'please', 'make', 'good', 'okay', 'fine', 'talk',
])

/**
 * Generates natural relative time descriptions for past events
 */
export function formatRelativeTime(date: Date | string): string {
  const then = new Date(date).getTime()
  const now = Date.now()
  const diffMs = Math.max(0, now - then)
  const diffHours = diffMs / (1000 * 60 * 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffHours < 3) return 'earlier today'
  if (diffHours < 24) return 'earlier today'
  if (diffDays === 1) return 'yesterday'
  if (diffDays <= 3) return 'a couple of days ago'
  if (diffDays <= 6) return 'a few days ago'
  if (diffDays <= 13) return 'last week'
  if (diffDays <= 27) return 'a few weeks ago'
  return 'recently'
}

/**
 * Checks if the current user message has emotional or personal resonance
 */
function hasEmotionalOrPersonalIntent(text: string): boolean {
  const lower = text.toLowerCase()
  return /\b(feel|feeling|felt|low|sad|anxious|anxiety|stressed|stress|overwhelmed|depressed|scared|lonely|tired|burnout|exhausted|again|still|worry|worried|nervous|struggle|struggling|upset|heavy|unmotivated|stuck|hard\s+day|tough\s+day|exam|project|boss)\b/i.test(
    lower
  )
}

/**
 * Retrieves personalized, topic-relevant, and time-aware user context
 */
export async function getPersonalizedUserContext(
  userId: string,
  currentMessage: string,
  recentHistory: string[] = [],
  prefetchedData?: {
    memories?: Awaited<ReturnType<typeof db.memory.findMany>>
    emotionalEvents?: Awaited<ReturnType<typeof db.emotionalEvent.findMany>>
  }
): Promise<PersonalizedMemoryContext> {
  try {
    // 1. Use pre-fetched memories & emotional events if provided, else fetch in parallel
    const [allMemories, recentEmotionalEvents] = await Promise.all([
      prefetchedData?.memories
        ? Promise.resolve(prefetchedData.memories)
        : db.memory.findMany({
            where: { userId },
            orderBy: [{ importance: 'desc' }, { createdAt: 'desc' }],
            take: 40,
          }),
      prefetchedData?.emotionalEvents
        ? Promise.resolve(prefetchedData.emotionalEvents)
        : db.emotionalEvent.findMany({
            where: {
              userId,
              isImportant: true,
              createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }, // Last 30 days
            },
            orderBy: { createdAt: 'desc' },
            take: 5,
          }),
    ])

    const identityAndPreferences: string[] = []
    const communicationStyleGuidelines: string[] = []

    // 2. Extract Communication Preferences & Core Identity
    // Imported profile memories (source = user_imported_ai_profile) are always trusted —
    // they bypass relevance scoring and are surfaced unconditionally.
    const SOURCE_IMPORTED = 'user_imported_ai_profile'
    const importedProfileIds = new Set<string>()

    for (const mem of allMemories) {
      const parsedMeta = parseJsonRecord(mem.metadata)
      const isImported = parsedMeta?.source === SOURCE_IMPORTED

      if (isImported) importedProfileIds.add(mem.id)

      if (mem.memoryType === 'COMMUNICATION_PREFERENCE' && mem.confidence >= 0.6) {
        communicationStyleGuidelines.push(mem.content)
      } else if (
        (mem.importance >= 4 || isImported) &&
        (mem.memoryType === 'PERSONAL_FACT' || mem.memoryType === 'PREFERENCE') &&
        (mem.content.toLowerCase().includes('name') || mem.content.toLowerCase().includes('identity') || isImported)
      ) {
        identityAndPreferences.push(mem.content)
      }
    }

    // 3. Topic & Keyword Relevance Scoring for Long-Term Memories
    const combinedQuery = `${currentMessage} ${recentHistory.slice(-2).join(' ')}`
      .toLowerCase()
      .replace(/[^\w\s]/g, ' ')

    const queryTokens = new Set(
      combinedQuery.split(/\s+/).filter((t) => t.length > 2 && !STOP_WORDS.has(t))
    )

    const scoredMemories = allMemories
      .filter((m) => m.memoryType !== 'COMMUNICATION_PREFERENCE')
      .map((m) => {
        const memText = m.content.toLowerCase()
        const memTokens = memText.split(/\s+/).filter((t) => t.length > 2 && !STOP_WORDS.has(t))

        let overlapCount = 0
        for (const t of memTokens) {
          if (queryTokens.has(t)) overlapCount++
        }

        // Imported profile memories get a large score bonus to guarantee inclusion
        const importedBonus = importedProfileIds.has(m.id) ? 20 : 0

        // Score = (overlap * 4) + (importance * 1.5) + (confidence * 2) + importedBonus
        const score = overlapCount * 4 + m.importance * 1.5 + (m.confidence || 0.8) * 2 + importedBonus

        return {
          id: m.id,
          category: m.memoryType,
          content: m.content,
          confidence: m.confidence || 0.8,
          score,
          hasOverlap: overlapCount > 0,
          isImported: importedProfileIds.has(m.id),
          createdAt: m.createdAt,
        }
      })

    scoredMemories.sort((a, b) => b.score - a.score)

    // Select top 6 most relevant memories (imported profile memories count toward this; they always rank at top)
    const selectedMemories: {
      category: string
      content: string
      confidence: number
      recency?: string
    }[] = []

    const retrievedMemoryIds: string[] = []

    for (const sm of scoredMemories) {
      if (selectedMemories.length >= 6) break
      // Always include imported profile memories; for others apply relevance threshold
      if (sm.isImported || sm.hasOverlap || sm.score >= 7.0 || selectedMemories.length < 2) {
        selectedMemories.push({
          category: sm.category,
          content: sm.content,
          confidence: sm.confidence,
          recency: formatRelativeTime(sm.createdAt),
        })
        retrievedMemoryIds.push(sm.id)
      }
    }

    // 4. Time-Aware Emotional History Selection
    const emotionalHistory: {
      emotion: string
      intensity: string
      trigger: string
      relativeTime: string
    }[] = []

    const referencedEventIds: string[] = []
    const isCurrentEmotional = hasEmotionalOrPersonalIntent(currentMessage)

    if (isCurrentEmotional && recentEmotionalEvents.length > 0) {
      for (const evt of recentEmotionalEvents) {
        if (emotionalHistory.length >= 2) break

        const relativeTime = formatRelativeTime(evt.createdAt)
        const triggerTokens = evt.triggerContext.toLowerCase().split(/\s+/)
        const hasTriggerOverlap = triggerTokens.some((t) => t.length > 2 && queryTokens.has(t))

        // Include if trigger overlaps or if user expresses recurring distress ("low again", "stressed")
        if (hasTriggerOverlap || isCurrentEmotional) {
          emotionalHistory.push({
            emotion: evt.emotion.toLowerCase(),
            intensity: evt.intensity.toLowerCase(),
            trigger: evt.triggerContext,
            relativeTime,
          })
          referencedEventIds.push(evt.id)
        }
      }
    }

    // 5. Asynchronously update timestamps
    if (retrievedMemoryIds.length > 0) {
      db.memory
        .updateMany({
          where: { id: { in: retrievedMemoryIds } },
          data: { lastUsedAt: new Date() },
        })
        .catch(() => {})
    }

    if (referencedEventIds.length > 0) {
      db.emotionalEvent
        .updateMany({
          where: { id: { in: referencedEventIds } },
          data: { lastReferencedAt: new Date() },
        })
        .catch(() => {})
    }

    return {
      identityAndPreferences,
      relevantMemories: selectedMemories,
      emotionalHistory,
      communicationStyleGuidelines,
    }
  } catch (error) {
    console.error('[MEMORY RETRIEVAL ERROR]', error)
    return {
      identityAndPreferences: [],
      relevantMemories: [],
      emotionalHistory: [],
      communicationStyleGuidelines: [],
    }
  }
}
