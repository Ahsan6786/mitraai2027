import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import { getChatLatencyConfig, getGeminiClient, getGeminiModel } from '@/lib/ai/gemini'
import { composeLocalSemanticSentence } from '@/lib/access/sentenceEngine'
import type { RecognizedGestureItem } from '@/lib/access/types'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 })
    }

    const body = await request.json().catch(() => ({}))
    const gestures: RecognizedGestureItem[] = Array.isArray(body.gestures)
      ? body.gestures.slice(0, 8)
      : []

    if (gestures.length === 0) {
      return NextResponse.json({ success: false, error: 'No gestures provided' }, { status: 400 })
    }

    const local = composeLocalSemanticSentence(gestures)
    if (!local.needsAiRefinement) {
      return NextResponse.json({ success: true, sentence: local.sentence, source: 'local' })
    }

    try {
      const ai = getGeminiClient()
      const model = getGeminiModel()
      const lines = gestures.map((g, i) => `${i + 1}. ${g.name} -> "${g.meaning}"`).join('\n')

      const res = await ai.models.generateContent({
        model,
        contents: [{ role: 'user', parts: [{ text: `Gestures:\n${lines}\nCombine into one short natural first-person sentence:` }] }],
        config: {
          systemInstruction:
            'Combine ONLY the exact meanings from the gestures into one short, natural first-person sentence. Never invent extra facts. Output ONLY the sentence.',
          temperature: 0.15,
          maxOutputTokens: 120,
          ...getChatLatencyConfig(model),
        },
      })

      const text = (res.text || '').trim().replace(/^["']|["']$/g, '')
      if (text && text.length <= 220) {
        return NextResponse.json({ success: true, sentence: text, source: 'gemini' })
      }
    } catch {
      // Fall back to local sentence
    }

    return NextResponse.json({ success: true, sentence: local.sentence, source: 'local' })
  } catch {
    return NextResponse.json({ success: false, error: 'Compose error' }, { status: 500 })
  }
}
