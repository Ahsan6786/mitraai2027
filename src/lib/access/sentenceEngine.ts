import type { RecognizedGestureItem } from './types'
import { getGestureById } from './vocabulary'

const PAIR_TEMPLATES: Record<string, string> = {
  'TWO_FINGERS+FINGERS_PINCH': 'I’m confused. Could you please explain that in simpler words?',
  'FINGERS_PINCH+TWO_FINGERS': 'Could you please simplify that? I’m feeling confused.',
  'INDEX_UP+OPEN_PALM': 'I need some help, but I’m feeling okay.',
  'OPEN_PALM+INDEX_UP': 'I’m feeling calm right now, and I could use some help.',
  'SPREAD_HAND+INDEX_UP': 'I am feeling stressed and need someone to talk to.',
  'INDEX_UP+SPREAD_HAND': 'I need help—I am feeling really stressed right now.',
  'THUMBS_DOWN+INDEX_UP': 'I am not feeling okay and need some help.',
  'INDEX_UP+THUMBS_DOWN': 'I need help because I’m not feeling okay.',
  'OK_SIGN+THUMBS_UP': 'I understand, and I’m feeling good about it.',
  'THUMBS_UP+OK_SIGN': 'I’m feeling good, and I understand.',
  'HORNS_SIGN+THUMBS_UP': 'I’m feeling really excited and good right now!',
}

export function composeLocalSemanticSentence(sequence: RecognizedGestureItem[]): {
  sentence: string
  needsAiRefinement: boolean
} {
  const cleaned: RecognizedGestureItem[] = []
  for (const g of sequence) {
    if (cleaned.length === 0 || cleaned[cleaned.length - 1].gestureId !== g.gestureId) {
      cleaned.push(g)
    }
  }

  if (cleaned.length === 0) return { sentence: '', needsAiRefinement: false }

  if (cleaned.length === 1) {
    const def = getGestureById(cleaned[0].gestureId)
    return {
      sentence: `${def?.defaultClause || cleaned[0].meaning}.`,
      needsAiRefinement: false,
    }
  }

  if (cleaned.length === 2) {
    const key = `${cleaned[0].gestureId}+${cleaned[1].gestureId}`
    if (PAIR_TEMPLATES[key]) {
      return { sentence: PAIR_TEMPLATES[key], needsAiRefinement: false }
    }
  }

  const clauses = cleaned.map((g) => getGestureById(g.gestureId)?.defaultClause || g.meaning)
  const head = clauses.slice(0, -1).join(', ')
  const tail = clauses[clauses.length - 1]
  return {
    sentence: `${head}, and ${tail.charAt(0).toLowerCase()}${tail.slice(1)}.`,
    needsAiRefinement: cleaned.length >= 2,
  }
}
