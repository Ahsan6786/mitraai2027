// ============================================================
// MITRA AI 2.0 — AI Memory & Emotional Event Extractor
// ============================================================

import { db } from '@/lib/db'
import { getGeminiClient, getGeminiModel, getChatLatencyConfig } from '@/lib/ai/gemini'
import type { CandidateMemory, CandidateEmotionalEvent, MemoryType, EmotionType, EmotionIntensity } from './types'

const EXTRACTION_SYSTEM_PROMPT = `You are the memory extraction engine for Mitra, a personalized mental-wellness AI companion.
Analyze the user's message and determine if there is meaningful personal context or significant emotional events worth remembering.

CRITICAL NON-CLINICAL SAFETY RULES:
- NEVER extract or store clinical psychiatric diagnoses (e.g. "User has clinical depression", "User has bipolar disorder").
- Distinguish transient emotional states from permanent identity (e.g., "I feel sad today" is an emotional event, NOT a permanent trait).
- Do NOT assume certainty. Assign honest confidence (0.1 to 1.0).

CATEGORY GUIDELINES:
1. Long-Term Memories (memories):
   - PERSONAL_FACT: Name, identity, job, studies, pets, family context ("My dog's name is Bruno", "I'm a software engineer").
   - PREFERENCE: Explicit likes/dislikes ("I love coffee", "I prefer Hinglish").
   - INTEREST: Hobbies, passion areas ("I enjoy chess and machine learning").
   - GOAL: Upcoming exams, career goals, fitness targets, milestones ("I'm preparing for final exams", "I'm building an app called Mitra").
   - HABIT: Daily routines, recurring coping mechanisms ("I run every morning", "I listen to lofi music when anxious").
   - IMPORTANT_EVENT: Major life events, trips, interviews ("I have a job interview next Tuesday").
   - RELATIONSHIP_CONTEXT: Mentions of spouse, boss, close friends ("My manager is tough to work with").
   - COMMUNICATION_PREFERENCE: Explicit requests on how Mitra should talk ("Keep answers concise", "I like step-by-step guidance", "Don't give advice, just listen").
   - EMOTIONAL_PATTERN: Chronic recurring patterns observed with evidence ("I often feel overwhelmed on Sunday evenings").

2. Emotional Events (emotionalEvents):
   - Capture specific emotional shifts or moments of distress/joy/stress with their triggers.
   - Allowed emotions: SADNESS, ANXIETY, STRESS, FRUSTRATION, ANGER, FEAR, LONELINESS, OVERWHELM, BURNOUT, JOY, EXCITEMENT, CALM, RELIEF, CONFUSION.
   - Intensity: LOW | MODERATE | HIGH.
   - triggerContext: Concise explanation of the cause (e.g., "upcoming final exam pressure", "project setback", "fight with roommate").

3. Quality & Correction:
   - If the user explicitly corrects a past fact/preference (e.g., "Actually, I like detailed answers"), set "isCorrection": true and "replacesTopic": "answer length".

OUTPUT FORMAT:
Respond with ONLY valid JSON:
{
  "memories": [
    {
      "content": "User prefers concise, step-by-step explanations.",
      "memoryType": "COMMUNICATION_PREFERENCE",
      "importance": 4,
      "confidence": 0.9,
      "isCorrection": false,
      "replacesTopic": null
    }
  ],
  "emotionalEvents": [
    {
      "emotion": "STRESS",
      "intensity": "MODERATE",
      "triggerContext": "stress about upcoming semester exam",
      "confidence": 0.85,
      "isImportant": true
    }
  ]
}

If nothing is worth remembering, return {"memories": [], "emotionalEvents": []}.`

/**
 * Asynchronously analyzes user input to extract and persist memories and emotional events
 */
