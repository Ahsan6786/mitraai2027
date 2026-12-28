import type { GestureDefinition, GestureId } from './types'

export const INITIAL_GESTURE_VOCABULARY: GestureDefinition[] = [
  { id: 'THUMBS_UP', name: 'Thumbs Up', meaning: 'I am feeling good', defaultClause: 'I am feeling good', howToPerform: 'Thumb straight up, fingers curled' },
  { id: 'RAISED_FIST', name: 'Raised Fist', meaning: 'I feel appreciated', defaultClause: 'I feel appreciated', howToPerform: 'Closed fist held steady' },
  { id: 'OK_SIGN', name: 'OK Sign', meaning: 'I understand', defaultClause: 'I understand', howToPerform: 'Thumb and index form a circle' },
  { id: 'OPEN_PALM', name: 'Open Palm', meaning: 'I am feeling normal/calm', defaultClause: 'I am feeling calm and steady', howToPerform: 'Open palm, fingers together' },
  { id: 'FINGERS_PINCH', name: 'Fingers Pinch', meaning: 'Please simplify', defaultClause: 'Please simplify that', howToPerform: 'Thumb and index pinched together' },
  { id: 'THUMBS_DOWN', name: 'Thumbs Down', meaning: 'I am not okay', defaultClause: 'I am not feeling okay', howToPerform: 'Thumb pointing down' },
  { id: 'SPREAD_HAND', name: 'Spread Hand', meaning: 'I am stressed', defaultClause: 'I am feeling stressed', howToPerform: 'Open palm, all five fingers spread wide' },
  { id: 'HORNS_SIGN', name: 'Horns / Rock Sign', meaning: 'I am excited', defaultClause: 'I am really excited', howToPerform: 'Index and pinky extended' },
  { id: 'INDEX_POINT', name: 'Index Point', meaning: 'I want to ask something', defaultClause: 'I want to ask something', howToPerform: 'Index pointing sideways' },
  { id: 'TWO_FINGERS', name: 'Two Fingers', meaning: 'I am confused', defaultClause: 'I am confused', howToPerform: 'Index and middle in a V' },
  { id: 'INDEX_UP', name: 'Index Finger Up', meaning: 'I need help', defaultClause: 'I need help', howToPerform: 'Only index finger pointing up' },
]

export function getAllGestures(): GestureDefinition[] {
  return INITIAL_GESTURE_VOCABULARY
}

export function getGestureById(id: GestureId | null | undefined): GestureDefinition | undefined {
  if (!id) return undefined
  return INITIAL_GESTURE_VOCABULARY.find((g) => g.id === id)
}
