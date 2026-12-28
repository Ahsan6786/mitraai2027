// ============================================================
// MITRA AI 2.0 — Vision Context Classifier API
// POST /api/vision-classify
// Lightweight Gemini call: decides if visual face analysis would genuinely
// improve the response to this user message, given conversation history.
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { getGeminiClient, getGeminiModel, getChatLatencyConfig } from '@/lib/ai/gemini'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const CLASSIFICATION_SYSTEM_PROMPT = `You are a context classifier for an AI mental-wellness companion called Mitra.
Your job is to decide whether visual analysis (observing the user's face / expression) would meaningfully enhance Mitra's empathetic response to this message in the current conversation.

DECISION CRITERIA:

1. visual_analysis_needed = FALSE for:
   - Greetings & small talk ("Hi", "Hello", "Hey", "Good morning", "Sup")
   - Casual conversation or inquiries ("How are you?", "How's your day?", "What are you doing?")
   - General factual, technical, coding, math, recipes, or knowledge questions ("What is the capital of France?", "Write a function in python")
   - Simple non-emotional messages or light banter ("That was funny", "Okay thanks", "See you later")

2. visual_analysis_needed = TRUE for:
   - Meaningful emotional expressions and mental-wellness sharing ("I am feeling sad", "I feel really low", "I am feeling anxious", "I am overwhelmed", "I am depressed today", "I don't feel good emotionally", "I feel stressed", "I am scared", "I feel lonely", "I've been crying all morning", "I feel heartbroken")
   - Personal struggles, emotional venting, or deep mental-wellness conversations where observing subtle facial cues/expression would provide valuable empathetic context
   - Direct or implicit inquiries about the user's face, look, or appearance ("Can you see me?", "How do I look?", "Do I look tired?", "Look at my face")

CONTEXT AWARENESS:
- The user does NOT need to ask Mitra to look at their face explicitly. Infer from the emotional weight and context of the conversation.
- Do not trigger on trivial passing mentions in non-emotional context, but DO trigger when the user is genuinely sharing emotional distress or seeking emotional companionship.

Respond ONLY with valid JSON, no explanation:
{"visual_analysis_needed": true}
or
{"visual_analysis_needed": false}`


export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ visual_analysis_needed: false }, { status: 200 })
    }

    // 2. Parse payload
    const body = await request.json().catch(() => ({}))
    const message = typeof body.message === 'string' ? body.message.trim() : ''
    const history: string[] = Array.isArray(body.history)
      ? body.history.slice(-6).filter((h: unknown) => typeof h === 'string')
      : []

    if (!message) {
      return NextResponse.json({ visual_analysis_needed: false })
    }

    // 3. Build compact context for classification
    const historyContext =
      history.length > 0
        ? `Recent conversation context (last ${history.length} messages):\n${history.map((h, i) => `  [${i + 1}] ${h}`).join('\n')}\n\n`
        : ''

    const userPrompt = `${historyContext}Current user message to classify:\n"${message}"\n\nDoes this message require live camera / facial expression analysis? Think carefully using the rules above.`

    // 4. Call Gemini with compact prompt and fast settings
    const ai = getGeminiClient()
    const model = getGeminiModel()

    const response = await ai.models.generateContent({
      model,
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      config: {
        systemInstruction: CLASSIFICATION_SYSTEM_PROMPT,
        temperature: 0.1,
        maxOutputTokens: 300,
        ...getChatLatencyConfig(model),
      },
    })


    const rawText = response.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || ''

    // 5. Robust JSON extraction & parse
    let visualAnalysisNeeded = false
    try {
      // Strip markdown codeblocks e.g. ```json ... ```
      const cleaned = rawText.replace(/```(?:json)?/gi, '').replace(/```/g, '').trim()
      const jsonMatch = cleaned.match(/\{[\s\S]*?\}/)
      const target = jsonMatch ? jsonMatch[0] : cleaned
      const parsed = JSON.parse(target)

      if (typeof parsed.visual_analysis_needed === 'boolean') {
        visualAnalysisNeeded = parsed.visual_analysis_needed
      } else if (typeof parsed.visual_analysis_needed === 'string') {
        visualAnalysisNeeded = parsed.visual_analysis_needed.toLowerCase() === 'true'
      } else if (typeof parsed.visualAnalysisNeeded === 'boolean') {
        visualAnalysisNeeded = parsed.visualAnalysisNeeded
      }
    } catch (parseErr) {
      console.warn('[VISION CLASSIFY JSON PARSE ERROR]', parseErr, 'Raw output:', rawText)
      visualAnalysisNeeded = false
    }

    console.log(`[VISION CLASSIFIER RESULT] message: "${message.slice(0, 40)}" -> visual_analysis_needed:`, visualAnalysisNeeded)

    return NextResponse.json({ visual_analysis_needed: visualAnalysisNeeded })
  } catch (error) {
    console.error('[VISION CLASSIFY ERROR]', error)
    // On any error, default to false (camera stays OFF — privacy-safe)
    return NextResponse.json({ visual_analysis_needed: false })
  }
}