export async function extractAndPersistUserContext(
  userId: string,
  conversationId: string | null,
  userMessage: string
): Promise<void> {
  const trimmed = userMessage.trim()
  if (trimmed.length < 4 || trimmed.split(/\s+/).length < 2) {
    return
  }

  // Fast skip for common non-memory queries unless containing personal pronouns or emotion keywords
  const lower = trimmed.toLowerCase()
  const hasPersonalIndicator =
    /\b(i|my|me|mine|myself|feel|feeling|felt|prefer|like|love|hate|name|exam|project|work|family|friend|partner|boss|struggle|stressed|anxious|sad|happy|upset|tired|remember|actually)\b/i.test(
      lower
    )

  if (!hasPersonalIndicator && trimmed.length < 60) {
    return
  }

  try {
    const ai = getGeminiClient()
    const model = getGeminiModel()

    const response = await ai.models.generateContent({
      model,
      contents: [{ role: 'user', parts: [{ text: `User message:\n"${trimmed}"` }] }],
      config: {
        systemInstruction: EXTRACTION_SYSTEM_PROMPT,
        temperature: 0.1,
        maxOutputTokens: 500,
        ...getChatLatencyConfig(model),
      },
    })

    const rawText = response.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || ''
    const cleanJson = rawText.replace(/```(?:json)?/gi, '').replace(/```/g, '').trim()
    const jsonMatch = cleanJson.match(/\{[\s\S]*\}/)
    const target = jsonMatch ? jsonMatch[0] : cleanJson

    let parsed: {
      memories?: CandidateMemory[]
      emotionalEvents?: CandidateEmotionalEvent[]
    }

    try {
      parsed = JSON.parse(target)
    } catch {
      return
    }

    // 1. Process Long-Term Memories
    if (Array.isArray(parsed.memories) && parsed.memories.length > 0) {
      for (const mem of parsed.memories) {
        if (!mem.content || mem.content.length < 5) continue

        const importance = Math.min(5, Math.max(1, Math.round(mem.importance || 2)))
        const confidence = Math.min(1.0, Math.max(0.1, Number(mem.confidence) || 0.8))

        // Check for existing similar memory
        const existing = await db.memory.findFirst({
          where: {
            userId,
            OR: [
              { content: { contains: mem.content.slice(0, 25) } },
              mem.replacesTopic
                ? { content: { contains: mem.replacesTopic } }
                : { id: '00000000-0000-0000-0000-000000000000' },
            ],
          },
        })

        if (existing) {
          // If correction or update, update existing memory
          if (mem.isContradictionOrCorrection || mem.replacesTopic) {
            await db.memory.update({
              where: { id: existing.id },
              data: {
                content: mem.content,
                memoryType: mem.memoryType as MemoryType,
                importance,
                confidence,
                sourceConversationId: conversationId,
                updatedAt: new Date(),
              },
            })
          } else {
            // Reinforce existing memory: boost confidence & update recency
            const newConfidence = Math.min(1.0, existing.confidence + 0.1)
            await db.memory.update({
              where: { id: existing.id },
              data: {
                confidence: newConfidence,
                importance: Math.max(existing.importance, importance),
                updatedAt: new Date(),
              },
            })
          }
        } else {
          // Create new memory
          await db.memory.create({
            data: {
              userId,
              memoryType: mem.memoryType as MemoryType,
              content: mem.content,
              importance,
              confidence,
              sourceConversationId: conversationId,
            },
          })
        }
      }
    }

    // 2. Process Emotional Events
    if (Array.isArray(parsed.emotionalEvents) && parsed.emotionalEvents.length > 0) {
      for (const evt of parsed.emotionalEvents) {
        if (!evt.triggerContext || evt.triggerContext.length < 3) continue

        const confidence = Math.min(1.0, Math.max(0.1, Number(evt.confidence) || 0.8))

        // Check if recent similar emotional event was logged in the last 6 hours
        const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000)
        const existingEvent = await db.emotionalEvent.findFirst({
          where: {
            userId,
            emotion: evt.emotion as EmotionType,
            createdAt: { gte: sixHoursAgo },
          },
        })

        if (existingEvent) {
          // Update intensity and trigger context if refreshed
          await db.emotionalEvent.update({
            where: { id: existingEvent.id },
            data: {
              intensity: evt.intensity as EmotionIntensity,
              triggerContext: evt.triggerContext,
              confidence,
              updatedAt: new Date(),
            },
          })
        } else {
          await db.emotionalEvent.create({
            data: {
              userId,
              conversationId,
              emotion: evt.emotion as EmotionType,
              intensity: evt.intensity as EmotionIntensity,
              triggerContext: evt.triggerContext,
              confidence,
              isImportant: evt.isImportant !== false,
            },
          })
        }
      }
    }
  } catch (error) {
    console.error('[MEMORY & EMOTION EXTRACTION ERROR]', error)
  }
}
